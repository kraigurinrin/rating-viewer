#!/usr/bin/env python3
"""
sync_server.py — Zero-dependency LAN sync + static HTTP server for AstroDX Rating Viewer.
"""

import argparse
import base64
import hashlib
import html as html_lib
import json
import os
import re
import socket
import sys
import threading
import unicodedata
import urllib.error
import urllib.request
import zlib
from datetime import datetime, timezone
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, quote, unquote, urlparse

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
CACHE_PATH = os.path.join(DATA_DIR, "synced_cache")
META_PATH = os.path.join(DATA_DIR, "synced_meta.json")
MAX_UPLOAD_BYTES = 50 * 1024 * 1024
JACKET_CDN_BASE = "https://shama.dxrating.net/images/cover/v2/"
JACKET_FILENAME_RE = re.compile(r"^[A-Za-z0-9_.-]+\.(jpg|jpeg|png|webp)$", re.IGNORECASE)
JACKET_CACHE = {}
JACKET_CACHE_LOCK = threading.Lock()
MAX_JACKET_CACHE = 300
YT_PREVIEW_CACHE = {}
MAINOTES_LEVEL_CACHE = {}
PREVIEW_CACHE_LOCK = threading.Lock()
MAX_PREVIEW_CACHE = 300
MAINOTES_PROXY_RE = re.compile(
    r"^(player/[0-9a-f-]+|assets/[A-Za-z0-9_.-]+|audio/[A-Za-z0-9_.-]+|data/(manifest\.json|charts/[A-Za-z0-9_.-]+\.txt)|image/[A-Za-z0-9_./-]+)$"
)
MAINOTES_PROXY_CACHE = {}
MAX_MAINOTES_PROXY_CACHE = 150


def get_lan_ip() -> str:
    """Detect the primary LAN IPv4 address without sending network traffic."""
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        sock.connect(("8.8.8.8", 80))
        ip = sock.getsockname()[0]
        if ip and not ip.startswith("127."):
            return ip
    except OSError:
        pass
    finally:
        sock.close()
    try:
        ip = socket.gethostbyname(socket.gethostname())
        if ip:
            return ip
    except OSError:
        pass
    return "127.0.0.1"


def read_meta():
    if not os.path.exists(CACHE_PATH) or not os.path.exists(META_PATH):
        return None
    try:
        with open(META_PATH, "r", encoding="utf-8") as f:
            return json.load(f)
    except (OSError, json.JSONDecodeError):
        return None


REFLEKTONE_AES_KEY = b"94625184621352165487465213218452"


def _init_aes256_dec_tables():
    def mul(a, b):
        res = 0
        for _ in range(8):
            if b & 1:
                res ^= a
            hi = a & 0x80
            a = (a << 1) & 0xFF
            if hi:
                a ^= 0x1B
            b >>= 1
        return res

    sbox = [0] * 256
    inv_sbox = [0] * 256
    p, q = 1, 1
    sbox[0] = 0x63
    inv_sbox[0x63] = 0
    for _ in range(255):
        p = (p ^ (p << 1) ^ (0x1B if p & 0x80 else 0)) & 0xFF
        q ^= q << 1
        q ^= q << 2
        q ^= q << 4
        q ^= 0x09 if q & 0x80 else 0
        q &= 0xFF
        s = (q ^ ((q << 1) | (q >> 7)) ^ ((q << 2) | (q >> 6)) ^ ((q << 3) | (q >> 5)) ^ ((q << 4) | (q >> 4)) ^ 0x63) & 0xFF
        sbox[p] = s
        inv_sbox[s] = p

    td0 = [0] * 256
    td1 = [0] * 256
    td2 = [0] * 256
    td3 = [0] * 256
    for a in range(256):
        s = inv_sbox[a]
        d0 = (mul(0x0E, s) << 24) | (mul(0x09, s) << 16) | (mul(0x0D, s) << 8) | mul(0x0B, s)
        td0[a] = d0
        td1[a] = ((d0 >> 8) | (d0 << 24)) & 0xFFFFFFFF
        td2[a] = ((d0 >> 16) | (d0 << 16)) & 0xFFFFFFFF
        td3[a] = ((d0 >> 24) | (d0 << 8)) & 0xFFFFFFFF

    ek = [int.from_bytes(REFLEKTONE_AES_KEY[4 * i : 4 * i + 4], "big") for i in range(8)]
    rcon = 1
    for i in range(8, 60):
        temp = ek[i - 1]
        if i % 8 == 0:
            temp = (
                (sbox[(temp >> 16) & 0xFF] << 24)
                | (sbox[(temp >> 8) & 0xFF] << 16)
                | (sbox[temp & 0xFF] << 8)
                | sbox[(temp >> 24) & 0xFF]
            ) ^ (rcon << 24)
            rcon = ((rcon << 1) ^ (0x1B if rcon & 0x80 else 0)) & 0xFF
        elif i % 8 == 4:
            temp = (
                (sbox[(temp >> 24) & 0xFF] << 24)
                | (sbox[(temp >> 16) & 0xFF] << 16)
                | (sbox[(temp >> 8) & 0xFF] << 8)
                | sbox[temp & 0xFF]
            )
        ek.append(ek[i - 8] ^ temp)

    rk = []
    for r in range(15):
        src = (14 - r) * 4
        for j in range(4):
            w = ek[src + j]
            if 0 < r < 14:
                w = td0[sbox[(w >> 24) & 0xFF]] ^ td1[sbox[(w >> 16) & 0xFF]] ^ td2[sbox[(w >> 8) & 0xFF]] ^ td3[sbox[w & 0xFF]]
            rk.append(w)

    return inv_sbox, td0, td1, td2, td3, rk


