// ── Constants ────────────────────────────────────────────────────────────────

const DXDATA_URL =
  "https://cdn.jsdelivr.net/gh/gekichumai/dxrating@main/packages/dxdata/dxdata.json";
const JACKET_CDN = "https://shama.dxrating.net/images/cover/v2";
const SEGA_URL = "https://maimai.sega.jp/data/maimai_songs.json";

// Rating table (myjian/mai-tools)
// [minAchv, factor, maxAchv|null, maxFactor|null]
const RANK_TABLE = [
  [100.5, 0.224, null, null],
  [100.0, 0.216, 100.4999, 0.222],
  [99.5, 0.211, 99.9999, 0.214],
  [99.0, 0.208, null, null],
  [98.0, 0.203, 98.9999, 0.206],
  [97.0, 0.2, null, null],
  [94.0, 0.168, 96.9999, 0.176],
  [90.0, 0.152, null, null],
  [80.0, 0.136, null, null],
  [75.0, 0.12, 79.9999, 0.128],
  [70.0, 0.112, null, null],
  [60.0, 0.096, null, null],
  [50.0, 0.08, null, null],
  [0.0, 0.016, null, null],
];

const RANK_LABELS = [
  [100.5, "SSS+"],
  [100.0, "SSS"],
  [99.5, "SS+"],
  [99.0, "SS"],
  [98.0, "S+"],
  [97.0, "S"],
  [94.0, "AAA"],
  [90.0, "AA"],
  [80.0, "A"],
  [75.0, "BBB"],
  [70.0, "BB"],
  [60.0, "B"],
  [50.0, "C"],
  [0.0, "D"],
];

const CLEAR_LABELS = { 0: "", 1: "", 2: "", 3: "FC", 4: "FC+", 5: "AP", 6: "AP+" };
const AP_CLEAR_TYPES = new Set([5, 6]);

const RANK_IMAGES = {
  "D": "assets/d.png", "C": "assets/c.png", "B": "assets/b.png",
  "BB": "assets/bb.png", "BBB": "assets/bbb.png", "A": "assets/a.png",
  "AA": "assets/aa.png", "AAA": "assets/aaa.png", "S": "assets/s.png",
  "S+": "assets/splus.png", "SS": "assets/ss.png", "SS+": "assets/ssplus.png",
  "SSS": "assets/sss.png", "SSS+": "assets/sssplus.png",
};

const CLEAR_IMAGES = {
  "FC": "assets/fc.png", "FC+": "assets/fcplus.png",
  "AP": "assets/ap.png", "AP+": "assets/applus.png",
};

function rankImg(rank, height) {
  const src = RANK_IMAGES[rank];
  if (!src) return rank;
  const h = height || 16;
  return `<img class="icon-rank" src="${src}" height="${h}" alt="${rank}" title="${rank}">`;
}

function clearImg(clear, height) {
  const src = CLEAR_IMAGES[clear];
  if (!src) return clear;
  const h = height || 16;
  return `<img class="icon-clear" src="${src}" height="${h}" alt="${clear}" title="${clear}">`;
}

const DXSTAR_IMAGES = {
  1: "assets/music_icon_dxstar_1.png",
  2: "assets/music_icon_dxstar_2.png",
  3: "assets/music_icon_dxstar_3.png",
  4: "assets/music_icon_dxstar_4.png",
  5: "assets/music_icon_dxstar_5.png",
};

function dxStarImg(stars, height) {
  const src = DXSTAR_IMAGES[stars];
  if (!src) return "";
  const h = height || 16;
  return `<img class="icon-dxstar" src="${src}" height="${h}" alt="${stars} stars" title="${stars} DX stars">`;
}

const RATING_PLATE_IMAGES = {
  normal:   "assets/rating_base_normal.png",
  blue:     "assets/rating_base_blue.png",
  green:    "assets/rating_base_green.png",
  orange:   "assets/rating_base_orange.png",
  red:      "assets/rating_base_red.png",
  purple:   "assets/rating_base_purple.png",
  bronze:   "assets/rating_base_bronze.png",
  silver:   "assets/rating_base_silver.png",
  gold:     "assets/rating_base_gold.png",
  platinum: "assets/rating_base_platinum.png",
  rainbow:  "assets/rating_base_rainbow.png",
};
const RATING_PLATE_ASPECT = 296 / 86;

function getRatingTier(rating) {
  if (rating >= 15000) return "rainbow";
  if (rating >= 14500) return "platinum";
  if (rating >= 14000) return "gold";
  if (rating >= 13000) return "silver";
  if (rating >= 12000) return "bronze";
  if (rating >= 10000) return "purple";
  if (rating >= 7000)  return "red";
  if (rating >= 4000)  return "orange";
  if (rating >= 2000)  return "green";
  if (rating >= 1000)  return "blue";
  return "normal";
}

// Tier for partial pools (OLD/NEW): use the sum value for correct tier color.
function getPoolTier(sum, count) {
  if (!count) return "normal";
  return getRatingTier(sum);
}

function ratingPlateHtml(value, tier, height, srcOverride) {
  const src = srcOverride || RATING_PLATE_IMAGES[tier] || RATING_PLATE_IMAGES.normal;
  const w = (height * RATING_PLATE_ASPECT).toFixed(1);
  // font-size = height makes 1em == plate height, so child em values scale.
  return `<span class="rating-plate" style="height:${height}px;width:${w}px;font-size:${height}px;">`
    + `<img class="rating-plate-bg" src="${src}" alt="">`
    + `<span class="rating-plate-value">${value}</span>`
    + `</span>`;
}

const RATING_IF_RANKS = [
  { key: "rating_s", rank: "S", minAchv: 97.0 },
  { key: "rating_sp", rank: "S+", minAchv: 98.0 },
  { key: "rating_ss", rank: "SS", minAchv: 99.0 },
  { key: "rating_ssp", rank: "SS+", minAchv: 99.5 },
  { key: "rating_sss", rank: "SSS", minAchv: 100.0 },
  { key: "rating_sssp", rank: "SSS+", minAchv: 100.5 },
];

const ALIAS_TO_DIFF = {
  Basic: "basic",
  Advanced: "advanced",
  Expert: "expert",
  Master: "master",
  "Re:Master": "remaster",
};

// Version name map (v100–v260, source: zetaraku/arcade-songs-fetch)
const VERSION_NAMES = {
  100: "maimai", 110: "maimai PLUS", 120: "GreeN", 130: "GreeN PLUS",
  140: "ORANGE", 150: "ORANGE PLUS", 160: "PiNK", 170: "PiNK PLUS",
  180: "MURASAKi", 185: "MURASAKi PLUS", 190: "MiLK", 195: "MiLK PLUS",
  199: "FiNALE", 200: "maimaiDX", 205: "maimaiDX+", 210: "Splash",
  215: "Splash+", 220: "UNiVERSE", 225: "UNiVERSE+", 230: "FESTiVAL",
  235: "FESTiVAL+", 240: "BUDDiES", 245: "BUDDiES+", 250: "PRiSM",
  255: "PRiSM+", 260: "CiRCLE", 265: "CiRCLE+",
};

function versionName(v) {
  let name = "";
  if (typeof v === "string") {
    // dxdata.json may provide version as a string directly
    const num = parseInt(v, 10);
    if (!isNaN(num) && VERSION_NAMES[num]) name = VERSION_NAMES[num];
    else name = v;
  } else {
    name = VERSION_NAMES[v] || (v ? `v${v}` : "");
  }
  return standardizeVersion(name);
}

// Display-only English translations (keep internal dxdata keys intact for filtering)
const CATEGORY_DISPLAY_EN = {
  "POPS＆アニメ": "POPS & ANIME",
  "POPS&アニメ": "POPS & ANIME",
  "niconico＆ボーカロイド": "niconico & VOCALOID",
  "niconico&ボーカロイド": "niconico & VOCALOID",
  "東方Project": "Touhou Project",
  "ゲーム＆バラエティ": "GAME & VARIETY",
  "ゲーム&バラエティ": "GAME & VARIETY",
  "maimai": "maimai",
  "オンゲキ＆CHUNITHM": "ONGEKI & CHUNITHM",
  "オンゲキ&CHUNITHM": "ONGEKI & CHUNITHM",
  "宴会場": "UTAGE",
};

function displayCategoryName(cat) {
  return CATEGORY_DISPLAY_EN[cat] || cat || "";
}

const VERSION_DISPLAY_EN = {
  "maimaiでらっくす": "maimai DX",
  "maimaiでらっくす PLUS": "maimai DX PLUS",
};

function displayVersionName(v) {
  const canon = versionName(v);
  return VERSION_DISPLAY_EN[canon] || canon;
}

const DIFF_CLASS = {
  Basic: "diff-basic",
  Advanced: "diff-advanced",
  Expert: "diff-expert",
  Master: "diff-master",
  "Re:Master": "diff-remaster",
};

// ── State ────────────────────────────────────────────────────────────────────

let chartConstants = {};
let songCategories = {};
let songVersions = {};
let songImages = {}; // normalizedTitle → imageName (for jacket images)
let songImagesNorm = {}; // NFKC alphanumeric normalizedTitle → imageName
let customCovers = {}; // normalizeMatchText(title) → dataUrl or URL (IndexedDB persisted)
let firstRender = true;
let allSongsList = [];
let recentChecked = JSON.parse(localStorage.getItem("recentChecked") || "[]");
let recentPlayed = JSON.parse(localStorage.getItem("recentPlayed") || "[]");

// Song name aliases: cache title (normalized, lowercase) → dxdata title (normalized, lowercase)
const songAliases = {
  "sunday night feat kanata.n": "sunday night feat. kanata.n",
  "sunday night feat. kanata.n": "sunday night feat kanata.n",
  "bad apple!! feat nomico": "bad apple!! feat.nomico",
  "コンティニュー!feat. 藍月なくる": "コンティニュー! feat. 藍月なくる",
  "フェイスフェイク・フェイルセイフ": "フェイクフェイス・フェイルセイフ",
};
// Manual chart data for songs missing from server. Fallback only.
// Key: "title (lowercase)|type|difficulty" → { ilv, version, category, image? }
// `image` (relative asset path) attaches to the song; only needs to be set on
// one difficulty per song — derived per-title via `localSongMeta` below.
const chartOverrides = {
  "break the speakers|dx|basic":    { ilv: 5.0,  version: "CiRCLE PLUS", category: "maimai" },
  "break the speakers|dx|advanced": { ilv: 8.7,  version: "CiRCLE PLUS", category: "maimai" },
  "break the speakers|dx|expert":   { ilv: 12.7, version: "CiRCLE PLUS", category: "maimai" },
  "break the speakers|dx|master":   { ilv: 14.7, version: "CiRCLE PLUS", category: "maimai", image: "assets/fillers/BreakTheSpeakers.png" },
};

// Per-title fallback metadata derived from chartOverrides.
// Keyed by lowercased title → { image, category } (first non-null wins).
const localSongMeta = (() => {
  const out = {};
  for (const [key, v] of Object.entries(chartOverrides)) {
    const title = key.split("|")[0];
    if (!out[title]) out[title] = {};
    if (v.image    && !out[title].image)    out[title].image    = v.image;
    if (v.category && !out[title].category) out[title].category = v.category;
  }
  return out;
})();

let allScores = [];
let filteredScores = [];
let sortCol = "rating";
let sortAsc = false;
let activeTab = "lookup";

// B50 state
let b50NewVersions = new Set();    // versions the user marked as "new" pool
let b50IgnoreNewer = false;
let b50Combined = false;
let b50Excluded = new Set(); // keys of scores excluded from B50
const B50_DEFAULT_NEW_COUNT = 2;   // # newest versions auto-selected on load / Latest button

// ── Rating functions ─────────────────────────────────────────────────────────

function getFactor(achievement) {
  const achv = Math.min(achievement, 100.5);
  for (const [minA, factor, maxA, maxFactor] of RANK_TABLE) {
    if (achv >= minA) {
      if (maxA !== null && achv >= maxA) return maxFactor;
      return factor;
    }
  }
  return 0.0;
}

function getRating(internalLevel, achievement) {
  const achv = Math.min(achievement, 100.5);
  // maimai DX Rating formula: internalLevel * (achv / 100) * factor * 100 => internalLevel * achv * factor
  return Math.floor(Math.abs(internalLevel) * (achv / 100) * getFactor(achv) * 100);
}

function getRankLabel(achievement) {
  const achv = Math.min(achievement, 100.5);
  for (const [threshold, label] of RANK_LABELS) {
    if (achv >= threshold) return label;
  }
  return "D";
}

function parseLevel(value) {
  const s = String(value || "").trim();
  if (s.endsWith("+")) {
    const n = parseFloat(s.slice(0, -1));
    return isNaN(n) ? 0 : n + 0.7;
  }
  const n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}

// ── Level filter helpers ─────────────────────────────────────────────────────
const VISIBLE_LEVELS = [
  "1","2","3","4","5","6",
  "7","7+","8","8+","9","9+",
  "10","10+","11","11+","12","12+",
  "13","13+","14","14+","15"
];

// Constant range [start, end] for a visible label.
// "X"  → [X.0, X.6]; "X+" → [X.7, X.9]; "15" capped at [15.0, 15.0].
function visibleLevelRange(label) {
  if (label === "15") return [15.0, 15.0];
  const isPlus = label.endsWith("+");
  const n = parseInt(isPlus ? label.slice(0, -1) : label, 10);
  if (isPlus) return [+(n + 0.7).toFixed(1), +(n + 0.9).toFixed(1)];
  return [n, +(n + 0.6).toFixed(1)];
}

function constantToVisibleLabel(c) {
  if (c >= 15.0) return "15";
  const floor = Math.floor(c);
  return (c - floor) >= 0.7 ? floor + "+" : String(floor);
}

// Snap min DOWN to the start of the visible level it falls in.
function snapMinDown(c) {
  if (c >= 15.0) return 15.0;
  const floor = Math.floor(c);
  return (c - floor) >= 0.7 ? +(floor + 0.7).toFixed(1) : floor;
}

// Snap max UP to the end of the visible level it falls in.
function snapMaxUp(c) {
  if (c >= 15.0) return 15.0;
  const floor = Math.floor(c);
  return (c - floor) >= 0.7 ? +(floor + 0.9).toFixed(1) : +(floor + 0.6).toFixed(1);
}

// Normalize fullwidth/special chars for matching (cache vs dxdata differences)
function normalizeTitle(s) {
  return s
    .normalize("NFC")      // compose decomposed chars (e.g. タ+゙ → ダ)
    .replace(/～/g, "~")   // fullwidth tilde → regular
    .replace(/＆/g, "&")   // fullwidth ampersand
    .replace(/　/g, " ")   // fullwidth space
    .replace(/？/g, "?")   // fullwidth question mark
    .replace(/！/g, "!")   // fullwidth exclamation
    .replace(/：/g, ":")   // fullwidth colon
    .replace(/＃/g, "#")   // fullwidth hash → regular
    .replace(/[\u2018\u2019]/g, "'") // smart quotes → straight apostrophe
    .replace(/[\u201C\u201D]/g, '"') // smart double quotes → straight
    .trim();
}

// Extract [DX]/[ST] from title and return cleaned title + type hint
function parseTitle(rawTitle) {
  const m = rawTitle.match(/\[(DX|ST|SD)\]\s*/i);
  if (m) {
    return {
      cleanTitle: rawTitle.replace(m[0], "").trim(),
      typeHint: m[1].toUpperCase() === "DX" ? "dx" : "std", // ST and SD both map to std
    };
  }
  return { cleanTitle: rawTitle, typeHint: null };
}

// Lookup helper: try typeHint first, then both types
function _lookupInStore(store, titleLower, alias, typeHint) {
  const diff = ALIAS_TO_DIFF[alias] || alias.toLowerCase();
  if (typeHint) {
    const v = store[`${titleLower}|${typeHint}|${diff}`];
    if (v != null) return { value: v, matchedType: typeHint };
  }
  for (const t of ["dx", "std"]) {
    const v = store[`${titleLower}|${t}|${diff}`];
    if (v != null) return { value: v, matchedType: t };
  }
  return null;
}

// Try raw title first, then with [DX]/[ST]/[SD] stripped, then song alias
function lookupChart(store, rawTitleLower, cleanTitleLower, alias, typeHint) {
  return _lookupInStore(store, rawTitleLower, alias, typeHint)
    ?? _lookupInStore(store, cleanTitleLower, alias, typeHint)
    ?? (songAliases[cleanTitleLower]
      ? _lookupInStore(store, songAliases[cleanTitleLower], alias, typeHint)
      : null);
}

// Lookup override data for a chart (fallback when server data missing)
function lookupOverride(titleLower, alias, typeHint) {
  const diff = ALIAS_TO_DIFF[alias] || alias.toLowerCase();
  if (typeHint) {
    const o = chartOverrides[`${titleLower}|${typeHint}|${diff}`];
    if (o) return { ...o, matchedType: typeHint };
  }
  for (const t of ["dx", "std"]) {
    const o = chartOverrides[`${titleLower}|${t}|${diff}`];
    if (o) return { ...o, matchedType: t };
  }
  return null;
}

// maimai DX version names that indicate DX era (v200+)
const DX_VERSIONS = new Set([
  "maimaiでらっくす", "maimaiでらっくす PLUS",
  "Splash", "Splash PLUS",
  "UNiVERSE", "UNiVERSE PLUS",
  "FESTiVAL", "FESTiVAL PLUS",
  "BUDDiES", "BUDDiES PLUS",
  "PRiSM", "PRiSM PLUS",
  "CiRCLE", "CiRCLE PLUS",
  "MAGiCAL",
]);

// Ordered list of all maimai versions (oldest → newest) for B50 sorting
const VERSION_ORDER = [
  "maimai", "maimai PLUS", "GreeN", "GreeN PLUS",
  "ORANGE", "ORANGE PLUS", "PiNK", "PiNK PLUS",
  "MURASAKi", "MURASAKi PLUS", "MiLK", "MiLK PLUS", "FiNALE",
  "maimaiでらっくす", "maimaiでらっくす PLUS",
  "Splash", "Splash PLUS",
  "UNiVERSE", "UNiVERSE PLUS",
  "FESTiVAL", "FESTiVAL PLUS",
  "BUDDiES", "BUDDiES PLUS",
  "PRiSM", "PRiSM PLUS",
  "CiRCLE", "CiRCLE PLUS",
  "MAGiCAL",
];
const VERSION_RANK = {};
VERSION_ORDER.forEach((v, i) => { VERSION_RANK[v] = i; });

const VERSION_ALIASES = {
  "maimaiDX": "maimaiでらっくす",
  "maimai DX": "maimaiでらっくす",
  "maimaiDX+": "maimaiでらっくす PLUS",
  "maimai DX+": "maimaiでらっくす PLUS",
  "Splash+": "Splash PLUS",
  "UNiVERSE+": "UNiVERSE PLUS",
  "FESTiVAL+": "FESTiVAL PLUS",
  "BUDDiES+": "BUDDiES PLUS",
  "PRiSM+": "PRiSM PLUS",
  "CiRCLE+": "CiRCLE PLUS",
};

function standardizeVersion(v) {
  if (!v) return "";
  const s = String(v).trim();
  return VERSION_ALIASES[s] || s;
}

function chartTypeFromVersion(versionStr) {
  const v = standardizeVersion(versionStr);
  if (!v) return "";
  return DX_VERSIONS.has(v) ? "DX" : "ST";
}

function getVersionRank(versionStr) {
  const v = standardizeVersion(versionStr);
  return VERSION_RANK[v] ?? -1;
}

// ── Data fetching ────────────────────────────────────────────────────────────

async function fetchChartData() {
  const status = document.getElementById("status");

  try {
    const res = await fetch(DXDATA_URL);
    const data = await res.json();

    allSongsList = data.songs || [];
    for (const song of allSongsList) {
      const title = normalizeTitle(song.title || "").toLowerCase();
      if (song.category) {
        songCategories[title] = song.category;
      }
      if (song.imageName) {
        songImages[title] = song.imageName;
        const normKey = normalizeMatchText(song.title || "");
        if (normKey && !songImagesNorm[normKey]) {
          songImagesNorm[normKey] = song.imageName;
        }
      }
      for (const sheet of song.sheets || []) {
        const type = (sheet.type || "").toLowerCase();
        const diff = (sheet.difficulty || "").toLowerCase();
        const key = `${title}|${type}|${diff}`;
        const ilv = sheet.internalLevelValue;
        if (ilv != null) {
          chartConstants[key] = ilv;
        }
        if (sheet.version) {
          songVersions[key] = sheet.version;
        }
      }
    }

    // Load song aliases from local config
    try {
      const aliasRes = await fetch("song_aliases.json");
      const aliasData = await aliasRes.json();
      if (aliasData && aliasData.aliases) {
        for (const [k, v] of Object.entries(aliasData.aliases)) {
          songAliases[k.toLowerCase()] = v.toLowerCase();
        }
      }
    } catch (e) {
      console.warn("Failed to load song aliases:", e);
    }

    status.textContent = "Chart data loaded. Ready for Lookup or Cache Import.";
  } catch (e) {
    console.warn("Failed to fetch chart data:", e);
    status.textContent = "Chart data unavailable (offline?). Upload your cache file — ratings will use display levels.";
  }

  // Try SEGA API for genre data (may fail due to CORS)
  try {
    const res = await fetch(SEGA_URL);
    const data = await res.json();
    for (const entry of data) {
      const title = normalizeTitle(entry.title || "").toLowerCase();
      if (entry.catcode && !songCategories[title]) {
        songCategories[title] = entry.catcode;
      }
    }
  } catch (_) {
    // CORS or network error — genre will use dxdata categories or be empty
  }

  // Initialize offline lookup features
  initLookupTab();
}

// ── Cache parsing (supports raw-deflate, zlib/gzip, plain JSON, and legacy ReflektoneEncrypt) ──

const REFLEKTONE_AES_KEY = "94625184621352165487465213218452";

