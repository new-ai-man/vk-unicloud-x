#!/usr/bin/env python3
"""uni-docs 全流程浏览器冒烟：启动 HBuilderX Web、Chrome CDP、操作页面并断言。

依赖：
  pip install websocket-client

用法：
  python3 .agents/evals/scripts/browser_smoke.py
  # 可选：CHROME_PATH=/path/to/chrome HBuilderX_CLI=/path/to/cli ...
"""
from __future__ import annotations

import json
import os
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

try:
    import websocket
except ImportError:  # pragma: no cover
    print("缺少依赖 websocket-client，请先执行: python3 -m pip install websocket-client", file=sys.stderr)
    raise SystemExit(2)

ROOT = Path(__file__).resolve().parents[3]
HB_CLI = Path(os.environ.get("HBuilderX_CLI", "/Applications/HBuilderX.app/Contents/MacOS/cli"))
CHROME_CANDIDATES = [
    os.environ.get("CHROME_PATH", ""),
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
]
LOG_PATH = ROOT / ".agents/evals/runs/full/browser.log"

if not (ROOT / 'pages/demo').is_dir():
    print('BROWSER SMOKE: SKIP（没有 pages/demo）')
    raise SystemExit(0)
BASE_URL = "http://localhost:5173"
HUB_URL = BASE_URL + "/#/pages/demo/index/index"
REQUEST_URL = BASE_URL + "/#/pages/demo/request/request"
FEEDBACK_URL = BASE_URL + "/#/pages/demo/feedback/feedback"
COMPONENT_URL = BASE_URL + "/#/pages/demo/component/component"
UVX_URL = BASE_URL + "/#/pages/demo/uvx/uvx"
PINIA_URL = BASE_URL + "/#/pages/demo/pinia/pinia"
LOGIN_URL = BASE_URL + "/#/pages/login/index/index"
WELCOME_URL = BASE_URL + "/#/pages/welcome/welcome"


def chrome_path() -> str:
    for candidate in CHROME_CANDIDATES:
        if candidate and Path(candidate).exists():
            return candidate
    raise SystemExit("找不到 Chrome/Chromium，可通过 CHROME_PATH 指定")


def free_port() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def wait_port(port: int, timeout: float = 90.0) -> None:
    deadline = time.time() + timeout
    while time.time() < deadline:
        with socket.socket() as s:
            s.settimeout(0.5)
            if s.connect_ex(("127.0.0.1", port)) == 0:
                return
        time.sleep(0.5)
    raise TimeoutError(f"端口 {port} 未就绪")


def get_json(url: str, method: str = "GET"):
    req = urllib.request.Request(url, method=method)
    with urllib.request.urlopen(req, timeout=5) as resp:
        return json.loads(resp.read().decode("utf-8"))


class CDP:
    def __init__(self, ws_url: str):
        self.ws = websocket.create_connection(ws_url, timeout=20)
        self.seq = 0
        self.exceptions: list[str] = []

    def send(self, method: str, params: dict | None = None) -> dict:
        self.seq += 1
        self.ws.send(json.dumps({"id": self.seq, "method": method, "params": params or {}}))
        while True:
            msg = json.loads(self.ws.recv())
            if msg.get("method") == "Runtime.exceptionThrown":
                detail = msg.get("params", {}).get("exceptionDetails", {})
                text = detail.get("exception", {}).get("description") or detail.get("text") or "unknown exception"
                self.exceptions.append(str(text))
            if msg.get("id") == self.seq:
                return msg

    def eval(self, expression: str):
        result = self.send("Runtime.evaluate", {
            "expression": expression,
            "returnByValue": True,
            "awaitPromise": True,
        })
        if "exceptionDetails" in result:
            raise AssertionError(result["exceptionDetails"])
        value = result.get("result", {}).get("result", {})
        if value.get("subtype") == "error":
            raise AssertionError(value.get("description", value))
        return value.get("value")

    def wait_text(self, text: str, timeout: float = 20.0) -> None:
        deadline = time.time() + timeout
        while time.time() < deadline:
            if text in (self.eval("document.body.innerText") or ""):
                return
            time.sleep(0.3)
        raise AssertionError(f"页面未出现: {text}")

    def navigate(self, url: str) -> None:
        self.send("Page.navigate", {"url": url})
        time.sleep(0.8)

    def close(self) -> None:
        try:
            self.ws.close()
        except Exception:
            pass


