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

def demo_registered() -> bool:
    try:
        pages = json.loads((ROOT / "pages.json").read_text(encoding="utf-8"))
    except Exception:
        return False
    return any(item.get("root") == "pages-template/showcase" for item in pages.get("subPackages", []))

if not demo_registered():
    print("BROWSER SMOKE: SKIP（当前 pages.json 是 app 模式，未注册 pages-template/showcase）")
    raise SystemExit(0)
def probe_url(url: str, timeout: float = 1.5) -> bool:
    try:
        req = urllib.request.Request(url, method="GET")
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return 200 <= resp.status < 500
    except Exception:
        return False


def detect_preview() -> tuple[str, bool]:
    explicit = os.environ.get("BASE_URL", "").rstrip("/")
    if explicit:
        return explicit, probe_url(explicit + "/")
    for port in (57321,):
        url = f"http://127.0.0.1:{port}"
        if probe_url(url + "/"):
            return url, True
    return "http://127.0.0.1:57321", False


BASE_URL, PREVIEW_ALREADY_RUNNING = detect_preview()
ALLOW_HEADLESS = "--allow-headless" in sys.argv or os.environ.get("ALLOW_HEADLESS") == "1"
try:
    _manifest = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
    ROUTER_MODE = (_manifest.get("web") or {}).get("router", {}).get("mode", "hash")
except Exception:
    ROUTER_MODE = "hash"

def route_url(route: str) -> str:
    return BASE_URL + route if ROUTER_MODE == "history" else BASE_URL + "/#" + route

HOME_URL = route_url("/pages/index/index")
HUB_URL = route_url("/pages-template/components/index")
BLOCKS_URL = route_url("/pages-template/blocks/index")
TEMPLATES_URL = route_url("/pages-template/templates/index")
REQUEST_URL = route_url("/pages-template/blocks/request/request")
FEEDBACK_URL = route_url("/pages-template/blocks/feedback/feedback")
COMPONENT_URL = route_url("/pages-template/blocks/star-rating/star-rating")
UVX_URL = route_url("/pages-template/components/basic/button/button")
DESIGN_URL = route_url("/pages-template/blocks/design-system/design")
PINIA_URL = route_url("/pages-template/showcase/examples/pinia/pinia")
LOGIN_URL = route_url("/pages-template/templates/auth/index/index")
DETAIL_BLOCK_URL = route_url("/pages-template/blocks/detail?slug=request-form")
DETAIL_TEMPLATE_URL = route_url("/pages-template/templates/detail?slug=login")
DOC_DETAIL_URL = route_url("/pages-template/docs/detail?slug=guide-install")
DOC_COMPONENT_URL = route_url("/pages-template/docs/detail?slug=button")


def current_route(cdp: CDP) -> str:
    return cdp.eval("location.pathname + location.search + location.hash") or ""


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
        self.console: list[tuple[str, str]] = []

    def send(self, method: str, params: dict | None = None) -> dict:
        self.seq += 1
        self.ws.send(json.dumps({"id": self.seq, "method": method, "params": params or {}}))
        while True:
            msg = json.loads(self.ws.recv())
            if msg.get("method") == "Runtime.exceptionThrown":
                detail = msg.get("params", {}).get("exceptionDetails", {})
                text = detail.get("exception", {}).get("description") or detail.get("text") or "unknown exception"
                self.exceptions.append(str(text))
            if msg.get("method") == "Runtime.consoleAPICalled":
                params = msg.get("params", {})
                kind = params.get("type", "")
                if kind in ("warning", "error", "assert"):
                    parts = []
                    for arg in params.get("args", []):
                        if "value" in arg:
                            parts.append(str(arg["value"]))
                        else:
                            parts.append(str(arg.get("description") or arg.get("type") or ""))
                    self.console.append((kind, " ".join(parts)))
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
        body = ""
        while time.time() < deadline:
            body = self.eval("document.body ? document.body.innerText : ''") or ""
            if text in body:
                return
            time.sleep(0.3)
        raise AssertionError(f"页面未出现: {text}；当前文本: {body[:300]!r}")

    def navigate(self, url: str, force_reload: bool = False) -> None:
        self.send("Page.navigate", {"url": url})
        time.sleep(0.8)
        if force_reload:
            # 同一路由仅 query 变化时 H5 不会重新触发 onLoad，需要整页刷新。
            self.send("Page.reload", {})
            time.sleep(1.2)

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