const _AES_DEC_CTX = (() => {
  const SBOX = new Uint8Array(256);
  const INV_SBOX = new Uint8Array(256);
  const TD0 = new Uint32Array(256);
  const TD1 = new Uint32Array(256);
  const TD2 = new Uint32Array(256);
  const TD3 = new Uint32Array(256);

  function mul(a, b) {
    let p = 0;
    for (let i = 0; i < 8; i++) {
      if (b & 1) p ^= a;
      const hi = a & 0x80;
      a = (a << 1) & 0xff;
      if (hi) a ^= 0x1b;
      b >>>= 1;
    }
    return p;
  }

  let p = 1, q = 1;
  SBOX[0] = 0x63;
  INV_SBOX[0x63] = 0;
  for (let i = 0; i < 255; i++) {
    p = p ^ (p << 1) ^ (p & 0x80 ? 0x1b : 0);
    p &= 0xff;
    q ^= q << 1; q ^= q << 2; q ^= q << 4; q ^= (q & 0x80 ? 0x09 : 0);
    q &= 0xff;
    const xformed = q ^ ((q << 1) | (q >>> 7)) ^ ((q << 2) | (q >>> 6)) ^ ((q << 3) | (q >>> 5)) ^ ((q << 4) | (q >>> 4)) ^ 0x63;
    const s = xformed & 0xff;
    SBOX[p] = s;
    INV_SBOX[s] = p;
  }

  for (let a = 0; a < 256; a++) {
    const s = INV_SBOX[a];
    const d0 = ((mul(0x0e, s) << 24) | (mul(0x09, s) << 16) | (mul(0x0d, s) << 8) | mul(0x0b, s)) >>> 0;
    TD0[a] = d0;
    TD1[a] = ((d0 >>> 8) | (d0 << 24)) >>> 0;
    TD2[a] = ((d0 >>> 16) | (d0 << 16)) >>> 0;
    TD3[a] = ((d0 >>> 24) | (d0 << 8)) >>> 0;
  }

  const keyBytes = new TextEncoder().encode(REFLEKTONE_AES_KEY);
  const ek = new Uint32Array(60);
  for (let i = 0; i < 8; i++) {
    ek[i] = ((keyBytes[4 * i] << 24) | (keyBytes[4 * i + 1] << 16) | (keyBytes[4 * i + 2] << 8) | keyBytes[4 * i + 3]) >>> 0;
  }
  let rcon = 1;
  for (let i = 8; i < 60; i++) {
    let temp = ek[i - 1];
    if (i % 8 === 0) {
      temp = ((SBOX[(temp >>> 16) & 0xff] << 24) | (SBOX[(temp >>> 8) & 0xff] << 16) | (SBOX[temp & 0xff] << 8) | SBOX[(temp >>> 24) & 0xff]) >>> 0;
      temp = (temp ^ ((rcon << 24) >>> 0)) >>> 0;
      rcon = ((rcon << 1) ^ (rcon & 0x80 ? 0x1b : 0)) & 0xff;
    } else if (i % 8 === 4) {
      temp = ((SBOX[(temp >>> 24) & 0xff] << 24) | (SBOX[(temp >>> 16) & 0xff] << 16) | (SBOX[(temp >>> 8) & 0xff] << 8) | SBOX[temp & 0xff]) >>> 0;
    }
    ek[i] = (ek[i - 8] ^ temp) >>> 0;
  }

  const rk = new Uint32Array(60);
  for (let r = 0; r <= 14; r++) {
    const src = (14 - r) * 4;
    const dst = r * 4;
    for (let j = 0; j < 4; j++) {
      let w = ek[src + j];
      if (r > 0 && r < 14) {
        w = (TD0[SBOX[(w >>> 24) & 0xff]] ^ TD1[SBOX[(w >>> 16) & 0xff]] ^ TD2[SBOX[(w >>> 8) & 0xff]] ^ TD3[SBOX[w & 0xff]]) >>> 0;
      }
      rk[dst + j] = w;
    }
  }

  return { INV_SBOX, TD0, TD1, TD2, TD3, rk };
})();

function decryptReflektoneCache(base64Text) {
  const cleanB64 = base64Text.replace(/\s+/g, "");
  if (!cleanB64 || cleanB64.length % 4 !== 0 || /[^A-Za-z0-9+/=]/.test(cleanB64)) {
    throw new Error("Not a valid Base64 cache payload");
  }
  const binStr = atob(cleanB64);
  const len = binStr.length;
  if (len === 0 || len % 16 !== 0) {
    throw new Error("Encrypted cache length is not a multiple of 16 bytes");
  }
  const cipher = new Uint8Array(len);
  for (let i = 0; i < len; i++) cipher[i] = binStr.charCodeAt(i);

  const out = new Uint8Array(len);
  const { INV_SBOX, TD0, TD1, TD2, TD3, rk } = _AES_DEC_CTX;

  for (let off = 0; off < len; off += 16) {
    let s0 = (((cipher[off] << 24) | (cipher[off + 1] << 16) | (cipher[off + 2] << 8) | cipher[off + 3]) ^ rk[0]) >>> 0;
    let s1 = (((cipher[off + 4] << 24) | (cipher[off + 5] << 16) | (cipher[off + 6] << 8) | cipher[off + 7]) ^ rk[1]) >>> 0;
    let s2 = (((cipher[off + 8] << 24) | (cipher[off + 9] << 16) | (cipher[off + 10] << 8) | cipher[off + 11]) ^ rk[2]) >>> 0;
    let s3 = (((cipher[off + 12] << 24) | (cipher[off + 13] << 16) | (cipher[off + 14] << 8) | cipher[off + 15]) ^ rk[3]) >>> 0;

    for (let r = 1; r < 14; r++) {
      const base = r * 4;
      const t0 = (TD0[(s0 >>> 24) & 0xff] ^ TD1[(s3 >>> 16) & 0xff] ^ TD2[(s2 >>> 8) & 0xff] ^ TD3[s1 & 0xff] ^ rk[base]) >>> 0;
      const t1 = (TD0[(s1 >>> 24) & 0xff] ^ TD1[(s0 >>> 16) & 0xff] ^ TD2[(s3 >>> 8) & 0xff] ^ TD3[s2 & 0xff] ^ rk[base + 1]) >>> 0;
      const t2 = (TD0[(s2 >>> 24) & 0xff] ^ TD1[(s1 >>> 16) & 0xff] ^ TD2[(s0 >>> 8) & 0xff] ^ TD3[s3 & 0xff] ^ rk[base + 2]) >>> 0;
      const t3 = (TD0[(s3 >>> 24) & 0xff] ^ TD1[(s2 >>> 16) & 0xff] ^ TD2[(s1 >>> 8) & 0xff] ^ TD3[s0 & 0xff] ^ rk[base + 3]) >>> 0;
      s0 = t0; s1 = t1; s2 = t2; s3 = t3;
    }

    const r0 = (((INV_SBOX[(s0 >>> 24) & 0xff] << 24) | (INV_SBOX[(s3 >>> 16) & 0xff] << 16) | (INV_SBOX[(s2 >>> 8) & 0xff] << 8) | INV_SBOX[s1 & 0xff]) ^ rk[56]) >>> 0;
    const r1 = (((INV_SBOX[(s1 >>> 24) & 0xff] << 24) | (INV_SBOX[(s0 >>> 16) & 0xff] << 16) | (INV_SBOX[(s3 >>> 8) & 0xff] << 8) | INV_SBOX[s2 & 0xff]) ^ rk[57]) >>> 0;
    const r2 = (((INV_SBOX[(s2 >>> 24) & 0xff] << 24) | (INV_SBOX[(s1 >>> 16) & 0xff] << 16) | (INV_SBOX[(s0 >>> 8) & 0xff] << 8) | INV_SBOX[s3 & 0xff]) ^ rk[58]) >>> 0;
    const r3 = (((INV_SBOX[(s3 >>> 24) & 0xff] << 24) | (INV_SBOX[(s2 >>> 16) & 0xff] << 16) | (INV_SBOX[(s1 >>> 8) & 0xff] << 8) | INV_SBOX[s0 & 0xff]) ^ rk[59]) >>> 0;

    out[off] = (r0 >>> 24) & 0xff; out[off + 1] = (r0 >>> 16) & 0xff; out[off + 2] = (r0 >>> 8) & 0xff; out[off + 3] = r0 & 0xff;
    out[off + 4] = (r1 >>> 24) & 0xff; out[off + 5] = (r1 >>> 16) & 0xff; out[off + 6] = (r1 >>> 8) & 0xff; out[off + 7] = r1 & 0xff;
    out[off + 8] = (r2 >>> 24) & 0xff; out[off + 9] = (r2 >>> 16) & 0xff; out[off + 10] = (r2 >>> 8) & 0xff; out[off + 11] = r2 & 0xff;
    out[off + 12] = (r3 >>> 24) & 0xff; out[off + 13] = (r3 >>> 16) & 0xff; out[off + 14] = (r3 >>> 8) & 0xff; out[off + 15] = r3 & 0xff;
  }

  const pad = out[len - 1];
  if (pad < 1 || pad > 16) {
    throw new Error("Invalid PKCS7 padding after AES decryption");
  }
  for (let i = len - pad; i < len; i++) {
    if (out[i] !== pad) throw new Error("Corrupted PKCS7 padding in encrypted cache");
  }

  const plainText = new TextDecoder().decode(out.subarray(0, len - pad));
  return JSON.parse(plainText);
}

function parseCache(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  const decoder = new TextDecoder();

  // 1. Modern AstroDX 2.0+ raw-deflate JSON
  try {
    const raw = pako.inflateRaw(bytes);
    const parsed = JSON.parse(decoder.decode(raw));
    if (parsed && typeof parsed.level_metadata === "object") return parsed;
  } catch (_) {}

  // 2. Standard zlib / gzip JSON
  try {
    const raw = pako.inflate(bytes);
    const parsed = JSON.parse(decoder.decode(raw));
    if (parsed && typeof parsed.level_metadata === "object") return parsed;
  } catch (_) {}

  const asText = decoder.decode(bytes).trim();

  // 3. Plain JSON cache
  if (asText.startsWith("{")) {
    try {
      const parsed = JSON.parse(asText);
      if (parsed && typeof parsed.level_metadata === "object") return parsed;
    } catch (_) {}
  }

  // 4. Legacy AstroDX ReflektoneEncrypt (Base64 + AES-256-ECB + PKCS7 JSON)
  try {
    const parsed = decryptReflektoneCache(asText);
    if (parsed && typeof parsed.level_metadata === "object") return parsed;
  } catch (_) {}

  throw new Error("Unrecognized AstroDX cache format (expected raw-deflate JSON or legacy Base64 AES cache).");
}

// ── Score processing ─────────────────────────────────────────────────────────

function processScores(cache) {
  const scores = [];

  for (const [, meta] of Object.entries(cache.level_metadata || {})) {
    const rawTitle = meta.title || "";
    const { cleanTitle, typeHint } = parseTitle(rawTitle);
    const rawTitleLower = normalizeTitle(rawTitle).toLowerCase();
    const cleanTitleLower = normalizeTitle(cleanTitle).toLowerCase();
    const aliasTitle = songAliases[cleanTitleLower];
    const localMeta = localSongMeta[cleanTitleLower] || localSongMeta[rawTitleLower] || {};
    // Override values win when set; API fills in only what the override leaves blank.
    const genre = localMeta.category
      || songCategories[cleanTitleLower] || songCategories[rawTitleLower]
      || (aliasTitle && songCategories[aliasTitle])
      || "";
    const imageName = resolveSongImageName(cleanTitle, rawTitle, aliasTitle, localMeta);

    const dbSong = allSongsList.find(song => {
      const t = (song.title || "").toLowerCase();
      return t === cleanTitleLower || t === rawTitleLower || (aliasTitle && t === aliasTitle);
    });
    const searchAcronyms = dbSong ? dbSong.searchAcronyms || [] : [];

    for (const diff of meta.difficulties || []) {
      const stats = diff.stats || {};
      const plays = stats.completePlays || 0;
      if (plays === 0) continue;

      let alias = diff.alias || "";
      if (!alias && diff.id != null) {
        // Fallback for null difficulty aliases using diff.id
        const idToDiff = {
          1: "Basic",
          2: "Basic",
          3: "Advanced",
          4: "Expert",
          5: "Master",
          6: "Re:Master"
        };
        alias = idToDiff[diff.id] || "";
      }
      const value = diff.value || "";
      const acc = stats.achievementRate || 0;
      const ct = stats.clearType || 0;

      const lvMatch = lookupChart(chartConstants, rawTitleLower, cleanTitleLower, alias, typeHint);
      // Always look up override; per-field, override wins when set.
      const override = lookupOverride(cleanTitleLower, alias, typeHint);
      const internalLv = override?.ilv ?? (lvMatch ? lvMatch.value : parseLevel(value));

      const verMatch = lookupChart(songVersions, rawTitleLower, cleanTitleLower, alias, typeHint);
      const version = override?.version || (verMatch ? verMatch.value : "") || "maimai";

      // Determine chart type: from [DX]/[ST] prefix, matched sheet type, or version era
      let chartType = "";
      if (typeHint) {
        chartType = typeHint === "dx" ? "DX" : "ST";
      } else if (lvMatch || override) {
        const mt = (lvMatch || override).matchedType;
        chartType = mt === "dx" ? "DX" : "ST";
      } else if (version) {
        chartType = chartTypeFromVersion(version);
      }

      const baseRating = getRating(internalLv, acc);
      const apBonus = AP_CLEAR_TYPES.has(ct) ? 1 : 0;
      const totalRating = baseRating + apBonus;

      // Rating-if columns
      const ratingIf = {};
      for (const { key, minAchv } of RATING_IF_RANKS) {
        if (acc >= minAchv) {
          ratingIf[key] = null;
        } else {
          const hypothetical = getRating(internalLv, minAchv);
          ratingIf[key] = hypothetical - baseRating;
        }
      }

      scores.push({
        name: cleanTitle,
        rawName: rawTitle,
        chartType,
        version,
        genre,
        imageName,
        searchAcronyms,
        playcount: plays,
        difficulty: alias,
        level: internalLv,
        levelFromServer: !!(lvMatch || override?.ilv),
        clear: CLEAR_LABELS[ct] || "",
        clearType: ct,
        accuracy: acc,
        rank: getRankLabel(acc),
        rating: totalRating,
        internalLv,
        dxScore: stats.dxScore || 0,
        totalNotes: stats.totalNotesCount || 0,
        dxStars: getDxStars(stats.dxScore || 0, stats.totalNotesCount || 0),
        ...ratingIf,
      });
    }
  }

  // Deduplicate: same song+difficulty → keep highest rating
  const best = new Map();
  for (const s of scores) {
    const key = `${s.name.toLowerCase()}|${s.chartType}|${s.difficulty}`;
    const existing = best.get(key);
    if (!existing || s.rating > existing.rating) {
      best.set(key, s);
    }
  }

  return Array.from(best.values());
}

// ── Table rendering ──────────────────────────────────────────────────────────

function renderTable() {
  const tbody = document.getElementById("score-body");
  const info = document.getElementById("table-info");

  // Sort
  const col = sortCol;
  filteredScores.sort((a, b) => {
    let va = a[col], vb = b[col];
    if (va == null) va = -Infinity;
    if (vb == null) vb = -Infinity;
    if (typeof va === "string") {
      const cmp = va.localeCompare(vb);
      return sortAsc ? cmp : -cmp;
    }
    return sortAsc ? va - vb : vb - va;
  });

  // Build rows
  const fragment = document.createDocumentFragment();
  filteredScores.forEach((s, i) => {
    const tr = document.createElement("tr");
    tr.className = DIFF_CLASS[s.difficulty] || "";

    const cells = [
      i + 1,
      s.chartType,
      displayVersionName(s.version),
      displayCategoryName(s.genre),
      s.playcount,
    ];

    for (const val of cells) {
      const td = document.createElement("td");
      td.textContent = val;
      tr.appendChild(td);
    }

    // Name cell with inline preview button & jacket tooltip
    tr.appendChild(createPreviewNameCell(s));

    // Lv (bold)
    const tdLv = document.createElement("td");
    tdLv.textContent = s.levelFromServer ? s.level.toFixed(1) : s.level.toFixed(0);
    tdLv.className = "col-bold";
    tr.appendChild(tdLv);

    // Clear (image)
    const tdClear = document.createElement("td");
    if (s.clear) tdClear.innerHTML = clearImg(s.clear, 16);
    tr.appendChild(tdClear);

    // Accuracy
    const tdAcc = document.createElement("td");
    tdAcc.textContent = s.accuracy.toFixed(4) + "%";
    tr.appendChild(tdAcc);

    // Rank (image)
    const tdRank = document.createElement("td");
    tdRank.innerHTML = rankImg(s.rank, 16);
    tr.appendChild(tdRank);

    // Rating (bold)
    const tdRating = document.createElement("td");
    tdRating.textContent = s.rating;
    tdRating.className = "col-bold";
    tr.appendChild(tdRating);

    // DX Stars
    const tdDx = document.createElement("td");
    if (s.dxStars > 0) tdDx.innerHTML = dxStarImg(s.dxStars, 16);
    tr.appendChild(tdDx);

    // Rating-if columns
    for (const { key } of RATING_IF_RANKS) {
      const td = document.createElement("td");
      const gain = s[key];
      if (gain != null && gain > 0) {
        td.textContent = "+" + gain;
        td.className = "gain";
      }
      tr.appendChild(td);
    }

    fragment.appendChild(tr);
  });

  tbody.innerHTML = "";
  tbody.appendChild(fragment);
  info.textContent = `${filteredScores.length} scores`;

  if (firstRender) {
    tbody.classList.add("animate-rows");
    const rows = tbody.querySelectorAll("tr");
    const STAGGER_COUNT = Math.min(rows.length, 20);
    for (let i = 0; i < STAGGER_COUNT; i++) {
      rows[i].style.animationDelay = `${i * 0.02}s`;
    }
    // Remove after animation done
    setTimeout(() => {
      tbody.classList.remove("animate-rows");
      rows.forEach(r => r.style.animationDelay = "");
    }, STAGGER_COUNT * 20 + 300);
    firstRender = false;
  }
}

// Level filter state — defaults cover the full 1.0–15.0 range (no filter).
let levelMin = 1.0;
let levelMax = 15.0;
let levelMode = "visible";

function syncVisibleInputs() {
  document.getElementById("level-min-visible").value = constantToVisibleLabel(levelMin);
  document.getElementById("level-max-visible").value = constantToVisibleLabel(levelMax);
}
function syncConstantInputs() {
  document.getElementById("level-min-constant").value = levelMin.toFixed(1);
  document.getElementById("level-max-constant").value = levelMax.toFixed(1);
}

function initLevelFilter() {
  const minSel = document.getElementById("level-min-visible");
  const maxSel = document.getElementById("level-max-visible");
  for (const lv of VISIBLE_LEVELS) {
    minSel.add(new Option(lv, lv));
    maxSel.add(new Option(lv, lv));
  }
  // Defaults: full range
  minSel.value = "1";
  maxSel.value = "15";
  syncConstantInputs();

  minSel.addEventListener("change", () => {
    levelMin = visibleLevelRange(minSel.value)[0];
    if (levelMin > levelMax) { levelMax = visibleLevelRange(minSel.value)[1]; syncVisibleInputs(); }
    syncConstantInputs();
    applyFilters();
  });
  maxSel.addEventListener("change", () => {
    levelMax = visibleLevelRange(maxSel.value)[1];
    if (levelMax < levelMin) { levelMin = visibleLevelRange(maxSel.value)[0]; syncVisibleInputs(); }
    syncConstantInputs();
    applyFilters();
  });

  const minIn = document.getElementById("level-min-constant");
  const maxIn = document.getElementById("level-max-constant");
  minIn.addEventListener("input", () => {
    const v = parseFloat(minIn.value);
    if (!isNaN(v)) {
      levelMin = Math.max(1.0, Math.min(15.0, v));
      applyFilters();
    }
  });
  maxIn.addEventListener("input", () => {
    const v = parseFloat(maxIn.value);
    if (!isNaN(v)) {
      levelMax = Math.max(1.0, Math.min(15.0, v));
      applyFilters();
    }
  });

  // Mode toggle
  document.querySelectorAll(".level-mode-toggle button").forEach(btn => {
    btn.addEventListener("click", () => {
      levelMode = btn.dataset.mode;
      document.querySelectorAll(".level-mode-toggle button")
        .forEach(b => b.classList.toggle("active", b === btn));
      document.querySelector(".visible-inputs").classList.toggle("hidden", levelMode !== "visible");
      document.querySelector(".constant-inputs").classList.toggle("hidden", levelMode !== "constant");
      // Switching to visible: auto-snap so the dropdown actually reflects the filter.
      if (levelMode === "visible") {
        const before = [levelMin, levelMax];
        levelMin = snapMinDown(levelMin);
        levelMax = snapMaxUp(levelMax);
        syncVisibleInputs();
        syncConstantInputs();
        if (before[0] !== levelMin || before[1] !== levelMax) applyFilters();
      } else {
        syncConstantInputs();
      }
    });
  });

  // Snap button: expand range outward to nearest visible-level boundaries.
  document.getElementById("level-snap").addEventListener("click", () => {
    levelMin = snapMinDown(levelMin);
    levelMax = snapMaxUp(levelMax);
    syncVisibleInputs();
    syncConstantInputs();
    applyFilters();
  });
}

function applyFilters() {
  const query = document.getElementById("search").value.toLowerCase();
  const checkedDiffs = new Set(
    Array.from(document.querySelectorAll('#diff-filters input:checked'))
      .map(cb => cb.value)
  );

  // Use ±0.0001 tolerance for float comparison.
  const minTol = levelMin - 0.0001;
  const maxTol = levelMax + 0.0001;

  const qRomaji = toRomaji(query);

  filteredScores = allScores.filter(s => {
    if (!checkedDiffs.has(s.difficulty)) return false;
    if (query) {
      const nameRomaji = toRomaji(s.name.toLowerCase());
      const acronymMatch = (s.searchAcronyms || []).some(acr => 
        (acr || "").toLowerCase().includes(query)
      );
      if (!nameRomaji.includes(qRomaji) && !acronymMatch) return false;
    }
    if (s.level < minTol || s.level > maxTol) return false;
    return true;
  });

  renderTable();
}

// ── Best 50 ─────────────────────────────────────────────────────────────────

function scoreKey(s) {
  return `${s.name.toLowerCase()}|${s.chartType}|${s.difficulty}`;
}

// Returns the unique versions present in allScores, sorted newest-first.
function getAvailableVersions() {
  const set = new Set();
  for (const s of allScores) {
    if (s.version && getVersionRank(s.version) >= 0) set.add(s.version);
  }
  return Array.from(set).sort((a, b) => getVersionRank(b) - getVersionRank(a));
}

// Build the version-checkbox UI from played scores. Called on file load.
// Preserves any prior selection that's still valid.
function setupB50VersionPicker() {
  const host = document.getElementById("b50-version-checks");
  const wrap = document.getElementById("b50-new-versions");
  if (!host) return;

  const versions = getAvailableVersions();
  if (versions.length === 0) {
    wrap.classList.add("hidden");
    return;
  }
  wrap.classList.remove("hidden");

  // Drop versions from b50NewVersions that are no longer present.
  for (const v of Array.from(b50NewVersions)) {
    if (!versions.includes(v)) b50NewVersions.delete(v);
  }
  // First-time setup: default to the newest N.
  if (b50NewVersions.size === 0) {
    for (const v of versions.slice(0, B50_DEFAULT_NEW_COUNT)) b50NewVersions.add(v);
  }

  host.innerHTML = "";
  for (const v of versions) {
    const label = document.createElement("label");
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.value = String(v);
    cb.checked = b50NewVersions.has(v);
    label.classList.toggle("checked", cb.checked);
    cb.addEventListener("change", () => {
      if (cb.checked) b50NewVersions.add(v);
      else b50NewVersions.delete(v);
      label.classList.toggle("checked", cb.checked);
      renderB50();
    });
    label.appendChild(cb);
    label.appendChild(document.createTextNode(displayVersionName(v)));
    host.appendChild(label);
  }
}