def assert_true(condition: bool, message: str) -> None:
    if not condition:
        raise AssertionError(message)


def set_viewport(cdp: CDP, width: int, height: int = 900) -> None:
    cdp.send("Emulation.setDeviceMetricsOverride", {
        "width": width,
        "height": height,
        "deviceScaleFactor": 1,
        "mobile": width < 768,
    })
    time.sleep(0.35)


def rect(cdp: CDP, selector: str):
    return cdp.eval(
        "(() => { const el = document.querySelector(" + json.dumps(selector) + ");"
        " if (!el) return null; const r = el.getBoundingClientRect();"
        " return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width }; })()"
    )


def assert_no_horizontal_overflow(cdp: CDP, label: str) -> None:
    values = cdp.eval(
        "({ scroll: document.documentElement.scrollWidth, inner: window.innerWidth,"
        " body: document.body.scrollWidth })"
    )
    assert_true(
        values["scroll"] <= values["inner"] + 1 and values["body"] <= values["inner"] + 1,
        f"{label} 出现横向溢出: {values}",
    )


def assert_side_by_side(cdp: CDP, main: str, side: str, label: str) -> None:
    left = rect(cdp, main)
    right = rect(cdp, side)
    assert_true(left is not None, f"{label}: 找不到 {main}")
    assert_true(right is not None, f"{label}: 找不到 {side}")
    assert_true(right["left"] >= left["right"] - 1, f"{label} 未分栏: {left} / {right}")