_AES_INV_SBOX, _AES_TD0, _AES_TD1, _AES_TD2, _AES_TD3, _AES_RK = _init_aes256_dec_tables()


def _decrypt_reflektone_cache(raw_bytes: bytes) -> dict:
    clean_b64 = re.sub(rb"\s+", b"", raw_bytes)
    cipher = base64.b64decode(clean_b64, validate=True)
    if not cipher or len(cipher) % 16 != 0:
        raise ValueError("Encrypted cache length is not a multiple of 16 bytes.")

    inv_sbox = _AES_INV_SBOX
    td0, td1, td2, td3, rk = _AES_TD0, _AES_TD1, _AES_TD2, _AES_TD3, _AES_RK
    out = bytearray(len(cipher))
    rk0, rk1, rk2, rk3 = rk[0], rk[1], rk[2], rk[3]
    rk56, rk57, rk58, rk59 = rk[56], rk[57], rk[58], rk[59]
    unpack = int.from_bytes

    for off in range(0, len(cipher), 16):
        s0 = unpack(cipher[off : off + 4], "big") ^ rk0
        s1 = unpack(cipher[off + 4 : off + 8], "big") ^ rk1
        s2 = unpack(cipher[off + 8 : off + 12], "big") ^ rk2
        s3 = unpack(cipher[off + 12 : off + 16], "big") ^ rk3

        for r in range(1, 14):
            b = r * 4
            t0 = td0[(s0 >> 24) & 0xFF] ^ td1[(s3 >> 16) & 0xFF] ^ td2[(s2 >> 8) & 0xFF] ^ td3[s1 & 0xFF] ^ rk[b]
            t1 = td0[(s1 >> 24) & 0xFF] ^ td1[(s0 >> 16) & 0xFF] ^ td2[(s3 >> 8) & 0xFF] ^ td3[s2 & 0xFF] ^ rk[b + 1]
            t2 = td0[(s2 >> 24) & 0xFF] ^ td1[(s1 >> 16) & 0xFF] ^ td2[(s0 >> 8) & 0xFF] ^ td3[s3 & 0xFF] ^ rk[b + 2]
            t3 = td0[(s3 >> 24) & 0xFF] ^ td1[(s2 >> 16) & 0xFF] ^ td2[(s1 >> 8) & 0xFF] ^ td3[s0 & 0xFF] ^ rk[b + 3]
            s0, s1, s2, s3 = t0, t1, t2, t3

        r0 = ((inv_sbox[(s0 >> 24) & 0xFF] << 24) | (inv_sbox[(s3 >> 16) & 0xFF] << 16) | (inv_sbox[(s2 >> 8) & 0xFF] << 8) | inv_sbox[s1 & 0xFF]) ^ rk56
        r1 = ((inv_sbox[(s1 >> 24) & 0xFF] << 24) | (inv_sbox[(s0 >> 16) & 0xFF] << 16) | (inv_sbox[(s3 >> 8) & 0xFF] << 8) | inv_sbox[s2 & 0xFF]) ^ rk57
        r2 = ((inv_sbox[(s2 >> 24) & 0xFF] << 24) | (inv_sbox[(s1 >> 16) & 0xFF] << 16) | (inv_sbox[(s0 >> 8) & 0xFF] << 8) | inv_sbox[s3 & 0xFF]) ^ rk58
        r3 = ((inv_sbox[(s3 >> 24) & 0xFF] << 24) | (inv_sbox[(s2 >> 16) & 0xFF] << 16) | (inv_sbox[(s1 >> 8) & 0xFF] << 8) | inv_sbox[s0 & 0xFF]) ^ rk59

        out[off : off + 4] = r0.to_bytes(4, "big")
        out[off + 4 : off + 8] = r1.to_bytes(4, "big")
        out[off + 8 : off + 12] = r2.to_bytes(4, "big")
        out[off + 12 : off + 16] = r3.to_bytes(4, "big")

    pad = out[-1]
    if pad < 1 or pad > 16 or any(b != pad for b in out[-pad:]):
        raise ValueError("Invalid PKCS7 padding after AES decryption.")

    return json.loads(bytes(out[:-pad]).decode("utf-8"))