function setB50NewVersions(versions) {
  b50NewVersions = new Set(versions);
  // Refresh checkbox visual state without rebuilding the DOM.
  const host = document.getElementById("b50-version-checks");
  if (host) {
    for (const cb of host.querySelectorAll("input[type=checkbox]")) {
      cb.checked = b50NewVersions.has(cb.value);
      cb.parentElement.classList.toggle("checked", cb.checked);
    }
  }
  renderB50();
}

function computeBest50() {
  // Use the user-selected "new" versions directly.
  const newVersions = b50NewVersions;

  // Determine max allowed version rank (for ignore-newer feature)
  let maxRank = Infinity;
  if (b50IgnoreNewer && newVersions.size > 0) {
    maxRank = Math.max(...Array.from(newVersions).map(v => getVersionRank(v)));
  }

  // Filter scores that have a known version and are not excluded
  const eligible = allScores.filter(s => {
    if (b50Excluded.has(scoreKey(s))) return false;
    const rank = getVersionRank(s.version);
    if (rank < 0) return false;
    if (b50IgnoreNewer && rank > maxRank) return false;
    return true;
  });

  // Split into new/old and sort by rating desc
  const newScores = eligible
    .filter(s => newVersions.has(s.version))
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 15);

  const oldScores = eligible
    .filter(s => !newVersions.has(s.version))
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 35);

  return { newScores, oldScores };
}

function animateRatingPlate(elementId, targetValue) {
  const el = document.getElementById(elementId);
  if (!el) return;
  const targetEl = el.querySelector(".rating-plate-value") || el;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    targetEl.textContent = targetValue;
    return;
  }

  const duration = 400;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    targetEl.textContent = Math.round(eased * targetValue);
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function renderB50() {
  const { newScores, oldScores } = computeBest50();

  const newSum = newScores.reduce((s, x) => s + x.rating, 0);
  const oldSum = oldScores.reduce((s, x) => s + x.rating, 0);
  const total = newSum + oldSum;

  const totalCount = newScores.length + oldScores.length;
  const PLATE_H_LIVE = 38;
  document.getElementById("b50-total").innerHTML = ratingPlateHtml(0, getRatingTier(total), PLATE_H_LIVE);

  animateRatingPlate("b50-old-sum", oldSum);
  animateRatingPlate("b50-new-sum", newSum);
  animateRatingPlate("b50-total", total);

  document.getElementById("b50-new-avg").textContent = newScores.length ? (newSum / newScores.length).toFixed(1) : "0";
  document.getElementById("b50-old-avg").textContent = oldScores.length ? (oldSum / oldScores.length).toFixed(1) : "0";
  document.getElementById("b50-total-avg").textContent = totalCount ? (total / totalCount).toFixed(1) : "0";

  // Build row list — separate (NEW block then OLD block) or combined (single sorted list)
  let rows;
  if (b50Combined) {
    const all = [
      ...newScores.map(s => ({ ...s, pool: "NEW" })),
      ...oldScores.map(s => ({ ...s, pool: "OLD" })),
    ].sort((a, b) => b.rating - a.rating);
    rows = all.map((s, i) => ({ ...s, idx: i + 1 }));
  } else {
    rows = [
      ...newScores.map((s, i) => ({ ...s, pool: "NEW", idx: i + 1 })),
      ...oldScores.map((s, i) => ({ ...s, pool: "OLD", idx: i + 1 })),
    ];
  }

  // Update excluded count / clear button
  const excludeInfo = document.getElementById("b50-exclude-info");
  if (b50Excluded.size > 0) {
    excludeInfo.innerHTML = `${b50Excluded.size} score(s) excluded <button id="b50-clear-excluded" type="button">Clear</button>`;
    document.getElementById("b50-clear-excluded").addEventListener("click", () => {
      b50Excluded.clear();
      renderB50();
    });
    excludeInfo.classList.remove("hidden");
  } else {
    excludeInfo.classList.add("hidden");
  }

  const tbody = document.getElementById("b50-body");
  const fragment = document.createDocumentFragment();

  for (const s of rows) {
    const tr = document.createElement("tr");
    tr.className = DIFF_CLASS[s.difficulty] || "";

    // Exclude button column
    const tdExcl = document.createElement("td");
    tdExcl.className = "b50-exclude-cell";
    const btn = document.createElement("button");
    btn.className = "b50-exclude-btn";
    btn.textContent = "\u00d7";
    btn.title = "Exclude from B50";
    btn.addEventListener("click", () => {
      b50Excluded.add(scoreKey(s));
      renderB50();
    });
    tdExcl.appendChild(btn);
    tr.appendChild(tdExcl);

    // # column
    const tdIdx = document.createElement("td");
    tdIdx.textContent = s.idx;
    tr.appendChild(tdIdx);

    // Pool column
    const tdPool = document.createElement("td");
    tdPool.textContent = s.pool;
    tdPool.className = s.pool === "NEW" ? "pool-new" : "pool-old";
    tr.appendChild(tdPool);

    // Rest of columns
    const cells = [
      s.chartType,
      displayVersionName(s.version),
      displayCategoryName(s.genre),
      s.playcount,
    ];

    for (const val of cells) {
      const td = document.createElement("td");
      td.textContent = val;
      tr.appendChild(td);
    }

    // Name cell with inline preview button & jacket tooltip
    tr.appendChild(createPreviewNameCell(s));

    // Lv (bold)
    const tdLv = document.createElement("td");
    tdLv.textContent = s.levelFromServer ? s.level.toFixed(1) : s.level.toFixed(0);
    tdLv.className = "col-bold";
    tr.appendChild(tdLv);

    // Clear (image)
    const tdClear = document.createElement("td");
    if (s.clear) tdClear.innerHTML = clearImg(s.clear, 16);
    tr.appendChild(tdClear);

    // Accuracy
    const tdAcc = document.createElement("td");
    tdAcc.textContent = s.accuracy.toFixed(4) + "%";
    tr.appendChild(tdAcc);

    // Rank (image)
    const tdRank = document.createElement("td");
    tdRank.innerHTML = rankImg(s.rank, 16);
    tr.appendChild(tdRank);

    // Rating (bold)
    const tdRating = document.createElement("td");
    tdRating.textContent = s.rating;
    tdRating.className = "col-bold";
    tr.appendChild(tdRating);

    // DX Stars
    const tdDx = document.createElement("td");
    if (s.dxStars > 0) tdDx.innerHTML = dxStarImg(s.dxStars, 16);
    tr.appendChild(tdDx);

    // Rating-if columns
    for (const { key } of RATING_IF_RANKS) {
      const td = document.createElement("td");
      td.className = "col-if";
      const gain = s[key];
      if (gain != null && gain > 0) {
        td.textContent = "+" + gain;
        td.classList.add("gain");
      }
      tr.appendChild(td);
    }

    fragment.appendChild(tr);
  }

  tbody.innerHTML = "";
  tbody.appendChild(fragment);

  renderB50TopPlays(newScores, oldScores);

  // Pre-fetch jacket images in background for export
  preloadExportImages([...newScores, ...oldScores]);
}

function renderB50TopPlays(newScores, oldScores) {
  const container = document.getElementById("b50-top-plays");

  function makeCard(s) {
    const diffCls = DIFF_CLASS[s.difficulty] || "";
    const isDX = s.chartType === "DX";
    const lvText = s.levelFromServer ? s.level.toFixed(1) : s.level.toFixed(0);
    const artSrc = s.imageName ? jacketUrl(s.imageName) : "";
    const artHtml = artSrc
      ? `<img class="tp-card-art tp-card-art-clickable" crossorigin="anonymous" data-cover-title="${escapeHtml(s.name)}" title="Click to change cover art" src="${artSrc}" onerror="this.style.visibility='hidden'">`
      : `<div class="tp-card-art tp-card-art-empty tp-card-art-clickable" data-cover-title="${escapeHtml(s.name)}" title="Click to add fan-chart cover art"></div>`;
    const clearStr = CLEAR_LABELS[s.clearType] || "";
    const clearHtml = clearStr ? clearImg(clearStr, 15) : "";
    const dxHtml = s.dxStars > 0 ? dxStarImg(s.dxStars, 13) : "";
    const typePill = isDX
      ? `<span class="tp-card-type-pill dx"><span class="dx-c1">D</span><span class="dx-c2">E</span><span class="dx-c3">L</span><span class="dx-c4">U</span><span class="dx-c5">X</span><span class="dx-c6">E</span></span>`
      : `<span class="tp-card-type-pill std">STANDARD</span>`;

    return `<div class="tp-card ${diffCls}">
      <div class="tp-card-top">
        <div class="tp-card-top-left">
          ${typePill}
          <span class="tp-card-name" title="${escapeHtml(s.name)}">${escapeHtml(s.name)}</span>
        </div>
        <span class="tp-card-constant">${lvText}</span>
      </div>
      <div class="tp-card-content">
        ${artHtml}
        <div class="tp-card-info">
          <div class="tp-card-rank-row">
            ${rankImg(s.rank, 15)}${clearHtml}${dxHtml}
          </div>
          <div class="tp-card-bottom-row">
            <div class="tp-card-meta-col">
              <div class="tp-card-accuracy">${s.accuracy.toFixed(4)}%</div>
              <div class="tp-card-difficulty">${escapeHtml(s.difficulty)}</div>
            </div>
            <span class="tp-card-rating">${s.rating}</span>
          </div>
        </div>
      </div>
    </div>`;
  }

  const oldCards = oldScores.map(makeCard).join("");
  const newCards = newScores.map(makeCard).join("");

  container.innerHTML = `
    <div class="tp-grids-row">
      <div class="tp-grid-section tp-old-section">
        <div class="tp-section-header old"><span class="tp-section-pill old">OLD CHARTS</span></div>
        <div class="tp-card-grid tp-grid-7">${oldCards}</div>
      </div>
      <div class="tp-grid-divider"></div>
      <div class="tp-grid-section tp-new-section">
        <div class="tp-section-header new"><span class="tp-section-pill new"><span>NEW</span><span><span class="tp-rb-c">C</span><span class="tp-rb-h">H</span><span class="tp-rb-a">A</span><span class="tp-rb-r">R</span><span class="tp-rb-t">T</span><span class="tp-rb-s">S</span></span></span></div>
        <div class="tp-card-grid tp-grid-3">${newCards}</div>
      </div>
    </div>`;

  const cards = container.querySelectorAll(".tp-card");
  cards.forEach((card, i) => {
    card.style.animationDelay = `${i * 0.02}s`;
  });
}

// ── Statistics ────────────────────────────────────────────────────────────────

const DX_STAR_THRESHOLDS = [
  { stars: 5, min: 97 },
  { stars: 4, min: 95 },
  { stars: 3, min: 93 },
  { stars: 2, min: 90 },
  { stars: 1, min: 85 },
];

function getDxStars(dxScore, totalNotes) {
  if (!totalNotes || totalNotes <= 0) return 0;
  const maxDx = totalNotes * 3;
  const pct = (dxScore / maxDx) * 100;
  for (const { stars, min } of DX_STAR_THRESHOLDS) {
    if (pct >= min) return stars;
  }
  return 0;
}

function jacketUrl(imageName) {
  if (!imageName) return "";
  if (
    imageName.startsWith("data:") ||
    imageName.startsWith("http://") ||
    imageName.startsWith("https://") ||
    imageName.startsWith("assets/")
  ) {
    return imageName;
  }
  return `${JACKET_CDN}/${imageName}.jpg`;
}

// ── Custom & Fan-Chart Cover Art Store (IndexedDB + Folder Import + iTunes) ─

