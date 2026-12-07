import argparse
import functools
import http.server
import io
import os
import socketserver
import threading
import time
from pathlib import Path

import av
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
OUT_DIR = ROOT / "outputs"
PREVIEW_DIR = ROOT / "outputs" / "previews"

PROPOSALS = {
    1: "propuesta_1_tecito_regalos",
    2: "propuesta_2_codigo_odoo",
    3: "propuesta_3_magia_navidad",
}

TARGET_W = 1222
TARGET_H = 100
SUPERSAMPLE = 2
FPS = 60
DURATION_SEC = 8.0
TOTAL_FRAMES = int(FPS * DURATION_SEC)  # 480 frames


class CleanHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript",
        ".mjs": "application/javascript",
        ".css": "text/css",
        ".woff2": "font/woff2",
        ".svg": "image/svg+xml",
        ".png": "image/png",
    }

    def log_message(self, format, *args):
        pass


def start_static_server(directory: Path):
    handler = functools.partial(CleanHandler, directory=str(directory))
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, port


def capture_frame_pil(page, t: float) -> Image.Image:
    page.evaluate(
        """(t) => new Promise((resolve) => {
            window.setFrameTime(t);
            requestAnimationFrame(resolve);
        })""",
        t,
    )
    png_bytes = page.screenshot(type="png")
    img = Image.open(io.BytesIO(png_bytes)).convert("RGB")
    if img.size != (TARGET_W, TARGET_H):
        img = img.resize((TARGET_W, TARGET_H), Image.Resampling.LANCZOS)
    return img


def render_previews(page, base_url: str, prop_ids):
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    sample_ts = [0.08, 0.44, 0.64, 0.84]
    for pid in prop_ids:
        slug = PROPOSALS[pid]
        url = f"{base_url}/index.html?render=1&proposal={pid}&t=0"
        page.goto(url, wait_until="networkidle")
        page.wait_for_function("() => window.__READY__ === true", timeout=45000)

        # Save individual 1222x100 keyframe + a vertical montage strip for easy visual inspection
        frames = []
        for idx, t in enumerate(sample_ts):
            img = capture_frame_pil(page, t)
            if idx == 1:
                img.save(PREVIEW_DIR / f"{slug}_keyframe.png")
            frames.append(img)

        pad = 12
        sheet = Image.new("RGB", (TARGET_W, len(frames) * TARGET_H + (len(frames) - 1) * pad), (18, 22, 20))
        for i, fr in enumerate(frames):
            sheet.paste(fr, (0, i * (TARGET_H + pad)))
        sheet_path = PREVIEW_DIR / f"{slug}_sheet.png"
        sheet.save(sheet_path)
        print(f"Saved preview sheet: {sheet_path} ({sheet.size})", flush=True)


def render_mp4(page, base_url: str, pid: int):
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    slug = PROPOSALS[pid]
    out_path = OUT_DIR / f"{slug}.mp4"
    url = f"{base_url}/index.html?render=1&proposal={pid}&t=0"
    page.goto(url, wait_until="networkidle")
    page.wait_for_function("() => window.__READY__ === true", timeout=45000)

    t0 = time.time()
    container = av.open(str(out_path), mode="w", options={"movflags": "+faststart"})
    stream = container.add_stream("libx264", rate=FPS)
    stream.width = TARGET_W
    stream.height = TARGET_H
    stream.pix_fmt = "yuv420p"
    stream.options = {
        "crf": "14",
        "preset": "slow",
        "profile:v": "high",
        "level": "4.0",
        "tune": "animation",
    }

    for frame_idx in range(TOTAL_FRAMES):
        t = frame_idx / TOTAL_FRAMES
        img = capture_frame_pil(page, t)
        vf = av.VideoFrame.from_image(img)
        for packet in stream.encode(vf):
            container.mux(packet)
        if (frame_idx + 1) % 120 == 0:
            elapsed = time.time() - t0
            print(f"[{slug}] {frame_idx + 1}/{TOTAL_FRAMES} frames ({elapsed:.1f}s)", flush=True)

    for packet in stream.encode():
        container.mux(packet)
    container.close()

    size_kb = out_path.stat().st_size / 1024.0
    print(f"Exported high-quality MP4: {out_path} ({size_kb:.1f} KB, {TARGET_W}x{TARGET_H}, {FPS}fps)")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--preview-only", action="store_true")
    parser.add_argument("--proposals", type=str, default="1,2,3")
    args = parser.parse_args()

    prop_ids = [int(x.strip()) for x in args.proposals.split(",") if x.strip()]
    httpd, port = start_static_server(ROOT)
    base_url = f"http://127.0.0.1:{port}"

    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path="/usr/bin/google-chrome",
            headless=True,
            args=[
                "--use-gl=angle",
                "--use-angle=swiftshader",
                "--enable-webgl",
                "--ignore-gpu-blocklist",
                "--no-sandbox",
            ],
        )
        context = browser.new_context(
            viewport={"width": TARGET_W, "height": TARGET_H},
            device_scale_factor=SUPERSAMPLE,
        )
        page = context.new_page()

        def on_console(msg):
            if msg.type == "error":
                print("BROWSER ERROR:", msg.text)

        page.on("console", on_console)
        page.on("pageerror", lambda err: print("PAGE ERROR:", err))

        if args.preview_only:
            render_previews(page, base_url, prop_ids)
        else:
            for pid in prop_ids:
                render_mp4(page, base_url, pid)

        browser.close()
    httpd.shutdown()


if __name__ == "__main__":
    main()