def _parse_cache_payload(raw_bytes: bytes) -> dict:
    for wbits in (-15, 47):
        try:
            parsed = json.loads(zlib.decompress(raw_bytes, wbits).decode("utf-8"))
            if isinstance(parsed, dict) and isinstance(parsed.get("level_metadata"), dict):
                return parsed
        except Exception:
            pass

    stripped = raw_bytes.lstrip()
    if stripped.startswith(b"{"):
        try:
            parsed = json.loads(stripped.decode("utf-8"))
            if isinstance(parsed, dict) and isinstance(parsed.get("level_metadata"), dict):
                return parsed
        except Exception:
            pass

    parsed = _decrypt_reflektone_cache(raw_bytes)
    if isinstance(parsed, dict) and isinstance(parsed.get("level_metadata"), dict):
        return parsed
    raise ValueError("Missing valid 'level_metadata' object in cache JSON.")


def validate_and_count_cache(raw_bytes: bytes) -> int:
    """Validate modern or legacy AstroDX cache JSON and return played chart count."""
    try:
        parsed = _parse_cache_payload(raw_bytes)
    except Exception as exc:
        raise ValueError(f"Invalid AstroDX cache payload: {exc}") from exc

    played = 0
    for meta in parsed["level_metadata"].values():
        if not isinstance(meta, dict):
            continue
        for diff in meta.get("difficulties", []) or []:
            if not isinstance(diff, dict):
                continue
            stats = diff.get("stats") or {}
            if (stats.get("completePlays") or 0) > 0:
                played += 1
    return played


def atomic_write_bytes(target_path: str, data: bytes) -> None:
    os.makedirs(os.path.dirname(target_path), exist_ok=True)
    tmp_path = target_path + ".tmp"
    with open(tmp_path, "wb") as f:
        f.write(data)
    os.replace(tmp_path, target_path)


def normalize_match_text(text: str) -> str:
    s = unicodedata.normalize("NFKC", text or "").lower()
    s = s.replace("～", "~").replace("＆", "&").replace("　", " ")
    return re.sub(r"\s+", "", s)


def _fetch_yt_search(query: str) -> list:
    url = "https://www.youtube.com/results?search_query=" + quote(query)
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0", "Accept-Language": "en-US,en;q=0.9,ja;q=0.8"})
    with urllib.request.urlopen(req, timeout=10) as resp:
        page = resp.read().decode("utf-8", "ignore")
    matches = re.findall(r'"videoId":"([A-Za-z0-9_-]{11})".{0,450}?"title":\{"runs":\[\{"text":"([^"]+)"', page)
    seen = set()
    out = []
    for vid, raw_title in matches:
        if vid in seen:
            continue
        seen.add(vid)
        try:
            clean_title = json.loads(f'"{raw_title}"')
        except json.JSONDecodeError:
            clean_title = raw_title
        out.append({"videoId": vid, "title": clean_title})
    return out