const CoverDB = {
  _open() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error("IndexedDB unavailable")); return; }
      const req = indexedDB.open("astrodx-custom-covers", 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains("covers")) db.createObjectStore("covers");
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  },
  async getAll() {
    try {
      const db = await this._open();
      return await new Promise((resolve) => {
        const out = {};
        const tx = db.transaction("covers", "readonly");
        const store = tx.objectStore("covers");
        const req = store.openCursor();
        req.onsuccess = () => {
          const cursor = req.result;
          if (cursor) {
            if (typeof cursor.value === "string") out[cursor.key] = cursor.value;
            cursor.continue();
          } else {
            resolve(out);
          }
        };
        req.onerror = () => resolve(out);
      });
    } catch (_) {
      return {};
    }
  },
  async set(key, dataUrl) {
    try {
      const db = await this._open();
      await new Promise((resolve, reject) => {
        const tx = db.transaction("covers", "readwrite");
        tx.objectStore("covers").put(dataUrl, key);
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {}
  },
  async remove(key) {
    try {
      const db = await this._open();
      await new Promise((resolve, reject) => {
        const tx = db.transaction("covers", "readwrite");
        tx.objectStore("covers").delete(key);
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {}
  },
  async clear() {
    try {
      const db = await this._open();
      await new Promise((resolve, reject) => {
        const tx = db.transaction("covers", "readwrite");
        tx.objectStore("covers").clear();
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {}
  },
};

async function loadCustomCovers() {
  customCovers = await CoverDB.getAll();
}

function resolveSongImageName(cleanTitle, rawTitle, aliasTitle, localMeta) {
  const cleanKey = normalizeMatchText(cleanTitle);
  const rawKey = normalizeMatchText(rawTitle || cleanTitle);
  if (cleanKey && customCovers[cleanKey]) return customCovers[cleanKey];
  if (rawKey && customCovers[rawKey]) return customCovers[rawKey];

  if (localMeta && localMeta.image) return localMeta.image;

  const cleanLower = normalizeTitle(cleanTitle || "").toLowerCase();
  const rawLower = normalizeTitle(rawTitle || cleanTitle || "").toLowerCase();
  const aliasNorm = aliasTitle ? normalizeMatchText(aliasTitle) : "";

  return (
    songImages[cleanLower] ||
    songImages[rawLower] ||
    (aliasTitle && songImages[aliasTitle]) ||
    (cleanKey && songImagesNorm[cleanKey]) ||
    (rawKey && songImagesNorm[rawKey]) ||
    (aliasNorm && songImagesNorm[aliasNorm]) ||
    ""
  );
}

function refreshScoreCovers() {
  for (const s of allScores) {
    const raw = s.rawName || s.name || "";
    const cleanLower = normalizeTitle(s.name || "").toLowerCase();
    const rawLower = normalizeTitle(raw).toLowerCase();
    const aliasTitle = songAliases[cleanLower];
    const localMeta = localSongMeta[cleanLower] || localSongMeta[rawLower] || {};
    s.imageName = resolveSongImageName(s.name, raw, aliasTitle, localMeta);
  }
  if (allScores.length > 0) {
    renderB50();
    renderTable();
    if (activeTab === "stats") renderStats();
  }
}

function resizeImageToCoverDataUrl(fileOrBlob, size = 200) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(fileOrBlob);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL("image/jpeg", 0.86));
      } catch (_) {
        URL.revokeObjectURL(url);
        resolve(null);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(fileOrBlob);
    };
    img.src = url;
  });
}

async function searchItunesCovers(query, limit = 8) {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=song&limit=${limit}`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const data = await res.json();
  return (data.results || [])
    .filter(r => r.artworkUrl100)
    .map(r => ({
      title: r.trackName || r.collectionName || query,
      artist: r.artistName || "",
      artwork: r.artworkUrl100.replace("100x100bb", "300x300bb"),
    }));
}

let activeCoverEditTitle = "";

function openCoverPickerModal(title, currentImgSrc = "") {
  const modal = document.getElementById("cover-picker-modal");
  const titleEl = document.getElementById("cp-song-title");
  const previewImg = document.getElementById("cp-preview-img");
  const previewEmpty = document.getElementById("cp-preview-empty");
  const urlInput = document.getElementById("cp-url-input");
  const searchInput = document.getElementById("cp-search-input");
  const removeBtn = document.getElementById("cp-remove-btn");
  const statusEl = document.getElementById("cp-status");
  const grid = document.getElementById("cp-results-grid");
  if (!modal) return;

  activeCoverEditTitle = title || "";
  const normKey = normalizeMatchText(activeCoverEditTitle);
  const hasCustom = !!(normKey && customCovers[normKey]);

  if (titleEl) titleEl.textContent = activeCoverEditTitle;
  if (urlInput) urlInput.value = "";
  if (searchInput) searchInput.value = activeCoverEditTitle;
  if (removeBtn) removeBtn.classList.toggle("hidden", !hasCustom);
  if (grid) grid.innerHTML = "";
  if (statusEl) statusEl.textContent = "Pick an image from your device, paste a URL, or search online below (saved in browser).";

  const resolvedPreview = hasCustom ? customCovers[normKey] : (currentImgSrc ? jacketUrl(currentImgSrc) : "");
  if (previewImg && previewEmpty) {
    if (resolvedPreview) {
      previewImg.src = resolvedPreview;
      previewImg.classList.remove("hidden");
      previewEmpty.classList.add("hidden");
    } else {
      previewImg.removeAttribute("src");
      previewImg.classList.add("hidden");
      previewEmpty.classList.remove("hidden");
    }
  }

  modal.classList.remove("hidden");
  playUiSfx("click");
}

function setupCoverPicker() {
  const modal = document.getElementById("cover-picker-modal");
  const closeBtn = document.getElementById("cover-modal-close");
  const overlayBtn = document.getElementById("cover-modal-overlay-btn");
  const fileInput = document.getElementById("cp-file-input");
  const urlInput = document.getElementById("cp-url-input");
  const urlSaveBtn = document.getElementById("cp-url-save");
  const removeBtn = document.getElementById("cp-remove-btn");
  const searchInput = document.getElementById("cp-search-input");
  const searchBtn = document.getElementById("cp-search-btn");
  const statusEl = document.getElementById("cp-status");
  const grid = document.getElementById("cp-results-grid");
  const b50TopPlays = document.getElementById("b50-top-plays");
  const importBtn = document.getElementById("b50-import-covers-btn");
  const folderInput = document.getElementById("b50-covers-folder-input");
  const autofindBtn = document.getElementById("b50-autofind-covers-btn");

  function closeModal() {
    if (modal) modal.classList.add("hidden");
    activeCoverEditTitle = "";
  }

  async function saveCoverForTitle(title, dataUrl) {
    const key = normalizeMatchText(title);
    if (!key || !dataUrl) return;
    customCovers[key] = dataUrl;
    await CoverDB.set(key, dataUrl);
    refreshScoreCovers();
    playUiSfx("confirm");
    closeModal();
    showSyncToast(`Saved cover art for "${title}"`);
  }

  if (b50TopPlays) {
    b50TopPlays.addEventListener("click", (e) => {
      const target = e.target.closest(".tp-card-art-clickable");
      if (!target) return;
      const title = target.getAttribute("data-cover-title") || "";
      if (!title) return;
      const imgSrc = target.tagName === "IMG" ? (target.getAttribute("src") || "") : "";
      openCoverPickerModal(title, imgSrc);
    });
  }

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (overlayBtn) overlayBtn.addEventListener("click", closeModal);

  if (fileInput) {
    fileInput.addEventListener("change", async (e) => {
      const f = e.target.files?.[0];
      e.target.value = "";
      if (!f || !activeCoverEditTitle) return;
      if (statusEl) statusEl.textContent = "Processing cover image...";
      const dataUrl = await resizeImageToCoverDataUrl(f, 200);
      if (!dataUrl) {
        if (statusEl) statusEl.textContent = "Could not read that image file.";
        return;
      }
      await saveCoverForTitle(activeCoverEditTitle, dataUrl);
    });
  }

  if (urlSaveBtn && urlInput) {
    urlSaveBtn.addEventListener("click", async () => {
      const rawUrl = urlInput.value.trim();
      if (!rawUrl || !activeCoverEditTitle) return;
      if (statusEl) statusEl.textContent = "Fetching image from URL...";
      const inlined = await resolveExportImageDataUrl(rawUrl);
      await saveCoverForTitle(activeCoverEditTitle, inlined || rawUrl);
    });
  }

  if (removeBtn) {
    removeBtn.addEventListener("click", async () => {
      const key = normalizeMatchText(activeCoverEditTitle);
      if (!key) return;
      delete customCovers[key];
      await CoverDB.remove(key);
      refreshScoreCovers();
      playUiSfx("click");
      closeModal();
      showSyncToast(`Removed custom cover for "${activeCoverEditTitle}"`);
    });
  }

  async function runOnlineCoverSearch() {
    const q = (searchInput?.value || activeCoverEditTitle || "").trim();
    if (!q || !grid) return;
    playUiSfx("click");
    if (statusEl) statusEl.textContent = `Searching iTunes for "${q}"...`;
    grid.innerHTML = "";
    try {
      const items = await searchItunesCovers(q, 8);
      if (items.length === 0) {
        if (statusEl) statusEl.textContent = `No online cover results found for "${q}". Try shorter keywords or choose a file.`;
        return;
      }
      if (statusEl) statusEl.textContent = `Found ${items.length} covers — click one to apply:`;
      const frag = document.createDocumentFragment();
      for (const item of items) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cp-result-tile";
        btn.innerHTML = `<img src="${item.artwork}" alt="${escapeHtml(item.title)}" loading="lazy"><span class="cp-result-title">${escapeHtml(item.title)}</span><span class="cp-result-artist">${escapeHtml(item.artist)}</span>`;
        btn.addEventListener("click", async () => {
          if (statusEl) statusEl.textContent = "Saving cover art...";
          const dataUrl = await fetchUrlAsDataUrl(item.artwork, 10000, "default");
          await saveCoverForTitle(activeCoverEditTitle, dataUrl || item.artwork);
        });
        frag.appendChild(btn);
      }
      grid.appendChild(frag);
    } catch (_) {
      if (statusEl) statusEl.textContent = "Online cover search failed (offline?). Use Choose Image File instead.";
    }
  }

  if (searchBtn) searchBtn.addEventListener("click", runOnlineCoverSearch);
  if (searchInput) {
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); runOnlineCoverSearch(); }
    });
  }

  if (importBtn && folderInput) {
    importBtn.addEventListener("click", () => {
      playUiSfx("click");
      folderInput.click();
    });
    folderInput.addEventListener("change", async (e) => {
      const files = Array.from(e.target.files || []);
      e.target.value = "";
      if (files.length > 0) await importCoversFromFolder(files);
    });
  }

  if (autofindBtn) {
    autofindBtn.addEventListener("click", autoFindMissingB50Covers);
  }
}

async function importCoversFromFolder(files) {
  const btn = document.getElementById("b50-import-covers-btn");
  const prevLabel = btn ? btn.textContent : "Import Covers Folder";
  if (btn) { btn.disabled = true; btn.textContent = "Scanning folder..."; }

  try {
    const folders = new Map();
    for (const file of files) {
      const rel = file.webkitRelativePath || file.name;
      const parts = rel.split("/").filter(Boolean);
      if (parts.length < 2) continue;
      const dir = parts.slice(0, -1).join("/");
      const folderName = parts[parts.length - 2];
      const fname = parts[parts.length - 1].toLowerCase();
      if (!folders.has(dir)) folders.set(dir, { folderName, maidata: null, image: null, imagePriority: 99 });
      const rec = folders.get(dir);
      if (fname === "maidata.txt") {
        rec.maidata = file;
      } else if (/\.(jpg|jpeg|png|webp)$/.test(fname)) {
        const prio = fname.startsWith("bg.") ? 1 : (fname.startsWith("cover.") ? 2 : 3);
        if (prio < rec.imagePriority) {
          rec.image = file;
          rec.imagePriority = prio;
        }
      }
    }

    const playedKeys = new Set();
    for (const s of allScores) {
      const k1 = normalizeMatchText(s.name);
      const k2 = normalizeMatchText(s.rawName || "");
      if (k1) playedKeys.add(k1);
      if (k2) playedKeys.add(k2);
    }

    let imported = 0;
    const entries = Array.from(folders.values()).filter(rec => rec.image);
    for (const rec of entries) {
      if (playedKeys.size === 0 && imported >= 200) break;

      const candidateKeys = [];
      const parsedDir = parseTitle(rec.folderName).cleanTitle;
      candidateKeys.push(normalizeMatchText(rec.folderName), normalizeMatchText(parsedDir));

      if (rec.maidata) {
        try {
          const headText = await rec.maidata.slice(0, 4096).text();
          const m = headText.match(/^&title=(.+)$/m);
          if (m && m[1]) {
            const rawTitle = m[1].trim();
            const clean = parseTitle(rawTitle).cleanTitle;
            candidateKeys.unshift(normalizeMatchText(clean), normalizeMatchText(rawTitle));
          }
        } catch (_) {}
      }

      const uniqueKeys = Array.from(new Set(candidateKeys.filter(Boolean)));
      const matched = playedKeys.size > 0
        ? uniqueKeys.filter(k => playedKeys.has(k))
        : uniqueKeys.slice(0, 1);

      if (matched.length === 0) continue;

      const dataUrl = await resizeImageToCoverDataUrl(rec.image, 200);
      if (!dataUrl) continue;

      for (const k of matched) {
        customCovers[k] = dataUrl;
        await CoverDB.set(k, dataUrl);
      }
      imported++;
      if (btn) btn.textContent = `Importing covers (${imported})...`;
    }

    refreshScoreCovers();
    playUiSfx("confirm");
    showSyncToast(
      imported > 0
        ? `Imported ${imported} fan-chart covers into browser storage!`
        : "No matching chart folders with bg.jpg/bg.png found."
    );
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = prevLabel; }
  }
}

async function autoFindMissingB50Covers() {
  const btn = document.getElementById("b50-autofind-covers-btn");
  if (!btn || allScores.length === 0) return;

  const { newScores, oldScores } = computeBest50();
  const seen = new Set();
  const missing = [];
  for (const s of [...newScores, ...oldScores]) {
    if (s.imageName) continue;
    const key = normalizeMatchText(s.name);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    missing.push({ title: s.name, key });
  }

  if (missing.length === 0) {
    playUiSfx("click");
    showSyncToast("All Best 50 charts already have cover art!");
    return;
  }

  const prevLabel = btn.textContent;
  btn.disabled = true;
  let found = 0;

  try {
    const BATCH = 3;
    for (let i = 0; i < missing.length; i += BATCH) {
      const slice = missing.slice(i, i + BATCH);
      btn.textContent = `Finding covers (${Math.min(i + BATCH, missing.length)}/${missing.length})...`;
      await Promise.all(slice.map(async (item) => {
        try {
          const results = await searchItunesCovers(item.title, 3);
          if (results.length === 0) return;
          const exact = results.find(r => normalizeMatchText(r.title).includes(item.key) || item.key.includes(normalizeMatchText(r.title)));
          const pick = exact || results[0];
          const dataUrl = await fetchUrlAsDataUrl(pick.artwork, 10000, "default");
          if (!dataUrl) return;
          customCovers[item.key] = dataUrl;
          await CoverDB.set(item.key, dataUrl);
          found++;
        } catch (_) {}
      }));
    }

    refreshScoreCovers();
    playUiSfx(found > 0 ? "confirm" : "click");
    showSyncToast(`Found covers for ${found} / ${missing.length} missing Best 50 charts!`);
  } finally {
    btn.disabled = false;
    btn.textContent = prevLabel;
  }
}

function jacketImg(imageName, size) {
  if (!imageName) return "";
  const sz = size || 28;
  return `<img class="stat-jacket" src="${jacketUrl(imageName)}" width="${sz}" height="${sz}" loading="lazy" onerror="this.style.display='none'">`;
}

function buildBar(label, value, max, color) {
  const pct = max > 0 ? (value / max * 100) : 0;
  return `<div class="stat-bar-row">
    <span class="stat-bar-label">${label}</span>
    <div class="stat-bar-track">
      <div class="stat-bar-fill" style="width:${pct}%;background:${color}"></div>
    </div>
    <span class="stat-bar-value">${value}</span>
  </div>`;
}

function renderStats() {
  const container = document.getElementById("stats-container");
  const scores = allScores;

  // ── Play Summary ──
  const totalPlays = scores.reduce((s, x) => s + x.playcount, 0);
  const uniqueCharts = scores.length;
  const avgPlays = uniqueCharts ? (totalPlays / uniqueCharts).toFixed(1) : "0";

  // ── Most Played Charts (individual chart+difficulty) ──
  const topCharts = [...scores].sort((a, b) => b.playcount - a.playcount).slice(0, 10);
  const topChartMax = topCharts[0]?.playcount || 1;

  // ── Version Breakdown ──
  const versionPlays = new Map();
  for (const s of scores) {
    const v = s.version || "Unknown";
    versionPlays.set(v, (versionPlays.get(v) || 0) + s.playcount);
  }
  const versionEntries = Array.from(versionPlays.entries())
    .sort((a, b) => getVersionRank(a[0]) - getVersionRank(b[0]));
  const versionMax = Math.max(...versionEntries.map(e => e[1]), 1);

  // ── Genre Breakdown ──
  const genrePlays = new Map();
  for (const s of scores) {
    const g = s.genre || "Unknown";
    genrePlays.set(g, (genrePlays.get(g) || 0) + s.playcount);
  }
  const genreEntries = Array.from(genrePlays.entries()).sort((a, b) => b[1] - a[1]);
  const genreMax = Math.max(...genreEntries.map(e => e[1]), 1);

  // ── Difficulty Breakdown ──
  const diffOrder = ["Basic", "Advanced", "Expert", "Master", "Re:Master"];
  const diffColors = { Basic: "#22bb5b", Advanced: "#fb9c2d", Expert: "#f64861", Master: "#9e45e2", "Re:Master": "#d972ff" };
  const diffPlays = new Map();
  for (const s of scores) diffPlays.set(s.difficulty, (diffPlays.get(s.difficulty) || 0) + s.playcount);
  const diffMax = Math.max(...diffOrder.map(d => diffPlays.get(d) || 0), 1);

  // ── DX Stars ──
  const starCounts = [0, 0, 0, 0, 0, 0];
  for (const s of scores) {
    starCounts[getDxStars(s.dxScore, s.totalNotes)]++;
  }
  const starMax = Math.max(...starCounts, 1);

  // ── Rank Distribution ──
  const rankOrder = ["D", "C", "B", "BB", "BBB", "A", "AA", "AAA", "S", "S+", "SS", "SS+", "SSS", "SSS+"];
  const rankCounts = new Map();
  for (const r of rankOrder) rankCounts.set(r, 0);
  for (const s of scores) rankCounts.set(s.rank, (rankCounts.get(s.rank) || 0) + 1);
  const rankMax = Math.max(...rankOrder.map(r => rankCounts.get(r) || 0), 1);

  // ── Clear Type Distribution ──
  const clearOrder = [
    { key: "clear", label: "Clear", types: [0, 1, 2] },
    { key: "fc", label: "FC", types: [3] },
    { key: "fcp", label: "FC+", types: [4] },
    { key: "ap", label: "AP", types: [5] },
    { key: "app", label: "AP+", types: [6] },
  ];
  const clearColors = { clear: "#888", fc: "#44bbee", fcp: "#33ddaa", ap: "#ffcc44", app: "#ff8844" };
  const clearCounts = {};
  for (const c of clearOrder) clearCounts[c.key] = 0;
  for (const s of scores) {
    for (const c of clearOrder) {
      if (c.types.includes(s.clearType)) { clearCounts[c.key]++; break; }
    }
  }
  const clearMax = Math.max(...Object.values(clearCounts), 1);

  // ── Build HTML ──
  let html = `<div class="stats-grid">`;

  // Play Summary
  html += `<div class="stat-card stat-card-wide">
    <h3>Play Summary</h3>
    <div class="stat-summary-row">
      <div class="stat-big"><span class="stat-big-num">${totalPlays.toLocaleString()}</span><span class="stat-big-label">Total Plays</span></div>
      <div class="stat-big"><span class="stat-big-num">${uniqueCharts}</span><span class="stat-big-label">Charts Played</span></div>
      <div class="stat-big"><span class="stat-big-num">${avgPlays}</span><span class="stat-big-label">Avg Plays/Chart</span></div>
    </div>
  </div>`;

  // Most Played Charts
  html += `<div class="stat-card stat-card-wide">
    <h3>Most Played Charts</h3>
    <div class="top-charts">`;
  for (let i = 0; i < topCharts.length; i++) {
    const s = topCharts[i];
    const diffCls = DIFF_CLASS[s.difficulty] || "";
    const jacket = s.imageName
      ? `<img class="top-chart-jacket" src="${jacketUrl(s.imageName)}" loading="lazy" onerror="this.style.visibility='hidden'">`
      : `<div class="top-chart-jacket top-chart-jacket-empty"></div>`;
    const typeTag = s.chartType ? `[${s.chartType}]` : "";
    const clearStr = s.clear || "";
    html += `<div class="top-chart-row">
      <span class="top-chart-rank">${i + 1}</span>
      ${jacket}
      <div class="top-chart-info">
        <span class="top-chart-name ${diffCls}">${s.name} <span class="top-chart-type">${typeTag}</span></span>
        <span class="top-chart-meta"><span class="${diffCls}">${s.difficulty}</span> <span class="top-chart-lv">${s.levelFromServer ? s.level.toFixed(1) : s.level.toFixed(0)}</span></span>
      </div>
      <div class="top-chart-stats">
        <span class="top-chart-acc">${s.accuracy.toFixed(2)}%</span>
        <span class="top-chart-icons">${rankImg(s.rank, 14)}${clearStr ? " " + clearImg(clearStr, 14) : ""}${s.dxStars > 0 ? " " + dxStarImg(s.dxStars, 14) : ""}</span>
      </div>
      <span class="top-chart-plays">${s.playcount} plays</span>
    </div>`;
  }
  html += `</div></div>`;

  // Version Breakdown
  html += `<div class="stat-card">
    <h3>Version Breakdown</h3>`;
  for (const [v, count] of versionEntries) {
    html += buildBar(displayVersionName(v), count, versionMax, "linear-gradient(90deg, #38bdf8, #8b5cf6)");
  }
  html += `</div>`;

  // Genre Breakdown
  html += `<div class="stat-card">
    <h3>Genre Breakdown</h3>`;
  for (const [g, count] of genreEntries) {
    html += buildBar(displayCategoryName(g), count, genreMax, "linear-gradient(90deg, #24d9b5, #22a7ff)");
  }
  html += `</div>`;

  // Difficulty Breakdown
  html += `<div class="stat-card">
    <h3>Difficulty Breakdown</h3>`;
  for (const d of diffOrder) {
    html += buildBar(d, diffPlays.get(d) || 0, diffMax, diffColors[d] || "#9e45e2");
  }
  html += `</div>`;

  // DX Stars
  html += `<div class="stat-card">
    <h3>DX Score Stars</h3>`;
  for (let i = 0; i <= 5; i++) {
    const label = i === 0 ? "No stars" : dxStarImg(i, 18);
    html += buildBar(label, starCounts[i], starMax, i === 0 ? "#94a3b8" : `hsl(${38 + i * 8}, 95%, ${52 + i * 3}%)`);
  }
  html += `</div>`;

  // Rank Distribution
  html += `<div class="stat-card">
    <h3>Rank Distribution</h3>`;
  for (const r of rankOrder) {
    const c = rankCounts.get(r) || 0;
    html += buildBar(rankImg(r, 14), c, rankMax, "linear-gradient(90deg, #8b5cf6, #ff69b4)");
  }
  html += `</div>`;

  // Clear Type Distribution
  html += `<div class="stat-card">
    <h3>Clear Type</h3>`;
  for (const c of clearOrder) {
    const label = CLEAR_IMAGES[c.label] ? clearImg(c.label, 14) : c.label;
    html += buildBar(label, clearCounts[c.key], clearMax, clearColors[c.key]);
  }
  html += `</div>`;

  html += `</div>`;
  container.innerHTML = html;
}

// ── B50 Export (standalone page approach) ────────────────────────────────────

const IMG_PROXY = "https://images.weserv.nl/?url=";

// Convert local asset to data URL for embedding in export page
const _assetDataUrls = new Map();
function assetToDataUrl(path) {
  if (_assetDataUrls.has(path)) return _assetDataUrls.get(path);
  const p = new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.width; c.height = img.height;
      c.getContext("2d").drawImage(img, 0, 0);
      try { resolve(c.toDataURL("image/png")); }
      catch { resolve(path); }
    };
    img.onerror = () => resolve(path);
    img.src = path;
  });
  _assetDataUrls.set(path, p);
  return p;
}

// Preload asset data URLs when B50 renders
function preloadExportImages(scores) {
  // Preload all rank/clear/dxstar assets as data URLs
  for (const src of Object.values(RANK_IMAGES)) assetToDataUrl(src);
  for (const src of Object.values(CLEAR_IMAGES)) assetToDataUrl(src);
  for (const src of Object.values(DXSTAR_IMAGES)) assetToDataUrl(src);
}

function showExportModal(nodeOrCanvas, downloadUrl = null, revokeOnClose = false) {
  const modal = document.getElementById("export-modal");
  const modalBody = document.getElementById("modal-body");
  const closeBtn = document.getElementById("modal-close");
  const overlayBtn = document.getElementById("modal-overlay-btn");

  if (!modal || !modalBody) return;

  modalBody.innerHTML = "";
  const wrap = document.createElement("div");
  wrap.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:0.85rem;width:100%;";
  if (nodeOrCanvas.tagName === "IMG") {
    nodeOrCanvas.style.cssText = "max-width:100%;height:auto;border-radius:14px;border:3px solid #ffffff;box-shadow:var(--shadow-arcade);display:block;";
  }
  wrap.appendChild(nodeOrCanvas);
  if (downloadUrl) {
    const dlLink = document.createElement("a");
    dlLink.href = downloadUrl;
    dlLink.download = "best50.png";
    dlLink.className = "prism-pill-btn";
    dlLink.style.textDecoration = "none";
    dlLink.textContent = "Download best50.png";
    wrap.appendChild(dlLink);
  }
  modalBody.appendChild(wrap);
  modal.classList.remove("hidden");

  function closeModal() {
    modal.classList.add("hidden");
    modalBody.innerHTML = "";
    if (revokeOnClose && downloadUrl && downloadUrl.startsWith("blob:")) {
      URL.revokeObjectURL(downloadUrl);
    }
    closeBtn.removeEventListener("click", closeModal);
    overlayBtn.removeEventListener("click", closeModal);
  }

  closeBtn.addEventListener("click", closeModal);
  overlayBtn.addEventListener("click", closeModal);
}

function loadHtml2Canvas() {
  if (window.html2canvas) return Promise.resolve(window.html2canvas);
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";
    s.onload = () => resolve(window.html2canvas);
    s.onerror = (err) => reject(new Error("Failed to load html2canvas library. Please check your internet connection."));
    document.head.appendChild(s);
  });
}

const _exportImgCache = new Map();
const IMG_PROXY_ALT = "https://wsrv.nl/?url=";

async function fetchUrlAsDataUrl(url, timeoutMs = 10000, cacheMode = "default") {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    let mode = "cors";
    try {
      const parsed = new URL(url, window.location.href);
      if (parsed.origin === window.location.origin) mode = "same-origin";
    } catch (_) {}
    const res = await fetch(url, { signal: ctrl.signal, mode, cache: cacheMode });
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch (_) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function resolveExportImageDataUrl(src) {
  if (!src) return Promise.resolve(null);
  if (src.startsWith("data:")) return Promise.resolve(src);
  if (_exportImgCache.has(src)) return _exportImgCache.get(src);

  const p = (async () => {
    // 1. Local relative assets (logos, backgrounds, avatars, plates, rank/clear/star icons)
    if (!src.startsWith("http://") && !src.startsWith("https://")) {
      try {
        const absUrl = new URL(src, window.location.href).href;
        if (absUrl.startsWith("http://") || absUrl.startsWith("https://")) {
          const fetched = await fetchUrlAsDataUrl(absUrl, 10000, "default");
          if (fetched) return fetched;
        }
      } catch (_) {}
      const dataUrl = await assetToDataUrl(src);
      return dataUrl && dataUrl.startsWith("data:") ? dataUrl : null;
    }

    // 2. Same-origin HTTP assets
    try {
      const u = new URL(src, window.location.href);
      if (u.origin === window.location.origin) {
        return await fetchUrlAsDataUrl(u.href, 10000, "default");
      }
    } catch (_) {}

    // 3. Remote shama.dxrating.net jackets:
    //    local proxy (when running sync_server.py) -> direct CORS fetch -> wsrv.nl -> images.weserv.nl
    if (src.startsWith(JACKET_CDN + "/")) {
      const filename = src.slice(JACKET_CDN.length + 1);
      if (syncServerOnline) {
        const proxied = await fetchUrlAsDataUrl(`/api/proxy/jacket/${encodeURIComponent(filename)}`, 10000, "default");
        if (proxied) return proxied;
      }
      const direct = await fetchUrlAsDataUrl(src, 10000, "no-cache");
      if (direct) return direct;
      const wsrv = await fetchUrlAsDataUrl(`${IMG_PROXY_ALT}${encodeURIComponent(src)}&output=jpg`, 10000, "default");
      if (wsrv) return wsrv;
      return await fetchUrlAsDataUrl(`${IMG_PROXY}${encodeURIComponent(src)}&output=jpg`, 10000, "default");
    }

    // 4. Other remote images (e.g. LXNS remote avatar) -> direct CORS -> wsrv -> weserv
    const direct = await fetchUrlAsDataUrl(src, 10000, "no-cache");
    if (direct) return direct;
    const wsrv = await fetchUrlAsDataUrl(`${IMG_PROXY_ALT}${encodeURIComponent(src)}&output=png`, 10000, "default");
    if (wsrv) return wsrv;
    return await fetchUrlAsDataUrl(`${IMG_PROXY}${encodeURIComponent(src)}&output=png`, 10000, "default");
  })().then((result) => {
    if (!result) _exportImgCache.delete(src);
    return result;
  });

  _exportImgCache.set(src, p);
  return p;
}

async function exportB50Image() {
  const btn = document.getElementById("b50-export");
  if (!btn) return;
  btn.disabled = true;
  btn.textContent = "Loading renderer...";

  const el = document.getElementById("b50-capture");
  try {
    await loadHtml2Canvas();

    if (!el) {
      alert("Capture region not found.");
      return;
    }

    btn.textContent = "Preparing images...";
    el.classList.add("exporting");

    const activeTplId = el.dataset.template || "prism-plus";
    const activeTpl = B50_TEMPLATES.find(t => t.id === activeTplId);
    const bg = activeTpl ? activeTpl.fallbackBg : "#6b58a8";

    // Collect every <img> src + board CSS background image and resolve in batches of 8
    const imgs = Array.from(el.querySelectorAll("img"));
    const uniqueSrcs = Array.from(new Set([
      ...imgs.map(img => img.getAttribute("src") || "").filter(Boolean),
      ...(activeTpl && activeTpl.bg ? [activeTpl.bg] : []),
    ]));
    const resolvedMap = new Map();
    const BATCH_SIZE = 8;
    let doneCount = 0;
    for (let i = 0; i < uniqueSrcs.length; i += BATCH_SIZE) {
      const batch = uniqueSrcs.slice(i, i + BATCH_SIZE);
      await Promise.all(batch.map(async (rawSrc) => {
        const dataUrl = await resolveExportImageDataUrl(rawSrc);
        resolvedMap.set(rawSrc, dataUrl);
        doneCount++;
        btn.textContent = `Preparing images (${doneCount}/${uniqueSrcs.length})...`;
      }));
    }

    const bgDataUrl = activeTpl && activeTpl.bg ? resolvedMap.get(activeTpl.bg) : null;

    btn.textContent = "Rendering...";

    function freezeClone(clonedDoc, hideUnresolvedExternal) {
      const clonedCapture = clonedDoc.getElementById("b50-capture");
      if (!clonedCapture) return;
      clonedCapture.classList.add("exporting");
      clonedCapture.style.margin = "0";
      if (clonedCapture.parentElement) {
        clonedCapture.parentElement.style.overflow = "visible";
        clonedCapture.parentElement.style.width = "auto";
        clonedCapture.parentElement.style.maxWidth = "none";
      }
      if (bgDataUrl) {
        clonedCapture.style.setProperty("--b50-bg-image", `url("${bgDataUrl}")`);
      }
      clonedCapture.querySelectorAll(".tp-card").forEach(card => {
        card.style.animation = "none";
        card.style.animationDelay = "0s";
        card.style.opacity = "1";
        card.style.transform = "none";
      });
      clonedCapture.querySelectorAll("img").forEach(img => {
        const rawSrc = img.getAttribute("src") || "";
        if (!rawSrc) return;
        const dataUrl = resolvedMap.get(rawSrc);
        if (dataUrl) {
          img.removeAttribute("crossorigin");
          img.setAttribute("src", dataUrl);
          img.style.visibility = "visible";
        } else if (hideUnresolvedExternal && (rawSrc.startsWith("http://") || rawSrc.startsWith("https://"))) {
          img.style.visibility = "hidden";
          img.removeAttribute("src");
        }
      });
    }

    const renderWidth = el.scrollWidth || el.offsetWidth || 1460;
    const renderHeight = el.scrollHeight || el.offsetHeight || 820;
    const h2cOpts = {
      backgroundColor: bg,
      scale: 2,
      width: renderWidth,
      height: renderHeight,
      windowWidth: Math.max(document.documentElement.clientWidth, renderWidth + 40),
      windowHeight: Math.max(document.documentElement.clientHeight, renderHeight + 40),
      scrollX: 0,
      scrollY: 0,
      useCORS: true,
      allowTaint: false,
      logging: false,
    };

    let canvas = await html2canvas(el, {
      ...h2cOpts,
      onclone: (clonedDoc) => freezeClone(clonedDoc, true),
    });

    const isMobile = /(iPhone|iPad|iPod|Android)/i.test(navigator.userAgent);
    try {
      const blob = await new Promise((resolve) => {
        if (canvas.toBlob) canvas.toBlob(resolve, "image/png");
        else resolve(null);
      });
      const exportUrl = blob ? URL.createObjectURL(blob) : canvas.toDataURL("image/png");
      const revokeOnClose = !!blob;

      if (isMobile) {
        const previewImg = document.createElement("img");
        previewImg.src = exportUrl;
        previewImg.alt = "Best 50 Board";
        showExportModal(previewImg, exportUrl, revokeOnClose);
        playUiSfx("confirm");
        showSyncToast("Board ready — tap Download or hold image to save!");
      } else {
        const a = document.createElement("a");
        a.download = "best50.png";
        a.href = exportUrl;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        if (revokeOnClose) setTimeout(() => URL.revokeObjectURL(exportUrl), 10000);
        playUiSfx("confirm");
        showSyncToast("Exported best50.png!");
      }
    } catch (downloadErr) {
      console.warn("Direct export blocked (canvas is tainted). Falling back to modal.", downloadErr);
      canvas = await html2canvas(el, {
        ...h2cOpts,
        useCORS: false,
        allowTaint: true,
        onclone: (clonedDoc) => freezeClone(clonedDoc, false),
      });
      showExportModal(canvas);
    }
  } catch (e) {
    console.error("Export error:", e);
    alert(e.message || "Export failed. Make sure chart images are loaded correctly, or take a manual screenshot of the Best 50 board.");
  } finally {
    if (el) el.classList.remove("exporting");
    btn.disabled = false;
    btn.textContent = "Export Board as Image";
  }
}

function switchTab(tab) {
  const tabButton = document.querySelector(`.tab[data-tab="${tab}"]`);
  if (tabButton && tabButton.disabled) return;

  activeTab = tab;
  document.querySelectorAll(".tab").forEach(t => {
    t.classList.toggle("active", t.dataset.tab === tab);
  });
  
  document.getElementById("tab-lookup").classList.toggle("hidden", tab !== "lookup");
  document.getElementById("tab-preview")?.classList.toggle("hidden", tab !== "preview");
  document.getElementById("tab-upload").classList.toggle("hidden", tab !== "upload");
  document.getElementById("tab-all").classList.toggle("hidden", tab !== "all");
  document.getElementById("tab-b50").classList.toggle("hidden", tab !== "b50");
  document.getElementById("tab-stats").classList.toggle("hidden", tab !== "stats");

  if (tab === "preview") {
    const frame = document.getElementById("chart-preview-frame");
    if (frame && !frame.getAttribute("src") && frame.dataset.src) {
      frame.src = frame.dataset.src;
    }
  }
  if (tab === "b50" && allScores.length > 0) {
    renderB50();
  }
  if (tab === "stats" && allScores.length > 0) {
    renderStats();
  }
}

function openChartPreview(titleEncoded) {
  const title = decodeURIComponent(titleEncoded || "");
  const contextBar = document.getElementById("preview-context-bar");
  const titleEl = document.getElementById("preview-song-title");
  if (title && contextBar && titleEl) {
    titleEl.textContent = title;
    contextBar.classList.remove("hidden");
  }
  playUiSfx("tab");
  switchTab("preview");
}

function setupChartPreview() {
  const copyBtn = document.getElementById("preview-copy-title");
  const titleEl = document.getElementById("preview-song-title");
  const reloadBtn = document.getElementById("preview-reload-btn");
  const fsBtn = document.getElementById("preview-fullscreen-btn");
  const frame = document.getElementById("chart-preview-frame");
  const frameWrap = document.querySelector(".preview-frame-wrap");

  if (copyBtn && titleEl) {
    copyBtn.addEventListener("click", async () => {
      playUiSfx("click");
      const text = titleEl.textContent || "";
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        showSyncToast("Song title copied — paste in Mai Notes");
      } catch (_) {
        showSyncToast(`Title: ${text}`);
      }
    });
  }

  if (reloadBtn && frame) {
    reloadBtn.addEventListener("click", () => {
      playUiSfx("click");
      frame.src = frame.dataset.src || frame.src;
    });
  }

  if (fsBtn && frameWrap) {
    fsBtn.addEventListener("click", () => {
      playUiSfx("click");
      if (frameWrap.requestFullscreen) {
        frameWrap.requestFullscreen().catch(() => {});
      }
    });
  }
}

function createPreviewNameCell(s) {
  const tdName = document.createElement("td");
  if (s.imageName) {
    tdName.className = "has-jacket";
    tdName.style.setProperty("--jacket", `url(${jacketUrl(s.imageName)})`);
  }
  const wrap = document.createElement("span");
  wrap.className = "row-name-wrap";

  const playBtn = document.createElement("button");
  playBtn.type = "button";
  playBtn.className = "row-preview-btn";
  playBtn.textContent = "▶";
  playBtn.title = `Preview ${s.name} (${s.difficulty}) chart + music`;
  playBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    openSongPreviewModal({
      title: s.name,
      difficulty: s.difficulty,
      chartType: s.chartType,
      level: s.level,
      levelFromServer: s.levelFromServer,
      imageName: s.imageName,
      accuracy: s.accuracy,
      rank: s.rank,
    });
  });

  const nameSpan = document.createElement("span");
  nameSpan.textContent = s.name;

  wrap.appendChild(playBtn);
  wrap.appendChild(nameSpan);
  tdName.appendChild(wrap);
  return tdName;
}

let activeSongPreview = null;
let activeSongPreviewMode = "video";

const MAINOTES_DIFF_KEY = {
  basic: "bas",
  advanced: "adv",
  expert: "exp",
  master: "mas",
  "re:master": "remas",
};

function normalizeMatchText(text) {
  const nfkc = String(text || "").normalize("NFKC").toLowerCase();
  const cleaned = nfkc.replace(/[^0-9a-z\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]+/g, "");
  return cleaned || nfkc.trim();
}

let maiNotesIndexPromise = null;
function ensureMaiNotesIndex() {
  if (maiNotesIndexPromise) return maiNotesIndexPromise;
  maiNotesIndexPromise = fetch("data/mainotes_index.json", { cache: "default" })
    .then(res => (res.ok ? res.json() : null))
    .then(data => (data && data.index ? data.index : null))
    .catch(() => {
      maiNotesIndexPromise = null;
      return null;
    });
  return maiNotesIndexPromise;
}

function lookupMaiNotesStatic(index, title, diff, chartType) {
  if (!index || !title) return null;
  let entry = index[normalizeMatchText(title)];
  if (!entry) {
    const normLow = normalizeTitle(title).toLowerCase();
    const alias = songAliases[normLow];
    if (alias) entry = index[normalizeMatchText(alias)];
  }
  if (!entry) return null;

  const diffKey = MAINOTES_DIFF_KEY[(diff || "Master").trim().toLowerCase()] || "mas";
  const wantType = (chartType || "").trim().toUpperCase();
  const typeOrder = wantType === "ST" ? ["ST", "DX"] : ["DX", "ST"];

  for (const t of typeOrder) {
    const bucket = entry[t];
    if (bucket && bucket[diffKey]) {
      const uuid = bucket[diffKey];
      return {
        uuid,
        title: entry.t || title,
        type: t,
        playerUrl: `https://mai-notes.com/player/${uuid}`,
        proxyPlayerUrl: `/api/proxy/mainotes/player/${uuid}`,
      };
    }
  }
  return null;
}

