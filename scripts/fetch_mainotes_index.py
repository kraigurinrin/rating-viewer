#!/usr/bin/env python3
"""
Fetch https://mai-notes.com/data/manifest.json and build a compact static
lookup index at data/mainotes_index.json for server-less GitHub Pages usage.
"""

import json
import os
import re
import time
import unicodedata
import urllib.error
import urllib.request

MANIFEST_URL = "https://mai-notes.com/data/manifest.json"
REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_PATH = os.path.join(REPO_ROOT, "data", "mainotes_index.json")

DIFF_KEY_MAP = {
    "BASIC": "bas",
    "ADVANCED": "adv",
    "EXPERT": "exp",
    "MASTER": "mas",
    "RE:MASTER": "remas",
}

TYPE_MAP = {
    "deluxe": "DX",
    "standard": "ST",
}


def normalize_match_text(text: str) -> str:
    nfkc = unicodedata.normalize("NFKC", str(text or "")).lower()
    cleaned = re.sub(r"[^0-9a-z\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]+", "", nfkc)
    return cleaned or nfkc.strip()


def fetch_manifest(retries: int = 3) -> dict:
    headers = {
        "User-Agent": (
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
            "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
        )
    }
    last_err = None
    for attempt in range(1, retries + 1):
        try:
            req = urllib.request.Request(MANIFEST_URL, headers=headers)
            with urllib.request.urlopen(req, timeout=30) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, OSError) as exc:
            last_err = exc
            if attempt < retries:
                time.sleep(2 * attempt)
    raise RuntimeError(f"Failed to fetch {MANIFEST_URL}: {last_err}")


def build_index(manifest: dict) -> dict:
    songs = manifest.get("songs") or {}
    charts = manifest.get("charts") or []
    index = {}
    playable_count = 0

    for chart in charts:
        if not chart.get("has_chart_data"):
            continue
        song = songs.get(chart.get("song_id"))
        if not song:
            continue

        title = str(song.get("title") or "").strip()
        chart_uuid = str(chart.get("id") or "").strip()
        diff_key = DIFF_KEY_MAP.get(str(chart.get("difficulty") or "").strip().upper())
        ctype = TYPE_MAP.get(str(song.get("type") or "").strip().lower(), "DX")
        if not title or not chart_uuid or not diff_key:
            continue

        norm = normalize_match_text(title)
        if not norm:
            continue

        entry = index.setdefault(norm, {"t": title})
        type_bucket = entry.setdefault(ctype, {})
        if diff_key not in type_bucket:
            type_bucket[diff_key] = chart_uuid
            playable_count += 1

    return {
        "source": MANIFEST_URL,
        "source_generated_at": manifest.get("generated_at") or "",
        "songs": len(index),
        "charts": playable_count,
        "index": index,
    }


def main() -> int:
    manifest = fetch_manifest()
    payload = build_index(manifest)
    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    tmp_path = OUT_PATH + ".tmp"
    with open(tmp_path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(payload, f, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    os.replace(tmp_path, OUT_PATH)
    size_kb = os.path.getsize(OUT_PATH) / 1024.0
    print(f"Wrote {OUT_PATH} ({size_kb:.1f} KB): {payload['songs']} songs, {payload['charts']} playable charts.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
