# AstroDX Rating Viewer — UI/UX, Audio & Asset Specification

> **Edition**: `Ver.DX1.55-G · PRiSM PLUS` (`maimai DX PRiSM PLUS EDITION`)
> **Live Deployment**: [https://kraigurinrin.github.io/rating-viewer/](https://kraigurinrin.github.io/rating-viewer/)
> **Repository**: [https://github.com/kraigurinrin/rating-viewer](https://github.com/kraigurinrin/rating-viewer) (`main`)

---

## 1. Overview & Aesthetic Direction

AstroDX Rating Viewer adopts the **maimai DX PRiSM PLUS** cabinet interface language: luminous pastel sky gradients, rounded pill typography, two-tone arcade card palettes, chamfered status ribbons, and a floating sound/SFX dock. Everything in the UI runs in English (with internal Romaji/Kana search matching preserved so users can search Japanese song titles from an English keyboard).

| Mode | Entrypoint | Capabilities |
| :--- | :--- | :--- |
| **Static Web App (GitHub Pages)** | [index.html](file:///d:/projects/rating-viewer-main/index.html) | Full PRiSM PLUS UI & BGM/SFX player, Constant Search, VSRG Chart Viewer embed, exact Interactive Simai chart lookup via static [data/mainotes_index.json](file:///d:/projects/rating-viewer-main/data/mainotes_index.json) (updated weekly by GitHub Actions), external YouTube Chart + Music search link, local cache import + IndexedDB persistence, Best 50 board (15 version templates, avatars, PNG export via `weserv`), Statistics |
| **Local Companion Server** | [sync_server.py](file:///d:/projects/rating-viewer-main/sync_server.py) / [start_sync_server.bat](file:///d:/projects/rating-viewer-main/start_sync_server.bat) | Everything above **plus** QR Wi-Fi phone-to-PC AstroDX `cache` sync (`?phone=1`), same-origin jacket CORS proxy for reliable PNG export, YouTube Chart + Music search API, and English-translating Mai Notes proxy |

---

## 2. Visual Design System & Tokens

Defined in [style.css](file:///d:/projects/rating-viewer-main/style.css).

### 2.1 Typography

- **Primary Font Stack**: `'M PLUS Rounded 1c'`, `'Fredoka'`, `'Hiragino Maru Gothic ProN'`, `system-ui`, `-apple-system`, `BlinkMacSystemFont`, `'Segoe UI'`, `sans-serif` (loaded from Google Fonts in [index.html](file:///d:/projects/rating-viewer-main/index.html)).
- **Spring Motion Curve**: `all 0.22s cubic-bezier(0.34, 1.4, 0.64, 1)` (`--transition`).

### 2.2 Theme Tokens (`PRiSM Sky` & `KALEIDXSCOPE Night`)

| Token | `[data-theme="prism"]` (Default Pastel Sky) | `[data-theme="dark"]` (KALEIDXSCOPE Night) |
| :--- | :--- | :--- |
| `--bg-sky` | `linear-gradient(180deg, #57d8f7 0%, #86d6ff 28%, #cfb8ff 62%, #ffd4ea 88%, #fff3e8 100%)` | `linear-gradient(180deg, #0d1030 0%, #191645 36%, #2a1952 72%, #3a1d59 100%)` |
| `--bg-primary` | `#dff4ff` | `#131133` |
| `--bg-secondary` | `rgba(255, 255, 255, 0.82)` | `rgba(23, 21, 58, 0.84)` |
| `--bg-surface` | `rgba(255, 255, 255, 0.94)` | `rgba(31, 29, 76, 0.92)` |
| `--bg-elevated` | `#ffffff` | `#232057` |
| `--accent` | `#22a7ff` | `#38e4ff` |
| `--accent-pink` | `#ff69b4` | `#ff7ad9` |
| `--accent-purple` | `#8b5cf6` | `#a78bfa` |
| `--accent-mint` | `#24d9b5` | `#3ef2c6` |
| `--accent-gold` | `#ffcb05` | `#ffd84d` |
| `--prism-grad` | `linear-gradient(135deg, #2bd8ff 0%, #7c6bff 50%, #ff6ec7 100%)` | `linear-gradient(135deg, #32e6ff 0%, #9b7bff 50%, #ff73d0 100%)` |
| `--text-primary` | `#1a2452` | `#f4f6ff` |
| `--text-secondary` | `#475587` | `#bcc5ef` |
| `--text-muted` | `#7280ad` | `#8c96c8` |
| `--table-header-bg` | `linear-gradient(180deg, #2b59c3 0%, #1b3b8c 100%)` | `linear-gradient(180deg, #273e94 0%, #172560 100%)` |

### 2.3 Difficulty Palettes

| Difficulty | Accent CSS Var | Best 50 Card Body | Best 50 Card Header | Text Color |
| :--- | :--- | :--- | :--- | :--- |
| **Basic** | `#22bb5b` (`--diff-basic`) | `#1d7839` | `#2aa852` | `#ffffff` |
| **Advanced** | `#fb9c2d` (`--diff-advanced`) | `#a65d0d` | `#df861d` | `#ffffff` |
| **Expert** | `#f64861` (`--diff-expert`) | `#9b2139` | `#d63653` | `#ffffff` |
| **Master** | `#9e45e2` (`--diff-master`) | `#4c2173` | `#7234a3` | `#ffffff` |
| **Re:Master** | `#d972ff` (`--diff-remaster`) | `#d8c3f0` | `#eadbf9` | `#2b1844` |

### 2.4 Ambient Sky Backdrop & Chrome

- **`#prism-backdrop`** (fixed fullscreen background):
  - `.prism-rainbow`: 6-band pastel rainbow SVG arc (`#ff9ec7`, `#ffd27d`, `#fff394`, `#98f5c2`, `#7de2ff`, `#c3a6ff`) masked with vertical fade (`opacity: 0.9` in Sky, `0.28` in Night).
  - `.prism-moon`: top-right floating crescent moon (`#d7fff3` → `#96f2ff` → `#cbb7ff`, glow filter + 6s float keyframe).
  - `.prism-sparkles`: 8 4-point star glyphs (`s1`–`s8`).
  - `.prism-clouds`: dual-layer SVG pastel clouds anchored to the bottom edge.
- **Header & Chrome**:
  - Top-right utility pills: `#sync-header-badge` (Wi-Fi sync status), `#bgm-header-btn` (toggle dock), `#sfx-toggle` (arcade SFX), `#theme-toggle` (sun/moon rotation on `.theme-btn-icon`).
  - `.prism-ver-badge`: `Ver.DX1.55-G · PRiSM PLUS`.
  - `.prism-title-wrap`: `✦ AstroDX Rating Viewer ✦` + `.prism-subtitle-pill` (`maimai DX PRiSM PLUS EDITION`).
  - `.prism-status-ribbon`: chamfered cabinet ticker ribbon (`#status`).
  - `#tab-bar`: 6 arcade pill tabs (`Constant Search`, `Chart Preview`, `Upload Cache`, `All Scores`, `Best 50`, `Statistics`).
  - `.rating-plate`: `aspect-ratio = 296 / 86`; `font-size: ${height}px` keeps numeral scaling locked to `rating_base_*.png` plates across live views and PNG exports.

---

## 3. Screen & Tab UX Architecture

### 3.1 Start Screen (`#prism-start-screen`) & Tabs

- **PRiSM Title Start Screen (`#prism-start-screen`)**: Full-viewport animated opening screen powered by real `MyAstroDX` title visuals ([assets/start/prism_title_loop.mp4](file:///d:/projects/rating-viewer-main/assets/start/prism_title_loop.mp4) with [assets/start/prism_title_poster.webp](file:///d:/projects/rating-viewer-main/assets/start/prism_title_poster.webp) poster), top-right BGM/Start controls (`#start-sound-btn`, `#start-enter-btn`), live audio status hint (`#start-audio-hint`), and seamless radial prism flash entry (`prism_aime.ogg` SFX) that keeps `prism_title_bgm.mp3` playing into the main app. Automatically skipped when `?phone=1` and reopenable anytime via header `TITLE` (`#start-reopen-btn`).

| Tab ID | Label | Core UX & Controls |
| :--- | :--- | :--- |
| `lookup` | **Constant Search** | Default landing tab. Quick-filter chips (`✦ PRiSM PLUS Songs`, `✦ PRiSM Songs`, `Reset Filters`); 11 search controls (Category, Difficulty, Version, Artist, Title, Min/Max Level `1.0–15.0`, Chart Type, Notes Designer, Min/Max BPM); Romaji/Kana + acronym search via `toRomaji()`; 40-card cap with count badge; difficulty constant chips opening `Record Recent Play` modal; inline `▶ Preview` button per card; `Recently Checked` & `Recently Played` sidebars |
| `preview` | **Chart Preview** | Lazy-loads `https://shigexdw.github.io/VSRG-Chart-Viewer/` (`#chart-preview-frame`). Includes `#preview-context-bar` with active song title, one-click Copy Title, Reload, and Fullscreen toggle |
| `upload` | **Upload Cache** | Drag-and-drop / file picker (`#file-input`) for AstroDX raw-deflate `cache` files; auto-restores via IndexedDB (`CacheDB`, `astrodx-rating-viewer`); pairs with `#phone-sync-panel` QR code (`qrcode-generator`), 3-second `/api/sync/info` polling, Copy Link, Sync Now, Clear Saved Cache, and `?phone=1` mobile portal banner + iOS/Android `AstroDX/cache` path tips |
| `all` | **All Scores** | Live title search (Romaji-aware), 5 difficulty checkboxes, dual-mode **Visible / Constant** level filter with `Snap to visible` expansion, sortable 18-column table (`#`, `Type`, `Ver`, `Genre`, `Plays`, `Name`, `Lv`, `Clear`, `Acc%`, `Rank`, `Rating`, `DX`, `if S`..`if SSS+`), CSS jacket hover preview tooltip, and inline `▶` button inside each `Name` cell |
| `b50` | **Best 50** | Player Rating summary + New Pool / Old Pool selection controls (default newest 2 versions, Latest/Clear shortcuts, ignore newer toggle, split/combined table toggle, score exclusion). Houses `#b50-capture` board (`1420px–1480px`): player avatar, editable name, rating plate, date, OLD/NEW/TOTAL averages, real version logo, 10-column two-tone grid (**7 Old Charts** = 35 slots · dotted divider · **3 New Charts** = 15 slots), rainbow `DELUXE` & blue `STANDARD` pills, 15 selectable DX version templates, and `Export Board as Image` |
| `stats` | **Statistics** | Aggregate dashboard: **Play Summary** (Total Plays, Charts Played, Avg Plays/Chart), **Most Played Charts**, **Version Breakdown**, **Genre Breakdown**, **Difficulty Breakdown**, **DX Score Stars**, **Rank Distribution**, and **Clear Type** bars |

### 3.2 Modals

| Modal ID | Trigger | Purpose |
| :--- | :--- | :--- |
| `#song-preview-modal` | `▶` in All Scores, Best 50 table, or `▶ Preview` in Constant Search | Three-mode previewer for the exact song & chart: **Interactive Simai (Mai Notes)** (exact-chart lookup via static [data/mainotes_index.json](file:///d:/projects/rating-viewer-main/data/mainotes_index.json) on GitHub Pages, or English-proxied iframe when `sync_server.py` runs — default mode in static hosting), **Chart + Music (YouTube)** (ranked embed locally, direct YouTube search link statically), and **Open in VSRG Viewer**. Automatically pauses PRiSM BGM during active playback |
| `#avatar-picker-modal` | `Choose Avatar` / clicking avatar frame in Best 50 | Two-tab gallery: **Featured (Offline)** (20 bundled official icons) and **All Official Icons (1,059)** (live LXNS icon list with search & pagination), plus `+ Upload Custom Image` |
| `#manual-score-modal` | Clicking any `BSC`..`REM` chip on Constant Search cards | Logs achievement % & clear type into `Recently Played` |
| `#export-modal` | Fallback inside `exportB50Image()` if blob download fails | Displays the rendered `html2canvas` canvas for manual `"Save image as..."` |

### 3.3 Best 50 Board Templates (`B50_TEMPLATES`) & PNG Export Pipeline

All **15 maimai DX versions** are selectable via `#b50-template-select`:

| Template ID | Display Name | Logo Asset | Background Asset | Fallback BG |
| :--- | :--- | :--- | :--- | :--- |
| `magical` | `MAGiCAL` | `assets/logos/magical.webp` | `assets/backgrounds/magical.webp` | `#4c2d7a` |
| `circle-plus` | `CiRCLE PLUS` | `assets/logos/circle-plus.png` | `assets/backgrounds/circle-plus.webp` | `#9b5d8a` |
| `circle` | `CiRCLE` | `assets/logos/circle.png` | `assets/backgrounds/circle.webp` | `#c05d86` |
| `prism-plus` *(default)* | `PRiSM PLUS` | `assets/logos/prism-plus.png` | `assets/backgrounds/prism-plus.webp` | `#6b58a8` |
| `prism` | `PRiSM` | `assets/logos/prism.png` | `assets/backgrounds/prism.webp` | `#5e8fd1` |
| `buddies-plus` | `BUDDiES PLUS` | `assets/logos/buddies-plus.png` | `assets/backgrounds/buddies.webp` | `#d97c2b` |
| `buddies` | `BUDDiES` | `assets/logos/buddies.png` | `assets/backgrounds/buddies.webp` | `#e08a24` |
| `festival-plus` | `FESTiVAL PLUS` | `assets/logos/festival-plus.png` | `assets/backgrounds/festival-plus.webp` | `#7b44b5` |
| `festival` | `FESTiVAL` | `assets/logos/festival.png` | — | `#c73884` |
| `universe-plus` | `UNiVERSE PLUS` | `assets/logos/universe-plus.png` | — | `#273a82` |
| `universe` | `UNiVERSE` | `assets/logos/universe.png` | — | `#1e3a7a` |
| `splash-plus` | `Splash PLUS` | `assets/logos/splash-plus.png` | — | `#1689a8` |
| `splash` | `Splash` | `assets/logos/splash.png` | — | `#149cb8` |
| `maimaidx-plus` | `maimai DX PLUS` | `assets/logos/maimaidx-plus.png` | — | `#2c6ec9` |
| `maimaidx` | `maimai DX` | `assets/logos/maimaidx.png` | — | `#2585d8` |

**Export Pipeline (`exportB50Image()` in [app.js](file:///d:/projects/rating-viewer-main/app.js))**:
1. Adds `.exporting` class to `#b50-capture` and forces every `.tp-card` inside `html2canvas`'s `onclone` document to `animation: none; opacity: 1; transform: none` (prevents staggered fade-in clipping on lower rows).
2. Resolves every board `<img>` into a CORS-safe Data URL (`assetToDataUrl()` for local assets, `/api/proxy/jacket/<file>` when `sync_server.py` is running, and `https://images.weserv.nl/?url=` fallback for static hosting).
3. Renders at `scale: 2` and triggers direct `best50.png` download (with `#export-modal` canvas fallback).

---

## 4. Title Song, PRiSM PLUS Music & Arcade SFX

Implemented in [app.js](file:///d:/projects/rating-viewer-main/app.js) (`PRISM_BGM_TRACKS`, `playUiSfx()`, `PrismSynthEngine`, `#prism-bgm-dock`).

### 4.1 Title Song & BGM Playlist (`PRISM_BGM_TRACKS`)

| ID | Track Title | Artist / Source Label | Playback Source | File / Video ID | Loop Window (s) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `entry` *(Title Song)* | **PRiSM Entry / Title BGM (Real Audio)** | `Rintaro Soma · System BGM` | Bundled MP3 | [assets/audio/prism_title_bgm.mp3](file:///d:/projects/rating-viewer-main/assets/audio/prism_title_bgm.mp3) | Endless loop |
| `result` | **PRiSM Result BGM (Real Audio)** | `System BGM` | Bundled OGG | [assets/audio/prism_result.ogg](file:///d:/projects/rating-viewer-main/assets/audio/prism_result.ogg) | Endless loop |
| `prism-rhythm` | **Prism △▽ Rhythm (PRiSM Theme)** | `Shoichiro Hirata feat. Sana` | YouTube IFrame API | `EOAVjC2X4v0` | `0` – full |
| `result-clear` | **PRiSM Result Cleared BGM** | `System BGM` | YouTube IFrame API | `JgOyyzKdVEg` | `88` – `122` |
| `memorial` | **PRiSM Memorial BGM** | `System BGM` | YouTube IFrame API | `JgOyyzKdVEg` | `123` – `171` |
| `kaleidxscope` | **KALEIDXSCOPE Entry BGM** | `System BGM` | YouTube IFrame API | `JgOyyzKdVEg` | `172` – `201` |
| `system-full` | **PRiSM System BGM Full Mix** | `maimai DX PRiSM` | YouTube IFrame API | `D6eHqbYiM9s` | `0` – full |
| `synth` | **PRiSM Sky Chime (Offline Synth)** | `Built-in Web Audio Loop` | `PrismSynthEngine` | — | Endless loop |

- **Custom Local Audio**: `#bgm-file-input` accepts any local `audio/*` file (MP3/OGG) played on loop via `<audio id="local-bgm-audio">`.
- **Automatic Offline Fallback**: When opened over `file://` or if YouTube embed playback errors, the dock automatically falls back to `PrismSynthEngine`.
- **Built-in Synth Specification (`PrismSynthEngine`)**: Web Audio crystal-bell triangle arpeggio + sine pad & sub-bass at ~130 BPM (`230ms` step interval) cycling `Dmaj9 → Bm9 → Gmaj7 → A13`.
- **Modal Ducking**: `window.pausePrismBgmForPreview()` pauses BGM whenever a song preview YouTube video opens.

### 4.2 Arcade UI SFX (`playUiSfx()`)

Plays real bundled cabinet OGG sounds (with automatic Web Audio oscillator fallback), toggleable via `#sfx-toggle` and `#bgm-sfx-toggle`:

| Preset | Real Audio Asset | Web Audio Fallback |
| :--- | :--- | :--- |
| `click` / `tab` | [assets/audio/sfx_ui_forward.ogg](file:///d:/projects/rating-viewer-main/assets/audio/sfx_ui_forward.ogg) | Dual `1046.5 Hz` / `880 Hz` chime |
| `back` | [assets/audio/sfx_ui_backward.ogg](file:///d:/projects/rating-viewer-main/assets/audio/sfx_ui_backward.ogg) | Dual chime |
| `confirm` / `entry` | [assets/audio/prism_aime.ogg](file:///d:/projects/rating-viewer-main/assets/audio/prism_aime.ogg) | Triple `784→1047→1568 Hz` entry triad |

### 5.2b Start Screen Video & Audio Assets (`assets/start/`, `assets/audio/`)

- **Start Screen Loop**: `assets/start/prism_title_loop.mp4` (`1280×720`, H.264 `yuv420p`, `~871 KB`) + `assets/start/prism_title_poster.webp` (`1920×1080`, `~143 KB`).
- **Bundled Audio**: `assets/audio/prism_title_bgm.mp3`, `assets/audio/prism_result.ogg`, `assets/audio/prism_aime.ogg`, `assets/audio/sfx_ui_forward.ogg`, `assets/audio/sfx_ui_backward.ogg`.

---

## 5. Complete Asset Inventory

### 5.1 Curated Offline Avatars (`assets/avatars/`, 20 Files)

Also paired with live online browsing of **1,059** official icons via `https://maimai.lxns.net/api/v0/maimai/icon/list` + `https://assets2.lxns.net/maimai/icon/{id}.png`.

| Icon ID | Display Name | File Path |
| :--- | :--- | :--- |
| `550105` *(default)* | `Salt (PRiSM PLUS)` | [assets/avatars/550105.png](file:///d:/projects/rating-viewer-main/assets/avatars/550105.png) |
| `550106` | `Milk (PRiSM PLUS)` | [assets/avatars/550106.png](file:///d:/projects/rating-viewer-main/assets/avatars/550106.png) |
| `550101` | `Salt (PRiSM)` | [assets/avatars/550101.png](file:///d:/projects/rating-viewer-main/assets/avatars/550101.png) |
| `550102` | `Milk (PRiSM)` | [assets/avatars/550102.png](file:///d:/projects/rating-viewer-main/assets/avatars/550102.png) |
| `508031` | `♡Salt (PRiSM)♡` | [assets/avatars/508031.png](file:///d:/projects/rating-viewer-main/assets/avatars/508031.png) |
| `558032` | `♡Milk (PRiSM)♡` | [assets/avatars/558032.png](file:///d:/projects/rating-viewer-main/assets/avatars/558032.png) |
| `559505` | `KALEIDXSCOPE -PRiSM-` | [assets/avatars/559505.png](file:///d:/projects/rating-viewer-main/assets/avatars/559505.png) |
| `450101` | `Otohime (BUDDiES PLUS)` | [assets/avatars/450101.png](file:///d:/projects/rating-viewer-main/assets/avatars/450101.png) |
| `450102` | `Ras (BUDDiES PLUS)` | [assets/avatars/450102.png](file:///d:/projects/rating-viewer-main/assets/avatars/450102.png) |
| `300101` | `Ras (FESTiVAL)` | [assets/avatars/300101.png](file:///d:/projects/rating-viewer-main/assets/avatars/300101.png) |
| `300102` | `Chiffon (FESTiVAL)` | [assets/avatars/300102.png](file:///d:/projects/rating-viewer-main/assets/avatars/300102.png) |
| `300103` | `Salt (FESTiVAL)` | [assets/avatars/300103.png](file:///d:/projects/rating-viewer-main/assets/avatars/300103.png) |
| `200104` | `Shama (UNiVERSE)` | [assets/avatars/200104.png](file:///d:/projects/rating-viewer-main/assets/avatars/200104.png) |
| `200105` | `Milk (UNiVERSE)` | [assets/avatars/200105.png](file:///d:/projects/rating-viewer-main/assets/avatars/200105.png) |
| `200401` | `Riz (7sRef)` | [assets/avatars/200401.png](file:///d:/projects/rating-viewer-main/assets/avatars/200401.png) |
| `200405` | `Acid (7sRef)` | [assets/avatars/200405.png](file:///d:/projects/rating-viewer-main/assets/avatars/200405.png) |
| `101` | `Derakkuma` | [assets/avatars/101.png](file:///d:/projects/rating-viewer-main/assets/avatars/101.png) |
| `301` | `Ras (DX)` | [assets/avatars/301.png](file:///d:/projects/rating-viewer-main/assets/avatars/301.png) |
| `302` | `Salt (DX)` | [assets/avatars/302.png](file:///d:/projects/rating-viewer-main/assets/avatars/302.png) |
| `306` | `Milk (DX)` | [assets/avatars/306.png](file:///d:/projects/rating-viewer-main/assets/avatars/306.png) |

### 5.2 Rating Plates, Ranks, Clear Badges, DX Stars & Overrides

- **Rating Plates (`assets/rating_base_*.png`, 11 Tiers)**:
  - `0+` `normal` · `1000+` `blue` · `2000+` `green` · `4000+` `orange` · `7000+` `red` · `10000+` `purple` · `12000+` `bronze` · `13000+` `silver` · `14000+` `gold` · `14500+` `platinum` · `15000+` `rainbow`
- **Rank Badges (14 Files)**: `d.png`, `c.png`, `b.png`, `bb.png`, `bbb.png`, `a.png`, `aa.png`, `aaa.png`, `s.png`, `splus.png`, `ss.png`, `ssplus.png`, `sss.png`, `sssplus.png`
- **Clear Badges (4 Files)**: `fc.png`, `fcplus.png`, `ap.png`, `applus.png`
- **DX Score Stars (5 Files)**: `music_icon_dxstar_1.png` (`85%+`) through `music_icon_dxstar_5.png` (`97%+`)
- **Logos (`assets/logos/`, 15 Files)**: `maimaidx.png`, `maimaidx-plus.png`, `splash.png`, `splash-plus.png`, `universe.png`, `universe-plus.png`, `festival.png`, `festival-plus.png`, `buddies.png`, `buddies-plus.png`, `prism.png`, `prism-plus.png`, `circle.png`, `circle-plus.png`, `magical.webp`
- **Board Backgrounds (`assets/backgrounds/`, 7 Files)**: `festival-plus.webp`, `buddies.webp`, `prism.webp`, `prism-plus.webp`, `circle.webp`, `circle-plus.webp`, `magical.webp`
- **Fallback Cover (`assets/fillers/`, 1 File)**: `BreakTheSpeakers.png` (used by `chartOverrides` for *Break The Speakers* in `CiRCLE PLUS`)

### 5.3 External Data & Libraries

| Dependency | URL / CDN | Role |
| :--- | :--- | :--- |
| `dxdata.json` | `https://cdn.jsdelivr.net/gh/gekichumai/dxrating@main/packages/dxdata/dxdata.json` | Song database, chart constants, genres, versions, image names |
| Song Covers | `https://shama.dxrating.net/images/cover/v2/{imageName}` | Album jackets (proxied via `/api/proxy/jacket/` locally or `images.weserv.nl` statically) |
| `pako` `2.1.0` | `cdnjs.cloudflare.com` | Client-side AstroDX raw-deflate decompression |
| `qrcode-generator` `1.4.4` | `cdn.jsdelivr.net` | Local LAN phone-sync QR generation |
| `html2canvas` `1.4.1` | `cdnjs.cloudflare.com` | Lazy-loaded PNG board rasterizer |
| `VSRG-Chart-Viewer` | `https://shigexdw.github.io/VSRG-Chart-Viewer/` | Full-tab interactive chart viewer embed |
| `Mai Notes` | `https://mai-notes.com/` | Interactive Simai chart lookup ([data/mainotes_index.json](file:///d:/projects/rating-viewer-main/data/mainotes_index.json) synced by [fetch_mainotes_index.py](file:///d:/projects/rating-viewer-main/scripts/fetch_mainotes_index.py) + [update-mainotes-index.yml](file:///d:/projects/rating-viewer-main/.github/workflows/update-mainotes-index.yml)) & local English proxy target |
| `LXNS maimai API` | `https://maimai.lxns.net/api/v0/maimai/icon/list` | Full 1,059 official avatar catalog |

---

## 6. English Localization & Local Sync Server Architecture

### 6.1 Display-Only Translation Tables ([app.js](file:///d:/projects/rating-viewer-main/app.js))

Canonical `dxdata.json` strings remain intact inside `<option value>` and filter checks; UI rendering layers map them to International English:

- **`CATEGORY_DISPLAY_EN` (`displayCategoryName`)**:
  - `POPS＆アニメ` / `POPS&アニメ` → `POPS & ANIME`
  - `niconico＆ボーカロイド` / `niconico&ボーカロイド` → `niconico & VOCALOID`
  - `東方Project` → `Touhou Project`
  - `ゲーム＆バラエティ` / `ゲーム&バラエティ` → `GAME & VARIETY`
  - `maimai` → `maimai`
  - `オンゲキ＆CHUNITHM` / `オンゲキ&CHUNITHM` → `ONGEKI & CHUNITHM`
  - `宴会場` → `UTAGE`
- **`VERSION_DISPLAY_EN` (`displayVersionName`)**:
  - `maimaiでらっくす` → `maimai DX`
  - `maimaiでらっくす PLUS` → `maimai DX PLUS`
- **Mai Notes Proxy Translation (`translate_mainotes_player_html` + `MAINOTES_RUNTIME_SHIM` in [sync_server.py](file:///d:/projects/rating-viewer-main/sync_server.py))**:
  - Translates static HTML labels (`Note Speed`, `Playback Speed`, `Charter`, `Options`, `Answer Sound`, `simai Chart Data`, `Download`, `Save`, `Overwrite`, `Load`, and all Options/Help dialogs) and installs a `fetch` / `Image.src` rewrite + `MutationObserver` text translator (`小節` → `Bar`, status strings).

### 6.2 Local Server Endpoints ([sync_server.py](file:///d:/projects/rating-viewer-main/sync_server.py))

Zero-dependency Python 3 `ThreadingHTTPServer` bound to `0.0.0.0:8765`:

| Endpoint | Method | Function |
| :--- | :--- | :--- |
| `/api/sync/info` | `GET` | Returns LAN IP, `http://{ip}:8765/?phone=1` URL, sync metadata, and `hasCache` flag |
| `/api/sync/cache` | `GET` / `POST` / `DELETE` | Streams synced raw-deflate cache, validates (`zlib.decompress(..., -15)` + `level_metadata`) & writes atomically, or clears saved cache |
| `/api/proxy/jacket/<filename>` | `GET` | Strictly regex-validated cover proxy with 300-entry in-memory cache + CORS headers for `html2canvas` export |
| `/api/preview/chart` | `GET` | Queries YouTube and ranks maimai chart / AP videos by title, difficulty, and DX/STD type |
| `/api/preview/mainotes` | `GET` | Scrapes `mai-notes.com/level/{slug}` (±1 adjacent level fallback) and returns `playerUrl` + `proxyPlayerUrl` |
| `/api/proxy/mainotes/<subpath>` | `GET` | Allowlisted same-origin proxy serving translated Mai Notes player HTML + rewritten `/assets/`, `/audio/`, `/data/`, and `/image/` calls |