function closeSongPreviewModal() {
  const modal = document.getElementById("song-preview-modal");
  const iframe = document.getElementById("sp-iframe");
  if (iframe) iframe.src = "about:blank";
  if (modal) modal.classList.add("hidden");
  activeSongPreview = null;
}

async function loadSongPreviewMode(mode) {
  const info = activeSongPreview;
  if (!info) return;

  activeSongPreviewMode = mode;
  const btnVideo = document.getElementById("sp-mode-video");
  const btnMai = document.getElementById("sp-mode-mainotes");
  const picker = document.getElementById("sp-video-picker");
  const statusEl = document.getElementById("sp-status");
  const iframe = document.getElementById("sp-iframe");
  const extLink = document.getElementById("sp-ext-link");

  if (btnVideo) btnVideo.classList.toggle("active", mode === "video");
  if (btnMai) btnMai.classList.toggle("active", mode === "mainotes");

  if (mode === "vsrg") {
    const title = info.title;
    closeSongPreviewModal();
    openChartPreview(encodeURIComponent(title));
    return;
  }

  if (mode === "video") {
    const ytSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(`maimai DX ${info.title} ${info.difficulty || "Master"} chart AP`)}`;
    if (extLink) {
      extLink.href = ytSearchUrl;
      extLink.textContent = "Search YouTube ↗";
      extLink.classList.remove("hidden");
    }
    if (picker) {
      picker.innerHTML = "";
      picker.classList.add("hidden");
    }

    if (!syncServerOnline) {
      if (iframe) iframe.src = "about:blank";
      if (picker) {
        const chip = document.createElement("a");
        chip.className = "sp-video-chip active";
        chip.href = ytSearchUrl;
        chip.target = "_blank";
        chip.rel = "noopener noreferrer";
        chip.style.textDecoration = "none";
        chip.textContent = `▶ Open "${info.title}" (${info.difficulty || "Master"}) Chart + Music on YouTube ↗`;
        picker.appendChild(chip);
        picker.classList.remove("hidden");
      }
      if (statusEl) statusEl.textContent = "Static mode (no local server): open YouTube chart + music in a new tab, or use Interactive Simai right here.";
      return;
    }

    if (statusEl) statusEl.textContent = `Finding chart + music video for "${info.title}" (${info.difficulty})...`;
    try {
      const qs = new URLSearchParams({
        title: info.title,
        diff: info.difficulty || "Master",
        type: info.chartType || "",
      });
      const res = await fetch(`/api/preview/chart?${qs.toString()}`, { cache: "no-store" });
      const data = await res.json();
      if (!activeSongPreview || activeSongPreviewMode !== "video") return;

      const videos = (data && data.videos) || [];
      if (!res.ok || videos.length === 0) {
        if (iframe) iframe.src = "about:blank";
        if (statusEl) statusEl.textContent = "No embeddable YouTube chart preview found — try Interactive Simai or Search YouTube.";
        return;
      }

      function selectVideo(idx) {
        const v = videos[idx];
        if (!v) return;
        if (iframe) iframe.src = `https://www.youtube.com/embed/${v.videoId}?autoplay=1&rel=0`;
        if (extLink) {
          extLink.href = `https://www.youtube.com/watch?v=${v.videoId}`;
          extLink.textContent = "Open on YouTube ↗";
        }
        if (statusEl) statusEl.textContent = `Playing: ${v.title}`;
        if (picker) {
          Array.from(picker.children).forEach((chip, cIdx) => {
            chip.classList.toggle("active", cIdx === idx);
          });
        }
      }

      if (picker) {
        picker.innerHTML = "";
        videos.slice(0, 5).forEach((v, idx) => {
          const chip = document.createElement("button");
          chip.type = "button";
          chip.className = "sp-video-chip" + (idx === 0 ? " active" : "");
          chip.title = v.title;
          chip.textContent = `${idx + 1}. ${v.title}`;
          chip.addEventListener("click", () => {
            playUiSfx("click");
            selectVideo(idx);
          });
          picker.appendChild(chip);
        });
        picker.classList.remove("hidden");
      }
      selectVideo(0);
    } catch (_) {
      if (statusEl) statusEl.textContent = "Could not fetch YouTube chart preview — try Interactive Simai or Search YouTube.";
    }
    return;
  }

  if (mode === "mainotes") {
    if (picker) {
      picker.innerHTML = "";
      picker.classList.add("hidden");
    }
    const visLv = constantToVisibleLabel(info.level || 14.0);
    const fallbackSlug = visLv.replace("+", "_plus");
    if (extLink) {
      extLink.href = `https://mai-notes.com/level/${fallbackSlug}`;
      extLink.textContent = "Browse Mai Notes ↗";
      extLink.classList.remove("hidden");
    }

    if (statusEl) statusEl.textContent = `Looking up "${info.title}" (${info.difficulty}, Lv ${visLv}) on Mai Notes...`;
    try {
      const staticIndex = await ensureMaiNotesIndex();
      if (!activeSongPreview || activeSongPreviewMode !== "mainotes") return;

      const hit = lookupMaiNotesStatic(staticIndex, info.title, info.difficulty, info.chartType);
      if (hit) {
        if (iframe) iframe.src = syncServerOnline ? hit.proxyPlayerUrl : hit.playerUrl;
        if (extLink) {
          extLink.href = hit.playerUrl;
          extLink.textContent = "Open Player ↗";
        }
        if (statusEl) {
          statusEl.textContent = syncServerOnline
            ? `Interactive Simai chart ready (English): ${hit.title} (${info.difficulty})`
            : `Interactive Simai chart ready: ${hit.title} (${info.difficulty})`;
        }
        return;
      }

      if (!syncServerOnline) {
        if (iframe) iframe.src = `https://mai-notes.com/level/${fallbackSlug}`;
        if (statusEl) statusEl.textContent = `Exact chart not indexed yet for "${info.title}" (Lv.${visLv}) — showing Mai Notes level list.`;
        return;
      }

      const qs = new URLSearchParams({
        title: info.title,
        diff: info.difficulty || "Master",
        type: info.chartType || "",
        level: visLv,
      });
      const res = await fetch(`/api/preview/mainotes?${qs.toString()}`, { cache: "no-store" });
      const data = await res.json();
      if (!activeSongPreview || activeSongPreviewMode !== "mainotes") return;

      if (res.ok && data.found && data.playerUrl) {
        if (iframe) iframe.src = data.proxyPlayerUrl || data.playerUrl;
        if (extLink) {
          extLink.href = data.playerUrl;
          extLink.textContent = "Open Player ↗";
        }
        if (statusEl) statusEl.textContent = `Interactive Simai chart ready: ${data.title} (${info.difficulty})`;
      } else {
        if (iframe) iframe.src = `https://mai-notes.com/level/${data.levelSlug || fallbackSlug}`;
        if (statusEl) statusEl.textContent = `Exact chart not matched on Mai Notes Lv.${visLv} — showing level list or switch back to YouTube Chart + Music.`;
      }
    } catch (_) {
      if (iframe) iframe.src = `https://mai-notes.com/level/${fallbackSlug}`;
      if (statusEl) statusEl.textContent = "Mai Notes lookup unavailable — showing level list.";
    }
  }
}

function openSongPreviewModal(songInfo) {
  if (!songInfo || !songInfo.title) return;
  if (typeof window.pausePrismBgmForPreview === "function") {
    window.pausePrismBgmForPreview();
  }
  playUiSfx("click");
  activeSongPreview = songInfo;

  const modal = document.getElementById("song-preview-modal");
  const jacketEl = document.getElementById("sp-jacket");
  const titleEl = document.getElementById("sp-title");
  const diffBadge = document.getElementById("sp-diff-badge");
  const typeBadge = document.getElementById("sp-type-badge");
  const levelBadge = document.getElementById("sp-level-badge");
  const scoreBadge = document.getElementById("sp-score-badge");

  if (titleEl) titleEl.textContent = songInfo.title;
  if (jacketEl) {
    if (songInfo.imageName) {
      jacketEl.src = jacketUrl(songInfo.imageName);
      jacketEl.classList.remove("hidden");
    } else {
      jacketEl.removeAttribute("src");
      jacketEl.classList.add("hidden");
    }
  }

  const diffColors = {
    Basic: "#22bb5b",
    Advanced: "#fb9c2d",
    Expert: "#f64861",
    Master: "#9e45e2",
    "Re:Master": "#d972ff",
  };
  if (diffBadge) {
    diffBadge.textContent = (songInfo.difficulty || "Master").toUpperCase();
    diffBadge.style.background = diffColors[songInfo.difficulty] || "#9e45e2";
  }
  if (typeBadge) {
    typeBadge.textContent = songInfo.chartType || "DX";
    typeBadge.classList.toggle("hidden", !songInfo.chartType);
  }
  if (levelBadge) {
    const lvNum = typeof songInfo.level === "number" ? songInfo.level : parseFloat(songInfo.level || "0");
    levelBadge.textContent = songInfo.levelFromServer ? `Lv ${lvNum.toFixed(1)}` : `Lv ${lvNum.toFixed(0)}`;
  }
  if (scoreBadge) {
    if (songInfo.accuracy != null && songInfo.rank) {
      scoreBadge.textContent = `${songInfo.accuracy.toFixed(4)}% · ${songInfo.rank}`;
      scoreBadge.classList.remove("hidden");
    } else {
      scoreBadge.classList.add("hidden");
    }
  }

  if (modal) modal.classList.remove("hidden");
  loadSongPreviewMode(syncServerOnline ? "video" : "mainotes");
}

function setupSongPreviewModal() {
  const closeBtn = document.getElementById("song-preview-close");
  const overlayBtn = document.getElementById("song-preview-overlay-btn");
  const btnVideo = document.getElementById("sp-mode-video");
  const btnMai = document.getElementById("sp-mode-mainotes");
  const btnVsrg = document.getElementById("sp-mode-vsrg");

  if (closeBtn) closeBtn.addEventListener("click", closeSongPreviewModal);
  if (overlayBtn) overlayBtn.addEventListener("click", closeSongPreviewModal);
  if (btnVideo) btnVideo.addEventListener("click", () => { playUiSfx("click"); loadSongPreviewMode("video"); });
  if (btnMai) btnMai.addEventListener("click", () => { playUiSfx("click"); loadSongPreviewMode("mainotes"); });
  if (btnVsrg) btnVsrg.addEventListener("click", () => { playUiSfx("tab"); loadSongPreviewMode("vsrg"); });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && activeSongPreview) {
      closeSongPreviewModal();
    }
  });
}

// ── Event setup ──────────────────────────────────────────────────────────────

const B50_TEMPLATES = [
  { id: "magical", name: "MAGiCAL", logo: "assets/logos/magical.webp", bg: "assets/backgrounds/magical.webp", fallbackBg: "#4c2d7a" },
  { id: "circle-plus", name: "CiRCLE PLUS", logo: "assets/logos/circle-plus.png", bg: "assets/backgrounds/circle-plus.webp", fallbackBg: "#9b5d8a" },
  { id: "circle", name: "CiRCLE", logo: "assets/logos/circle.png", bg: "assets/backgrounds/circle.webp", fallbackBg: "#c05d86" },
  { id: "prism-plus", name: "PRiSM PLUS", logo: "assets/logos/prism-plus.png", bg: "assets/backgrounds/prism-plus.webp", fallbackBg: "#6b58a8" },
  { id: "prism", name: "PRiSM", logo: "assets/logos/prism.png", bg: "assets/backgrounds/prism.webp", fallbackBg: "#5e8fd1" },
  { id: "buddies-plus", name: "BUDDiES PLUS", logo: "assets/logos/buddies-plus.png", bg: "assets/backgrounds/buddies.webp", fallbackBg: "#d97c2b" },
  { id: "buddies", name: "BUDDiES", logo: "assets/logos/buddies.png", bg: "assets/backgrounds/buddies.webp", fallbackBg: "#e08a24" },
  { id: "festival-plus", name: "FESTiVAL PLUS", logo: "assets/logos/festival-plus.png", bg: "assets/backgrounds/festival-plus.webp", fallbackBg: "#7b44b5" },
  { id: "festival", name: "FESTiVAL", logo: "assets/logos/festival.png", bg: null, fallbackBg: "#c73884" },
  { id: "universe-plus", name: "UNiVERSE PLUS", logo: "assets/logos/universe-plus.png", bg: null, fallbackBg: "#273a82" },
  { id: "universe", name: "UNiVERSE", logo: "assets/logos/universe.png", bg: null, fallbackBg: "#1e3a7a" },
  { id: "splash-plus", name: "Splash PLUS", logo: "assets/logos/splash-plus.png", bg: null, fallbackBg: "#1689a8" },
  { id: "splash", name: "Splash", logo: "assets/logos/splash.png", bg: null, fallbackBg: "#149cb8" },
  { id: "maimaidx-plus", name: "maimai DX PLUS", logo: "assets/logos/maimaidx-plus.png", bg: null, fallbackBg: "#2c6ec9" },
  { id: "maimaidx", name: "maimai DX", logo: "assets/logos/maimaidx.png", bg: null, fallbackBg: "#2585d8" },
];

const BUNDLED_AVATARS = [
  { id: 550105, name: "Salt (PRiSM PLUS)", src: "assets/avatars/550105.png" },
  { id: 550106, name: "Milk (PRiSM PLUS)", src: "assets/avatars/550106.png" },
  { id: 550101, name: "Salt (PRiSM)", src: "assets/avatars/550101.png" },
  { id: 550102, name: "Milk (PRiSM)", src: "assets/avatars/550102.png" },
  { id: 508031, name: "♡Salt (PRiSM)♡", src: "assets/avatars/508031.png" },
  { id: 558032, name: "♡Milk (PRiSM)♡", src: "assets/avatars/558032.png" },
  { id: 559505, name: "KALEIDXSCOPE -PRiSM-", src: "assets/avatars/559505.png" },
  { id: 450101, name: "Otohime (BUDDiES PLUS)", src: "assets/avatars/450101.png" },
  { id: 450102, name: "Ras (BUDDiES PLUS)", src: "assets/avatars/450102.png" },
  { id: 300101, name: "Ras (FESTiVAL)", src: "assets/avatars/300101.png" },
  { id: 300102, name: "Chiffon (FESTiVAL)", src: "assets/avatars/300102.png" },
  { id: 300103, name: "Salt (FESTiVAL)", src: "assets/avatars/300103.png" },
  { id: 200104, name: "Shama (UNiVERSE)", src: "assets/avatars/200104.png" },
  { id: 200105, name: "Milk (UNiVERSE)", src: "assets/avatars/200105.png" },
  { id: 200401, name: "Riz (7sRef)", src: "assets/avatars/200401.png" },
  { id: 200405, name: "Acid (7sRef)", src: "assets/avatars/200405.png" },
  { id: 101, name: "Derakkuma", src: "assets/avatars/101.png" },
  { id: 301, name: "Ras (DX)", src: "assets/avatars/301.png" },
  { id: 302, name: "Salt (DX)", src: "assets/avatars/302.png" },
  { id: 306, name: "Milk (DX)", src: "assets/avatars/306.png" },
];

const DEFAULT_AVATAR_URL = BUNDLED_AVATARS[0].src;
const LXNS_ICON_LIST_URL = "https://maimai.lxns.net/api/v0/maimai/icon/list";
const LXNS_ICON_CDN = "https://assets2.lxns.net/maimai/icon";