def search_youtube_chart_videos(title: str, diff: str, chart_type: str) -> dict:
    cache_key = f"{title.lower()}|{diff.lower()}|{chart_type.lower()}"
    with PREVIEW_CACHE_LOCK:
        cached = YT_PREVIEW_CACHE.get(cache_key)
    if cached is not None:
        return cached

    diff_clean = diff.strip() or "Master"
    type_hint = "でらっくす" if chart_type.upper() == "DX" else ""
    primary_query = f"maimai 譜面確認 {title} {diff_clean} {type_hint}".strip()
    candidates = _fetch_yt_search(primary_query)
    if len(candidates) < 3:
        extra = _fetch_yt_search(f"maimai DX {title} {diff_clean} AP".strip())
        seen_ids = {c["videoId"] for c in candidates}
        for c in extra:
            if c["videoId"] not in seen_ids:
                candidates.append(c)
                seen_ids.add(c["videoId"])

    norm_song = normalize_match_text(title)
    diff_lower = diff_clean.lower()

    def score_video(item: dict) -> int:
        vt = item["title"]
        vt_low = vt.lower()
        vt_norm = normalize_match_text(vt)
        sc = 0
        if norm_song and norm_song in vt_norm:
            sc += 50
        for kw in ("譜面確認", "外部出力", "chart", "ap+", "ap", "sss+", "screen"):
            if kw in vt_low:
                sc += 18
        if diff_lower == "re:master":
            if "re:master" in vt_low or "remaster" in vt_low or "白" in vt:
                sc += 25
        elif diff_lower == "master":
            if "master" in vt_low and "re:master" not in vt_low and "remaster" not in vt_low:
                sc += 25
        elif diff_lower in vt_low:
            sc += 25
        if chart_type.upper() == "DX" and ("dx" in vt_low or "でらっくす" in vt_low):
            sc += 8
        elif chart_type.upper() == "ST" and ("std" in vt_low or "スタンダード" in vt_low or "st" in vt_low):
            sc += 8
        if "maimai" in vt_low or "舞萌" in vt_low:
            sc += 10
        return sc

    ranked = sorted(candidates, key=score_video, reverse=True)[:6]
    result = {"ok": True, "query": primary_query, "videos": ranked}

    with PREVIEW_CACHE_LOCK:
        if len(YT_PREVIEW_CACHE) >= MAX_PREVIEW_CACHE:
            YT_PREVIEW_CACHE.pop(next(iter(YT_PREVIEW_CACHE)))
        YT_PREVIEW_CACHE[cache_key] = result
    return result


MAINOTES_DIFF_CLASS = {
    "basic": "diff-bas",
    "advanced": "diff-adv",
    "expert": "diff-exp",
    "master": "diff-mas",
    "re:master": "diff-remas",
}

MAINOTES_VALID_SLUGS = [
    "1", "2", "3", "4", "5", "6",
    "7", "7_plus", "8", "8_plus", "9", "9_plus",
    "10", "10_plus", "11", "11_plus", "12", "12_plus",
    "13", "13_plus", "14", "14_plus", "15",
]


def _load_mainotes_level(slug: str) -> list:
    with PREVIEW_CACHE_LOCK:
        cached = MAINOTES_LEVEL_CACHE.get(slug)
    if cached is not None:
        return cached

    url = f"https://mai-notes.com/level/{slug}"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=10) as resp:
        page = resp.read().decode("utf-8", "ignore")

    cards = []
    for block in page.split('<div class="song-card">')[1:]:
        title_m = re.search(r'<div class="song-title">(.*?)</div>', block, re.S)
        if not title_m:
            continue
        song_title = html_lib.unescape(re.sub(r"<[^>]+>", "", title_m.group(1))).strip()
        rows = []
        for row_m in re.finditer(r'<div class="type-row">(.*?)(?=<div class="type-row">|</div>\s*</div>|$)', block, re.S):
            row_html = row_m.group(1)
            type_m = re.search(r'<span class="type-badge[^"]*">\s*(DX|ST)\s*</span>', row_html, re.I)
            ctype = type_m.group(1).upper() if type_m else ""
            diffs = {}
            for a_m in re.finditer(r'<a[^>]+href="(/player/[a-f0-9-]+)"[^>]+class="[^"]*\b(diff-(?:bas|adv|exp|mas|remas))\b', row_html, re.I):
                diffs[a_m.group(2).lower()] = "https://mai-notes.com" + a_m.group(1)
            rows.append({"type": ctype, "diffs": diffs})
        cards.append({"title": song_title, "norm": normalize_match_text(song_title), "rows": rows})

    with PREVIEW_CACHE_LOCK:
        if len(MAINOTES_LEVEL_CACHE) >= 30:
            MAINOTES_LEVEL_CACHE.pop(next(iter(MAINOTES_LEVEL_CACHE)))
        MAINOTES_LEVEL_CACHE[slug] = cards
    return cards