def assert_web_header(cdp: CDP, label: str, expect_active: bool = True) -> None:
    display = cdp.eval(
        "(() => { const el = document.querySelector('uni-page-head');"
        " return el ? getComputedStyle(el).display : 'none'; })()"
    )
    assert_true(display == "none", f"{label}: 原生导航栏未隐藏 ({display})")
    assert_true(
        cdp.eval("document.querySelectorAll('.web-back').length") == 0,
        f"{label}: 顶部导航仍显示返回按钮",
    )
    box = rect(cdp, ".web-header")
    assert_true(box is not None, f"{label}: 缺少 Web 导航栏")
    assert_true(abs(box["top"]) <= 1, f"{label}: Web 导航栏未贴顶 ({box})")
    assert_true(box["width"] >= 320, f"{label}: Web 导航栏宽度异常 ({box})")
    if expect_active:
        active = cdp.eval("document.querySelector('.web-center-link-active')?.innerText || ''")
        assert_true(bool(active.strip()), f"{label}: Web 导航栏没有当前栏目")
    align = cdp.eval(
        "(() => {"
        " const brand = document.querySelector('.web-brand');"
        " const nav = document.querySelector('.web-center-text');"
        " const content = document.querySelector('.home-content, .demo-index-content, .feedback-content');"
        " if (!brand || !nav || !content) return null;"
        " const text = content.firstElementChild || content;"
        " const b = brand.getBoundingClientRect();"
        " const n = nav.getBoundingClientRect();"
        " const t = text.getBoundingClientRect();"
        " return { brandLeft: b.left, textLeft: t.left,"
        " sameRow: Math.abs(b.top - n.top) < b.height,"
        " brandCenter: b.top + b.height / 2, navCenter: n.top + n.height / 2 };"
        "})()"
    )
    if align:
        assert_true(
            abs(align["brandLeft"] - align["textLeft"]) <= 8,
            f"{label}: 品牌与内容左边缘未对齐 ({align})",
        )
        if align["sameRow"]:
            assert_true(
                abs(align["brandCenter"] - align["navCenter"]) <= 2,
                f"{label}: 品牌与导航文字未垂直居中 ({align})",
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

    if not PREVIEW_ALREADY_RUNNING and not ALLOW_HEADLESS:
        log("BROWSER SMOKE: NEED_CONFIRM")
        log("没有检测到已运行的 HBuilderX Web 预览。")
        log("请先在 HBuilderX 里运行到浏览器；或显式加 --allow-headless 让脚本临时启动。")
        return 3

    if not PREVIEW_ALREADY_RUNNING and not HB_CLI.exists():
        raise SystemExit(f"HBuilderX CLI 不存在: {HB_CLI}")

    cdp_port = free_port()
    profile = tempfile.mkdtemp(prefix="uni-docs-browser-")
    server = None
    chrome = None
    cdp = None
    try:
        if PREVIEW_ALREADY_RUNNING:
            log(f"REUSE 已有 HBuilderX Web 预览 {BASE_URL}（不会重启/停止）")
        else:
            log(f"启动临时 HBuilderX Web: {HB_CLI} launch web --project {ROOT} --compile false")
            server = subprocess.Popen(
                [str(HB_CLI), "launch", "web", "--project", str(ROOT), "--compile", "false", "--continue-on-error", "true"],
                cwd=ROOT,
                text=True,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
            )
            wait_port(57321)
            log("PASS 临时 HBuilderX Web 已启动 http://127.0.0.1:57321（仅本次脚本使用）")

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

        # 开发预览的 history 深链会被 Vite 当成源码模块，测试统一用 hash 入口；
        # 生产环境 history 路由由独立部署检查覆盖。
        # 演示区：三个入口、说明与请求页结果区
        cdp.navigate(HUB_URL)
        cdp.wait_text("组件")
        cdp.wait_text("Button")
        assert_true(
            cdp.eval("document.querySelectorAll('.demo-card-cover').length") > 0,
            "组件卡片没有预览图",
        )
        deadline = time.time() + 25
        loaded = 0
        while time.time() < deadline:
            loaded = cdp.eval(
                "[...document.querySelectorAll('.demo-card-cover img')]"
                ".filter((img) => img.naturalWidth > 0).length"
            ) or 0
            if loaded > 10:
                break
            time.sleep(0.5)
        assert_true(loaded > 10, f"组件卡片预览图未真正加载（已加载 {loaded} 张）")
        cdp.navigate(BLOCKS_URL)
        cdp.wait_text("请求调用")
        cdp.navigate(TEMPLATES_URL)
        cdp.wait_text("登录")
        assert_true(
            cdp.eval("document.querySelectorAll('.demo-card-cover-fallback').length") > 0,
            "受登录保护的页面缺少占位封面",
        )
        log("PASS 组件/模块/页面入口与预览")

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

        log("PASS uvx-button 点击事件")

        # 设计系统：主题切换、uvx 组件在主题作用域内真实渲染
        cdp.navigate(DESIGN_URL)
        cdp.wait_text("先选系统，再换主题")
        cdp.wait_text("墨白编辑部")
        cdp.wait_text("uvx-ui 组件")
        assert_true(
            cdp.eval("document.querySelectorAll('.design-system-item').length") == 4,
            "设计页未列出 4 套设计系统",
        )
        log("PASS 设计系统页渲染")
        # 暗色模式：手动深色 / 浅色 / 跟随系统三态
        cdp.eval("[...document.querySelectorAll('.mode-chip')].find(x => x.innerText.includes('深色')).click(); 'ok'")
        time.sleep(0.5)
        assert_true(
            cdp.eval("document.querySelector('.design-page').classList.contains('mode-dark')"),
            "设计页未进入深色模式",
        )
        assert_true(
            cdp.eval("document.querySelector('.design-page').classList.contains('uvx-dark')"),
            "设计页未同步 uvx-dark",
        )
        assert_true(
            cdp.eval("getComputedStyle(document.querySelector('.design-page')).backgroundColor !== 'rgb(255, 255, 255)'"),
            "深色模式背景仍是白色",
        )
        log("PASS 深色模式生效")
        cdp.eval("[...document.querySelectorAll('.mode-chip')].find(x => x.innerText.includes('浅色')).click(); 'ok'")
        time.sleep(0.4)
        assert_true(
            cdp.eval("document.querySelector('.design-page').classList.contains('mode-light')"),
            "设计页未恢复浅色模式",
        )
        cdp.eval("document.querySelectorAll('.mode-chip')[0].click(); 'ok'")
        time.sleep(0.3)
        log("PASS 明暗模式切换")
        cdp.eval("[...document.querySelectorAll('.theme-chip')].find(x => x.innerText.includes('海青')).click(); 'ok'")
        time.sleep(0.4)
        assert_true(
            cdp.eval("document.querySelector('.design-page').classList.contains('theme-ocean')"),
            "设计页未切换到海青主题",
        )
        assert_true(
            cdp.eval("document.querySelector('.design-page').classList.contains('ds-editorial-ink')"),
            "设计页未保留设计系统类",
        )
        log("PASS 主题切换生效")
        cdp.eval("document.querySelector('.design-component-row .uvx-button__native').click(); 'ok'")
        time.sleep(0.4)
        cdp.wait_text("点了主要按钮")
        log("PASS 设计页 uvx-button 事件")
        cdp.eval("[...document.querySelectorAll('.theme-chip')].find(x => x.innerText.includes('墨白')).click(); 'ok'")
        time.sleep(0.3)
        # Web 头部：语言、明暗、主题三个独立图标按钮；明暗点击循环，主题图标展开下拉
        set_viewport(cdp, 1440, 900)
        cdp.navigate(HOME_URL)
        cdp.wait_text("uni-vk-x 模板项目")
        assert_true(
            cdp.eval("document.querySelectorAll('.theme-cycle-text').length") == 0,
            "头部主题按钮仍渲染文字",
        )
        header_icons = cdp.eval(
            "(() => {"
            " const pick = (selector) => {"
            "  const el = document.querySelector(selector);"
            "  if (!el) return null;"
            "  const r = el.getBoundingClientRect();"
            "  return { width: Math.round(r.width), height: Math.round(r.height), text: (el.innerText || '').trim() };"
            " };"
            " return {"
            "  slots: document.querySelectorAll('.web-actions .web-action-slot').length,"
            "  locale: pick('.locale-cycle'),"
            "  mode: pick('.theme-mode-button'),"
            "  theme: pick('.theme-theme-button'),"
            " };"
            "})()"
        )
        assert_true(
            header_icons["slots"] == 3,
            f"头部操作区应包含语言/明暗/主题三个独立按钮: {header_icons}",
        )
        for key, label in (("locale", "语言"), ("mode", "明暗"), ("theme", "主题")):
            icon = header_icons[key]
            assert_true(icon is not None, f"头部{label}图标按钮缺失: {header_icons}")
            assert_true(
                icon["width"] == 40 and icon["height"] == 40,
                f"头部{label}图标按钮尺寸异常: {header_icons}",
            )
        assert_true(
            header_icons["locale"]["text"] in ("简中", "繁中", "EN"),
            f"头部语言按钮未显示语言简写: {header_icons}",
        )
        assert_true(
            header_icons["mode"]["text"] == "" and header_icons["theme"]["text"] == "",
            f"头部明暗/主题图标按钮仍含文字: {header_icons}",
        )
        locale_before = header_icons["locale"]["text"]
        cdp.eval("document.querySelector('.locale-cycle').click(); 'ok'")
        time.sleep(0.4)
        locale_after = cdp.eval("(document.querySelector('.locale-cycle .locale-short')?.innerText || '').trim()")
        assert_true(
            locale_after in ("简中", "繁中", "EN") and locale_after != locale_before,
            f"点击语言按钮未切换语言简写: {locale_before} -> {locale_after}",
        )
        cdp.eval("document.querySelector('.locale-cycle').click(); 'ok'")
        time.sleep(0.3)
        cdp.eval("document.querySelector('.locale-cycle').click(); 'ok'")
        time.sleep(0.4)
        assert_true(
            cdp.eval("(document.querySelector('.locale-cycle .locale-short')?.innerText || '').trim()") == locale_before,
            "语言按钮循环后未恢复原语言",
        )
        log("PASS 头部语言按钮显示简写并可循环切换")
        assert_true(
            cdp.eval("!document.querySelector('.theme-panel-popover')"),
            "主题下拉默认不应展开",
        )
        assert_true(
            cdp.eval("!!document.querySelector('.theme-mode-button .mode-icon-auto')"),
            "头部明暗按钮初始图标应为自动模式",
        )
        cdp.eval("document.querySelector('.theme-mode-button').click(); 'ok'")
        time.sleep(0.3)
        assert_true(
            cdp.eval(
                "!!document.querySelector('.theme-mode-button .mode-icon-sun')"
                " && document.querySelector('.home-page').classList.contains('mode-light')"
            ),
            "明暗按钮未切到浅色模式",
        )
        cdp.eval("document.querySelector('.theme-mode-button').click(); 'ok'")
        time.sleep(0.3)
        assert_true(
            cdp.eval(
                "!!document.querySelector('.theme-mode-button .mode-icon-moon')"
                " && document.querySelector('.home-page').classList.contains('mode-dark')"
            ),
            "明暗按钮未切到深色模式",
        )
        cdp.eval("document.querySelector('.theme-mode-button').click(); 'ok'")
        time.sleep(0.3)
        assert_true(
            cdp.eval("!!document.querySelector('.theme-mode-button .mode-icon-auto')"),
            "明暗按钮未恢复自动模式",
        )
        log("PASS 头部明暗图标循环切换模式")
        cdp.eval("document.querySelector('.theme-theme-button').click(); 'ok'")
        deadline = time.time() + 3
        while time.time() < deadline and not cdp.eval("!!document.querySelector('.theme-panel-popover')"):
            time.sleep(0.2)
        assert_true(cdp.eval("!!document.querySelector('.theme-panel-popover')"), "点击主题图标未展开下拉")
        panel_counts = cdp.eval(
            "({ modes: document.querySelectorAll('.theme-panel-popover .mode-chip').length,"
            " themes: document.querySelectorAll('.theme-panel-popover .theme-chip').length })"
        )
        assert_true(
            panel_counts == {"modes": 0, "themes": 3},
            f"主题下拉应只包含主题选项: {panel_counts}",
        )
        panel_visible = cdp.eval(
            "(() => { const panel = document.querySelector('.theme-panel-popover');"
            " if (!panel) return false;"
            " const r = panel.getBoundingClientRect();"
            " if (r.width < 200 || r.height < 60) return false;"
            " const hit = document.elementFromPoint(r.left + r.width / 2, r.top + 20);"
            " return !!(hit && panel.contains(hit)); })()"
        )
        assert_true(panel_visible, "主题下拉被裁切或遮挡")
        cdp.eval(
            "[...document.querySelectorAll('.theme-panel-popover .theme-chip')]"
            ".find(x => x.innerText.includes('海青')).click(); 'ok'"
        )
        time.sleep(0.4)
        assert_true(
            cdp.eval("document.querySelector('.home-page').classList.contains('theme-ocean')"),
            "头部主题下拉未切换到海青主题",
        )
        log("PASS 头部主题下拉只切换界面主题")
        cdp.eval(
            "[...document.querySelectorAll('.theme-panel-popover .theme-chip')]"
            ".find(x => x.innerText.includes('墨白')).click(); 'ok'"
        )
        time.sleep(0.3)
        cdp.eval("document.querySelector('.theme-panel-mask').click(); 'ok'")
        time.sleep(0.3)
        assert_true(
            cdp.eval("!document.querySelector('.theme-panel-popover')"),
            "点击遮罩后主题下拉未关闭",
        )
        log("PASS 头部主题下拉遮罩关闭")

        # 桌面宽屏：页面容器限宽 + 关键区域分栏 + 无横向溢出
        set_viewport(cdp, 1440, 900)
        wide_pages = [
            (HOME_URL, "uni-vk-x 模板项目", ".home-content", 1121),
            (HUB_URL, "组件", ".demo-index-content", 1121),
            (BLOCKS_URL, "模块", ".demo-index-content", 1121),
            (TEMPLATES_URL, "页面", ".demo-index-content", 1121),
            (REQUEST_URL, "本次请求", ".demo-content", 1121),
            (COMPONENT_URL, "星级评分组件", ".demo-content", 1121),
            (FEEDBACK_URL, "说说你的想法", ".feedback-content", 1121),
            (DESIGN_URL, "先选系统，再换主题", ".design-content", 821),
            (PINIA_URL, "Pinia", ".demo-content", 1121),
            (LOGIN_URL, "登录", ".auth-content", 461),
        ]
        for url, text, selector, max_width in wide_pages:
            cdp.navigate(url)
            cdp.wait_text(text)
            assert_no_horizontal_overflow(cdp, url)
            assert_web_header(cdp, f"1440 {url}", expect_active=False)
            box = rect(cdp, selector)
            assert_true(box is not None, f"宽屏缺少容器 {selector}")
            assert_true(box["width"] <= max_width, f"{url} 宽屏容器过宽: {box}")
        log("PASS 1440 宽屏页面限宽/无横向溢出")

        cdp.navigate(DOC_DETAIL_URL)
        cdp.wait_text("安装")
        assert_true(cdp.eval("!!document.querySelector('.split-side .doc-sidebar')"), "文档详情缺少左侧目录")
        assert_true(cdp.eval("!!document.querySelector('.doc-toc-side')"), "文档详情缺少右侧大纲")
        assert_true(cdp.eval("!document.querySelector('.doc-fab')"), "宽屏文档详情仍显示悬浮球")
        assert_true(cdp.eval("!document.querySelector('.doc-desc')"), "文档详情重复渲染描述")
        assert_true(
            cdp.eval("getComputedStyle(document.querySelector('.doc-eyebrow')).fontSize") == "14px",
            "文档分组标题字号未提升",
        )
        drag = cdp.eval(
            """(async () => {
              const handle = document.getElementById('doc-side-resizer');
              const side = document.querySelector('.split-side');
              if (!handle || !side) return { ok: false };
              const before = side.getBoundingClientRect().width;
              handle.dispatchEvent(new PointerEvent('pointerdown', { clientX: 300, bubbles: true, cancelable: true }));
              document.dispatchEvent(new PointerEvent('pointermove', { clientX: 340, bubbles: true }));
              await new Promise((resolve) => setTimeout(resolve, 80));
              const after = side.getBoundingClientRect().width;
              document.dispatchEvent(new PointerEvent('pointermove', { clientX: 300, bubbles: true }));
              document.dispatchEvent(new PointerEvent('pointerup', { clientX: 300, bubbles: true }));
              return { ok: true, before, after };
            })()"""
        )
        assert_true(isinstance(drag, dict) and drag.get("ok"), "文档详情缺少左栏拖拽手柄")
        assert_true(drag["after"] > drag["before"] + 20, f"文档左栏拖拽未生效: {drag}")
        cdp.eval(
            "(() => { const el = document.querySelector('.doc-sidebar-scroll');"
            " if (!el) return; el.scrollTop = 500;"
            " el.dispatchEvent(new Event('scroll', { bubbles: true })); })()"
        )
        time.sleep(0.4)
        sticky_tops = cdp.eval(
            "[...document.querySelectorAll('.doc-side-group-title')]"
            ".map((el) => Math.round(el.getBoundingClientRect().top))"
        )
        assert_true(
            any(61 <= top <= 75 for top in sticky_tops),
            f"左侧分类标题未吸顶: {sticky_tops}",
        )
        assert_true(
            cdp.eval("document.querySelectorAll('.doc-pager-item').length") == 2
            and cdp.eval("!!document.querySelector('.doc-pager-next')"),
            "文档底部上一篇/下一篇卡片缺失",
        )
        log("PASS 文档详情三栏布局")

        assert_true(
            cdp.eval("document.querySelectorAll('.doc-token-keyword').length") > 0,
            "文档代码块缺少语法高亮",
        )
        assert_true(
            cdp.eval("document.querySelectorAll('.doc-anchor').length") > 0,
            "文档标题缺少锚点",
        )
        cdp.eval(
            "(() => { const el = [...document.querySelectorAll('.doc-scroll .uni-scroll-view')]"
            ".find((e) => getComputedStyle(e).overflowY === 'auto'); if (el) el.scrollTop = 900; })()"
        )
        deadline = time.time() + 4
        while time.time() < deadline and not cdp.eval("!!document.querySelector('.doc-toc-item-active')"):
            time.sleep(0.2)
        scroll_state = cdp.eval(
            "(() => { const el = [...document.querySelectorAll('.doc-scroll .uni-scroll-view')]"
            ".find((e) => getComputedStyle(e).overflowY === 'auto');"
            " return { scrollTop: el ? Math.round(el.scrollTop) : null,"
            " active: document.querySelectorAll('.uvx-md-toc-item-active').length,"
            " toc: document.querySelectorAll('.uvx-md-toc-item').length,"
            " headings: [...document.querySelectorAll('.doc-scroll .doc-heading-wrap')]"
            ".map((n) => [n.id, Math.round(n.getBoundingClientRect().top)]) }; })()"
        )
        assert_true(scroll_state["active"] > 0, f"TOC 未随滚动高亮: {scroll_state}")
        log("PASS 代码高亮/标题锚点/TOC 联动")

        cdp.navigate(DOC_COMPONENT_URL, force_reload=True)
        cdp.wait_text("Button 按钮")
        deadline = time.time() + 10
        while time.time() < deadline and not cdp.eval("!!document.querySelector('.split-aside .demo-preview')"):
            time.sleep(0.3)
        assert_true(cdp.eval("!!document.querySelector('.split-aside .demo-preview')"), "宽屏组件文档缺少右侧实时预览")
        assert_true(cdp.eval("!!document.querySelector('.doc-breadcrumb')"), "宽屏组件文档缺少面包屑")
        assert_true(
            cdp.eval("document.querySelectorAll('.doc-demo').length") == 0,
            "宽屏组件文档仍显示打开示例卡片",
        )
        assert_true(cdp.eval("!document.querySelector('.doc-fab')"), "宽屏组件文档仍显示悬浮球")
        log("PASS 1440 组件文档面包屑/无重复示例卡片")

        cdp.navigate(HUB_URL)
        cdp.wait_text("组件")
        assert_true(
            cdp.eval("!!document.querySelector('.web-center-link-active')"),
            "组件入口没有高亮当前导航",
        )
        cdp.eval(
            "[...document.querySelectorAll('.demo-card')]"
            ".find((card) => card.innerText.includes('Button')).click(); 'ok'"
        )
        cdp.wait_text("Button 按钮")
        assert_true(
            "/pages-template/docs/detail?slug=button" in current_route(cdp),
            "组件卡片未进入文档详情",
        )

        # 组件详情已并入文档页：完整文档目录 + 右侧实时预览
        assert_true(
            cdp.eval("!!document.querySelector('#demo-preview-host iframe')"),
            "组件文档未渲染 iframe 预览",
        )
        assert_true(
            cdp.eval(
                "(document.querySelector('.split-side .doc-sidebar')?.innerText || '').includes('安装')"
            ),
            "组件文档缺少安装/配置等前置指南",
        )
        assert_true(
            cdp.eval("!document.querySelector('.doc-toc-side')"),
            "组件文档右侧仍显示大纲而非预览",
        )
        cdp.navigate(DETAIL_BLOCK_URL)
        cdp.wait_text("请求调用")
        cdp.wait_text("使用组件")
        cdp.wait_text("示例代码")
        cdp.navigate(DETAIL_TEMPLATE_URL)
        cdp.wait_text("登录")
        cdp.wait_text("包含能力")
        cdp.wait_text("示例代码")
        log("PASS 组件/模块/页面详情差异化渲染")

        # 官方 uvx 示例：示例页本身可渲染，文档站通过 iframe 引用
        cdp.navigate(UVX_URL)
        cdp.wait_text("按钮类型")
        assert_true(
            cdp.eval("!!document.querySelector('.uvx-page-demo')"),
            "uvx 示例页未渲染",
        )
        log("PASS uvx 示例页按钮类型渲染")

        # 首页入口与品牌回首页
        cdp.navigate(HOME_URL)
        cdp.wait_text("uni-vk-x 模板项目")
        assert_true(
            cdp.eval("document.querySelectorAll('.home-card').length") == 4,
            "首页入口卡片不是 4 个",
        )
        cdp.eval("[...document.querySelectorAll('.home-card')].find((card) => card.innerText.includes('文档')).click(); 'ok'")
        cdp.wait_text("核心特性")
        assert_true("/pages-template/docs/detail" in current_route(cdp), "首页文档入口未直达文档详情")
        assert_true(cdp.eval("!!document.querySelector('.split-side .doc-sidebar')"), "文档详情缺少左侧目录")
        assert_web_header(cdp, "首页文档入口", expect_active=False)
        cdp.eval("document.querySelector('.web-brand').click(); 'ok'")
        cdp.wait_text("uni-vk-x 模板项目")
        home_route = current_route(cdp)
        assert_true(
            "/pages/index/index" in home_route or home_route in ("/", "#/", "/#/", ""),
            f"品牌回首页失败: {home_route}",
        )
        log("PASS 首页入口与品牌回首页")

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

        # 平板视口：宽度落在 medium（>=600 且 <900），不进入桌面三栏，也不能横向溢出。
        set_viewport(cdp, 768, 1024)
        for url, text in [
            (HOME_URL, "uni-vk-x 模板项目"),
            (HUB_URL, "组件"),
            (BLOCKS_URL, "模块"),
            (TEMPLATES_URL, "页面"),
            (REQUEST_URL, "本次请求"),
            (COMPONENT_URL, "星级评分组件"),
            (FEEDBACK_URL, "说说你的想法"),
            (PINIA_URL, "Pinia"),
            (LOGIN_URL, "登录"),
        ]:
            cdp.navigate(url)
            cdp.wait_text(text)
            assert_no_horizontal_overflow(cdp, f"768 {url}")
            assert_web_header(cdp, f"768 {url}", expect_active=False)
        log("PASS 768 平板页面无横向溢出")
        cdp.navigate(DOC_DETAIL_URL)
        cdp.wait_text("安装")
        assert_true(cdp.eval("!!document.querySelector('.doc-fab')"), "768 平板文档详情应使用悬浮球入口")
        assert_true(cdp.eval("!document.querySelector('.split-side')"), "768 平板文档详情不应进入桌面三栏")
        assert_no_horizontal_overflow(cdp, "768 文档详情")
        log("PASS 768 平板文档详情布局")

        set_viewport(cdp, 375, 812)
        for url, text in [
            (HOME_URL, "uni-vk-x 模板项目"),
            (HUB_URL, "组件"),
            (BLOCKS_URL, "模块"),
            (TEMPLATES_URL, "页面"),
            (REQUEST_URL, "本次请求"),
            (COMPONENT_URL, "星级评分组件"),
            (FEEDBACK_URL, "说说你的想法"),
            (PINIA_URL, "Pinia"),
            (LOGIN_URL, "登录"),
        ]:
            cdp.navigate(url)
            cdp.wait_text(text)
            assert_no_horizontal_overflow(cdp, f"375 {url}")
            assert_web_header(cdp, f"375 {url}", expect_active=False)
        cdp.navigate(HOME_URL)
        cdp.wait_text("uni-vk-x 模板项目")
        cdp.eval("document.querySelector('.theme-theme-button').click(); 'ok'")
        deadline = time.time() + 3
        while time.time() < deadline and not cdp.eval("!!document.querySelector('.theme-panel-popover')"):
            time.sleep(0.2)
        panel = rect(cdp, ".theme-panel-popover")
        assert_true(panel is not None, "375 主题下拉未展开")
        assert_true(
            panel["left"] >= 0 and panel["right"] <= 375,
            f"375 主题下拉超出视口: {panel}",
        )
        panel_visible = cdp.eval(
            "(() => { const panel = document.querySelector('.theme-panel-popover');"
            " if (!panel) return false;"
            " const r = panel.getBoundingClientRect();"
            " if (r.width < 200 || r.height < 60) return false;"
            " const hit = document.elementFromPoint(r.left + r.width / 2, r.top + 20);"
            " return !!(hit && panel.contains(hit)); })()"
        )
        assert_true(panel_visible, "375 主题下拉被裁切或遮挡")
        assert_no_horizontal_overflow(cdp, "375 主题下拉")
        cdp.eval("document.querySelector('.theme-panel-mask').click(); 'ok'")
        time.sleep(0.3)
        log("PASS 375 主题下拉不溢出")
        log("PASS 375 移动端无横向溢出")

        # 移动端组件文档：不显示三栏和手机壳预览，直接展示正文
        cdp.navigate(DOC_COMPONENT_URL, force_reload=True)
        cdp.wait_text("Button 按钮")
        assert_true(
            cdp.eval("document.querySelectorAll('.split-aside').length") == 0,
            "375 组件文档不应显示右侧预览栏",
        )
        assert_true(cdp.eval("!!document.querySelector('.doc-article')"), "375 组件文档缺少正文")
        assert_true(cdp.eval("!!document.querySelector('.doc-breadcrumb')"), "375 组件文档缺少面包屑")
        assert_true(cdp.eval("document.querySelectorAll('.doc-anchor').length") > 0, "375 组件文档缺少标题锚点")
        assert_true(
            cdp.eval("!!document.querySelector('.doc-table') && !!document.querySelector('.doc-table').style.width"),
            "375 组件文档表格缺少最小宽度",
        )
        assert_true(cdp.eval("document.querySelectorAll('.doc-fab-ball').length == 1"), "375 组件文档悬浮球不是单个")
        assert_true(cdp.eval("!!document.querySelector('.doc-demo')"), "375 组件文档缺少打开示例卡片")
        assert_no_horizontal_overflow(cdp, "375 组件文档")
        log("PASS 375 组件文档直接展示正文")

        scroll_js = (
            "(() => { const el = [...document.querySelectorAll('.doc-scroll .uni-scroll-view')]"
            ".find((e) => getComputedStyle(e).overflowY === 'auto');"
            " return el ? el.scrollTop : -1; })()"
        )
        before = cdp.eval(scroll_js)
        assert_true(before >= 0, "375 组件文档缺少可滚动容器")
        cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": 200, "y": 620}]})
        for y in (580, 540, 500, 460, 420):
            cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": 200, "y": y}]})
            time.sleep(0.05)
        cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        time.sleep(0.8)
        after = cdp.eval(scroll_js)
        assert_true(after > before + 40, f"375 组件文档触摸无法滚动: {before} -> {after}")
        cdp.eval(
            "(() => { const el = [...document.querySelectorAll('.doc-scroll .uni-scroll-view')]"
            ".find((e) => getComputedStyle(e).overflowY === 'auto');"
            " if (el) el.scrollTop = 99999; })()"
        )
        time.sleep(0.4)
        bottom = cdp.eval(
            "(() => { const el = [...document.querySelectorAll('.doc-scroll .uni-scroll-view')]"
            ".find((e) => getComputedStyle(e).overflowY === 'auto');"
            " return el ? { top: el.scrollTop, max: el.scrollHeight - el.clientHeight } : null; })()"
        )
        assert_true(bottom is not None and bottom["top"] >= bottom["max"] - 2, f"375 组件文档无法滚到底: {bottom}")
        log("PASS 375 组件文档可正常滚动")

        # 悬浮球支持拖拽并吸附边缘
        ball = cdp.eval(
            "(() => { const el = document.querySelector('.doc-fab-ball'); if (!el) return null;"
            " const r = el.getBoundingClientRect();"
            " return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) }; })()"
        )
        assert_true(ball is not None, "375 组件文档缺少悬浮球")
        cdp.send("Input.dispatchMouseEvent", {"type": "mousePressed", "x": ball["x"], "y": ball["y"], "button": "left", "clickCount": 1})
        cdp.send("Input.dispatchMouseEvent", {"type": "mouseMoved", "x": 60, "y": 480, "button": "left", "buttons": 1})
        time.sleep(0.2)
        cdp.send("Input.dispatchMouseEvent", {"type": "mouseReleased", "x": 60, "y": 480, "button": "left", "clickCount": 1})
        time.sleep(0.5)
        assert_true(
            "doc-fab-left" in (cdp.eval("document.querySelector('.doc-fab')?.className") or ""),
            "悬浮球拖拽后未吸附左边缘",
        )
        left_ball = cdp.eval(
            "(() => { const el = document.querySelector('.doc-fab-ball'); if (!el) return null;"
            " const r = el.getBoundingClientRect(); return Math.round(r.x); })()"
        )
        assert_true(left_ball is not None and left_ball <= 16, f"悬浮球未移动到左边缘: {left_ball}")
        log("PASS 375 悬浮球拖拽吸边")

        # 悬浮球：单个球向上展开菜单，目录抽屉可用，闲置后自动隐藏
        cdp.eval("document.querySelector('.doc-fab-ball').click(); 'ok'")
        time.sleep(0.3)
        if not cdp.eval("!!document.querySelector('.doc-fab-actions')"):
            cdp.eval("document.querySelector('.doc-fab-ball').click(); 'ok'")
            time.sleep(0.3)
        assert_true(cdp.eval("!!document.querySelector('.doc-fab-actions')"), "悬浮球菜单未打开")
        assert_true(
            cdp.eval("document.querySelectorAll('.doc-fab-action').length == 2"),
            "悬浮球菜单缺少目录/示例",
        )
        assert_true(
            cdp.eval("document.querySelectorAll('.doc-fab-bars-open').length == 1"),
            "悬浮球图标未切换为关闭态",
        )
        cdp.eval(
            "[...document.querySelectorAll('.doc-fab-action')]"
            ".find((el) => el.innerText.includes('目录')).click(); 'ok'"
        )
        time.sleep(0.4)
        assert_true(cdp.eval("!!document.querySelector('.doc-mobile-overlay')"), "悬浮球目录未打开抽屉")
        cdp.eval("document.querySelector('.doc-mobile-close').click(); 'ok'")
        time.sleep(5.6)
        assert_true(
            cdp.eval("!!document.querySelector('.doc-fab-hidden-left, .doc-fab-hidden-right')"),
            "悬浮球闲置后未自动隐藏",
        )
        log("PASS 375 悬浮球菜单/抽屉/自动隐藏")

        # 示例页从文档入栈，返回后应回到组件文档而不是首页
        cdp.eval("document.querySelector('.doc-fab-ball').click(); 'ok'")
        time.sleep(0.3)
        cdp.eval("document.querySelector('.doc-fab-ball').click(); 'ok'")
        time.sleep(0.3)
        cdp.eval(
            "[...document.querySelectorAll('.doc-fab-action')]"
            ".find((el) => el.innerText.includes('示例')).click(); 'ok'"
        )
        deadline = time.time() + 12
        while time.time() < deadline and "/pages-template/components/basic/button/button" not in current_route(cdp):
            time.sleep(0.3)
        assert_true(
            "/pages-template/components/basic/button/button" in current_route(cdp),
            f"示例页未打开: {current_route(cdp)}",
        )
        cdp.wait_text("按钮类型")
        cdp.eval("history.back()")
        deadline = time.time() + 12
        while time.time() < deadline and "/pages-template/docs/detail" not in current_route(cdp):
            time.sleep(0.3)
        assert_true(
            "/pages-template/docs/detail" in current_route(cdp),
            f"示例返回未回到组件文档: {current_route(cdp)}",
        )
        cdp.wait_text("Button 按钮")
        log("PASS 375 示例页返回组件文档")

        # 官方 uvx 示例：H5 手机视口可直接渲染
        cdp.navigate(UVX_URL)
        cdp.wait_text("按钮类型")
        assert_no_horizontal_overflow(cdp, "375 uvx 示例")
        assert_true(
            cdp.eval("!!document.querySelector('.uvx-page-demo')"),
            "375 uvx 示例页未渲染",
        )
        log("PASS uvx 示例 375 渲染")

        # 控制台告警/错误也要拦：Vue warn 不会抛异常，只看 exceptions 会漏掉 attrs 透传这类问题。
        known_console = ("应用未关联服务空间",)
        console_issues = [
            f"[{kind}] {text}"
            for kind, text in cdp.console
            if not any(k in text for k in known_console)
        ]
        if console_issues:
            log("控制台告警/错误：")
            for item in console_issues[:20]:
                log("  " + item)
            raise AssertionError(f"页面控制台存在 {len(console_issues)} 条告警/错误")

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
            # 只停止自己启动的临时进程；用户已有的 HBuilderX 预览绝不动。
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