function setupB50Template() {
  const select = document.getElementById("b50-template-select");
  const capture = document.getElementById("b50-capture");
  const logoImg = document.getElementById("b50-logo-img");
  const footerVer = document.getElementById("b50-footer-version");
  if (!select || !capture) return;

  select.innerHTML = "";
  for (const tpl of B50_TEMPLATES) {
    select.add(new Option(tpl.name, tpl.id));
  }

  function applyTemplate(id) {
    const tpl = B50_TEMPLATES.find(t => t.id === id) || B50_TEMPLATES.find(t => t.id === "prism-plus");
    if (!tpl) return;
    capture.dataset.template = tpl.id;
    capture.style.backgroundColor = tpl.fallbackBg;
    capture.style.setProperty("--b50-bg-image", tpl.bg ? `url("${tpl.bg}")` : "none");
    const fullVerName = tpl.name.startsWith("maimai") ? tpl.name : `maimai DX ${tpl.name}`;
    if (logoImg) {
      logoImg.src = tpl.logo;
      logoImg.alt = fullVerName;
    }
    if (footerVer) {
      footerVer.textContent = `AstroDX Rating Viewer · ${fullVerName}`;
    }
    select.value = tpl.id;
    localStorage.setItem("b50Template", tpl.id);
  }

  const saved = localStorage.getItem("b50Template") || "prism-plus";
  applyTemplate(saved);

  select.addEventListener("change", () => {
    playUiSfx("click");
    applyTemplate(select.value);
  });
}

let currentAvatarUrl = DEFAULT_AVATAR_URL;
let lxnsIconsCache = null;

function setBoardAvatar(urlOrDataUrl, persist = true) {
  const avatarImg = document.getElementById("b50-avatar-img");
  const avatarReset = document.getElementById("b50-avatar-reset");
  currentAvatarUrl = urlOrDataUrl || DEFAULT_AVATAR_URL;
  if (avatarImg) avatarImg.src = currentAvatarUrl;
  if (avatarReset) avatarReset.classList.toggle("hidden", currentAvatarUrl === DEFAULT_AVATAR_URL);
  if (persist) {
    try { localStorage.setItem("b50AvatarUrl", currentAvatarUrl); } catch (_) {}
  }
}

function setupB50Profile() {
  const dateEl = document.getElementById("b50-date");
  if (dateEl) {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const yyyy = now.getFullYear();
    dateEl.textContent = `${dd}/${mm}/${yyyy}`;
  }

  const playerInput = document.getElementById("b50-player-input");
  const playerDisplay = document.getElementById("b50-player-display");
  const savedName = localStorage.getItem("b50PlayerName") || "AstroDX";
  if (playerInput) playerInput.value = savedName === "AstroDX" ? "" : savedName;
  if (playerDisplay) playerDisplay.textContent = savedName;

  if (playerInput && playerDisplay) {
    playerInput.addEventListener("input", () => {
      const val = playerInput.value.trim() || "AstroDX";
      playerDisplay.textContent = val;
      localStorage.setItem("b50PlayerName", val);
    });
  }

  const avatarInput = document.getElementById("b50-avatar-input");
  const avatarReset = document.getElementById("b50-avatar-reset");
  const legacyAvatar = localStorage.getItem("b50AvatarDataUrl");
  const savedAvatar = localStorage.getItem("b50AvatarUrl") || legacyAvatar || DEFAULT_AVATAR_URL;
  setBoardAvatar(savedAvatar, false);

  if (avatarInput) {
    avatarInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const size = 160;
          const canvas = document.createElement("canvas");
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext("2d");
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          const dataUrl = canvas.toDataURL("image/png");
          setBoardAvatar(dataUrl, true);
          const modal = document.getElementById("avatar-picker-modal");
          if (modal) modal.classList.add("hidden");
          playUiSfx("confirm");
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  if (avatarReset) {
    avatarReset.addEventListener("click", () => {
      localStorage.removeItem("b50AvatarDataUrl");
      localStorage.removeItem("b50AvatarUrl");
      if (avatarInput) avatarInput.value = "";
      setBoardAvatar(DEFAULT_AVATAR_URL, false);
      playUiSfx("click");
    });
  }
}

function setupAvatarPicker() {
  const modal = document.getElementById("avatar-picker-modal");
  const openBtn = document.getElementById("b50-avatar-picker-btn");
  const frameBtn = document.getElementById("b50-avatar-frame-btn");
  const closeBtn = document.getElementById("avatar-modal-close");
  const overlayBtn = document.getElementById("avatar-modal-overlay-btn");
  const tabFeatured = document.getElementById("avatar-tab-featured");
  const tabAll = document.getElementById("avatar-tab-all");
  const searchInput = document.getElementById("avatar-search-input");
  const grid = document.getElementById("avatar-grid");
  const statusEl = document.getElementById("avatar-picker-status");
  const prevBtn = document.getElementById("avatar-prev-page");
  const nextBtn = document.getElementById("avatar-next-page");
  if (!modal || !grid) return;

  let mode = "featured";
  let page = 0;
  const PAGE_SIZE = 36;

  function closeModal() {
    modal.classList.add("hidden");
  }

  function openModal() {
    playUiSfx("click");
    modal.classList.remove("hidden");
    renderGrid();
  }

  async function selectAvatar(src) {
    playUiSfx("confirm");
    if (src.startsWith("http")) {
      setBoardAvatar(src, true);
      closeModal();
      // Try caching as dataURL in background so PNG export avoids CORS tainting
      try {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          try {
            const c = document.createElement("canvas");
            c.width = img.width;
            c.height = img.height;
            c.getContext("2d").drawImage(img, 0, 0);
            const dataUrl = c.toDataURL("image/png");
            setBoardAvatar(dataUrl, true);
          } catch (_) {}
        };
        img.src = src;
      } catch (_) {}
    } else {
      setBoardAvatar(src, true);
      closeModal();
    }
  }

  async function ensureLxnsIcons() {
    if (lxnsIconsCache) return lxnsIconsCache;
    if (statusEl) statusEl.textContent = "Loading 1,059 official maimai icons from LXNS...";
    const res = await fetch(LXNS_ICON_LIST_URL);
    const data = await res.json();
    lxnsIconsCache = (data.icons || [])
      .filter(it => it.id && it.id >= 10)
      .map(it => ({
        id: it.id,
        name: it.name || `Icon ${it.id}`,
        genre: it.genre || "",
        src: `${LXNS_ICON_CDN}/${it.id}.png`,
      }));
    return lxnsIconsCache;
  }

  async function renderGrid() {
    const q = (searchInput?.value || "").trim().toLowerCase();
    let list = [];

    if (mode === "featured") {
      list = BUNDLED_AVATARS.filter(it =>
        !q || it.name.toLowerCase().includes(q) || String(it.id).includes(q)
      );
      if (prevBtn) prevBtn.classList.add("hidden");
      if (nextBtn) nextBtn.classList.add("hidden");
      if (statusEl) statusEl.textContent = `Showing ${list.length} featured offline maimai DX icons`;
    } else {
      try {
        const allIcons = await ensureLxnsIcons();
        const filtered = allIcons.filter(it =>
          !q || it.name.toLowerCase().includes(q) || it.genre.toLowerCase().includes(q) || String(it.id).includes(q)
        );
        const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
        if (page >= totalPages) page = totalPages - 1;
        if (page < 0) page = 0;
        list = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
        if (prevBtn) {
          prevBtn.classList.toggle("hidden", totalPages <= 1);
          prevBtn.disabled = page === 0;
        }
        if (nextBtn) {
          nextBtn.classList.toggle("hidden", totalPages <= 1);
          nextBtn.disabled = page >= totalPages - 1;
        }
        if (statusEl) statusEl.textContent = `Showing ${list.length} of ${filtered.length} official icons (page ${page + 1}/${totalPages})`;
      } catch (e) {
        grid.innerHTML = `<p class="lookup-hint-text">Could not load LXNS icon list (offline?). Use Featured icons or upload an image.</p>`;
        if (prevBtn) prevBtn.classList.add("hidden");
        if (nextBtn) nextBtn.classList.add("hidden");
        if (statusEl) statusEl.textContent = "Online catalog unavailable";
        return;
      }
    }

    if (list.length === 0) {
      grid.innerHTML = `<p class="lookup-hint-text">No maimai icons matched "${escapeHtml(q)}".</p>`;
      return;
    }

    grid.innerHTML = "";
    const frag = document.createDocumentFragment();
    for (const item of list) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "avatar-tile" + (currentAvatarUrl === item.src ? " selected" : "");
      btn.title = item.genre ? `${item.name} (${item.genre})` : item.name;
      btn.innerHTML = `<img src="${item.src}" alt="${escapeHtml(item.name)}" loading="lazy"><span class="avatar-tile-name">${escapeHtml(item.name)}</span>`;
      btn.addEventListener("click", () => selectAvatar(item.src));
      frag.appendChild(btn);
    }
    grid.appendChild(frag);
  }

  if (openBtn) openBtn.addEventListener("click", openModal);
  if (frameBtn) frameBtn.addEventListener("click", openModal);
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (overlayBtn) overlayBtn.addEventListener("click", closeModal);

  if (tabFeatured) {
    tabFeatured.addEventListener("click", () => {
      playUiSfx("click");
      mode = "featured";
      page = 0;
      tabFeatured.classList.add("active");
      if (tabAll) tabAll.classList.remove("active");
      renderGrid();
    });
  }

  if (tabAll) {
    tabAll.addEventListener("click", () => {
      playUiSfx("click");
      mode = "all";
      page = 0;
      tabAll.classList.add("active");
      if (tabFeatured) tabFeatured.classList.remove("active");
      renderGrid();
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      page = 0;
      renderGrid();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      if (page > 0) { page--; renderGrid(); }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      page++;
      renderGrid();
    });
  }
}

function setupEvents() {
  setupB50Template();
  setupB50Profile();
  setupAvatarPicker();
  setupCoverPicker();
  setupChartPreview();
  setupSongPreviewModal();
  // File upload
  const fileInput = document.getElementById("file-input");
  const uploadArea = document.getElementById("upload-area");

  fileInput.addEventListener("change", (e) => {
    if (e.target.files[0]) handleFile(e.target.files[0]);
  });

  // Drag and drop
  uploadArea.addEventListener("dragover", (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = "var(--accent)";
  });
  uploadArea.addEventListener("dragleave", () => {
    uploadArea.style.borderColor = "";
  });
  uploadArea.addEventListener("drop", (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = "";
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  });

  // Search
  document.getElementById("search").addEventListener("input", applyFilters);

  // Difficulty filters
  document.querySelectorAll("#diff-filters input").forEach(cb => {
    cb.addEventListener("change", applyFilters);
  });

  // Level filter
  initLevelFilter();

  // Tabs
  document.querySelectorAll(".tab").forEach(t => {
    t.addEventListener("click", () => {
      if (!t.disabled) playUiSfx("tab");
      switchTab(t.dataset.tab);
    });
  });

  // B50 settings
  document.getElementById("b50-versions-latest").addEventListener("click", () => {
    const versions = getAvailableVersions().slice(0, B50_DEFAULT_NEW_COUNT);
    setB50NewVersions(versions);
  });
  document.getElementById("b50-versions-clear").addEventListener("click", () => {
    setB50NewVersions([]);
  });

  document.getElementById("b50-ignore-newer").addEventListener("change", (e) => {
    b50IgnoreNewer = e.target.checked;
    if (allScores.length > 0) renderB50();
  });

  document.getElementById("b50-display-mode").addEventListener("change", (e) => {
    b50Combined = e.target.value === "combined";
    if (allScores.length > 0) renderB50();
  });

  // B50 export
  document.getElementById("b50-export").addEventListener("click", exportB50Image);

  // Column sort
  document.querySelectorAll("#score-table th[data-col]").forEach(th => {
    th.addEventListener("click", () => {
      const col = th.dataset.col;
      if (col === "#") return;

      if (sortCol === col) {
        sortAsc = !sortAsc;
      } else {
        sortCol = col;
        sortAsc = col === "name" || col === "chartType" || col === "version" || col === "genre";
      }

      // Update header classes
      document.querySelectorAll("#score-table th").forEach(h => {
        h.classList.remove("sorted", "asc", "desc");
      });
      th.classList.add("sorted", sortAsc ? "asc" : "desc");

      renderTable();
    });
  });
}

const isPhoneMode = new URLSearchParams(window.location.search).get("phone") === "1";
let syncServerOnline = false;
let lastSyncedSha256 = null;
let syncPollTimer = null;
let syncToastTimer = null;