MAINOTES_UI_TRANSLATIONS = [
    ("単押しで光るホールドをタップに変換", "Convert 1-tap Holds to Taps"),
    ("単押しで光るホールドを色分け", "Tint 1-tap Holds"),
    ("ホールド終点のアンサー音を再生する", "Play answer sound on hold end"),
    ("タッチノーツのアンサー音を再生する", "Play answer sound on touch notes"),
    ("本物ブレイク上にブレイク数を表示", "Number Real Breaks"),
    ("シーク（位置変更）後も再生を継続", "Continue Playback After Seek"),
    ("BREAKスライドを通常カラーで表示", "Normal Color for BREAK Slides"),
    ("スライド始点をピンクに変更", "Pink Slide Start"),
    ("イーチのアンサー音を区別する", "Distinguish EACH answer sound"),
    ("イーチブレイクを黄色く表示", "Yellow EACH Breaks"),
    ("位置を大きく移動（5小節）", "Jump 5 bars"),
    ("譜面の再生速度を変更（0.1〜1.0倍）", "Adjust playback speed (0.1x–2.0x)"),
    ("ノーツスピードを調整（3.0〜9.0）", "Adjust note scroll speed (3.0–9.0)"),
    ("Exノーツを目立つように表示", "Highlight EX Notes"),
    ("simai wikiの譜面ページを開く", "Open chart page on simai wiki"),
    ("譜面名を入力してください", "Enter chart name"),
    ("上書きする譜面を選択", "Select chart to overwrite"),
    ("スライドローテーション", "Slide Star Rotation"),
    ("再生開始位置に戻る", "Restart from beginning"),
    ("ブレイク数の表示", "Show Break Count"),
    ("小節単位で位置を移動", "Seek by bar"),
    ("BPMの特殊演出", "Special BPM Effects"),
    ("前後の小節に移動", "Previous / Next bar"),
    ("位置を細かく調整", "Fine-tune position"),
    ("ノーツ数の表示", "Show Note Count"),
    ("🏷️ タグをリクエスト", "🏷️ Request Tag"),
    ("simai 譜面データ", "simai Chart Data"),
    ("▶ YouTubeで検索", "▶ Search YouTube"),
    ("YouTubeで検索", "Search YouTube"),
    ("再生コントロール</h3>", "Playback Controls</h3>"),
    ("DDR式色分け(β)", "DDR Rhythm Colors (β)"),
    ("タグをリクエスト", "Request Tag"),
    ("再生/一時停止", "Play / Pause"),
    ("譜面データ</h3>", "Chart Data</h3>"),
    ("譜面をロード", "Load Chart"),
    ("上書きセーブ", "Overwrite"),
    ("アンサー音", "Answer Sound"),
    ("デザイナー", "Charter"),
    ("オプション", "Options"),
    ("判定ライン", "Judgment Line"),
    ("オフセット", "Offset"),
    ("ブラインド", "Blind"),
    ("ラインなし", "No Line"),
    ("シンプル", "Simple"),
    ("センサー", "Sensor"),
    ("オン(拡張版)", "On (Extended)"),
    ("ハイスピ", "Note Speed"),
    ("再生速度", "Playback Speed"),
    ("再生位置：", "Position: "),
    ("スライダー</h3>", "Sliders</h3>"),
    ("タグの使い方", "About tags"),
    ("キャンセル", "Cancel"),
    ("ファイルDL", "Download"),
    ("BPMを表示", "Show BPM"),
    ("5小節戻る", "Back 5 bars"),
    ("5小節進む", "Forward 5 bars"),
    ("前の小節", "Previous bar"),
    ("次の小節", "Next bar"),
    ("位置を戻す", "Step back"),
    ("位置を進める", "Step forward"),
    ("🏷️ タグ", "🏷️ Tags"),
    ("ミラー", "Mirror"),
    ("セーブ", "Save"),
    ("ロード", "Load"),
    ("設定</h3>", "Settings</h3>"),
    ('title="使い方"', 'title="How to use"'),
    ('title="設定"', 'title="Settings"'),
    (">送信<", ">Submit<"),
    (">保存<", ">Save<"),
    (">オン<", ">On<"),
    (">オフ<", ">Off<"),
]

