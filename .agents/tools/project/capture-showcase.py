#!/usr/bin/env python3
"""生成演示卡片的静态预览图。

前提：HBuilderX Web 预览已在 http://127.0.0.1:57321 运行。
用法：python3 .agents/tools/project/capture-showcase.py [--force]
输出：static/showcase/{components,blocks,templates}/<slug>.jpg
"""
from __future__ import annotations

import base64
import json
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / '.agents/evals/scripts'))
from browser_smoke import CDP, chrome_path, free_port, get_json  # noqa: E402

BASE_URL = 'http://127.0.0.1:57321'
OUTPUT = ROOT / 'static/showcase'
VIEWPORT = {'width': 390, 'height': 844, 'deviceScaleFactor': 1, 'mobile': True}

BLOCKS = [
    ('request-form', 'pages-template/blocks/request/request'),
    ('feedback-form', 'pages-template/blocks/feedback/feedback'),
    ('star-rating', 'pages-template/blocks/star-rating/star-rating'),
    ('design-system', 'pages-template/blocks/design-system/design'),
]

TEMPLATES = [
    ('login', 'pages-template/templates/auth/index/index'),
    ('register', 'pages-template/templates/auth/register/register'),
    ('forget', 'pages-template/templates/auth/forget/forget'),
    ('close-account', 'pages-template/templates/account/closeAccount'),
]


def preview_running() -> bool:
    try:
        with urllib.request.urlopen(BASE_URL + '/', timeout=2) as resp:
            return 200 <= resp.status < 500
    except Exception:
        return False


def component_items():
    text = (ROOT / 'common/docs/catalog.js').read_text(encoding='utf-8')
    body = text.split('=', 1)[1].rsplit(';', 1)[0].strip()
    data = json.loads(body)
    return [(item['slug'], item['demo']) for item in data['components']]


def wait_ready(cdp: CDP, timeout: float = 15.0) -> str:
    deadline = time.time() + timeout
    body = ''
    while time.time() < deadline:
        body = cdp.eval("document.body.innerText") or ''
        if len(body.strip()) > 8:
            return body
        time.sleep(0.3)
    return body


def capture(cdp: CDP, route: str, target: Path) -> bool:
    url = f"{BASE_URL}/#/{route}?embed=1"
    cdp.navigate(url)
    body = wait_ready(cdp)
    time.sleep(0.8)
    shot = cdp.send('Page.captureScreenshot', {
        'format': 'jpeg',
        'quality': 72,
        'fromSurface': True,
    })
    data = shot.get('result', {}).get('data', '')
    if not data:
        print(f'  FAIL  {route}：截图返回为空')
        return False
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(base64.b64decode(data))
    label = body.strip().splitlines()[0][:36] if body.strip() else '空白'
    print(f'  OK    {target.relative_to(ROOT)}  {label}')
    return True


def main() -> int:
    if not preview_running():
        print('FAIL 未检测到 HBuilderX Web 预览 http://127.0.0.1:57321', file=sys.stderr)
        print('请先在 HBuilderX 运行到浏览器，再执行本脚本。', file=sys.stderr)
        return 2

    items = [('components', slug, route) for slug, route in component_items()]
    items += [('blocks', slug, route) for slug, route in BLOCKS]
    items += [('templates', slug, route) for slug, route in TEMPLATES]

    profile = tempfile.mkdtemp(prefix='vk-showcase-')
    chrome = None
    cdp = None
    try:
        port = free_port()
        chrome = subprocess.Popen(
            [
                chrome_path(),
                '--headless=new',
                '--disable-gpu',
                '--no-sandbox',
                f'--remote-debugging-port={port}',
                f'--user-data-dir={profile}',
                'about:blank',
            ],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        deadline = time.time() + 30
        while time.time() < deadline:
            try:
                get_json(f'http://127.0.0.1:{port}/json/version')
                break
            except Exception:
                time.sleep(0.5)
        else:
            print('FAIL Chrome CDP 未就绪', file=sys.stderr)
            return 1

        targets = get_json(f'http://127.0.0.1:{port}/json/list')
        cdp = CDP(targets[0]['webSocketDebuggerUrl'])
        cdp.send('Page.enable')
        cdp.send('Runtime.enable')
        cdp.send('Emulation.setDeviceMetricsOverride', VIEWPORT)

        failed = []
        total = len(items)
        for index, (group, slug, route) in enumerate(items, 1):
            target = OUTPUT / group / f'{slug}.jpg'
            print(f'[{index}/{total}] {group}/{slug}')
            try:
                if not capture(cdp, route, target):
                    failed.append(f'{group}/{slug}')
            except Exception as error:
                print(f'  FAIL  {route}：{error}')
                failed.append(f'{group}/{slug}')

        if failed:
            print(f'CAPTURE: FAIL（{len(failed)} 个失败）', file=sys.stderr)
            for item in failed:
                print(f'  - {item}', file=sys.stderr)
            return 1
        print(f'CAPTURE: PASS（{total} 张）')
        return 0
    finally:
        if cdp is not None:
            cdp.close()
        if chrome is not None:
            chrome.terminate()
            try:
                chrome.wait(timeout=10)
            except subprocess.TimeoutExpired:
                chrome.kill()
        shutil.rmtree(profile, ignore_errors=True)


if __name__ == '__main__':
    raise SystemExit(main())