const CacheDB = {
  _open() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error("IndexedDB unavailable")); return; }
      const req = indexedDB.open("astrodx-rating-viewer", 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains("cache")) db.createObjectStore("cache");
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  },
  async save(arrayBuffer, meta = {}) {
    try {
      const db = await this._open();
      await new Promise((resolve, reject) => {
        const tx = db.transaction("cache", "readwrite");
        tx.objectStore("cache").put({ buffer: arrayBuffer, meta, savedAt: Date.now() }, "latest");
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {}
  },
  async load() {
    try {
      const db = await this._open();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction("cache", "readonly");
        const req = tx.objectStore("cache").get("latest");
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    } catch (_) {
      return null;
    }
  },
  async clear() {
    try {
      const db = await this._open();
      await new Promise((resolve, reject) => {
        const tx = db.transaction("cache", "readwrite");
        tx.objectStore("cache").delete("latest");
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {}
  },
};

function showSyncToast(msg) {
  const toast = document.getElementById("sync-toast");
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.remove("hidden");
  if (syncToastTimer) clearTimeout(syncToastTimer);
  syncToastTimer = setTimeout(() => toast.classList.add("hidden"), 4000);
}

function loadCacheBuffer(arrayBuffer, options = {}) {
  const {
    sourceLabel = "cache",
    autoSwitchTab = true,
    silent = false,
  } = options;

  const status = document.getElementById("status");
  const cache = parseCache(arrayBuffer);
  allScores = processScores(cache);
  filteredScores = [...allScores];

  // Unlock all tabs
  document.querySelectorAll(".tab.disabled-tab").forEach(t => {
    t.disabled = false;
    t.classList.remove("disabled-tab");
    t.removeAttribute("title");
  });

  document.getElementById("controls").classList.remove("hidden");
  document.getElementById("table-section").classList.remove("hidden");
  document.getElementById("b50-ignore-label").classList.remove("hidden");

  setupB50VersionPicker();

  sortCol = "rating";
  sortAsc = false;
  renderTable();

  if (autoSwitchTab && !isPhoneMode && (activeTab === "lookup" || activeTab === "upload")) {
    switchTab("b50");
  } else if (activeTab === "b50") {
    renderB50();
  } else if (activeTab === "stats") {
    renderStats();
  }

  if (!silent) playUiSfx("confirm");
  if (status) status.textContent = `Loaded ${allScores.length} scores (${sourceLabel}).`;
  return allScores.length;
}

function handleFile(file) {
  const status = document.getElementById("status");
  if (status) status.textContent = "Parsing cache...";

  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const buf = e.target.result;
      const count = loadCacheBuffer(buf, {
        sourceLabel: isPhoneMode ? "phone" : "file",
        autoSwitchTab: !isPhoneMode,
        silent: false,
      });
      await CacheDB.save(buf, { scoreCount: count, source: isPhoneMode ? "phone" : "pc" });
      if (syncServerOnline) {
        await pushCacheToServer(buf, isPhoneMode ? "phone" : "pc");
      }
    } catch (err) {
      console.error(err);
      if (status) status.textContent = "Error: could not parse cache file. Make sure it's a valid AstroDX cache.";
    }
  };
  reader.readAsArrayBuffer(file);
}

// ── Offline Constant Lookup & Play Tracker ───────────────────────────────────

const KANA_MAP = {
  'あ':'a','い':'i','う':'u','え':'e','お':'o',
  'か':'ka','き':'ki','く':'ku','け':'ke','こ':'ko',
  'さ':'sa','し':'shi','す':'su','せ':'se','そ':'so',
  'ta':'ta','ち':'chi','つ':'tsu','て':'te','と':'to',
  'な':'na','に':'ni','ぬ':'nu','ね':'ne','の':'no',
  'は':'ha','ひ':'hi','ふ':'fu','へ':'he','ほ':'ho',
  'ま':'ma','mi':'mi','む':'mu','め':'me','も':'mo',
  'や':'ya','ゆ':'yu','よ':'yo',
  'ら':'ra','り':'ri','る':'ru','れ':'re','ろ':'ro',
  'わ':'wa','を':'wo','ん':'n',
  'が':'ga','ぎ':'gi','ぐ':'gu','げ':'ge','ご':'go',
  'ざ':'za','じ':'ji','ず':'zu','ぜ':'ze','ぞ':'zo',
  'だ':'da','ぢ':'ji','づ':'zu','đ':'de','ど':'do',
  'ば':'ba','び':'bi','ぶ':'bu','べ':'be','ぼ':'bo',
  'ぱ':'pa','ぴ':'pi','ぷ':'pu','ぺ':'pe','ぽ':'po',
  'ア':'a','イ':'i','ウ':'u','エ':'e','オ':'o',
  'カ':'ka','キ':'ki','ク':'ku','ケ':'ke','コ':'ko',
  'サ':'sa','シ':'shi','ス':'su','セ':'se','ソ':'so',
  'タ':'ta','チ':'chi','ツ':'tsu','テ':'te','ト':'to',
  'ナ':'na','ニ':'ni','ヌ':'nu','ネ':'ne','ノ':'no',
  'ハ':'ha','ヒ':'hi','フ':'fu','ヘ':'he','ホ':'ho',
  'マ':'ma','ミ':'mi','ム':'mu','メ':'me','モ':'mo',
  'ヤ':'ya','ユ':'yu','ヨ':'yo',
  'ラ':'ra','リ':'ri','る':'ru','レ':'re','ロ':'ro',
  'ワ':'wa','ヲ':'wo','ン':'n',
  'ガ':'ga','ギ':'gi','グ':'gu','ゲ':'ge','ゴ':'go',
  'ザ':'za','ジ':'ji','ズ':'zu','ゼ':'ze','ゾ':'zo',
  'ダ':'da','ヂ':'ji','ヅ':'zu','デ':'de','ド':'do',
  'バ':'ba','ビ':'bi','ブ':'bu','ベ':'be','ボ':'bo',
  'パ':'pa','pi':'pi','プ':'pu','ペ':'pe','ポ':'po',
  'ぁ':'a','ぃ':'i','ぅ':'u','ぇ':'e','ぉ':'o',
  'ァ':'a','ィ':'i','ゥ':'u','ェ':'e','ォ':'o',
  'っ':'tsu','ッ':'tsu','ゃ':'ya','ゅ':'yu','ょ':'yo',
  'ャ':'ya','ュ':'yu','ョ':'yo','ゎ':'wa','ヮ':'wa',
  'ー':''
};

const KANA_COMBINATIONS = {
  'きゃ':'kya','きゅ':'kyu','きょ':'kyo',
  'しゃ':'sha','しゅ':'shu','しょ':'sho',
  'ちゃ':'cha','ちゅ':'chu','ちょ':'cho',
  'にゃ':'nya','にゅ':'nyu','にょ':'nyo',
  'ひゃ':'hya','ひゅ':'hyu','ひょ':'hyo',
  'みゃ':'mya','みゅ':'myu','みょ':'myo',
  'りゃ':'rya','りゅ':'ryu','りょ':'ryo',
  'ぎゃ':'gya','ぎゅ':'gyu','giょ':'gyo',
  'じゃ':'ja','じゅ':'ju','じょ':'jo',
  'びゃ':'bya','びゅ':'byu','びょ':'byo',
  'ぴゃ':'pya','ぴゅ':'pyu','ぴょ':'pyo',
  'キャ':'kya','キュ':'kyu','キョ':'kyo',
  'シャ':'sha','シュ':'shu','ショ':'sho',
  'チャ':'cha','チュ':'chu','チョ':'cho',
  'ニャ':'nya','ニュ':'nyu','ニョ':'nyo',
  'ヒャ':'hya','ヒュ':'hyu','ヒョ':'hyo',
  'ミャ':'mya','ミュ':'myu','ミョ':'myo',
  'リャ':'rya','リュ':'ryu','リョ':'ryo',
  'ギャ':'gya','ギュ':'gyu','ギョ':'gyo',
  'ジャ':'ja','ジュ':'ju','ジョ':'jo',
  'ビャ':'bya','ビュ':'byu','ビョ':'byo',
  'ピャ':'pya','ピュ':'pyu','ピョ':'pyo',
  'ティ':'ti','ディ':'di','デュ':'du',
  'ファ':'fa','フィ':'fi','フェ':'fe','フォ':'fo',
  'ウィ':'wi','ウェ':'we','ウォ':'wo',
  'ヴァ':'va','ヴィ':'vi','ヴェ':'ve','ヴォ':'vo'
};

function toRomaji(str) {
  if (!str) return "";
  let result = "";
  let i = 0;
  while (i < str.length) {
    const char = str[i];
    const nextChar = str[i + 1] || "";
    const combo = char + nextChar;

    if (KANA_COMBINATIONS[combo]) {
      result += KANA_COMBINATIONS[combo];
      i += 2;
    } else if (char === "っ" || char === "ッ") {
      if (nextChar) {
        let nextRomaji = "";
        const nextCombo = nextChar + (str[i + 2] || "");
        if (KANA_COMBINATIONS[nextCombo]) {
          nextRomaji = KANA_COMBINATIONS[nextCombo];
        } else if (KANA_MAP[nextChar]) {
          nextRomaji = KANA_MAP[nextChar];
        }
        if (nextRomaji && !["a","i","u","e","o","n"].includes(nextRomaji[0])) {
          result += nextRomaji[0];
        }
      }
      i += 1;
    } else if (KANA_MAP[char]) {
      result += KANA_MAP[char];
      i += 1;
    } else {
      result += char;
      i += 1;
    }
  }
  return result.toLowerCase();
}

let currentManualSong = null;

function escapeHtml(str) {
  if (!str) return "";
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

function initLookupTab() {
  const filterIds = [
    "lk-category", "lk-diff", "lk-version", "lk-artist", 
    "lk-title", "lk-min-level", "lk-max-level", "lk-type", 
    "lk-charter", "lk-min-bpm", "lk-max-bpm"
  ];

  filterIds.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    const eventType = el.tagName === "INPUT" ? "input" : "change";
    el.addEventListener(eventType, () => {
      if (id === "lk-version") syncQuickFilterButtons();
      applyLookupFilters();
    });
  });

  // PRiSM PLUS quick filter buttons
  const quickPrismPlus = document.getElementById("lk-quick-prism-plus");
  const quickPrism = document.getElementById("lk-quick-prism");
  const quickReset = document.getElementById("lk-quick-reset");
  const versionSelect = document.getElementById("lk-version");

  function toggleQuickVersion(verName) {
    if (!versionSelect) return;
    playUiSfx("click");
    versionSelect.value = versionSelect.value === verName ? "ALL" : verName;
    syncQuickFilterButtons();
    applyLookupFilters();
  }

  if (quickPrismPlus) quickPrismPlus.addEventListener("click", () => toggleQuickVersion("PRiSM PLUS"));
  if (quickPrism) quickPrism.addEventListener("click", () => toggleQuickVersion("PRiSM"));
  if (quickReset) {
    quickReset.addEventListener("click", () => {
      playUiSfx("click");
      document.getElementById("lk-category").value = "ALL";
      document.getElementById("lk-diff").value = "ALL";
      document.getElementById("lk-version").value = "ALL";
      document.getElementById("lk-artist").value = "";
      document.getElementById("lk-title").value = "";
      document.getElementById("lk-min-level").value = "1";
      document.getElementById("lk-max-level").value = "15";
      document.getElementById("lk-type").value = "ALL";
      document.getElementById("lk-charter").value = "ALL";
      document.getElementById("lk-min-bpm").value = "";
      document.getElementById("lk-max-bpm").value = "";
      syncQuickFilterButtons();
      applyLookupFilters();
    });
  }

  // Modal events
  const closeBtn = document.getElementById("manual-modal-close");
  const overlayBtn = document.getElementById("manual-modal-overlay-btn");
  const modal = document.getElementById("manual-score-modal");
  
  function closeManualModal() {
    modal.classList.add("hidden");
    currentManualSong = null;
  }
  
  if (closeBtn) closeBtn.addEventListener("click", closeManualModal);
  if (overlayBtn) overlayBtn.addEventListener("click", closeManualModal);

  const submitBtn = document.getElementById("manual-submit-btn");
  if (submitBtn) {
    submitBtn.addEventListener("click", saveManualPlayRecord);
  }

  // Populate dynamic dropdown options from the songs database
  populateLookupFilters();
  syncQuickFilterButtons();

  // Initial render of lists
  renderRecentChecked();
  renderRecentPlayed();
  
  // Initial results render (show some defaults or ALL if no query)
  applyLookupFilters();
}

function syncQuickFilterButtons() {
  const ver = document.getElementById("lk-version")?.value || "ALL";
  const btnPlus = document.getElementById("lk-quick-prism-plus");
  const btnPrism = document.getElementById("lk-quick-prism");
  if (btnPlus) btnPlus.classList.toggle("active", ver === "PRiSM PLUS");
  if (btnPrism) btnPrism.classList.toggle("active", ver === "PRiSM");
}

function populateLookupFilters() {
  const categorySelect = document.getElementById("lk-category");
  const versionSelect = document.getElementById("lk-version");
  const charterSelect = document.getElementById("lk-charter");

  if (!categorySelect || !versionSelect || !charterSelect) return;

  const categories = new Set();
  const versions = new Set();
  const charters = new Set();

  for (const song of allSongsList) {
    if (song.category) categories.add(song.category);
    for (const sheet of song.sheets || []) {
      if (sheet.version) versions.add(sheet.version);
      if (sheet.charter) charters.add(sheet.charter);
    }
  }

  // Populate Categories
  categorySelect.innerHTML = `<option value="ALL">ALL</option>`;
  Array.from(categories).sort().forEach(cat => {
    categorySelect.add(new Option(displayCategoryName(cat), cat));
  });

  // Populate Versions
  versionSelect.innerHTML = `<option value="ALL">ALL</option>`;
  Array.from(versions).sort((a, b) => getVersionRank(b) - getVersionRank(a)).forEach(ver => {
    versionSelect.add(new Option(displayVersionName(ver), ver));
  });

  // Populate Charters
  charterSelect.innerHTML = `<option value="ALL">ALL</option>`;
  Array.from(charters).sort().forEach(charter => {
    charterSelect.add(new Option(charter, charter));
  });
}

function applyLookupFilters() {
  const resultsContainer = document.getElementById("lookup-results");
  const countBadge = document.getElementById("lookup-results-count");
  if (!resultsContainer) return;

  const category = document.getElementById("lk-category").value;
  const diff = document.getElementById("lk-diff").value;
  const version = document.getElementById("lk-version").value;
  const artist = document.getElementById("lk-artist").value.trim().toLowerCase();
  const title = document.getElementById("lk-title").value.trim().toLowerCase();
  const minLvl = parseFloat(document.getElementById("lk-min-level").value);
  const maxLvl = parseFloat(document.getElementById("lk-max-level").value);
  const type = document.getElementById("lk-type").value;
  const charter = document.getElementById("lk-charter").value;
  const minBpm = parseInt(document.getElementById("lk-min-bpm").value, 10);
  const maxBpm = parseInt(document.getElementById("lk-max-bpm").value, 10);

  const titleRomaji = toRomaji(title);
  const artistRomaji = toRomaji(artist);

  // If no filters are active at all, show hint to avoid massive dom rendering
  const filtersActive = category !== "ALL" || diff !== "ALL" || version !== "ALL" || 
                        artist || title || minLvl > 1.0 || maxLvl < 15.0 || 
                        type !== "ALL" || charter !== "ALL" || !isNaN(minBpm) || !isNaN(maxBpm);

  if (!filtersActive && allSongsList.length > 0) {
    resultsContainer.innerHTML = `<p class="lookup-hint-text">Adjust any filters above to start searching & filtering constants...</p>`;
    if (countBadge) countBadge.textContent = "0";
    return;
  }

  const results = allSongsList.filter(song => {
    // 1. Title match (Romaji & Acronyms)
    if (title) {
      const sTitleRomaji = toRomaji((song.title || "").toLowerCase());
      const acronymMatch = (song.searchAcronyms || []).some(acr => 
        (acr || "").toLowerCase().includes(title)
      );
      if (!sTitleRomaji.includes(titleRomaji) && !acronymMatch) return false;
    }

    // 2. Artist match (Romaji)
    if (artist) {
      const sArtistRomaji = toRomaji((song.artist || "").toLowerCase());
      if (!sArtistRomaji.includes(artistRomaji)) return false;
    }

    // 3. Category match
    if (category !== "ALL" && song.category !== category) return false;

    // 4. BPM match
    if (!isNaN(minBpm) && (song.bpm || 0) < minBpm) return false;
    if (!isNaN(maxBpm) && (song.bpm || 0) > maxBpm) return false;

    // 5. Sheet specific criteria
    const hasMatchingSheet = (song.sheets || []).some(sheet => {
      // Difficulty check
      if (diff !== "ALL" && (sheet.difficulty || "").toLowerCase() !== diff.toLowerCase()) return false;

      // Level check
      const sheetLvl = sheet.internalLevelValue || parseLevel(sheet.level || "0");
      if (sheetLvl < (minLvl - 0.0001) || sheetLvl > (maxLvl + 0.0001)) return false;

      // Type check
      if (type !== "ALL") {
        const isDX = (sheet.type || "").toLowerCase() === "dx";
        if (type === "DX" && !isDX) return false;
        if (type === "Standard" && isDX) return false;
      }

      // Notes Designer (Charter) check
      if (charter !== "ALL" && sheet.charter !== charter) return false;

      // Version check
      if (version !== "ALL" && sheet.version !== version) return false;

      return true;
    });

    if (!hasMatchingSheet) return false;

    return true;
  });

  const displayedResults = results.slice(0, 40);
  if (countBadge) {
    countBadge.textContent = results.length > 40 ? `40+ of ${results.length}` : `${results.length}`;
  }

  if (displayedResults.length === 0) {
    resultsContainer.innerHTML = `<p class="lookup-hint-text">No songs matched your advanced search criteria.</p>`;
    return;
  }

  let html = "";
  for (const song of displayedResults) {
    const artSrc = song.imageName ? jacketUrl(song.imageName) : "";
    const artHtml = artSrc
      ? `<img class="lookup-card-art" src="${artSrc}" loading="lazy" onerror="this.style.visibility='hidden'">`
      : `<div class="lookup-card-art lookup-card-art-empty"></div>`;

    const diffsOrder = ["basic", "advanced", "expert", "master", "remaster"];
    const diffLabels = { basic: "BSC", advanced: "ADV", expert: "EXP", master: "MAS", remaster: "REM" };
    const diffColors = { basic: "#22c55e", advanced: "#f59e0b", expert: "#ef4444", master: "#a855f7", remaster: "#ec4899" };

    let sheetsHtml = `<div class="lookup-card-sheets">`;
    const sheetsMap = {};
    for (const sheet of song.sheets || []) {
      const diffLower = (sheet.difficulty || "").toLowerCase();
      sheetsMap[diffLower] = sheet;
    }

    for (const d of diffsOrder) {
      const sheet = sheetsMap[d];
      if (sheet) {
        const lv = sheet.level || "";
        const constant = sheet.internalLevelValue ? sheet.internalLevelValue.toFixed(1) : "?";
        const label = diffLabels[d];
        const color = diffColors[d];
        const titleEsc = encodeURIComponent(song.title);
        const diffEsc = encodeURIComponent(sheet.difficulty);
        const imageEsc = encodeURIComponent(song.imageName || "");
        sheetsHtml += `
          <div class="lookup-diff-badge" style="border-color: ${color};" onclick="event.stopPropagation(); triggerPlayModal('${titleEsc}', '${diffEsc}', ${sheet.internalLevelValue || 0}, '${imageEsc}')">
            <span class="l-diff-name" style="background: ${color};">${label}</span>
            <span class="l-diff-val">${constant} <span class="l-diff-lv">(${lv})</span></span>
          </div>`;
      }
    }
    sheetsHtml += `</div>`;

    const songTitleEsc = encodeURIComponent(song.title);
    const songImageEsc = encodeURIComponent(song.imageName || "");
    const previewSheet = sheetsMap.master || sheetsMap.remaster || sheetsMap.expert || (song.sheets && song.sheets[0]) || {};
    const previewDiffEsc = encodeURIComponent(previewSheet.difficulty || "Master");
    const previewTypeEsc = encodeURIComponent((previewSheet.type || "").toLowerCase() === "dx" ? "DX" : (previewSheet.type ? "ST" : ""));
    const previewLv = previewSheet.internalLevelValue || parseLevel(previewSheet.level || "14");
    const previewFromServer = !!previewSheet.internalLevelValue;
    html += `
      <div class="lookup-card" onclick="addToRecentChecked('${songTitleEsc}', '${songImageEsc}')">
        <div class="lookup-card-top">
          ${artHtml}
          <div class="lookup-card-info">
            <span class="lookup-card-name" title="${escapeHtml(song.title)}">${song.title}</span>
            <span class="lookup-card-artist" title="${escapeHtml(song.artist || "")}">${song.artist || "Unknown Artist"}</span>
            <div class="lookup-card-meta-row">
              <span class="lookup-card-cat">${escapeHtml(displayCategoryName(song.category))}</span>
              <button type="button" class="lookup-preview-btn" onclick="event.stopPropagation(); openSongPreviewModal({ title: decodeURIComponent('${songTitleEsc}'), difficulty: decodeURIComponent('${previewDiffEsc}'), chartType: decodeURIComponent('${previewTypeEsc}'), level: ${previewLv}, levelFromServer: ${previewFromServer}, imageName: decodeURIComponent('${songImageEsc}') })" title="Preview chart + music">▶ Preview</button>
            </div>
          </div>
        </div>
        ${sheetsHtml}
      </div>`;
  }
  resultsContainer.innerHTML = html;
}

function addToRecentChecked(titleEncoded, imageNameEncoded) {
  const title = decodeURIComponent(titleEncoded);
  const imageName = decodeURIComponent(imageNameEncoded);

  // Remove existing
  recentChecked = recentChecked.filter(x => x.title !== title);
  // Put at start
  recentChecked.unshift({ title, imageName });
  // Limit to 10
  if (recentChecked.length > 10) recentChecked.pop();

  localStorage.setItem("recentChecked", JSON.stringify(recentChecked));
  renderRecentChecked();
}

function selectRecentChecked(titleEncoded) {
  const title = decodeURIComponent(titleEncoded);
  const titleInput = document.getElementById("lk-title");
  if (titleInput) {
    playUiSfx("click");
    titleInput.value = title;
    applyLookupFilters();
  }
}

function renderRecentChecked() {
  const container = document.getElementById("lookup-recent-checked");
  if (!container) return;

  if (recentChecked.length === 0) {
    container.innerHTML = `<p class="lookup-hint-text">No songs viewed recently.</p>`;
    return;
  }

  let html = "";
  for (const item of recentChecked) {
    const artSrc = item.imageName ? jacketUrl(item.imageName) : "";
    const artHtml = artSrc
      ? `<img class="lookup-recent-art" src="${artSrc}" loading="lazy">`
      : `<div class="lookup-recent-art lookup-recent-art-empty"></div>`;
    const encodedTitle = encodeURIComponent(item.title);

    html += `
      <div class="lookup-recent-item" onclick="selectRecentChecked('${encodedTitle}')">
        ${artHtml}
        <span class="lookup-recent-name" title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</span>
      </div>`;
  }
  container.innerHTML = html;
}

function triggerPlayModal(titleEncoded, diffEncoded, constant, imageNameEncoded) {
  playUiSfx("click");
  const title = decodeURIComponent(titleEncoded);
  const difficulty = decodeURIComponent(diffEncoded);
  const imageName = decodeURIComponent(imageNameEncoded);

  currentManualSong = { title, difficulty, constant, imageName };

  document.getElementById("manual-song-title").textContent = title;
  
  const diffSelect = document.getElementById("manual-diff");
  if (diffSelect) {
    diffSelect.innerHTML = `<option value="${difficulty}">${difficulty} (Constant: ${constant.toFixed(1)})</option>`;
  }

  // Default values
  document.getElementById("manual-acc").value = "";
  document.getElementById("manual-clear").value = "0";

  document.getElementById("manual-score-modal").classList.remove("hidden");
}

function saveManualPlayRecord() {
  if (!currentManualSong) return;

  const accInput = document.getElementById("manual-acc");
  const acc = parseFloat(accInput.value);
  if (isNaN(acc) || acc < 0 || acc > 101) {
    alert("Please enter a valid achievement rate between 0% and 101%.");
    return;
  }

  const clearType = parseInt(document.getElementById("manual-clear").value, 10);
  const baseRating = getRating(currentManualSong.constant, acc);
  const apBonus = AP_CLEAR_TYPES.has(clearType) ? 1 : 0;
  const rating = baseRating + apBonus;

  // Add play record
  const record = {
    title: currentManualSong.title,
    difficulty: currentManualSong.difficulty,
    constant: currentManualSong.constant,
    imageName: currentManualSong.imageName,
    accuracy: acc,
    clearType: clearType,
    rating: rating,
    timestamp: Date.now()
  };

  // Remove existing play of same song+diff to keep best/recent
  recentPlayed = recentPlayed.filter(x => !(x.title === record.title && x.difficulty === record.difficulty));
  recentPlayed.unshift(record);
  if (recentPlayed.length > 20) recentPlayed.pop(); // keep last 20

  localStorage.setItem("recentPlayed", JSON.stringify(recentPlayed));
  renderRecentPlayed();
  playUiSfx("confirm");

  // Close modal
  document.getElementById("manual-score-modal").classList.add("hidden");
  currentManualSong = null;
}

function renderRecentPlayed() {
  const container = document.getElementById("lookup-recent-played");
  if (!container) return;

  if (recentPlayed.length === 0) {
    container.innerHTML = `<p class="lookup-hint-text">No recently played songs recorded yet.</p>`;
    return;
  }

  const diffColors = { Basic: "#22c55e", Advanced: "#f59e0b", Expert: "#ef4444", Master: "#a855f7", "Re:Master": "#ec4899" };
  let html = "";
  for (const item of recentPlayed) {
    const artSrc = item.imageName ? jacketUrl(item.imageName) : "";
    const artHtml = artSrc
      ? `<img class="lookup-recent-art" src="${artSrc}" loading="lazy">`
      : `<div class="lookup-recent-art lookup-recent-art-empty"></div>`;

    const color = diffColors[item.difficulty] || "#7c5cbf";
    const clearStr = item.clearType ? CLEAR_LABELS[item.clearType] || "" : "";
    const clearHtml = clearStr ? clearImg(clearStr, 14) : "";
    const rankLabel = getRankLabel(item.accuracy);

    html += `
      <div class="lookup-recent-item played">
        ${artHtml}
        <div class="lookup-recent-played-info">
          <span class="lookup-recent-name" title="${escapeHtml(item.title)}">${item.title}</span>
          <div class="lookup-recent-played-meta">
            <span class="l-played-diff" style="color: ${color};">${item.difficulty}</span>
            <span class="l-played-acc">${item.accuracy.toFixed(4)}%</span>
            <span class="l-played-rank">${rankImg(rankLabel, 14)}${clearHtml}</span>
            <span class="l-played-rating">+${item.rating}</span>
          </div>
        </div>
      </div>`;
  }
  container.innerHTML = html;
}

// ── Theme Setup ──────────────────────────────────────────────────────────────


// ── Theme Setup ──────────────────────────────────────────────────────────────

function setupTheme() {
  const toggleBtn = document.getElementById("theme-toggle");
  const sunIcon = document.getElementById("sun-icon");
  const moonIcon = document.getElementById("moon-icon");

  if (!toggleBtn || !sunIcon || !moonIcon) return;

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    if (theme === "dark") {
      sunIcon.classList.add("hidden");
      moonIcon.classList.remove("hidden");
    } else {
      sunIcon.classList.remove("hidden");
      moonIcon.classList.add("hidden");
    }
  }

  const savedTheme = localStorage.getItem("prismTheme") || "prism";
  applyTheme(savedTheme);

  toggleBtn.addEventListener("click", () => {
    playUiSfx("click");
    const currentTheme = document.documentElement.getAttribute("data-theme") || "prism";
    const newTheme = currentTheme === "dark" ? "prism" : "dark";
    localStorage.setItem("prismTheme", newTheme);
    applyTheme(newTheme);
  });
}

// ── maimai DX PRiSM PLUS Music & Arcade SFX ──────────────────────────────────

const PRISM_BGM_TRACKS = [
  { id: "entry", name: "PRiSM Entry / Title BGM (Real Audio)", artist: "Rintaro Soma · System BGM", source: "local", url: "assets/audio/prism_title_bgm.mp3" },
  { id: "result", name: "PRiSM Result BGM (Real Audio)", artist: "System BGM", source: "local", url: "assets/audio/prism_result.ogg" },
  { id: "prism-rhythm", name: "Prism △▽ Rhythm (PRiSM Theme)", artist: "Shoichiro Hirata feat. Sana", source: "youtube", videoId: "EOAVjC2X4v0", start: 0, end: null },
  { id: "result-clear", name: "PRiSM Result Cleared BGM", artist: "System BGM", source: "youtube", videoId: "JgOyyzKdVEg", start: 88, end: 122 },
  { id: "memorial", name: "PRiSM Memorial BGM", artist: "System BGM", source: "youtube", videoId: "JgOyyzKdVEg", start: 123, end: 171 },
  { id: "kaleidxscope", name: "KALEIDXSCOPE Entry BGM", artist: "System BGM", source: "youtube", videoId: "JgOyyzKdVEg", start: 172, end: 201 },
  { id: "system-full", name: "PRiSM System BGM Full Mix", artist: "maimai DX PRiSM", source: "youtube", videoId: "D6eHqbYiM9s", start: 0, end: null },
  { id: "synth", name: "PRiSM Sky Chime (Offline Synth)", artist: "Built-in Web Audio Loop", source: "synth" },
];

const REAL_SFX_URLS = {
  click: "assets/audio/sfx_ui_forward.ogg",
  tab: "assets/audio/sfx_ui_forward.ogg",
  back: "assets/audio/sfx_ui_backward.ogg",
  confirm: "assets/audio/prism_aime.ogg",
  entry: "assets/audio/prism_aime.ogg",
};
const _realSfxCache = {};

let sharedAudioCtx = null;
let sfxEnabled = localStorage.getItem("prismSfxEnabled") !== "false";

function getAudioCtx() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) sharedAudioCtx = new Ctx();
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playSynthSfxFallback(type = "click") {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const presets = {
    click: [
      { freq: 1046.5, dur: 0.055, delay: 0, gain: 0.08, wave: "triangle" },
      { freq: 1567.98, dur: 0.075, delay: 0.025, gain: 0.07, wave: "sine" },
    ],
    tab: [
      { freq: 880, dur: 0.05, delay: 0, gain: 0.07, wave: "sine" },
      { freq: 1318.5, dur: 0.08, delay: 0.03, gain: 0.08, wave: "triangle" },
    ],
    confirm: [
      { freq: 783.99, dur: 0.06, delay: 0, gain: 0.07, wave: "triangle" },
      { freq: 1046.5, dur: 0.07, delay: 0.045, gain: 0.08, wave: "triangle" },
      { freq: 1567.98, dur: 0.14, delay: 0.09, gain: 0.09, wave: "sine" },
    ],
  };

  for (const note of presets[type] || presets.click) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = note.wave;
    osc.frequency.setValueAtTime(note.freq, now + note.delay);
    g.gain.setValueAtTime(0.0001, now + note.delay);
    g.gain.exponentialRampToValueAtTime(note.gain, now + note.delay + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + note.delay + note.dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now + note.delay);
    osc.stop(now + note.delay + note.dur + 0.02);
  }
}

function playUiSfx(type = "click") {
  if (!sfxEnabled) return;
  const src = REAL_SFX_URLS[type] || REAL_SFX_URLS.click;
  if (src) {
    try {
      if (!_realSfxCache[src]) {
        const preload = new Audio(src);
        preload.preload = "auto";
        _realSfxCache[src] = preload;
      }
      const inst = _realSfxCache[src].cloneNode();
      inst.volume = (type === "entry" || type === "confirm") ? 0.65 : 0.45;
      const p = inst.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => playSynthSfxFallback(type));
      }
      return;
    } catch (_) {}
  }
  playSynthSfxFallback(type);
}

class PrismSynthEngine {
  constructor() {
    this.timer = null;
    this.step = 0;
    this.volume = 0.45;
    this.running = false;
    this.masterGain = null;
  }

  setVolume(vol01) {
    this.volume = Math.max(0, Math.min(1, vol01));
    if (this.masterGain && sharedAudioCtx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.28, sharedAudioCtx.currentTime, 0.04);
    }
  }

  start() {
    if (this.running) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = this.volume * 0.28;
    this.masterGain.connect(ctx.destination);
    this.running = true;
    this.step = 0;

    // 130 BPM 16th/8th feel (~230ms per step), Dmaj9 -> Bm9 -> Gmaj7 -> A13 progression
    const chords = [
      [587.33, 659.25, 739.99, 880.0, 1108.73, 1318.51],
      [493.88, 587.33, 659.25, 739.99, 987.77, 1174.66],
      [392.0,  493.88, 587.33, 739.99, 880.0,  1174.66],
      [440.0,  554.37, 659.25, 783.99, 987.77, 1318.51],
    ];
    const arpPattern = [0, 2, 3, 5, 4, 2, 3, 1];

    const scheduleStep = () => {
      if (!this.running || !sharedAudioCtx) return;
      const now = sharedAudioCtx.currentTime;
      const bar = Math.floor(this.step / 8) % chords.length;
      const pos = this.step % 8;
      const chord = chords[bar];

      // Crystal bell arpeggio
      const bellFreq = chord[arpPattern[pos]];
      this._tone(bellFreq, "triangle", 0.24, 0.26, now);

      // Soft warm pad & sub root on beat 0 & 4
      if (pos === 0) {
        this._tone(chord[0] * 0.5, "sine", 1.4, 0.32, now);
        this._tone(chord[1], "sine", 1.3, 0.14, now);
        this._tone(chord[2], "sine", 1.3, 0.14, now);
      } else if (pos === 4) {
        this._tone(chord[0] * 0.5, "sine", 0.7, 0.18, now);
      }

      this.step++;
    };

    scheduleStep();
    this.timer = setInterval(scheduleStep, 230);
  }

  _tone(freq, wave, dur, level, when) {
    const ctx = sharedAudioCtx;
    if (!ctx || !this.masterGain) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, when);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(level, when + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(when);
    osc.stop(when + dur + 0.03);
  }

  stop() {
    this.running = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.masterGain) {
      try { this.masterGain.disconnect(); } catch (_) {}
      this.masterGain = null;
    }
  }
}