MAINOTES_RUNTIME_SHIM = """<script>
(function () {
  var PROXY_BASE = "/api/proxy/mainotes";
  var PROXY_PREFIXES = ["/assets/", "/audio/", "/data/", "/image/"];
  function rewriteUrl(u) {
    if (typeof u !== "string") return u;
    for (var i = 0; i < PROXY_PREFIXES.length; i++) {
      if (u.indexOf(PROXY_PREFIXES[i]) === 0) return PROXY_BASE + u;
    }
    return u;
  }
  var origFetch = window.fetch;
  if (origFetch) {
    window.fetch = function (input, init) {
      if (typeof input === "string") {
        input = rewriteUrl(input);
      } else if (input && typeof input.url === "string") {
        var nextUrl = rewriteUrl(input.url);
        if (nextUrl !== input.url) {
          input = new Request(nextUrl, input);
        }
      }
      return origFetch.call(this, input, init);
    };
  }
  var imgDesc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
  if (imgDesc && imgDesc.set) {
    Object.defineProperty(HTMLImageElement.prototype, "src", {
      configurable: true,
      enumerable: imgDesc.enumerable,
      get: imgDesc.get,
      set: function (val) {
        return imgDesc.set.call(this, rewriteUrl(val));
      }
    });
  }
  var TEXT_MAP = {
    "小節": "Bar",
    "タグはまだありません": "No tags yet",
    "読み込み中": "Loading",
    "読み込み中...": "Loading...",
    "リクエスト受付終了": "Requests closed"
  };
  function translateNodeText(node) {
    if (!node) return;
    if (node.nodeType === 3) {
      var raw = node.nodeValue;
      if (!raw) return;
      var trimmed = raw.trim();
      if (TEXT_MAP[trimmed]) {
        var replaced = raw.replace(trimmed, TEXT_MAP[trimmed]);
        if (replaced !== raw) node.nodeValue = replaced;
      }
      return;
    }
    if (node.nodeType === 1 && node.tagName !== "SCRIPT" && node.tagName !== "STYLE") {
      for (var c = node.firstChild; c; c = c.nextSibling) {
        translateNodeText(c);
      }
    }
  }
  var observer = new MutationObserver(function (mutations) {
    for (var i = 0; i < mutations.length; i++) {
      var m = mutations[i];
      if (m.type === "characterData") translateNodeText(m.target);
      for (var j = 0; j < m.addedNodes.length; j++) {
        translateNodeText(m.addedNodes[j]);
      }
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  document.addEventListener("DOMContentLoaded", function () {
    translateNodeText(document.body);
  });
})();
</script>"""


def translate_mainotes_player_html(html_text: str) -> str:
    """Rewrite Mai Notes root-relative paths to our proxy and translate Japanese UI labels."""
    out = html_text
    for prefix in ("assets/", "image/"):
        out = out.replace(f'href="/{prefix}', f'href="/api/proxy/mainotes/{prefix}')
        out = out.replace(f'src="/{prefix}', f'src="/api/proxy/mainotes/{prefix}')

    for jp, en in MAINOTES_UI_TRANSLATIONS:
        out = out.replace(jp, en)

    head_match = re.search(r"<head[^>]*>", out, re.IGNORECASE)
    if head_match:
        idx = head_match.end()
        out = out[:idx] + "\n" + MAINOTES_RUNTIME_SHIM + out[idx:]
    else:
        out = MAINOTES_RUNTIME_SHIM + out
    return out


def find_mainotes_player(title: str, diff: str, chart_type: str, level: str) -> dict:
    diff_cls = MAINOTES_DIFF_CLASS.get((diff or "Master").strip().lower(), "diff-mas")
    want_type = (chart_type or "").strip().upper()
    norm_want = normalize_match_text(title)
    slug = (level or "14").strip().replace("+", "_plus")
    if slug not in MAINOTES_VALID_SLUGS:
        slug = "14"

    idx = MAINOTES_VALID_SLUGS.index(slug)
    slugs_to_try = [slug]
    if idx + 1 < len(MAINOTES_VALID_SLUGS):
        slugs_to_try.append(MAINOTES_VALID_SLUGS[idx + 1])
    if idx - 1 >= 0:
        slugs_to_try.append(MAINOTES_VALID_SLUGS[idx - 1])

    for s in slugs_to_try:
        cards = _load_mainotes_level(s)
        for card in cards:
            if card["norm"] != norm_want:
                continue
            # Prefer exact chart type, fallback to any row with that difficulty
            ordered_rows = sorted(
                card["rows"],
                key=lambda r: 0 if (not want_type or r["type"] == want_type) else 1,
            )
            for row in ordered_rows:
                if diff_cls in row["diffs"]:
                    player_url = row["diffs"][diff_cls]
                    m_uuid = re.search(r"/player/([0-9a-f-]+)", player_url)
                    proxy_url = f"/api/proxy/mainotes/player/{m_uuid.group(1)}" if m_uuid else ""
                    return {
                        "ok": True,
                        "found": True,
                        "playerUrl": player_url,
                        "proxyPlayerUrl": proxy_url,
                        "levelSlug": s,
                        "title": card["title"],
                        "type": row["type"] or want_type,
                    }

    return {"ok": True, "found": False, "levelSlug": slug}