def run() -> int:
    LOG_PATH.parent.mkdir(parents=True, exist_ok=True)
    log_lines: list[str] = []

    def log(message: str) -> None:
        print(message)
        log_lines.append(message)

    if not HB_CLI.exists():
        raise SystemExit(f"HBuilderX CLI 不存在: {HB_CLI}")

    cdp_port = free_port()
    profile = tempfile.mkdtemp(prefix="uni-docs-browser-")
    server = None
    chrome = None
    cdp = None
    try:
        log(f"启动 HBuilderX: {HB_CLI} launch web --project {ROOT} --compile false")
        server = subprocess.Popen(
            [str(HB_CLI), "launch", "web", "--project", str(ROOT), "--compile", "false", "--continue-on-error", "true"],
            cwd=ROOT,
            text=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
        )
        wait_port(5173)
        log("PASS HBuilderX Web 已启动 http://localhost:5173")

        os.environ["NO_PROXY"] = "127.0.0.1,localhost"
        log(f"启动 Chrome CDP: {chrome_path()} :{cdp_port}")
        chrome = subprocess.Popen(
            [
                chrome_path(),
                "--headless=new",
                "--disable-gpu",
                "--no-sandbox",
                f"--remote-debugging-port={cdp_port}",
                f"--user-data-dir={profile}",
                "about:blank",
            ],
            cwd=ROOT,
            text=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
        )
        deadline = time.time() + 30
        while time.time() < deadline:
            try:
                get_json(f"http://127.0.0.1:{cdp_port}/json/version")
                break
            except Exception:
                time.sleep(0.5)
        else:
            raise TimeoutError("Chrome CDP 未就绪")

        targets = get_json(f"http://127.0.0.1:{cdp_port}/json/list")
        cdp = CDP(targets[0]["webSocketDebuggerUrl"])
        cdp.send("Page.enable")
        cdp.send("Runtime.enable")

        # 演示区：入口、说明与请求页结果区
        cdp.navigate(HUB_URL)
        cdp.wait_text("先看懂，再开始")
        cdp.wait_text("请求调用")
        cdp.wait_text("退出演示")
        log("PASS 演示区渲染")

        cdp.navigate(REQUEST_URL)
        cdp.wait_text("本次请求")
        cdp.wait_text("发送请求")
        cdp.wait_text("更多写法")
        log("PASS 请求页结果区/折叠区渲染")

        # 场景 01：反馈页 + 空内容校验 + 列表错误/空态
        cdp.navigate(FEEDBACK_URL)
        cdp.wait_text("说说你的想法")
        log("PASS 反馈页渲染")
        cdp.wait_text("提交反馈")
        cdp.wait_text("最近反馈")
        log("PASS 反馈页表单/列表区域渲染")

        cdp.eval("document.querySelectorAll('.feedback-star-hit')[1].click(); 'ok'")
        time.sleep(0.3)
        assert "2 星" in (cdp.eval("document.body.innerText") or ""), "点击第 2 颗星后未显示 2 星"
        log("PASS 反馈页评分交互")

        cdp.eval("[...document.querySelectorAll('uni-button')].find(b => b.innerText.includes('提交反馈')).click(); 'ok'")
        time.sleep(0.3)
        assert "请先填写反馈内容" in (cdp.eval("document.body.innerText") or ""), "空内容未触发本地校验"
        log("PASS 反馈页空内容本地校验")

        # 场景 03：组件页交互 + 只读/禁用
        cdp.navigate(COMPONENT_URL)
        cdp.wait_text("星级评分组件")
        cdp.wait_text("当前分值")
        log("PASS 组件页渲染")

        assert (cdp.eval("document.querySelector('.demo-score').innerText") or "").strip() == "5 星"
        cdp.eval("document.querySelectorAll('.demo-quick')[1].click(); 'ok'")
        time.sleep(0.3)
        assert (cdp.eval("document.querySelector('.demo-score').innerText") or "").strip() == "2 星"
        log("PASS 组件页快捷按钮修改分值")

        cdp.eval("[...document.querySelectorAll('uni-button')].find(b => b.innerText.includes('重置为 5 星')).click(); 'ok'")
        time.sleep(0.3)
        assert (cdp.eval("document.querySelector('.demo-score').innerText") or "").strip() == "5 星"
        log("PASS 组件页重置分值")

        readonly_before = cdp.eval("[...document.querySelectorAll('.star-rating')][1].innerText.replace(/\\s+/g, ' ').trim()")
        cdp.eval("document.querySelectorAll('.star-rating')[1].querySelectorAll('.star-rating-item')[3].click(); 'ok'")
        time.sleep(0.3)
        readonly_after = cdp.eval("[...document.querySelectorAll('.star-rating')][1].innerText.replace(/\\s+/g, ' ').trim()")
        assert readonly_before == readonly_after, "readonly 组件被点击后发生了变化"
        log("PASS 组件页 readonly 不响应点击")

        disabled_before = cdp.eval("[...document.querySelectorAll('.star-rating')][2].innerText.replace(/\\s+/g, ' ').trim()")
        cdp.eval("document.querySelectorAll('.star-rating')[2].querySelectorAll('.star-rating-item')[4].click(); 'ok'")
        time.sleep(0.3)
        disabled_after = cdp.eval("[...document.querySelectorAll('.star-rating')][2].innerText.replace(/\\s+/g, ' ').trim()")
        assert disabled_before == disabled_after, "disabled 组件被点击后发生了变化"
        log("PASS 组件页 disabled 不响应点击")

        # uvx-ui 组件：主题作用域、开关、按钮事件
        cdp.navigate(UVX_URL)
        cdp.wait_text("组件库兼容性")
        cdp.wait_text("点击次数：0")
        log("PASS uvx 页面渲染")
        cdp.eval("document.querySelector('.uvx-demo-row-between .uvx-switch').click(); 'ok'")
        time.sleep(0.4)
        cdp.wait_text("开关：关闭")
        log("PASS uvx-switch 状态切换")
        cdp.eval("document.querySelector('.uvx-demo-button .uvx-button__native').click(); 'ok'")
        time.sleep(0.4)
        cdp.wait_text("点击次数：1")
        log("PASS uvx-button 点击事件")

        # 桌面宽屏：页面容器限宽 + 关键区域分栏 + 无横向溢出
        set_viewport(cdp, 1440, 900)
        wide_pages = [
            (HUB_URL, "先看懂，再开始", ".demo-content", 1081),
            (REQUEST_URL, "本次请求", ".demo-content", 1121),
            (COMPONENT_URL, "星级评分组件", ".demo-content", 1081),
            (FEEDBACK_URL, "说说你的想法", ".feedback-content", 1081),
            (UVX_URL, "组件库兼容性", ".uvx-demo-content", 1081),
            (PINIA_URL, "Pinia", ".demo-content", 921),
            (LOGIN_URL, "登录", ".auth-content", 461),
            (WELCOME_URL, "WELCOME", ".welcome-copy", 1081),
        ]
        for url, text, selector, max_width in wide_pages:
            cdp.navigate(url)
            cdp.wait_text(text)
            assert_no_horizontal_overflow(cdp, url)
            box = rect(cdp, selector)
            assert_true(box is not None, f"宽屏缺少容器 {selector}")
            assert_true(box["width"] <= max_width, f"{url} 宽屏容器过宽: {box}")
        log("PASS 1440 宽屏页面限宽/无横向溢出")

        cdp.navigate(REQUEST_URL)
        cdp.wait_text("本次请求")
        assert_side_by_side(cdp, ".request-main", ".request-side", "请求页")
        log("PASS 请求页桌面分栏")
        cdp.navigate(COMPONENT_URL)
        cdp.wait_text("星级评分组件")
        assert_side_by_side(cdp, ".component-main", ".component-side", "组件页")
        log("PASS 组件页桌面分栏")
        cdp.navigate(FEEDBACK_URL)
        cdp.wait_text("说说你的想法")
        assert_side_by_side(cdp, ".feedback-main", ".feedback-side", "反馈页")
        log("PASS 反馈页桌面分栏")

        set_viewport(cdp, 375, 812)
        for url, text in [
            (HUB_URL, "先看懂，再开始"),
            (REQUEST_URL, "本次请求"),
            (COMPONENT_URL, "星级评分组件"),
            (FEEDBACK_URL, "说说你的想法"),
            (UVX_URL, "组件库兼容性"),
            (PINIA_URL, "Pinia"),
            (LOGIN_URL, "登录"),
            (WELCOME_URL, "WELCOME"),
        ]:
            cdp.navigate(url)
            cdp.wait_text(text)
            assert_no_horizontal_overflow(cdp, f"375 {url}")
        log("PASS 375 移动端无横向溢出")

        known = ("应用未关联服务空间",)
        unknown = [e for e in cdp.exceptions if not any(k in e for k in known)]
        if unknown:
            log("未捕获异常：")
            for item in unknown:
                log("  " + item)
            raise AssertionError("页面存在未捕获异常")
        if cdp.exceptions:
            log("WARN  新项目尚未关联云服务空间（绑定前预期）；绑定后需重跑反馈列表/提交")

        log("BROWSER SMOKE: PASS")
        return 0
    except Exception as exc:
        log(f"BROWSER SMOKE: FAIL — {exc}")
        return 1
    finally:
        if cdp is not None:
            cdp.close()
        if chrome is not None:
            chrome.terminate()
            try:
                chrome.wait(timeout=10)
            except subprocess.TimeoutExpired:
                chrome.kill()
        if server is not None:
            server.terminate()
            try:
                out, _ = server.communicate(timeout=10)
            except subprocess.TimeoutExpired:
                server.kill()
                out, _ = server.communicate()
            if out:
                log_lines.append("--- HBuilderX tail ---")
                log_lines.append(out[-3000:])
        shutil.rmtree(profile, ignore_errors=True)
        LOG_PATH.write_text("\n".join(log_lines) + "\n", encoding="utf-8")
        print(f"日志: {LOG_PATH}")


if __name__ == "__main__":
    raise SystemExit(run())