function initPrismAudio() {
  const dock = document.getElementById("prism-bgm-dock");
  const select = document.getElementById("bgm-track-select");
  const label = document.getElementById("bgm-track-label");
  const statusEl = document.getElementById("bgm-status-text");
  const ytLink = document.getElementById("bgm-yt-link");
  const playBtn = document.getElementById("bgm-play-btn");
  const panelPlayBtn = document.getElementById("bgm-panel-play-btn");
  const headerBgmBtn = document.getElementById("bgm-header-btn");
  const prevBtn = document.getElementById("bgm-prev-btn");
  const nextBtn = document.getElementById("bgm-next-btn");
  const expandBtn = document.getElementById("bgm-expand-btn");
  const expandArea = document.getElementById("bgm-expand-area");
  const volSlider = document.getElementById("bgm-volume");
  const volVal = document.getElementById("bgm-volume-val");
  const sfxToggleBtn = document.getElementById("sfx-toggle");
  const sfxCheckbox = document.getElementById("bgm-sfx-toggle");
  const fileInput = document.getElementById("bgm-file-input");
  const localAudio = document.getElementById("local-bgm-audio");

  if (!dock || !select) return;

  const tracks = [...PRISM_BGM_TRACKS];
  const synth = new PrismSynthEngine();
  let currentIdx = 0;
  let isPlaying = false;
  let ytPlayer = null;
  let ytReady = false;
  let ytApiLoading = false;
  let ytLoopTimer = null;
  let pendingPlay = false;

  const savedVol = parseInt(localStorage.getItem("prismBgmVol") || "45", 10);
  const clampedVol = isNaN(savedVol) ? 45 : Math.max(0, Math.min(100, savedVol));
  volSlider.value = String(clampedVol);
  volVal.textContent = `${clampedVol}%`;
  synth.setVolume(clampedVol / 100);
  if (localAudio) localAudio.volume = clampedVol / 100;

  function populateTracks() {
    select.innerHTML = "";
    tracks.forEach((t, idx) => {
      select.add(new Option(t.name, String(idx)));
    });
    select.value = String(currentIdx);
  }

  function syncSfxUi() {
    if (sfxToggleBtn) sfxToggleBtn.classList.toggle("active", sfxEnabled);
    if (sfxCheckbox) sfxCheckbox.checked = sfxEnabled;
  }

  function setStatus(msg) {
    if (statusEl) statusEl.textContent = msg;
  }

  function updateUi() {
    const track = tracks[currentIdx] || tracks[0];
    if (label) label.textContent = track.name;
    if (select) select.value = String(currentIdx);
    if (ytLink) {
      if (track.videoId) {
        const tParam = track.start ? `&t=${track.start}s` : "";
        ytLink.href = `https://www.youtube.com/watch?v=${track.videoId}${tParam}`;
        ytLink.classList.remove("hidden");
      } else {
        ytLink.classList.add("hidden");
      }
    }
    dock.classList.toggle("playing", isPlaying);
    if (playBtn) playBtn.textContent = isPlaying ? "⏸" : "▶";
    if (panelPlayBtn) panelPlayBtn.textContent = isPlaying ? "⏸ Pause" : "▶ Play";
    if (headerBgmBtn) headerBgmBtn.classList.toggle("active", isPlaying);
    window.dispatchEvent(new CustomEvent("prism-bgm-state", { detail: { isPlaying, track } }));
  }

  function stopAllPlayback() {
    synth.stop();
    if (ytLoopTimer) { clearInterval(ytLoopTimer); ytLoopTimer = null; }
    if (ytPlayer && typeof ytPlayer.pauseVideo === "function") {
      try { ytPlayer.pauseVideo(); } catch (_) {}
    }
    if (localAudio) {
      localAudio.pause();
    }
  }

  function startYtSectionLoop(track) {
    if (ytLoopTimer) clearInterval(ytLoopTimer);
    ytLoopTimer = setInterval(() => {
      if (!isPlaying || !ytPlayer || typeof ytPlayer.getCurrentTime !== "function") return;
      const cur = ytPlayer.getCurrentTime();
      if (track.end != null && cur >= track.end) {
        ytPlayer.seekTo(track.start || 0, true);
      }
    }, 500);
  }

  function fallbackToSynth(reason) {
    stopAllPlayback();
    synth.setVolume(parseInt(volSlider.value, 10) / 100);
    synth.start();
    isPlaying = true;
    setStatus(reason);
    updateUi();
  }

  function ensureYtPlayerAndPlay(track) {
    if (window.location.protocol === "file:") {
      fallbackToSynth("file:// blocks YouTube embed — playing PRiSM Synth (or load local MP3 / open via localhost)");
      return;
    }

    if (ytReady && ytPlayer && typeof ytPlayer.loadVideoById === "function") {
      ytPlayer.setVolume(parseInt(volSlider.value, 10));
      ytPlayer.loadVideoById({
        videoId: track.videoId,
        startSeconds: track.start || 0,
      });
      ytPlayer.playVideo();
      startYtSectionLoop(track);
      isPlaying = true;
      setStatus(`Streaming: ${track.name}`);
      updateUi();
      return;
    }

    pendingPlay = true;
    setStatus("Loading PRiSM PLUS stream...");

    if (!ytApiLoading && !window.YT) {
      ytApiLoading = true;
      window.onYouTubeIframeAPIReady = () => {
        ytPlayer = new window.YT.Player("yt-bgm-mount", {
          height: "1",
          width: "1",
          videoId: track.videoId,
          playerVars: {
            autoplay: 0,
            controls: 0,
            rel: 0,
            start: track.start || 0,
          },
          events: {
            onReady: () => {
              ytReady = true;
              ytPlayer.setVolume(parseInt(volSlider.value, 10));
              if (pendingPlay) {
                pendingPlay = false;
                const activeTrack = tracks[currentIdx];
                if (activeTrack && activeTrack.source === "youtube" && isPlaying) {
                  ensureYtPlayerAndPlay(activeTrack);
                }
              }
            },
            onStateChange: (ev) => {
              if (ev.data === window.YT.PlayerState.ENDED && isPlaying) {
                const activeTrack = tracks[currentIdx];
                if (activeTrack && activeTrack.source === "youtube") {
                  ytPlayer.seekTo(activeTrack.start || 0, true);
                  ytPlayer.playVideo();
                }
              }
            },
            onError: () => {
              if (isPlaying) {
                fallbackToSynth("YouTube embed unavailable — playing PRiSM Sky Chime Synth");
              }
            },
          },
        });
      };
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      tag.onerror = () => {
        if (isPlaying) fallbackToSynth("Offline mode — playing PRiSM Sky Chime Synth");
      };
      document.head.appendChild(tag);
    }
  }

  async function playCurrentTrack() {
    const track = tracks[currentIdx];
    stopAllPlayback();
    isPlaying = true;

    if (track.source === "synth") {
      synth.setVolume(parseInt(volSlider.value, 10) / 100);
      synth.start();
      setStatus("Playing built-in PRiSM Sky Chime Synth");
      updateUi();
      return true;
    }

    if (track.source === "local" && localAudio) {
      if (localAudio.getAttribute("data-track-url") !== track.url) {
        localAudio.src = track.url;
        localAudio.setAttribute("data-track-url", track.url);
      }
      localAudio.volume = parseInt(volSlider.value, 10) / 100;
      updateUi();
      try {
        await localAudio.play();
        setStatus(`Playing: ${track.name}`);
        updateUi();
        return true;
      } catch (err) {
        if (err && err.name === "NotAllowedError") {
          isPlaying = false;
          setStatus("Tap ▶ or click anywhere to start PRiSM BGM");
          updateUi();
          return false;
        }
        fallbackToSynth("Could not play local audio — switched to PRiSM Synth");
        return false;
      }
    }

    updateUi();
    ensureYtPlayerAndPlay(track);
    return true;
  }

  function togglePlay() {
    playUiSfx("click");
    if (isPlaying) {
      isPlaying = false;
      pendingPlay = false;
      stopAllPlayback();
      setStatus("Paused");
      updateUi();
    } else {
      playCurrentTrack();
    }
  }

  window.pausePrismBgmForPreview = () => {
    if (isPlaying) {
      isPlaying = false;
      pendingPlay = false;
      stopAllPlayback();
      setStatus("Paused for chart preview");
      updateUi();
    }
  };

  function toggleExpand() {
    playUiSfx("click");
    const collapsed = dock.classList.toggle("collapsed");
    if (expandBtn) expandBtn.textContent = collapsed ? "▲" : "▼";
  }

  if (playBtn) playBtn.addEventListener("click", togglePlay);
  if (panelPlayBtn) panelPlayBtn.addEventListener("click", togglePlay);
  if (headerBgmBtn) headerBgmBtn.addEventListener("click", togglePlay);
  if (expandBtn) expandBtn.addEventListener("click", toggleExpand);
  if (expandArea) expandArea.addEventListener("click", toggleExpand);

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      playUiSfx("click");
      currentIdx = (currentIdx - 1 + tracks.length) % tracks.length;
      if (isPlaying) playCurrentTrack();
      else updateUi();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      playUiSfx("click");
      currentIdx = (currentIdx + 1) % tracks.length;
      if (isPlaying) playCurrentTrack();
      else updateUi();
    });
  }

  select.addEventListener("change", () => {
    playUiSfx("click");
    currentIdx = parseInt(select.value, 10) || 0;
    if (isPlaying) playCurrentTrack();
    else updateUi();
  });

  volSlider.addEventListener("input", () => {
    const v = parseInt(volSlider.value, 10);
    volVal.textContent = `${v}%`;
    localStorage.setItem("prismBgmVol", String(v));
    synth.setVolume(v / 100);
    if (localAudio) localAudio.volume = v / 100;
    if (ytPlayer && typeof ytPlayer.setVolume === "function") {
      try { ytPlayer.setVolume(v); } catch (_) {}
    }
  });

  function setSfx(enabled) {
    sfxEnabled = enabled;
    localStorage.setItem("prismSfxEnabled", String(enabled));
    syncSfxUi();
    if (enabled) playUiSfx("click");
  }

  if (sfxToggleBtn) sfxToggleBtn.addEventListener("click", () => setSfx(!sfxEnabled));
  if (sfxCheckbox) sfxCheckbox.addEventListener("change", () => setSfx(sfxCheckbox.checked));

  if (fileInput) {
    fileInput.addEventListener("change", (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const url = URL.createObjectURL(f);
      tracks.unshift({
        id: "local-" + Date.now(),
        name: f.name.replace(/\.[^/.]+$/, ""),
        artist: "Local Audio",
        source: "local",
        url,
      });
      currentIdx = 0;
      populateTracks();
      playCurrentTrack();
    });
  }

  let mutedByUser = false;

  populateTracks();
  syncSfxUi();
  updateUi();

  window.prismBgmController = {
    async playEntryBgm() {
      const entryIdx = tracks.findIndex(t => t.id === "entry");
      if (entryIdx >= 0 && currentIdx !== entryIdx && !isPlaying) {
        currentIdx = entryIdx;
      }
      if (isPlaying && tracks[currentIdx]?.source === "local" && localAudio && !localAudio.paused) {
        return true;
      }
      mutedByUser = false;
      return await playCurrentTrack();
    },
    async toggle() {
      if (isPlaying) {
        mutedByUser = true;
        togglePlay();
        return false;
      }
      mutedByUser = false;
      return await playCurrentTrack();
    },
    isPlaying() {
      return isPlaying;
    },
    setMutedByUser(v) {
      mutedByUser = !!v;
    },
    isMutedByUser() {
      return mutedByUser;
    },
  };
}

function initStartScreen() {
  const screen = document.getElementById("prism-start-screen");
  const video = document.getElementById("start-bg-video");
  const soundBtn = document.getElementById("start-sound-btn");
  const soundLabel = document.getElementById("start-sound-label");
  const enterBtn = document.getElementById("start-enter-btn");
  const hint = document.getElementById("start-audio-hint");
  const reopenBtn = document.getElementById("start-reopen-btn");

  if (!screen) {
    document.body.classList.remove("start-screen-open");
    return;
  }

  if (isPhoneMode) {
    screen.classList.add("hidden");
    document.body.classList.remove("start-screen-open");
    if (video) { try { video.pause(); } catch (_) {} }
    return;
  }

  let isDismissed = false;
  let enterTimer = null;

  function syncStartAudioUi() {
    const playing = !!(window.prismBgmController && window.prismBgmController.isPlaying());
    const mutedByUser = !!(window.prismBgmController && window.prismBgmController.isMutedByUser());
    if (soundBtn) soundBtn.classList.toggle("active", playing);
    if (soundLabel) soundLabel.textContent = playing ? "BGM ON" : "BGM OFF";
    if (hint) {
      if (playing) {
        hint.textContent = "♪ PRiSM BGM ON · Click anywhere or press Space / Enter to start";
      } else if (mutedByUser) {
        hint.textContent = "♪ PRiSM BGM muted · Click anywhere or press Space / Enter to start";
      } else {
        hint.textContent = "♪ Tap BGM or click anywhere to start with PRiSM BGM";
      }
    }
  }

  window.addEventListener("prism-bgm-state", syncStartAudioUi);

  async function tryAutoplayBgm() {
    if (window.prismBgmController) {
      await window.prismBgmController.playEntryBgm();
    }
    syncStartAudioUi();
  }

  function enterApp() {
    if (isDismissed) return;
    isDismissed = true;
    playUiSfx("entry");

    if (window.prismBgmController && !window.prismBgmController.isMutedByUser() && !window.prismBgmController.isPlaying()) {
      window.prismBgmController.playEntryBgm();
    }

    screen.classList.add("entering");
    document.body.classList.remove("start-screen-open");
    window.scrollTo(0, 0);
    if (enterTimer) clearTimeout(enterTimer);
    enterTimer = setTimeout(() => {
      screen.classList.add("hidden");
      screen.classList.remove("entering");
      if (video) { try { video.pause(); } catch (_) {} }
    }, 520);
  }

  function reopenStartScreen() {
    playUiSfx("back");
    if (enterTimer) { clearTimeout(enterTimer); enterTimer = null; }
    isDismissed = false;
    window.scrollTo(0, 0);
    screen.classList.remove("hidden", "entering");
    document.body.classList.add("start-screen-open");
    if (video) { try { video.play().catch(() => {}); } catch (_) {} }
    syncStartAudioUi();
  }

  if (soundBtn) {
    soundBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      if (window.prismBgmController) {
        await window.prismBgmController.toggle();
      }
      syncStartAudioUi();
    });
  }

  if (enterBtn) {
    enterBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      enterApp();
    });
  }

  screen.addEventListener("click", enterApp);

  document.addEventListener("keydown", (e) => {
    if (!isDismissed && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      enterApp();
    }
  });

  if (reopenBtn) {
    reopenBtn.addEventListener("click", reopenStartScreen);
  }

  if (video) { try { video.play().catch(() => {}); } catch (_) {} }
  syncStartAudioUi();
  tryAutoplayBgm();
}

// ── Phone Wi-Fi Sync ─────────────────────────────────────────────────────────

function renderQrCode(url) {
  const box = document.getElementById("sync-qr-box");
  if (!box) return;
  if (typeof window.qrcode === "function") {
    try {
      const qr = window.qrcode(0, "M");
      qr.addData(url);
      qr.make();
      box.innerHTML = qr.createSvgTag(4, 2);
      return;
    } catch (_) {}
  }
  box.textContent = url;
}

function updateSyncMetaUi(meta) {
  const infoEl = document.getElementById("sync-last-info");
  if (!infoEl) return;
  if (!meta) {
    infoEl.textContent = "No synced cache on server yet.";
    return;
  }
  const timeStr = meta.updatedAt ? new Date(meta.updatedAt).toLocaleString() : "";
  const srcLabel = meta.source ? ` from ${meta.source}` : "";
  infoEl.textContent = `Last synced${srcLabel}: ${meta.scoreCount ?? "?"} scores · ${timeStr}`;
}

function setSyncStatusUi(online, phoneUrl) {
  const pill = document.getElementById("sync-status-pill");
  const headerBadge = document.getElementById("sync-header-badge");
  const headerText = document.getElementById("sync-header-text");
  const urlInput = document.getElementById("sync-phone-url");

  if (online) {
    if (pill) {
      pill.textContent = "Live Sync Connected";
      pill.classList.remove("offline");
      pill.classList.add("online");
    }
    if (headerBadge) {
      headerBadge.classList.remove("hidden", "offline");
      headerBadge.classList.add("active");
    }
    if (headerText) headerText.textContent = "SYNC ON";
    if (urlInput && phoneUrl) urlInput.value = phoneUrl;
    if (phoneUrl) renderQrCode(phoneUrl);
  } else {
    if (pill) {
      pill.textContent = "Offline (Local Mode)";
      pill.classList.remove("online");
      pill.classList.add("offline");
    }
    if (headerBadge) headerBadge.classList.add("hidden");
    const box = document.getElementById("sync-qr-box");
    if (box && !box.querySelector("svg")) {
      box.textContent = "Run start_sync_server.bat to generate QR";
    }
  }
}

async function pushCacheToServer(arrayBuffer, source) {
  try {
    const res = await fetch("/api/sync/cache", {
      method: "POST",
      headers: {
        "Content-Type": "application/octet-stream",
        "X-Sync-Source": source || "web",
      },
      body: arrayBuffer,
    });
    const data = await res.json();
    if (res.ok && data.ok && data.meta) {
      lastSyncedSha256 = data.meta.sha256;
      updateSyncMetaUi(data.meta);
      if (isPhoneMode) {
        const banner = document.getElementById("phone-banner-title");
        const wrap = document.getElementById("phone-mode-banner");
        if (banner) banner.textContent = `✓ Synced ${data.meta.scoreCount} scores to your PC!`;
        if (wrap) wrap.classList.add("synced");
      }
      showSyncToast(`Synced ${data.meta.scoreCount} scores to LAN server`);
    } else if (data && data.error) {
      showSyncToast(`Sync rejected: ${data.error}`);
    }
  } catch (err) {
    console.warn("Failed to push cache to sync server:", err);
  }
}

async function pullCacheFromServer(autoSwitchTab = false) {
  try {
    const infoRes = await fetch("/api/sync/info", { cache: "no-store" });
    if (!infoRes.ok) return false;
    const info = await infoRes.json();
    if (!info.hasCache || !info.meta) {
      updateSyncMetaUi(null);
      return false;
    }

    const cacheRes = await fetch("/api/sync/cache", { cache: "no-store" });
    if (!cacheRes.ok) return false;
    const buf = await cacheRes.arrayBuffer();
    lastSyncedSha256 = info.meta.sha256;
    updateSyncMetaUi(info.meta);

    const count = loadCacheBuffer(buf, {
      sourceLabel: `synced · ${info.meta.source || "phone"}`,
      autoSwitchTab,
      silent: false,
    });
    await CacheDB.save(buf, info.meta);
    showSyncToast(`Synced ${count} scores from ${info.meta.source || "phone"}`);
    return true;
  } catch (err) {
    console.warn("Failed to pull synced cache:", err);
    return false;
  }
}

async function initPhoneSync() {
  if (isPhoneMode) {
    const banner = document.getElementById("phone-mode-banner");
    if (banner) banner.classList.remove("hidden");
    switchTab("upload");
  }

  const copyBtn = document.getElementById("sync-copy-url");
  const pullBtn = document.getElementById("sync-pull-now");
  const clearBtn = document.getElementById("sync-clear-btn");
  const headerBadge = document.getElementById("sync-header-badge");
  const urlInput = document.getElementById("sync-phone-url");

  if (copyBtn && urlInput) {
    copyBtn.addEventListener("click", async () => {
      playUiSfx("click");
      try {
        await navigator.clipboard.writeText(urlInput.value);
        showSyncToast("Phone sync link copied");
      } catch (_) {
        urlInput.select();
        document.execCommand("copy");
        showSyncToast("Phone sync link copied");
      }
    });
  }

  if (pullBtn) {
    pullBtn.addEventListener("click", async () => {
      playUiSfx("click");
      if (!syncServerOnline) {
        showSyncToast("Run start_sync_server.bat first for Wi-Fi sync");
        return;
      }
      const ok = await pullCacheFromServer(true);
      if (!ok) showSyncToast("No synced cache on server yet");
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", async () => {
      playUiSfx("click");
      await CacheDB.clear();
      lastSyncedSha256 = null;
      if (syncServerOnline) {
        try { await fetch("/api/sync/cache", { method: "DELETE" }); } catch (_) {}
      }
      updateSyncMetaUi(null);
      showSyncToast("Saved cache cleared");
    });
  }

  if (headerBadge) {
    headerBadge.addEventListener("click", () => {
      playUiSfx("tab");
      switchTab("upload");
    });
  }

  if (window.location.protocol !== "file:") {
    try {
      const res = await fetch("/api/sync/info", { cache: "no-store" });
      if (res.ok) {
        const info = await res.json();
        if (info && info.ok) {
          syncServerOnline = true;
          setSyncStatusUi(true, info.phoneUrl);
          updateSyncMetaUi(info.meta);

          if (info.hasCache && info.meta) {
            await pullCacheFromServer(!isPhoneMode);
          } else {
            const saved = await CacheDB.load();
            if (saved && saved.buffer) {
              loadCacheBuffer(saved.buffer, { sourceLabel: "saved", autoSwitchTab: !isPhoneMode, silent: true });
            }
          }

          if (syncPollTimer) clearInterval(syncPollTimer);
          syncPollTimer = setInterval(async () => {
            try {
              const r = await fetch("/api/sync/info", { cache: "no-store" });
              if (!r.ok) return;
              const d = await r.json();
              if (d.hasCache && d.meta && d.meta.sha256 && d.meta.sha256 !== lastSyncedSha256) {
                await pullCacheFromServer(activeTab === "upload");
              }
            } catch (_) {}
          }, 3000);
          return;
        }
      }
    } catch (_) {}
  }

  // Offline / static server fallback: restore saved cache from IndexedDB
  syncServerOnline = false;
  setSyncStatusUi(false);
  const saved = await CacheDB.load();
  if (saved && saved.buffer) {
    loadCacheBuffer(saved.buffer, { sourceLabel: "saved", autoSwitchTab: !isPhoneMode, silent: true });
    updateSyncMetaUi(saved.meta);
  }
}

// ── Init ─────────────────────────────────────────────────────────────────────

async function init() {
  setupTheme();
  initPrismAudio();
  initStartScreen();
  setupEvents();
  if (isPhoneMode) switchTab("upload");
  await Promise.all([fetchChartData(), loadCustomCovers()]);
  await initPhoneSync();
}

init();