class SyncRequestHandler(SimpleHTTPRequestHandler):
    server_port = 8765

    def _send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _build_info(self) -> dict:
        lan_ip = get_lan_ip()
        port = self.server.server_address[1]
        meta = read_meta()
        return {
            "ok": True,
            "lanIp": lan_ip,
            "port": port,
            "phoneUrl": f"http://{lan_ip}:{port}/?phone=1",
            "localUrl": f"http://localhost:{port}/",
            "hasCache": bool(meta and os.path.exists(CACHE_PATH)),
            "meta": meta,
        }

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path == "/api/sync/info":
            self._send_json(200, self._build_info())
            return

        if parsed.path == "/api/sync/cache":
            if not os.path.exists(CACHE_PATH):
                self._send_json(404, {"ok": False, "error": "No synced cache found."})
                return
            try:
                with open(CACHE_PATH, "rb") as f:
                    data = f.read()
            except OSError as exc:
                self._send_json(500, {"ok": False, "error": str(exc)})
                return
            self.send_response(200)
            self.send_header("Content-Type", "application/octet-stream")
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(data)
            return

        if parsed.path.startswith("/api/proxy/jacket/"):
            raw_name = unquote(parsed.path[len("/api/proxy/jacket/"):])
            if not JACKET_FILENAME_RE.match(raw_name):
                self._send_json(400, {"ok": False, "error": "Invalid jacket filename."})
                return
            with JACKET_CACHE_LOCK:
                cached = JACKET_CACHE.get(raw_name)
            if cached is None:
                try:
                    req = urllib.request.Request(
                        JACKET_CDN_BASE + raw_name,
                        headers={"User-Agent": "Mozilla/5.0"},
                    )
                    with urllib.request.urlopen(req, timeout=10) as resp:
                        body = resp.read()
                        ctype = resp.headers.get("Content-Type", "image/jpeg")
                    with JACKET_CACHE_LOCK:
                        if len(JACKET_CACHE) >= MAX_JACKET_CACHE:
                            JACKET_CACHE.pop(next(iter(JACKET_CACHE)))
                        JACKET_CACHE[raw_name] = (body, ctype)
                    cached = (body, ctype)
                except (urllib.error.URLError, TimeoutError, OSError) as exc:
                    self._send_json(502, {"ok": False, "error": f"Upstream fetch failed: {exc}"})
                    return
            body, ctype = cached
            self.send_response(200)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "public, max-age=86400")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(body)
            return

        if parsed.path == "/api/preview/chart":
            qs = parse_qs(parsed.query)
            title = (qs.get("title") or [""])[0].strip()
            diff = (qs.get("diff") or ["Master"])[0].strip()
            chart_type = (qs.get("type") or [""])[0].strip()
            if not title:
                self._send_json(400, {"ok": False, "error": "Missing title parameter."})
                return
            try:
                res = search_youtube_chart_videos(title, diff, chart_type)
                self._send_json(200, res)
            except (urllib.error.URLError, TimeoutError, OSError) as exc:
                self._send_json(502, {"ok": False, "error": f"YouTube search failed: {exc}"})
            return

        if parsed.path.startswith("/api/proxy/mainotes/"):
            subpath = unquote(parsed.path[len("/api/proxy/mainotes/"):])
            if ".." in subpath or not MAINOTES_PROXY_RE.match(subpath):
                self._send_json(400, {"ok": False, "error": "Invalid Mai Notes proxy path."})
                return
            with PREVIEW_CACHE_LOCK:
                cached = MAINOTES_PROXY_CACHE.get(subpath)
            if cached is None:
                upstream_url = f"https://mai-notes.com/{subpath}"
                try:
                    req = urllib.request.Request(
                        upstream_url,
                        headers={
                            "User-Agent": (
                                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                                "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
                            )
                        },
                    )
                    with urllib.request.urlopen(req, timeout=15) as resp:
                        raw_body = resp.read()
                        ctype = resp.headers.get("Content-Type", "application/octet-stream")
                except (urllib.error.URLError, TimeoutError, OSError) as exc:
                    self._send_json(502, {"ok": False, "error": f"Mai Notes fetch failed: {exc}"})
                    return

                if subpath.startswith("player/"):
                    html_str = raw_body.decode("utf-8", "ignore")
                    body = translate_mainotes_player_html(html_str).encode("utf-8")
                    ctype = "text/html; charset=utf-8"
                else:
                    body = raw_body

                with PREVIEW_CACHE_LOCK:
                    if len(MAINOTES_PROXY_CACHE) >= MAX_MAINOTES_PROXY_CACHE:
                        MAINOTES_PROXY_CACHE.pop(next(iter(MAINOTES_PROXY_CACHE)))
                    MAINOTES_PROXY_CACHE[subpath] = (body, ctype)
            else:
                body, ctype = cached

            self.send_response(200)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(body)))
            max_age = 300 if subpath.startswith("player/") else 3600
            self.send_header("Cache-Control", f"public, max-age={max_age}")
            self.end_headers()
            self.wfile.write(body)
            return

        if parsed.path == "/api/preview/mainotes":
            qs = parse_qs(parsed.query)
            title = (qs.get("title") or [""])[0].strip()
            diff = (qs.get("diff") or ["Master"])[0].strip()
            chart_type = (qs.get("type") or [""])[0].strip()
            level = (qs.get("level") or ["14"])[0].strip()
            if not title:
                self._send_json(400, {"ok": False, "error": "Missing title parameter."})
                return
            try:
                res = find_mainotes_player(title, diff, chart_type, level)
                self._send_json(200, res)
            except (urllib.error.URLError, TimeoutError, OSError) as exc:
                self._send_json(502, {"ok": False, "error": f"Mai Notes lookup failed: {exc}"})
            return

        super().do_GET()

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path != "/api/sync/cache":
            self._send_json(404, {"ok": False, "error": "Not found."})
            return

        content_len_raw = self.headers.get("Content-Length")
        try:
            content_len = int(content_len_raw) if content_len_raw is not None else -1
        except ValueError:
            content_len = -1

        if content_len <= 0:
            self._send_json(400, {"ok": False, "error": "Empty or missing Content-Length."})
            return
        if content_len > MAX_UPLOAD_BYTES:
            self._send_json(413, {"ok": False, "error": "Payload exceeds 50 MB limit."})
            return

        body = self.rfile.read(content_len)
        if len(body) != content_len:
            self._send_json(400, {"ok": False, "error": "Incomplete upload payload."})
            return

        try:
            score_count = validate_and_count_cache(body)
        except ValueError as exc:
            self._send_json(400, {"ok": False, "error": str(exc)})
            return

        source = (self.headers.get("X-Sync-Source") or "unknown").strip()[:32]
        sha256 = hashlib.sha256(body).hexdigest()
        meta = {
            "updatedAt": datetime.now(timezone.utc).isoformat(),
            "size": len(body),
            "sha256": sha256,
            "scoreCount": score_count,
            "source": source,
        }

        try:
            atomic_write_bytes(CACHE_PATH, body)
            atomic_write_bytes(META_PATH, json.dumps(meta, indent=2).encode("utf-8"))
        except OSError as exc:
            self._send_json(500, {"ok": False, "error": f"Failed to persist cache: {exc}"})
            return

        self._send_json(200, {"ok": True, "meta": meta})

    def do_DELETE(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path != "/api/sync/cache":
            self._send_json(404, {"ok": False, "error": "Not found."})
            return

        for p in (CACHE_PATH, META_PATH):
            try:
                if os.path.exists(p):
                    os.remove(p)
            except OSError as exc:
                self._send_json(500, {"ok": False, "error": str(exc)})
                return

        self._send_json(200, {"ok": True})


def main() -> None:
    parser = argparse.ArgumentParser(description="AstroDX Rating Viewer LAN Sync Server")
    parser.add_argument("--host", default="0.0.0.0", help="Bind host (default: 0.0.0.0)")
    parser.add_argument("--port", type=int, default=8765, help="Port to listen on (default: 8765)")
    args = parser.parse_args()

    handler = partial(SyncRequestHandler, directory=BASE_DIR)
    httpd = ThreadingHTTPServer((args.host, args.port), handler)
    lan_ip = get_lan_ip()
    meta = read_meta()

    print("============================================================")
    print("  AstroDX Rating Viewer — Phone Wi-Fi Sync Server")
    print("============================================================")
    print(f"  PC Browser    : http://localhost:{args.port}/")
    print(f"  Phone Wi-Fi   : http://{lan_ip}:{args.port}/?phone=1")
    if meta:
        print(f"  Saved Cache   : {meta.get('scoreCount', 0)} scores ({meta.get('size', 0):,} bytes)")
    else:
        print("  Saved Cache   : None yet (upload from Phone or PC)")
    print("  Press Ctrl+C to stop.")
    print("============================================================")
    sys.stdout.flush()

    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down sync server.")
    finally:
        httpd.server_close()


if __name__ == "__main__":
    main()
