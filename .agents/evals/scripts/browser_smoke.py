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
BASE_URL = "http://localhost:5173"
FEEDBACK_URL = BASE_URL + "/#/pages/demo/feedback/feedback"
COMPONENT_URL = BASE_URL + "/#/pages/demo/component/component"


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
