/* ViralCut — клиент */
"use strict";

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const esc = (s) =>
  String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const fmtDur = (sec) => {
  sec = Math.max(0, Math.round(sec || 0));
  const m = Math.floor(sec / 60), s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
};

const plural = (n, one, few, many) => {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 0 || (m10 >= 5 && m10 <= 9) || (m100 >= 11 && m100 <= 14)) return many;
  if (m10 === 1) return one;
  return few;
};

const ICONS = {
  play: '<svg viewBox="0 0 24 24" fill="white"><path d="M8 5.14v13.72c0 .8.87 1.3 1.56.9l11.2-6.86a1.05 1.05 0 0 0 0-1.8L9.56 4.24A1.05 1.05 0 0 0 8 5.14z"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg>',
  zip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8v13H3V8M1 3h22v5H1zM10 12h4"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5m7-7-7 7 7 7"/></svg>',
  folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
  spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1M7.7 16.3l-2.1 2.1"/></svg>'
};

const ACCENT_OPTIONS = [
  ["yellow", "#FFE24A", "Жёлтый"], ["gold", "#FFC53D", "Золото"],
  ["orange", "#FF8A3D", "Оранжевый"], ["coral", "#FF6B6B", "Коралл"],
  ["red", "#FF3D57", "Красный"], ["rose", "#FF5C8A", "Роза"],
  ["pink", "#FF6BD6", "Розовый"], ["magenta", "#E84BFF", "Маджента"],
  ["violet", "#B36BFF", "Фиолетовый"], ["purple", "#8B5CF6", "Пурпур"],
  ["indigo", "#6B7CFF", "Индиго"], ["blue", "#3D8BFF", "Синий"],
  ["sky", "#3DC8FF", "Небесный"], ["cyan", "#6BE8FF", "Циан"],
  ["teal", "#2DE0C8", "Бирюза"], ["mint", "#6BFFB0", "Мята"],
  ["green", "#6BFF8C", "Зелёный"], ["lime", "#C6FF4A", "Лайм"],
  ["peach", "#FFB38A", "Персик"], ["lavender", "#C9B6FF", "Лаванда"],
  ["white", "#FFFFFF", "Белый"]
];
const ACCENT_HEX = Object.fromEntries(ACCENT_OPTIONS.map(([k, c]) => [k, c]));

function swatchesHTML(selected) {
  return ACCENT_OPTIONS.map(([key, color, label]) =>
    `<button class="swatch ${selected === key ? "active" : ""}" data-val="${key}" style="background:${color}" title="${label}"></button>`
  ).join("");
}

const BUNDLED_FONT_OPTIONS = [
  { key: "montserrat", label: "Montserrat", group: "База" },
  { key: "inter", label: "Inter Black", group: "База" },
  { key: "manrope", label: "Manrope ExtraBold", group: "База" },
  { key: "robotocond", label: "Roboto Condensed", group: "База" },
  { key: "lato", label: "Lato Black", group: "База" },
  { key: "ptsans", label: "PT Sans Narrow", group: "Узкие" },
  { key: "oswald", label: "Oswald", group: "Узкие" },
  { key: "rubik", label: "Rubik ExtraBold", group: "Плотные" },
  { key: "exo2", label: "Exo 2", group: "Плотные" },
  { key: "unbounded", label: "Unbounded", group: "Плотные" },
  { key: "russo", label: "Russo One", group: "Акцентные" },
  { key: "play", label: "Play", group: "Акцентные" },
  { key: "philosopher", label: "Philosopher", group: "Акцентные" },
  { key: "yeseva", label: "Yeseva One", group: "Акцентные" },
  { key: "comfortaa", label: "Comfortaa", group: "Акцентные" },
  { key: "caveat", label: "Caveat", group: "Акцентные" },
  { key: "golos", label: "Golos Text", group: "CapCut" },
  { key: "onest", label: "Onest", group: "CapCut" },
  { key: "marmelad", label: "Marmelad", group: "CapCut" },
  { key: "badscript", label: "Bad Script", group: "Акцентные" },
  { key: "marckscript", label: "Marck Script", group: "Акцентные" },
  { key: "ruslan", label: "Ruslan Display", group: "Акцентные" },
  { key: "stalinist", label: "Stalinist One", group: "Акцентные" },
  { key: "underdog", label: "Underdog", group: "Акцентные" }
];

const BUNDLED_GROUPS = Object.fromEntries(BUNDLED_FONT_OPTIONS.map((f) => [f.key, f.group]));
let FONT_OPTIONS = BUNDLED_FONT_OPTIONS.slice();

function fontOptionsHTML(selected) {
  const groups = [];
  FONT_OPTIONS.forEach((f) => { if (!groups.includes(f.group)) groups.push(f.group); });
  return groups.map((g) => `<optgroup label="${esc(g)}">` + FONT_OPTIONS
    .filter((f) => f.group === g)
    .map((f) => `<option value="${esc(f.key)}" ${selected === f.key ? "selected" : ""}>${esc(f.label)}</option>`)
    .join("") + "</optgroup>").join("");
}

const BUNDLED_FONT_CSS = {
  montserrat: "VCMontserrat",
  russo: "VCRusso",
  ptsans: "VCPTSans",
  lato: "VCLato",
  play: "VCPlay",
  philosopher: "VCPhilosopher",
  oswald: "VCOswald",
  robotocond: "VCRobotoCond",
  inter: "VCInter",
  rubik: "VCRubik",
  manrope: "VCManrope",
  unbounded: "VCUnbounded",
  caveat: "VCCaveat",
  yeseva: "VCYeseva",
  exo2: "VCExo2",
  comfortaa: "VCComfortaa",
  golos: "VCGolos",
  onest: "VCOnest",
  marmelad: "VCMarmelad",
  badscript: "VCBadScript",
  marckscript: "VCMarckScript",
  ruslan: "VCRuslan",
  stalinist: "VCStalinist",
  underdog: "VCUnderdog"
};
let FONT_CSS = { ...BUNDLED_FONT_CSS };

async function loadFontCatalog() {
  try {
    const data = await api("/api/fonts");
    if (!Array.isArray(data) || !data.length) return;
    FONT_OPTIONS = data.map((f) => ({
      key: f.key,
      label: f.label,
      group: f.custom ? "Мои шрифты" : (BUNDLED_GROUPS[f.key] || "Другие")
    }));
    FONT_CSS = { ...BUNDLED_FONT_CSS };
    data.forEach((f) => { if (f.css) FONT_CSS[f.key] = f.css; });
  } catch (_) { /* офлайн: остаёмся на встроенных */ }
}

function refreshFontSelects(selected, target) {
  ["#fontSelect", "#tpFont", "#edFont"].forEach((sel) => {
    const el = $(sel);
    if (!el) return;
    const value = (target && sel === target) ? selected : el.value;
    el.innerHTML = fontOptionsHTML(value);
  });
}

async function uploadFont(file) {
  if (!file) return;
  const fd = new FormData();
  fd.append("file", file);
  let entry;
  try {
    const res = await fetch("/api/fonts", { method: "POST", body: fd });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.detail || "Не удалось загрузить шрифт");
    entry = data;
  } catch (err) {
    toast(err.message, "err");
    return;
  }
  const link = $("#customFontsCss");
  if (link) link.href = "/api/fonts.css?v=" + Date.now();
  await loadFontCatalog();
  const target = state.fontTarget || "#fontSelect";
  refreshFontSelects(entry.key, target);
  state.opts.subFont = entry.key;
  const select = $(target);
  if (select) {
    select.value = entry.key;
    select.dispatchEvent(new Event("change"));
  }
  toast(`Шрифт «${entry.label}» добавлен`);
  if (entry.has_cyrillic === false) {
    setTimeout(() => toast("В этом шрифте нет кириллицы — русские буквы могут замениться", "err"), 500);
  }
}

const SUB_POSITIONS = [
  ["bottom", "Снизу"],
  ["middle", "По центру"],
  ["top", "Сверху"]
];


const OPT_ICONS = {
  count: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
  duration: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  aspect: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="6" y="3" width="12" height="18" rx="2.5"/></svg>',
  frame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4"/></svg>',
  subs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 10h5M7 14h9"/></svg>',
  style: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18 8.5 6 13 18M6 14h5"/><path d="M17 18v-4.5a2.5 2.5 0 0 1 5 0V18"/></svg>',
  access: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10" width="14" height="10" rx="3"/><path d="M8 10V8a4 4 0 0 1 8 0v2"/></svg>',
};
function optIcon(name, tone) {
  return `<span class="opt-ico ${tone || "ico-purple"}">${OPT_ICONS[name] || ""}</span>`;
}

const SUB_SPEEDS = [
  ["calm", "Спокойно"],
  ["normal", "Обычно"],
  ["fast", "Быстро"]
];
const SPEED_MS = { calm: 640, normal: 440, fast: 300 };

const STYLE_PRESETS = [
  { key: "tiktok", label: "TikTok", opts: { subFont: "montserrat", subSize: 132, subPos: "bottom", subOffset: 10, accent: "yellow", uppercase: true } },
  { key: "reels", label: "Reels", opts: { subFont: "lato", subSize: 118, subPos: "middle", subOffset: 0, accent: "pink", uppercase: true } },
  { key: "soft", label: "Мягкий", opts: { subFont: "play", subSize: 110, subPos: "bottom", subOffset: 0, accent: "cyan", uppercase: false } },
  { key: "classic", label: "Классика", opts: { subFont: "ptsans", subSize: 122, subPos: "bottom", subOffset: 0, accent: "yellow", uppercase: true } },
  { key: "sport", label: "Спорт", opts: { subFont: "oswald", subSize: 132, subPos: "bottom", subOffset: 10, accent: "green", uppercase: true } },
  { key: "bold", label: "Дерзкий", opts: { subFont: "unbounded", subSize: 112, subPos: "middle", subOffset: 0, accent: "pink", uppercase: true } },
  { key: "hand", label: "Рукописный", opts: { subFont: "caveat", subSize: 152, subPos: "bottom", subOffset: 0, accent: "yellow", uppercase: false } },
  { key: "capcut", label: "CapCut", opts: { subFont: "golos", subSize: 126, subPos: "bottom", subOffset: 10, accent: "lime", uppercase: true } },
  { key: "meme", label: "Мем", opts: { subFont: "stalinist", subSize: 112, subPos: "middle", subOffset: 0, accent: "red", uppercase: true } },
  { key: "neon", label: "Неон", opts: { subFont: "onest", subSize: 124, subPos: "bottom", subOffset: 0, accent: "cyan", uppercase: true } },
  { key: "beauty", label: "Бьюти", opts: { subFont: "marmelad", subSize: 124, subPos: "bottom", subOffset: 0, accent: "pink", uppercase: false } },
  { key: "brush", label: "Кисть", opts: { subFont: "underdog", subSize: 128, subPos: "bottom", subOffset: 0, accent: "orange", uppercase: false } },
  { key: "script", label: "Скрипт", opts: { subFont: "marckscript", subSize: 142, subPos: "bottom", subOffset: 0, accent: "lavender", uppercase: false } }
];

const DUR_PRESETS = {
  "15-30": { min: 15, max: 30, target: 22, label: "15–30 сек" },
  "20-45": { min: 20, max: 45, target: 32, label: "20–45 сек" },
  "30-60": { min: 30, max: 60, target: 42, label: "30–60 сек" },
  "30-90": { min: 30, max: 90, target: 55, label: "30–90 сек" }
};

const state = {
  projects: [],
  current: null,
  detail: null,
  pollTimer: null,
  mainKey: "",
  health: null,
  encoderFallbackId: null,
  bootDone: false,
  probeOpen: false,
  probeUrl: "",
  probeData: null,
  segmentsChoice: false,
  tmplPid: null,
  tmplTimer: null,
  tmplAnim: null,
  tmplDetail: null,
  opts: {
    count: 10,
    dur: "20-45",
    aspect: "9:16",
    mode: "auto",
    subtitles: true,
    accent: "yellow",
    subFont: "montserrat",
    subSize: 118,
    subPos: "bottom",
    subOffset: 0,
    subSpeed: "calm",
    cutPauses: false,
    cookies: "",
    aiMode: false,
    aiPrompt: "",
    fontTarget: "#fontSelect"
  },
  ai: null
};

/* ---------------- API ---------------- */

async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: options.body instanceof FormData ? {} : { "Content-Type": "application/json" },
    ...options
  });
  if (!res.ok) {
    let msg = res.statusText;
    try {
      const data = await res.json();
      msg = data.detail || msg;
    } catch (_) {}
    throw new Error(msg);
  }
  return res.json();
}

function toast(text, kind) {
  const node = document.createElement("div");
  node.className = "toast" + (kind === "err" ? " err" : "");
  node.textContent = text;
  $("#toasts").appendChild(node);
  setTimeout(() => node.remove(), 4200);
}

/* ---------------- Sidebar ---------------- */

function renderSidebar() {
  const list = $("#projectList");
  if (!state.projects.length) {
    list.innerHTML = '<div class="hint" style="padding:8px 10px">Пока пусто. Добавьте первую ссылку.</div>';
    return;
  }
  list.innerHTML = state.projects.map((p) => {
    const when = new Date((p.created_at || 0) * 1000).toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
    const sub = p.status === "done" ? `${p.meta?.clips || ""} клипов · ${when}` : p.status === "error" ? "ошибка" : p.status === "running" ? "обработка…" : when;
    return `<button class="project-item ${state.current === p.id ? "active" : ""}" data-project="${p.id}">
      <span class="project-item-icon">${p.meta?.live ? ICONS.play : OPT_ICONS.frame}<span class="status-dot ${esc(p.status)}"></span></span>
      <span class="project-item-text">
        <span class="p-title">${esc(p.title || p.url)}</span>
        <span class="p-meta">${esc(sub)}</span>
      </span>
    </button>`;
  }).join("");
}

async function loadProjects() {
  try {
    state.projects = await api("/api/projects");
    renderSidebar();
  } catch (e) {
    console.error(e);
  }
}

/* ---------------- Hero ---------------- */

function heroHTML() {
  if (state.homeView === "streams") return streamHomeHTML();
  const o = state.opts;
  const counts = [5, 10, 20, 30, 50, 0];
  return `

  <section class="hero hero-home">
    <div class="hero-intro">
      <div>
        <div class="eyebrow">${ICONS.spark} Автонарезка для Shorts · Reels · TikTok</div>
        <h1 class="hero-title">Одно видео —<br><span class="grad">десятки вирусных клипов</span></h1>
        <p class="hero-sub">Добавьте ссылку или видеофайл. ViralCut найдёт яркие моменты, кадрирует их под нужный формат и наложит субтитры.</p>
      </div>
      <figure class="hero-visual" aria-label="Пример кадрирования в вертикальный клип">
        <div class="hero-comparison">
          <div>
            <div class="hero-source-frame">
              <img src="/static/examples/podcast.webp" alt="">
              <span class="hero-crop-guide"></span>
            </div>
            <div class="hero-frame-label"><b>Исходное видео</b><span>16:9</span></div>
          </div>
          <span class="hero-arrow" aria-hidden="true">→</span>
          <div>
            <div class="hero-clip-frame">
              <img src="/static/examples/podcast.webp" alt="">
              <span class="hero-example-caption">С ЧЕГО НАЧАТЬ<br><em>ПЕРВЫЙ</em> ПРОЕКТ?</span>
            </div>
            <div class="hero-frame-label"><b>Клип</b><span>9:16</span></div>
          </div>
        </div>
      </figure>
    </div>
    <div class="source-panel">
      <label for="urlInput">Ссылка на видео</label>
      <div class="url-box">
        <input id="urlInput" type="text" placeholder="https://youtube.com/watch?v=…" autocomplete="off" spellcheck="false" />
        <button class="btn-primary" id="startBtn">Сделать нарезки</button>
      </div>
      <div class="upload-row">
        <button class="link-btn" id="uploadBtn">Загрузить видеофайл</button>
        <span>MP4, MOV, WEBM</span>
        <span class="source-services">YouTube, Twitch, TikTok, Instagram, VK</span>
      </div>
      <div class="hero-note">Для Twitch укажите ссылку на запись или клип. Идущая трансляция открывается на вкладке «Прямой эфир».</div>
    </div>
    <div class="ai-mode ${o.aiMode ? "on" : ""}" id="aiModeCard">
      <label class="toggle ai-toggle">
        <input type="checkbox" id="aiModeToggle" ${o.aiMode ? "checked" : ""}/>
        <span class="track"></span>
        <span><b>ИИ-режим</b> — модель сама выберет вирусные моменты</span>
      </label>
      <textarea id="aiPrompt" class="ai-prompt" rows="2" maxlength="600"
        placeholder="Например: нарежь самые вирусные моменты, сделай цепляюще, без вступлений">${esc(o.aiPrompt || "")}</textarea>
      <div class="set-hint" id="aiModeHint">${aiModeHint()}</div>
    </div>
    <div class="group-title"><span>Параметры нарезки</span><span class="group-hint">Можно поменять позже</span></div>
    <div class="options">
      <div class="opt">
        ${optIcon("count", "ico-purple")}
        <span class="opt-label">Сколько нарезок</span>
        <div class="seg" data-group="count">
          ${counts.map((c) => `<button data-val="${c}" class="${o.count === c ? "active" : ""}">${c === 0 ? "Все" : c}</button>`).join("")}
        </div>
      </div>
      <div class="opt">
        ${optIcon("duration", "ico-blue")}
        <span class="opt-label">Длительность клипа</span>
        <div class="seg" data-group="dur">
          ${Object.entries(DUR_PRESETS).map(([k, v]) => `<button data-val="${k}" class="${o.dur === k ? "active" : ""}">${v.label}</button>`).join("")}
        </div>
      </div>
      <div class="opt">
        ${optIcon("aspect", "ico-cyan")}
        <span class="opt-label">Формат</span>
        <div class="seg" data-group="aspect">
          ${["9:16", "1:1", "16:9", "4:5"].map((a) => `<button data-val="${a}" class="${o.aspect === a ? "active" : ""}">${a}</button>`).join("")}
        </div>
      </div>
      <div class="opt">
        ${optIcon("frame", "ico-green")}
        <span class="opt-label">Кадр</span>
        <div class="seg" data-group="mode">
          <button data-val="auto" class="${o.mode === "auto" ? "active" : ""}">Умный кроп</button>
          <button data-val="blur" class="${o.mode === "blur" ? "active" : ""}">Размытый фон</button>
          <button data-val="crop" class="${o.mode === "crop" ? "active" : ""}">По центру</button>
        </div>
      </div>
      <div class="opt">
        ${optIcon("subs", "ico-yellow")}
        <span class="opt-label">Субтитры</span>
        <div class="opt-control">
          <label class="toggle"><input type="checkbox" id="subsToggle" ${o.subtitles ? "checked" : ""}/><span class="track"></span><span>Включены</span></label>
          <div class="swatches" id="accents">
            ${swatchesHTML(o.accent)}
          </div>
        </div>
      </div>
      <div class="opt">
        ${optIcon("frame", "ico-blue")}
        <span class="opt-label">Паузы</span>
        <div class="opt-control">
          <label class="toggle"><input type="checkbox" id="cutPausesToggle" ${o.cutPauses ? "checked" : ""}/><span class="track"></span><span>Вырезать паузы</span></label>
        </div>
      </div>
      <div class="opt">
        ${optIcon("subs", "ico-blue")}
        <span class="opt-label">Язык видео</span>
        <div class="seg" data-group="language">
          ${[["auto","Авто"],["ru","Русский"],["en","English"]].map(([v,l]) => `<button data-val="${v}" class="${(o.language || "auto") === v ? "active" : ""}">${l}</button>`).join("")}
        </div>
      </div>
      <div class="opt">
        ${optIcon("access", "ico-gray")}
        <span class="opt-label">Доступ к источнику</span>
        <select id="cookiesSelect" aria-label="Доступ к источнику">
          <option value="" ${o.cookies === "" ? "selected" : ""}>Без cookies</option>
          <option value="chrome" ${o.cookies === "chrome" ? "selected" : ""}>Cookies из Chrome</option>
          <option value="safari" ${o.cookies === "safari" ? "selected" : ""}>Cookies из Safari</option>
          <option value="firefox" ${o.cookies === "firefox" ? "selected" : ""}>Cookies из Firefox</option>
          <option value="edge" ${o.cookies === "edge" ? "selected" : ""}>Cookies из Edge</option>
        </select>
      </div>
      <div class="opt wide">
        <div class="opt-head">${optIcon("style", "ico-pink")}<span class="opt-label">Стиль субтитров</span></div>
        <div class="substyle">
          <label class="mini-field">
            <span>Шрифт</span>
            <div class="font-pick">
              <select id="fontSelect">
                ${fontOptionsHTML(o.subFont)}
              </select>
              <button type="button" class="font-add" id="uploadFontBtn" title="Загрузить свой шрифт">＋</button>
            </div>
          </label>
          <label class="mini-field grow">
            <span>Размер <b id="sizeVal">${o.subSize}</b></span>
            <input type="range" id="sizeRange" min="70" max="180" step="2" value="${o.subSize}" />
          </label>
          <label class="mini-field">
            <span>Положение</span>
            <select id="posSelect">
              ${SUB_POSITIONS.map(([k, label]) => `<option value="${k}" ${o.subPos === k ? "selected" : ""}>${label}</option>`).join("")}
            </select>
          </label>
          <label class="mini-field grow">
            <span>Сдвиг <b id="offsetVal">${o.subOffset}</b></span>
            <input type="range" id="offsetRange" min="-120" max="180" step="5" value="${o.subOffset}" />
          </label>
          <label class="mini-field">
            <span>Темп</span>
            <div class="seg" data-group="subSpeed">
              ${SUB_SPEEDS.map(([k, label]) => `<button data-val="${k}" class="${o.subSpeed === k ? "active" : ""}">${label}</button>`).join("")}
            </div>
          </label>
          <div class="font-sample" id="fontSample" style="font-family:${FONT_CSS[o.subFont] || "VCMontserrat"}">ПРИМЕР СУБТИТРОВ</div>
        </div>
      </div>
    </div>
  </section>`;
}

function bindHero() {
  const main = $("#main");
  $$(".seg", main).forEach((seg) => {
    const group = seg.dataset.group;
    seg.addEventListener("click", (ev) => {
      const btn = ev.target.closest("button[data-val]");
      if (!btn) return;
      const raw = btn.dataset.val;
      state.opts[group] = group === "count" ? Number(raw) : raw;
      $$("button", seg).forEach((b) => b.classList.toggle("active", b === btn));
    });
  });
  const accents = $("#accents");
  if (accents) {
    accents.addEventListener("click", (ev) => {
      const btn = ev.target.closest(".swatch");
      if (!btn) return;
      state.opts.accent = btn.dataset.val;
      $$(".swatch", accents).forEach((b) => b.classList.toggle("active", b === btn));
    });
  }
  const subs = $("#subsToggle");
  if (subs) subs.addEventListener("change", () => { state.opts.subtitles = subs.checked; });
  const cut = $("#cutPausesToggle");
  if (cut) cut.addEventListener("change", () => { state.opts.cutPauses = cut.checked; });

  const aiToggle = $("#aiModeToggle");
  const aiCard = $("#aiModeCard");
  if (aiToggle) {
    const syncAi = () => {
      state.opts.aiMode = aiToggle.checked;
      if (aiCard) aiCard.classList.toggle("on", aiToggle.checked);
    };
    aiToggle.addEventListener("change", async () => {
      syncAi();
      if (aiToggle.checked) {
        const ai = state.ai || (await loadAiStatus());
        if (!ai || !ai.configured) {
          toast("Сначала добавьте ключ ИИ в настройках", "err");
          openSettings();
        }
      }
    });
    syncAi();
  }
  const aiPrompt = $("#aiPrompt");
  if (aiPrompt) aiPrompt.addEventListener("input", () => { state.opts.aiPrompt = aiPrompt.value; });

  const cookies = $("#cookiesSelect");
  if (cookies) cookies.addEventListener("change", () => { state.opts.cookies = cookies.value; });

  const addFont = $("#uploadFontBtn");
  if (addFont) addFont.addEventListener("click", () => {
    state.fontTarget = "#fontSelect";
    $("#fontInput").click();
  });

  const fontSelect = $("#fontSelect");
  if (fontSelect) fontSelect.addEventListener("change", () => {
    state.opts.subFont = fontSelect.value;
    const sample = $("#fontSample");
    if (sample) sample.style.fontFamily = FONT_CSS[fontSelect.value] || "VCMontserrat";
  });

  const sizeRange = $("#sizeRange");
  if (sizeRange) sizeRange.addEventListener("input", () => {
    state.opts.subSize = Number(sizeRange.value);
    const label = $("#sizeVal");
    if (label) label.textContent = sizeRange.value;
  });

  const posSelect = $("#posSelect");
  if (posSelect) posSelect.addEventListener("change", () => { state.opts.subPos = posSelect.value; });

  const offsetRange = $("#offsetRange");
  if (offsetRange) offsetRange.addEventListener("input", () => {
    state.opts.subOffset = Number(offsetRange.value);
    const label = $("#offsetVal");
    if (label) label.textContent = offsetRange.value;
  });

  const startBtn = $("#startBtn");
  if (startBtn) startBtn.addEventListener("click", submitLink);
  const urlInput = $("#urlInput");
  if (urlInput) urlInput.addEventListener("keydown", (e) => { if (e.key === "Enter") submitLink(); });
  const uploadBtn = $("#uploadBtn");
  if (uploadBtn) uploadBtn.addEventListener("click", () => $("#fileInput").click());
}

function aiModeHint() {
  const ai = state.ai;
  if (!ai) return "Проверяю настройки ИИ…";
  if (!ai.configured) {
    return "Ключ ИИ не задан — включите его в «Настройках → ИИ-помощник», иначе нарезка пойдёт обычным алгоритмом.";
  }
  return `Модель: ${esc(ai.model || "")} (${esc(ai.provider || "")}). Моменты, хуки и подписи выберет ИИ, клипы соберутся сами.`;
}

async function loadAiStatus() {
  try {
    state.ai = await api("/api/ai");
  } catch (e) {
    state.ai = { configured: false };
  }
  const hint = $("#aiModeHint");
  if (hint) hint.textContent = aiModeHint();
  return state.ai;
}

function heroOptions() {
  const d = DUR_PRESETS[state.opts.dur] || DUR_PRESETS["20-45"];
  return {
    count: state.opts.count,
    min_dur: d.min,
    max_dur: d.max,
    target_dur: d.target,
    aspect: state.opts.aspect,
    mode: state.opts.mode,
    subtitles: state.opts.subtitles,
    accent: state.opts.accent,
    sub_font: state.opts.subFont,
    sub_size: state.opts.subSize,
    sub_position: state.opts.subPos,
    sub_offset: state.opts.subOffset,
    sub_speed: state.opts.subSpeed,
    cut_pauses: state.opts.cutPauses,
    language: state.opts.language || "auto",
    cookies_browser: state.opts.cookies,
    ai_mode: Boolean(state.opts.aiMode),
    ai_prompt: state.opts.aiPrompt || "",
    autostart: Boolean(state.opts.aiMode)
  };
}

async function submitLink() {
  const input = $("#urlInput");
  const url = (input.value || "").trim();
  if (!url) { input.focus(); toast("Вставьте ссылку на видео", "err"); return; }
  askQuality(url);
}

function formatSize(mb) {
  if (!mb) return "размер неизвестен";
  return mb >= 1024 ? `${(mb / 1024).toFixed(1)} ГБ` : `${mb} МБ`;
}

function closeProbe() {
  state.probeOpen = false;
  state.probeUrl = "";
  state.probeData = null;
  $("#modal").classList.add("hidden");
  $("#modal").innerHTML = "";
  const btn = $("#startBtn");
  if (btn) { btn.disabled = false; btn.textContent = "Сделать нарезки"; }
}

function askQuality(url) {
  state.probeOpen = true;
  state.probeUrl = url;
  state.probeData = null;
  $("#modal").innerHTML = `
    <div class="modal-backdrop" data-close="probe"></div>
    <div class="modal-panel quality-panel">
      <div class="modal-head">
        <h3>Проверка видео</h3>
        <button class="icon-btn" data-close="probe">${ICONS.close}</button>
      </div>
      <div id="qualityBody" class="quality-body">
        <span class="spinner"></span>
        <div>Смотрю длительность и доступные качества…</div>
      </div>
    </div>`;
  $("#modal").classList.remove("hidden");

  api("/api/probe", {
    method: "POST",
    body: JSON.stringify({ url, cookies_browser: state.opts.cookies })
  }).then((data) => {
    if (!state.probeOpen) return;
    state.probeData = data;
    renderQuality(data);
  }).catch((err) => {
    const body = $("#qualityBody");
    if (!body) return;
    body.innerHTML = `<div class="tmpl-error">${esc(err.message)}</div>
      <button class="btn-ghost" id="qualitySkip">Продолжить без рекомендации (1080p)</button>`;
    $("#qualitySkip").addEventListener("click", () => createFromProbe(1080));
  });
}

function renderQuality(data) {
  const body = $("#qualityBody");
  if (!body) return;
  const rec = data.recommended;
  const cards = data.options.map((o) => `
    <button class="quality-card ${o.height === rec ? "recommended" : ""}" data-quality="${o.height}">
      <span class="q-height">${o.height}p</span>
      <span class="q-size">${formatSize(o.size_mb)}</span>
      ${o.height === rec ? '<span class="q-badge">рекомендуем</span>' : ""}
    </button>`).join("");
  body.innerHTML = `
    <div class="quality-title">${esc(data.title)}</div>
    <div class="quality-meta">${fmtDur(data.duration)} · ${esc(data.uploader || "")}</div>
    <div class="quality-cards">${cards}</div>

    <div class="quality-note" id="qualityNote"></div>
    <div class="modal-foot" style="padding:16px 0 0;border:0">
      <button class="btn-ghost" data-close="probe">Отмена</button>
      <button class="btn-primary" id="qualityStart">Скачать и настроить</button>
    </div>`;
  let chosen = rec;
  state.segmentsChoice = false;
  const note = $("#qualityNote");
  const updateNote = () => {
    const opt = data.options.find((o) => o.height === chosen);
    if (!opt) return;
    const eco = $("#qualityEco")?.checked;
    state.segmentsChoice = false;
    if (eco) {
      const audioMb = data.audio_size_mb || Math.max(1, Math.round(data.duration * 0.012));
      note.textContent = `Сначала только аудио (~${formatSize(audioMb)}), анализ, затем видео скачается лишь для выбранных моментов — обычно в 5–20 раз меньше полного файла.`;
      return;
    }
    let text = `Будет скачано ${formatSize(opt.size_mb)}`;
    if (chosen === 360 && data.duration > 5400) text += " · для длинного видео это в разы быстрее, чем 1080p";
    if (chosen === 1080 && data.duration > 5400) text += " · на медленной связи займёт очень долго";
    note.textContent = text;
  };
  $("#qualityEco")?.addEventListener("change", updateNote);
  body.querySelectorAll(".quality-card").forEach((card) => card.addEventListener("click", () => {
    chosen = Number(card.dataset.quality);
    body.querySelectorAll(".quality-card").forEach((c) => c.classList.toggle("active", c === card));
    updateNote();
  }));
  body.querySelector(`.quality-card[data-quality="${chosen}"]`)?.classList.add("active");
  updateNote();
  $("#qualityStart").addEventListener("click", () => createFromProbe(chosen));
}

async function createFromProbe(height) {
  const url = state.probeUrl;
  if (!url) return;
  const btn = $("#qualityStart") || $("#qualitySkip");
  if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Запуск'; }
  try {
    const options = { ...heroOptions(), max_height: height, segments: state.segmentsChoice };
    const project = await api("/api/projects", {
      method: "POST",
      body: JSON.stringify({ url, options, prepare_only: true })
    });
    state.probeOpen = false;
    $("#modal").classList.add("hidden");
    $("#modal").innerHTML = "";
    await loadProjects();
    openProject(project.id);
    openTemplate(project.id);
  } catch (err) {
    toast(err.message, "err");
    if (btn) { btn.disabled = false; btn.textContent = "Скачать и настроить"; }
  }
}

async function uploadFile(file) {
  if (!file) return;
  if (file.size > 4 * 1024 * 1024 * 1024) { toast("Файл больше 4 ГБ", "err"); return; }
  const form = new FormData();
  form.append("file", file);
  form.append("options", JSON.stringify(heroOptions()));
  toast("Загружаю файл…");
  try {
    const project = await api("/api/upload", { method: "POST", body: form });
    await loadProjects();
    openProject(project.id);
    openTemplate(project.id);
  } catch (e) {
    toast(e.message || "Ошибка загрузки", "err");
  }
}

/* ---------------- Project view ---------------- */

function openProject(id) {
  if (state.current !== id) {
    state.current = id;
    state.detail = null;
    state.mainKey = "";
    history.replaceState(null, "", "#" + id);
  }
  renderSidebar();
  loadDetail(true);
  schedulePoll(80);
}

function schedulePoll(delay) {
  clearTimeout(state.pollTimer);
  state.pollTimer = setTimeout(poll, delay);
}

function isBusy(detail) {
  if (!detail) return false;
  const st = detail.project.status;
  return ["queued", "running", "preparing", "processing"].includes(st)
    || detail.clips.some((c) => c.status === "rendering");
}

async function loadDetail(force) {
  if (!state.current) return;
  try {
    const detail = await api(`/api/projects/${state.current}`);
    if (state.detail?.project.id === detail.project.id) {
      const previous = new Map(state.detail.clips.map((clip) => [clip.id, clip]));
      for (const clip of detail.clips) {
        if (clip.status === "ready" && clip.error && clip.error !== previous.get(clip.id)?.error) {
          toast(`Пересборка не удалась. Готовый MP4 доступен. ${clip.error}`, "err");
        }
      }
    }
    state.detail = detail;
    const item = state.projects.find((p) => p.id === detail.project.id);
    if (item) {
      item.status = detail.project.status;
      item.title = detail.project.title;
      item.stage = detail.project.stage;
      item.meta = detail.project.meta;
    } else {
      state.projects.unshift({
        id: detail.project.id, title: detail.project.title, status: detail.project.status,
        stage: detail.project.stage, created_at: detail.project.created_at,
        meta: detail.project.meta
      });
    }
    renderSidebar();
    renderMain(force);
    return detail;
  } catch (e) {
    if (String(e.message).includes("не найден")) {
      state.current = null;
      history.replaceState(null, "", location.pathname);
      renderMain(true);
    }
  }
}

async function poll() {
  if (!state.current) return;
  const detail = await loadDetail(false);
  if (isBusy(detail)) schedulePoll(1300);
  else if (detail) {
    loadProjects();
  }
}

function stepsHTML(project) {
  const p = project.progress || 0;
  const steps = [
    { t: "Загрузка", at: 14 },
    { t: "Распознавание речи", at: 58 },
    { t: "Поиск моментов", at: 62 },
    { t: "Рендер клипов", at: 100 }
  ];
  return steps.map((s, i) => {
    const done = p >= s.at;
    const active = !done && (i === 0 || p >= steps[i - 1].at);
    return `<div class="step ${done ? "done" : active ? "active" : ""}">
      <span class="n">${done ? "✓" : i + 1}</span>${s.t}</div>`;
  }).join("");
}

function runningHTML(project) {
  return `
  <div class="project-head">
    <div>
      <h2>${esc(project.title || project.url)}</h2>
      <div class="project-meta">
        <span>${esc(project.url.startsWith("local:") ? "загруженный файл" : project.url)}</span>
        ${project.duration ? `<span>${fmtDur(project.duration)} исходник</span>` : ""}
      </div>
    </div>
    <div class="project-actions">
      <button class="btn-ghost danger" data-action="cancel">Отменить</button>
    </div>
  </div>
  <div class="progress-card">
    <div class="progress-top">
      <div class="progress-stage" id="stageText">${esc(project.stage || "Готовим…")}</div>
      <div class="progress-pct" id="pctText">${Math.round(project.progress || 0)}%</div>
    </div>
    <div class="bar"><i id="barFill" style="width:${Math.max(2, project.progress || 0)}%"></i></div>
    <div class="steps" id="stepsRow">${stepsHTML(project)}</div>
  </div>
  <div class="section-title"><h3>Клипы</h3></div>
  <div id="clipsArea">${clipsGridHTML()}</div>`;
}

function updateLiveMeta(project) {
  const stage = $("#liveStage");
  if (!stage) return;
  const m = project.meta || {};
  stage.textContent = project.stage || "Запись";
  const dur = $("#liveDur");
  if (dur) dur.textContent = `${Math.round((m.live_duration || 0) / 60)} мин записи`;
  const bytes = $("#liveBytes");
  if (bytes) bytes.textContent = `${Math.round((m.live_bytes || 0) / 1048576)} МБ`;
  const clips = $("#liveClips");
  if (clips) clips.textContent = `клипов: ${m.live_clips || 0}`;
  const notice = $("#liveNotice");
  if (notice) {
    const html = liveNoticeHTML(project);
    if (notice.innerHTML !== html) notice.innerHTML = html;
  }
}

function updateProgress(project) {
  updateLiveMeta(project);
  const stage = $("#stageText");
  if (!stage) return;
  stage.textContent = project.stage || "Обработка…";
  $("#pctText").textContent = Math.round(project.progress || 0) + "%";
  $("#barFill").style.width = Math.max(2, project.progress || 0) + "%";
  const row = $("#stepsRow");
  if (row) {
    const html = stepsHTML(project);
    if (row.dataset.sig !== html) { row.innerHTML = html; row.dataset.sig = html; }
  }
  const clipsArea = $("#clipsArea");
  if (clipsArea) {
    const html = clipsGridHTML();
    if (clipsArea.dataset.sig !== String(state.detail.clips.length)) {
      clipsArea.dataset.sig = String(state.detail.clips.length);
      clipsArea.innerHTML = html;
      bindClips();
    }
  }
}

function cancelledHTML(project) {
  return `
  <div class="project-head">
    <div>
      <h2>${esc(project.title || project.url)}</h2>
      <div class="project-meta"><span>Загрузка отменена</span></div>
    </div>
    <div class="project-actions">
      <button class="btn-primary" data-action="retry-cancelled">Скачать заново</button>
      <button class="btn-ghost" data-action="home">${ICONS.back} Новый</button>
      <button class="btn-ghost danger" data-action="delete">${ICONS.trash} Удалить</button>
    </div>
  </div>
  <div class="error-box">Загрузка остановлена. Можно попробовать снова и выбрать качество поменьше — для длинного видео это в разы быстрее.</div>`;
}

function errorHTML(project) {
  return `
  <div class="project-head">
    <div>
      <h2>${esc(project.title || project.url)}</h2>
      <div class="project-meta"><span>${esc(project.url)}</span></div>
    </div>
    <div class="project-actions">
      <button class="btn-primary" data-action="retry">Повторить обработку</button>
      <button class="btn-ghost" data-action="home">${ICONS.back} К новому проекту</button>
      <button class="btn-ghost danger" data-action="delete">${ICONS.trash} Удалить</button>
    </div>
  </div>
  <div class="error-box"><strong>Не получилось обработать видео.</strong><br>${esc(project.error || "Неизвестная ошибка")}</div>`;
}

function clipsGridHTML() {
  const clips = (state.detail && state.detail.clips) || [];
  const project = state.detail && state.detail.project;
  if (!clips.length) {
    return `<div class="empty-clips">Клипы появятся здесь, как только будет найден первый момент…</div>`;
  }
  const cards = clips.map((c) => {
    const dur = c.settings?.composition_duration ?? Math.max(0, (c.end || 0) - (c.start || 0));
    const score = Math.round((c.score || 0) * 100);
    const p = project.id;
    const url = `/media/${p}/clips/clip_${String(c.idx + 1).padStart(2, "0")}.mp4?v=${Math.round(c.updated_at || 0)}`;
    const preview = c.has_preview ? `/media/${p}/previews/${c.id}.mp4?v=${Math.round(c.updated_at || 0)}` : url;
    const thumb = c.thumb ? `/media/${p}/thumbs/${c.id}.jpg` : "";
    const aspect = c.settings?.aspect || "9:16";
    const wide = { "16:9": " wide", "1:1": " square", "4:5": " four-five" }[aspect] || "";
    const sp = c.settings?.score_parts || null;
    const partsLine = sp ? [
      ["хук", sp.hook], ["подача", sp.retention], ["эмоции", sp.emotion],
      ["конкретика", sp.specificity], ["завершённость", sp.completeness],
      ["реакция", sp.reaction], ["монтаж", sp.visual],
    ].filter(([k, v]) => typeof v === "number" && (v > 0.02 || !["реакция", "монтаж"].includes(k)))
      .map(([k, v]) => `<span>${k} ${Math.round(v * 100)}</span>`).join("") : "";
    if (c.status === "error") {
      return `<div class="clip-card${wide}">
        <div class="clip-media" style="display:grid;place-items:center;padding:16px;text-align:center">
          <div style="font-size:12px;color:#fca5a5;line-height:1.45">Не удалось отрендерить<br>${esc((c.error || "").slice(0, 90))}</div>
        </div>
        <div class="clip-body"><div class="clip-title">${esc(c.title || "Клип")}</div></div>
      </div>`;
    }
    if (c.status !== "ready") {
      return `<div class="clip-card${wide} rendering">
        <div class="clip-media"></div>
        <div class="clip-body"><div class="clip-title">${esc(c.title || "Клип")}</div></div>
      </div>`;
    }
    return `<div class="clip-card${wide}" data-clip="${c.id}">
      <div class="clip-media" data-action="edit"${thumb ? ` style="--clip-poster:url('${esc(thumb)}')"` : ""}>
        <video src="${preview}#t=0.1" ${thumb ? `poster="${thumb}"` : ""} muted loop playsinline preload="metadata"></video>
        <button type="button" class="play-hint" aria-label="Открыть клип">${ICONS.play}</button>
        <div class="score-badge ${score >= 70 ? "hot" : ""}" title="Оценка момента по структуре речи, а не прогноз просмотров">⚡ ${score}</div>
        <div class="dur-badge">${fmtDur(dur)}</div>
      </div>
      <div class="clip-body">
        <div class="clip-title">${esc(c.title || "Без названия")}</div>
        <div class="clip-time">${fmtDur(c.start)} – ${fmtDur(c.end)}</div>
        ${partsLine ? `<div class="clip-parts">${partsLine}</div>` : ""}
        <div class="clip-tools">
          <a class="download-btn" href="${url}" download="${esc(c.title || "clip")}.mp4" data-download-clip="${c.id}" title="Скачать MP4">
            ${ICONS.download}<span>Скачать MP4</span>
          </a>
          <a class="srt-btn" href="/api/clips/${c.id}/subtitles.srt" download title="Скачать субтитры (SRT)">SRT</a>
          <button class="glass-btn" data-action="copy" title="Копировать подпись" aria-label="Копировать подпись">${ICONS.copy}</button>
          ${c.settings?.segments ? "" : `<button class="glass-btn" data-action="edit" title="Редактировать клип" aria-label="Редактировать клип">${ICONS.edit}</button>`}
        </div>
      </div>
    </div>`;
  });
  return `<div class="grid" id="clipsGrid">${cards.join("")}</div>`;
}

function resLabel(m) {
  const h = m.source_height || 0;
  if (!h) return "";
  const w = m.width || 0;
  return w && h > w ? `${w}×${h}` : `${h}p`;
}

function qualityText(project) {
  const m = project.meta || {};
  const parts = [];
  if (m.source_height) parts.push(resLabel(m));
  if (m.vcodec && m.vcodec !== "none") {
    const v = String(m.vcodec);
    parts.push(v.startsWith("avc") || v.startsWith("h264") ? "H.264" : v.startsWith("vp9") ? "VP9" : v.startsWith("av01") ? "AV1" : v);
  }
  if (m.download_seconds) parts.push(`${Math.round(m.download_seconds)} с`);
  if (m.avg_speed_mbps) parts.push(`${m.avg_speed_mbps} МБ/с`);
  if (m.max_height && m.source_height && m.max_height <= 720) parts.push(`максимум ${m.max_height}p`);
  return parts.join(" · ");
}

function fallbackHTML(project) {
  const m = project.meta || {};
  if (m.fallback) {
    const reason = m.fallback_reason ? esc(String(m.fallback_reason)) : "источник отклонил загрузку";
    return `<div class="warn-box"><strong>1080p не удалось.</strong> ${reason}. Сейчас используется ${m.source_height || "?"}p.
      <button class="link-btn" data-action="retry-hd">Повторить в 1080p</button></div>`;
  }
  // часть фрагментов скачалась в низком разрешении (например, YouTube отдал SD)
  if (m.low_res_clips) {
    return `<div class="warn-box">${m.low_res_clips} из клипов собраны из фрагментов ${m.low_res_height || "SD"}p — источник отдал низкое качество.
      <button class="link-btn" data-action="retry-hd">Пересобрать в 1080p</button></div>`;
  }
  // экономный режим собрал клипы из фрагментов ниже 1080p — даём кнопку пересборки
  const econHeight = Number(m.max_height || (project.options && project.options.max_height) || 0);
  if (m.segments_mode && econHeight < 1080) {
    return `<div class="warn-box">Клипы собраны из фрагментов ${econHeight || 360}p.
      <button class="link-btn" data-action="retry-hd">Пересобрать в 1080p</button></div>`;
  }
  return "";
}

function streamHomeHTML() {
  const streams = state.projects.filter((p) => p.meta && p.meta.live);
  return `
  <section class="hero stream-home">
    <div class="hero-intro">
      <div>
        <div class="eyebrow">${ICONS.spark} Прямой эфир</div>
        <h1 class="hero-title">Нарезки<br><span class="grad">по ходу стрима</span></h1>
        <p class="hero-sub">Вставьте ссылку на текущий эфир Twitch или Kick. Запись сохранится локально, а первые клипы появятся ещё во время трансляции.</p>
      </div>
      <figure class="hero-visual" aria-label="Пример трансляции">
        <div class="hero-source-frame stream-example">
          <img src="/static/examples/stream.webp" alt="">
          <span class="stream-example-label">Пример эфира</span>
        </div>
      </figure>
    </div>
    <div class="source-panel">
      <label for="streamInput">Ссылка на трансляцию</label>
      <div class="url-box">
        <input id="streamInput" type="text" placeholder="https://www.twitch.tv/канал или https://kick.com/канал" autocomplete="off" spellcheck="false" />
        <button class="btn-primary" id="streamStartBtn">Записать и нарезать</button>
      </div>
      <div class="stream-format">
        <span>Формат клипов</span>
        <div class="seg" data-group="aspect">
          ${["9:16", "1:1", "16:9", "4:5"].map((a) => `<button data-val="${a}" class="${state.opts.aspect === a ? "active" : ""}">${a}</button>`).join("")}
        </div>
      </div>
    </div>
    <div class="section-title"><h3>Активные записи</h3></div>
    <div class="project-list stream-list" id="streamList">${streams.length ? streams.map((p) => `
      <button class="project-item" data-project="${esc(p.id)}">
        <span class="project-item-icon">${ICONS.play}<span class="status-dot ${["running", "preparing", "queued"].includes(p.status) ? "live" : esc(p.status)}"></span></span>
        <span class="stream-item-details">
          <span class="pi-title">${esc(p.title || p.url)}</span>
          <span class="pi-sub">${Math.round((p.meta.live_duration || 0) / 60)} мин записи</span>
        </span>
        <span class="stream-item-stage">${esc(streamHint(p) || p.stage || "")}</span>
      </button>`).join("") : `<div class="empty-clips">Записей пока нет. Вставьте ссылку на эфир.</div>`}</div>
  </section>`;
}

function streamHint(meta) {
  const m = meta || {};
  if (m.live_status === "offline") return "ждём эфир";
  if (m.live_status === "reconnecting") return "нет связи";
  return "";
}

function liveNoticeHTML(project) {
  const m = project.meta || {};
  const warnings = [];
  if (m.live_status === "offline") {
    warnings.push(`<div class="warn-box"><strong>Эфир ещё не идёт.</strong>
      Запись начнётся автоматически, как только канал выйдет в эфир. Можно оставить окно
      открытым или остановить запись.</div>`);
  }
  if (m.live_error && m.live_status !== "live" && m.live_status !== "offline") {
    warnings.push(`<div class="warn-box"><strong>Подключение:</strong> ${esc(String(m.live_error))}</div>`);
  }
  if (project.error) {
    warnings.push(`<div class="warn-box"><strong>Ошибка:</strong> ${esc(String(project.error))}</div>`);
  }
  return warnings.join("");
}

function streamHTML(project) {
  const m = project.meta || {};
  const mb = Math.round((m.live_bytes || 0) / 1048576);
  return `
  <div class="project-head">
    <div>
      <h2>${esc(project.title || project.url)}</h2>
      <div class="project-meta"><span class="status-dot live"></span><span id="liveStage">${esc(project.stage || "Запись")}</span><span id="liveDur">${Math.round((m.live_duration || 0) / 60)} мин записи</span><span id="liveBytes">${mb} МБ</span><span id="liveClips">клипов: ${m.live_clips || 0}</span></div>
    </div>
    <div class="project-actions">
      <button class="btn-ghost danger" data-action="stop-live">Остановить</button>
      <button class="btn-ghost danger" data-action="delete">${ICONS.trash} Удалить</button>
    </div>
  </div>
  <div id="liveNotice">${liveNoticeHTML(project)}</div>
  <div class="section-title"><h3>Клипы по ходу эфира</h3></div>
  <div id="clipsArea">${clipsGridHTML()}</div>`;
}

function reviewHTML(project) {
  const m = project.meta || {};
  const meta = [
    resLabel(m),
    project.duration ? fmtDur(project.duration) : "",
    m.pending ? `найдено ${m.pending} моментов` : "",
    m.download_seconds ? `скачано за ${Math.round(m.download_seconds)} с` : ""
  ].filter(Boolean).join(" · ");
  return `
  <div class="project-head">
    <div>
      <h2>${esc(project.title || project.url)}</h2>
      <div class="project-meta"><span>${m.segments_mode ? "Моменты найдены" : "Видео готово"}</span><span>${esc(meta)}</span></div>
    </div>
    <div class="project-actions">
      <button class="btn-primary" data-action="setup">Настроить субтитры</button>
      <button class="btn-ghost" data-action="save-source" title="Сохранить скачанное видео в выбранную папку">${ICONS.download} Сохранить видео</button>
      <button class="btn-ghost" data-action="home">${ICONS.back} Новый</button>
      <button class="btn-ghost danger" data-action="delete">${ICONS.trash} Удалить</button>
    </div>
  </div>
  <div class="review-card">
    ${project.source_url ? `<video src="${project.source_url}" controls muted playsinline></video>` : ""}
    <div>
      <div class="review-title">Шаблон ещё не выбран</div>
      <p class="review-text">Откройте настройку, посмотрите пример субтитров на видео, выберите шрифт, размер, цвет и положение. Нарезка начнётся после подтверждения.</p>
      <button class="btn-primary" data-action="setup">Открыть настройку</button>
    </div>
  </div>`;
}

function resultsHTML() {
  const { project, clips } = state.detail;
  const ready = clips.filter((c) => c.status === "ready");
  return `
  <div class="project-head results-head">
    <div>
      <h2>${esc(project.title || project.url)}</h2>
      <div class="project-meta">
        <span>${ready.length} ${plural(ready.length, "клип", "клипа", "клипов")}</span>
        ${project.duration ? `<span>${fmtDur(project.duration)} исходник</span>` : ""}
        ${qualityText(project) ? `<span>${esc(qualityText(project))}</span>` : ""}
        ${project.language ? `<span>${esc({ ru: "Русский", en: "English" }[project.language] || project.language)}</span>` : ""}
        ${project.meta?.elapsed ? `<span>обработано за ${Math.round(project.meta.elapsed)} с</span>` : ""}
      </div>
    </div>
    <div class="project-actions">
      ${ready.length ? `<a class="btn-primary" href="/api/projects/${project.id}/zip" data-download-zip="${project.id}" style="display:inline-flex;align-items:center;gap:7px">${ICONS.zip} Скачать всё</a>` : ""}
      <button class="btn-ghost" data-action="folder" title="Открыть папку с готовыми MP4">${ICONS.folder} Открыть папку</button>
      ${ready.length ? `<button class="btn-ghost" data-action="ai-advice" title="Подсказки по хуку, таймингу и субтитрам">${ICONS.spark} Совет ИИ</button>` : ""}
      ${ready.length ? `<button class="btn-ghost" data-action="smart-all">Пересобрать в умный кроп</button>` : ""}
      <button class="btn-ghost" data-action="save-source" title="Сохранить скачанное видео в выбранную папку">${ICONS.download} Сохранить видео</button>
      <button class="btn-ghost" data-action="home">${ICONS.back} Новый</button>
      <button class="btn-ghost danger" data-action="delete">${ICONS.trash} Удалить</button>
    </div>
  </div>
  ${fallbackHTML(project)}
  ${project.error ? `<div class="error-box">${esc(project.error)}</div>` : ""}
  ${clipsGridHTML()}`;
}

function renderMain(force) {
  const main = $("#main");
  $("#newBtn").classList.toggle("active", !state.current && state.homeView !== "streams");
  $("#streamBtn").classList.toggle("active", !state.current && state.homeView === "streams");
  if (!state.current || !state.detail) {
    if (!state.current) {
      main.innerHTML = heroHTML();
      bindHero();
      state.mainKey = "hero";
    }
    return;
  }
  const project = state.detail.project;
  const clips = state.detail.clips;
  const running = ["queued", "running", "preparing", "processing"].includes(project.status);
  const key = `${project.id}:${project.status}:${clips.length}:${clips.map((c) => c.status).join("")}`;
  if (!force && running && state.mainKey === key) {
    updateProgress(project);
    return;
  }
  state.mainKey = key;
  if (running) {
    main.innerHTML = (project.meta && project.meta.live) ? streamHTML(project) : runningHTML(project);
    bindClips();
    updateProgress(project);
  } else if (project.status === "review") {
    main.innerHTML = reviewHTML(project) + manualClipHTML() + pipCardHTML(state.detail);
    initPip(state.detail);
  } else if (project.status === "cancelled") {
    main.innerHTML = cancelledHTML(project);
  } else if (project.status === "error") {
    main.innerHTML = errorHTML(project);
  } else {
    main.innerHTML = resultsHTML() + manualClipHTML() + pipCardHTML(state.detail);
    initPip(state.detail);
    bindClips();
  }
}

function bindClips() {
  const grid = $("#clipsGrid");
  if (grid) {
    grid.addEventListener("pointerover", (e) => {
      const media = e.target.closest(".clip-media");
      if (!media) return;
      const v = media.querySelector("video");
      if (v) v.play().catch(() => {});
    });
    grid.addEventListener("pointerout", (e) => {
      const media = e.target.closest(".clip-media");
      if (!media) return;
      if (media.contains(e.relatedTarget)) return;
      const v = media.querySelector("video");
      if (v) { v.pause(); try { v.currentTime = 0.1; } catch (_) {} }
    });
  }
}

/* ---------------- Sidebar ---------------- */

$("#projectList").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-project]");
  if (btn) openProject(btn.dataset.project);
});

/* ---------------- Main delegated actions ---------------- */

$("#main").addEventListener("click", async (e) => {
  const projBtn = e.target.closest("[data-project]");
  if (projBtn) { openProject(projBtn.dataset.project); return; }

  const dlClip = e.target.closest("[data-download-clip]");
  if (dlClip) {
    const native = window.pywebview && window.pywebview.api && window.pywebview.api.save_clip;
    if (native) {
      e.preventDefault();
      try {
        const res = await window.pywebview.api.save_clip(dlClip.dataset.downloadClip);
        if (res && res.ok) toast(`Сохранено: ${res.path || res.folder || "файл"}`);
        else if (res && res.cancelled) { /* диалог закрыт — ничего не говорим */ }
        else toast((res && res.error) || "Не удалось сохранить", "err");
      } catch (err) { toast(err.message || "Не удалось сохранить", "err"); }
    }
    return;
  }

  const dlZip = e.target.closest("[data-download-zip]");
  if (dlZip) {
    const native = window.pywebview && window.pywebview.api && window.pywebview.api.save_zip;
    if (native) {
      e.preventDefault();
      try {
        const res = await window.pywebview.api.save_zip(dlZip.dataset.downloadZip);
        if (res && res.ok) toast(`Архив сохранён: ${res.path || res.folder || "файл"}`);
        else if (res && res.cancelled) { /* диалог закрыт */ }
        else toast((res && res.error) || "Не удалось сохранить архив", "err");
      } catch (err) { toast(err.message || "Не удалось сохранить архив", "err"); }
    }
    return;
  }

  const actionEl = e.target.closest("[data-action]");
  if (!actionEl) return;
  const action = actionEl.dataset.action;

  if (action === "home") {
    state.current = null;
    state.detail = null;
    state.mainKey = "";
    history.replaceState(null, "", location.pathname);
    clearTimeout(state.pollTimer);
    renderMain(true);
    renderSidebar();
    return;
  }

  if (action === "ai-advice") {
    if (!state.detail) return;
    openAiAdvice(state.detail.project);
    return;
  }

  if (action === "smart-all") {
    if (!state.detail) return;
    const ready = state.detail.clips.filter((c) => c.status === "ready" || c.status === "error");
    if (!ready.length) return;
    toast(`Пересобираю ${ready.length} клипов с умным кропом…`);
    for (const clip of ready) {
      api(`/api/clips/${clip.id}/rerender`, {
        method: "POST",
        body: JSON.stringify({ mode: "auto" })
      }).catch(() => {});
    }
    setTimeout(() => { loadDetail(true); schedulePoll(800); }, 700);
    return;
  }

  if (action === "stop-live") {
    if (!state.detail) return;
    try {
      await api(`/api/streams/${state.detail.project.id}/stop`, { method: "POST" });
      toast("Запись остановлена");
      schedulePoll(800);
    } catch (err) { toast(err.message, "err"); }
    return;
  }

  if (action === "cancel") {
    if (!state.detail) return;
    const pid = state.detail.project.id;
    try {
      await api(`/api/projects/${pid}/cancel`, { method: "POST" });
      if (state.tmplPid === pid) closeTemplate(true);
      toast("Загрузка отменена");
      await loadDetail(true);
      schedulePoll(600);
    } catch (err) { toast(err.message, "err"); }
    return;
  }

  if (action === "retry-cancelled") {
    if (!state.detail) return;
    const pid = state.detail.project.id;
    try {
      await api(`/api/projects/${pid}/retry`, { method: "POST", body: JSON.stringify({ prepare_only: true }) });
      await loadDetail(true);
      openTemplate(pid);
      schedulePoll(600);
    } catch (err) { toast(err.message, "err"); }
    return;
  }

  if (action === "save-source") {
    if (!state.detail) return;
    const native = window.pywebview && window.pywebview.api;
    if (!native || !native.save_source) { toast("Доступно в настольном приложении"); return; }
    try {
      const res = await native.save_source(state.detail.project.id);
      if (res && res.ok) toast(`Сохранено: ${res.path}`);
      else if (res && res.cancelled) { /* отмена — молчим */ }
      else toast((res && res.error) || "Не удалось сохранить", "err");
    } catch (e) { toast(e.message, "err"); }
    return;
  }

  if (action === "folder") {
    if (!state.detail) return;
    const native = window.pywebview && window.pywebview.api && window.pywebview.api.open_project_folder;
    if (native) {
      try { await window.pywebview.api.open_project_folder(state.detail.project.id); }
      catch (err) { toast(err.message, "err"); }
    } else {
      toast("Папка с клипами доступна в настольной версии приложения");
    }
    return;
  }

  if (action === "setup") {
    if (!state.detail) return;
    openTemplate(state.detail.project.id);
    return;
  }

  if (action === "retry-hd") {
    if (!state.detail) return;
    try {
      toast("Пересобираю клипы в 1080p…");
      await api(`/api/projects/${state.detail.project.id}/retry`, {
        method: "POST",
        body: JSON.stringify({ force_hd: true })
      });
      await loadDetail(true);
      schedulePoll(600);
    } catch (err) { toast(err.message, "err"); }
    return;
  }

  if (action === "retry") {
    if (!state.detail) return;
    try {
      await api(`/api/projects/${state.detail.project.id}/retry`, { method: "POST" });
      toast("Запускаю обработку заново");
      await loadDetail(true);
      schedulePoll(600);
    } catch (err) { toast(err.message, "err"); }
    return;
  }

  if (action === "delete") {
    if (!state.detail) return;
    if (!confirm("Удалить проект и все клипы? Файлы будут стёрты с диска.")) return;
    try {
      await api(`/api/projects/${state.detail.project.id}`, { method: "DELETE" });
      state.projects = state.projects.filter((p) => p.id !== state.detail.project.id);
      state.current = null;
      state.detail = null;
      state.mainKey = "";
      clearTimeout(state.pollTimer);
      history.replaceState(null, "", location.pathname);
      renderSidebar();
      renderMain(true);
      toast("Проект удалён");
    } catch (err) { toast(err.message, "err"); }
    return;
  }

  const card = actionEl.closest("[data-clip]");
  const clipId = card && card.dataset.clip;

  if (action === "copy" && clipId) {
    const clip = state.detail.clips.find((c) => c.id === clipId);
    try {
      await navigator.clipboard.writeText(clip.caption || clip.title || "");
      toast("Подпись с хештегами скопирована");
    } catch (_) { toast("Не удалось скопировать", "err"); }
    return;
  }

  if (action === "edit" && clipId) {
    openEditor(clipId);
  }
});

/* ---------------- Template preview ---------------- */

function templateDefaults(project) {
  const o = project.options || {};
  return {
    font: o.sub_font || "montserrat",
    size: Number(o.sub_size || 118),
    pos: o.sub_position || "bottom",
    offset: Number(o.sub_offset || 0),
    speed: o.sub_speed || "calm",
    accent: o.accent || "yellow",
    uppercase: o.uppercase !== false,
    showHook: o.show_hook !== false
  };
}

function templateOptions() {
  const base = (state.tmplDetail && state.tmplDetail.project.options) || {};
  return {
    ...base,
    sub_font: $("#tpFont").value,
    sub_size: Number($("#tpSize").value),
    sub_position: $("#tpPos").value,
    sub_offset: Number($("#tpOffset").value),
    sub_speed: ($("#tpSpeed .active") || {}).dataset?.val || "calm",
    accent: state.tmplAccent,
    uppercase: $("#tpUpper").checked,
    show_hook: $("#tpHook").checked
  };
}

function updateTemplatePreview() {
  const stage = $("#tmplStage");
  const cap = $("#tmplCaption");
  if (!stage || !cap) return;
  const font = $("#tpFont").value;
  const size = Number($("#tpSize").value);
  const pos = $("#tpPos").value;
  const offset = Number($("#tpOffset").value);
  const upper = $("#tpUpper").checked;
  const accent = state.tmplAccent || "yellow";
  const width = stage.clientWidth || 340;
  const px = Math.max(11, Math.round(size * 0.76 * (width / 1080)));
  cap.style.fontFamily = FONT_CSS[font] || "VCMontserrat";
  cap.style.fontSize = px + "px";
  cap.style.textTransform = upper ? "uppercase" : "none";
  cap.style.setProperty("--hl", ACCENT_HEX[accent] || ACCENT_HEX.yellow);
  const offsetPct = (offset / 1920) * 100;
  cap.style.transform = "";
  if (pos === "top") {
    cap.style.top = `calc(${13.5 - offsetPct}% )`;
    cap.style.bottom = "auto";
    cap.style.transform = "translateY(0)";
  } else if (pos === "middle") {
    cap.style.top = `calc(${50 - offsetPct}%)`;
    cap.style.bottom = "auto";
    cap.style.transform = "translateY(-50%)";
  } else {
    cap.style.top = "auto";
    cap.style.bottom = `calc(${17.7 + offsetPct}%)`;
    cap.style.transform = "";
  }
  $("#tpSizeVal").textContent = size;
  $("#tpOffsetVal").textContent = offset;
  startCaptionPreview();
}

function startCaptionPreview() {
  clearInterval(state.tmplAnim);
  const cap = $("#tmplCaption");
  if (!cap) return;
  const words = $$(".w", cap);
  if (!words.length) return;
  const speed = (($("#tpSpeed .active") || {}).dataset || {}).val || "calm";
  let index = 0;
  const tick = () => {
    words.forEach((w, i) => w.classList.toggle("hl", i === index));
    index = (index + 1) % words.length;
  };
  tick();
  state.tmplAnim = setInterval(tick, SPEED_MS[speed] || SPEED_MS.calm);
}

function applyPreset(key) {
  const preset = STYLE_PRESETS.find((p) => p.key === key);
  if (!preset || !state.tmplDetail) return;
  const t = preset.opts;
  $("#tpFont").value = t.subFont;
  $("#tpSize").value = t.subSize;
  $("#tpPos").value = t.subPos;
  $("#tpOffset").value = t.subOffset;
  state.tmplAccent = t.accent;
  $("#tpUpper").checked = t.uppercase;
  $$("#tpAccents .swatch").forEach((b) => b.classList.toggle("active", b.dataset.val === t.accent));
  updateTemplatePreview();
}

function closeTemplate(keepProject) {
  clearTimeout(state.tmplTimer);
  clearInterval(state.tmplAnim);
  state.tmplTimer = null;
  state.tmplAnim = null;
  state.tmplPid = null;
  state.tmplDetail = null;
  $("#modal").classList.add("hidden");
  $("#modal").innerHTML = "";
  if (!keepProject) renderSidebar();
}

function openTemplate(pid) {
  if (state.tmplPid === pid) return;
  clearTimeout(state.tmplTimer);
  state.tmplPid = pid;
  state.tmplDetail = null;
  clearInterval(state.tmplAnim);
  state.tmplAccent = "yellow";
  state.tmplReady = false;

  $("#modal").innerHTML = `
    <div class="modal-backdrop" data-close="tmpl"></div>
    <div class="modal-panel workbench tmpl-panel" role="dialog" aria-modal="true" aria-labelledby="templateTitle">
      <div class="modal-head">
        <h3 id="templateTitle">Настройка субтитров</h3>
        <button class="icon-btn" data-close="tmpl" aria-label="Закрыть">${ICONS.close}</button>
      </div>
      <div class="tmpl-body">
        <div class="tmpl-left">
          <div class="preview-heading"><b>Предпросмотр</b><span>9:16</span></div>
          <div class="tmpl-stage" id="tmplStage">
            <video id="tmplVideo" muted loop playsinline controls aria-label="Предпросмотр субтитров"></video>
            <div class="tmpl-caption" id="tmplCaption"><span class="w hl">ПРИМЕР</span> <span class="w">СУБТИТРОВ</span></div>
            <div class="tmpl-veil" id="tmplVeil">
              <span class="spinner"></span>
              <div id="tmplStageText">Загрузка видео…</div>
              <div class="tmpl-bar"><i id="tmplBar" style="width:2%"></i></div>
            </div>
          </div>
          <div class="tmpl-hint">Так будет выглядеть вертикальный кадр. Видео можно поставить на паузу.</div>
        </div>
        <div class="tmpl-right">
          <div class="form-card field">
            <label>Шаблоны</label>
            <div class="preset-row">
              ${STYLE_PRESETS.map((p) => `<button class="preset-chip" data-preset="${p.key}">${p.label}</button>`).join("")}
            </div>
          </div>
          <section class="form-card form-stack">
            <h4>Текст и положение</h4>
            <div class="row2">
              <div class="field">
                <label for="tpFont">Шрифт</label>
                <div class="font-pick">
                  <select id="tpFont">
                    ${fontOptionsHTML("")}
                  </select>
                  <button type="button" class="font-add" id="tpFontAdd" title="Загрузить свой шрифт">＋</button>
                </div>
              </div>
              <div class="field">
                <label>Положение</label>
                <select id="tpPos">
                  ${SUB_POSITIONS.map(([k, label]) => `<option value="${k}">${label}</option>`).join("")}
                </select>
              </div>
            </div>
            <div class="row2">
              <div class="field">
                <label>Размер <b id="tpSizeVal">118</b></label>
                <input type="range" id="tpSize" min="70" max="180" step="2" value="118" />
              </div>
              <div class="field">
                <label>Сдвиг <b id="tpOffsetVal">0</b></label>
                <input type="range" id="tpOffset" min="-120" max="180" step="5" value="0" />
              </div>
            </div>
          </section>
          <div class="form-card field">
            <label>Темп субтитров</label>
            <div class="seg" id="tpSpeed">
              ${SUB_SPEEDS.map(([k, label]) => `<button data-val="${k}" class="${k === "calm" ? "active" : ""}">${label}</button>`).join("")}
            </div>
            <small class="form-hint">В режиме «Спокойно» фразы дольше остаются на экране.</small>
          </div>
          <div class="form-card template-decoration">
            <div class="field">
              <label>Цвет подсветки</label>
              <div class="swatches" id="tpAccents">
                ${swatchesHTML(state.tmplAccent || "yellow")}
              </div>
            </div>
            <div class="field">
              <label>Оформление</label>
              <div class="toggle-group">
                <label class="toggle"><input type="checkbox" id="tpUpper" checked/><span class="track"></span><span>КАПСОМ</span></label>
                <label class="toggle"><input type="checkbox" id="tpHook" checked/><span class="track"></span><span>Хук сверху</span></label>
              </div>
            </div>
          </div>
          <div class="tmpl-meta" id="tmplMeta"></div>
        </div>
      </div>
      <div class="modal-foot">
        <button class="btn-ghost" data-close="tmpl">Отмена</button>
        <button class="btn-primary" id="tmplStart" disabled>Сделать нарезки</button>
      </div>
    </div>`;

  $("#modal").classList.remove("hidden");
  updateTemplatePreview();

  $("#tpFont").addEventListener("change", updateTemplatePreview);
  const tpFontAdd = $("#tpFontAdd");
  if (tpFontAdd) tpFontAdd.addEventListener("click", () => {
    state.fontTarget = "#tpFont";
    $("#fontInput").click();
  });
  $("#tpSpeed").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-val]");
    if (!btn) return;
    $$("#tpSpeed button").forEach((b) => b.classList.toggle("active", b === btn));
    startCaptionPreview();
  });
  $("#tpSize").addEventListener("input", updateTemplatePreview);
  $("#tpPos").addEventListener("change", updateTemplatePreview);
  $("#tpOffset").addEventListener("input", updateTemplatePreview);
  $("#tpUpper").addEventListener("change", updateTemplatePreview);
  $("#tpAccents").addEventListener("click", (e) => {
    const b = e.target.closest(".swatch");
    if (!b) return;
    state.tmplAccent = b.dataset.val;
    $$("#tpAccents .swatch").forEach((x) => x.classList.toggle("active", x === b));
    updateTemplatePreview();
  });
  $$(".preset-chip", $("#modal")).forEach((btn) => btn.addEventListener("click", () => {
    $$(".preset-chip", $("#modal")).forEach((b) => b.classList.toggle("active", b === btn));
    applyPreset(btn.dataset.preset);
  }));
  $("#tmplStart").addEventListener("click", startFromTemplate);

  tmplPoll();
}

async function tmplPoll() {
  if (!state.tmplPid) return;
  try {
    const detail = await api(`/api/projects/${state.tmplPid}`);
    state.tmplDetail = detail;
    const project = detail.project;
    const veil = $("#tmplVeil");
    const text = $("#tmplStageText");
    if (!veil) return;

    if (project.status === "preparing" || project.status === "queued") {
      veil.classList.remove("hidden");
      text.textContent = project.stage || "Загрузка видео…";
      $("#tmplBar").style.width = Math.max(2, project.progress || 0) + "%";
      state.tmplTimer = setTimeout(tmplPoll, 1200);
      return;
    }
    if (project.status === "error") {
      veil.classList.remove("hidden");
      veil.innerHTML = `<div class="tmpl-error">${esc(project.error || "Не удалось загрузить видео")}</div>
        <button class="btn-ghost" id="tmplRetry">Повторить загрузку</button>`;
      $("#tmplRetry").addEventListener("click", async () => {
        await api(`/api/projects/${project.id}/retry`, { method: "POST", body: JSON.stringify({ force_hd: false, prepare_only: true }) });
        openTemplate(project.id);
      });
      return;
    }
    if (project.status === "review") {
      const defaults = templateDefaults(project);
      $("#tpFont").value = defaults.font;
      $("#tpSize").value = defaults.size;
      $("#tpPos").value = defaults.pos;
      $("#tpOffset").value = defaults.offset;
      $("#tpUpper").checked = defaults.uppercase;
      $("#tpHook").checked = defaults.showHook;
      $$("#tpSpeed button").forEach((b) => b.classList.toggle("active", b.dataset.val === defaults.speed));
      state.tmplAccent = defaults.accent;
      $$("#tpAccents .swatch").forEach((b) => b.classList.toggle("active", b.dataset.val === defaults.accent));
      updateTemplatePreview();

      const video = $("#tmplVideo");
      if (project.source_url && video.getAttribute("src") !== project.source_url) {
        video.setAttribute("src", project.source_url);
        video.play().catch(() => {});
      }
      veil.classList.add("hidden");
      $("#tmplStart").disabled = false;
      const m = project.meta || {};
      $("#tmplMeta").textContent = [
        "",
        m.pending ? `Найдено моментов: ${m.pending}` : "",
        !m.segments_mode && m.source_height ? `Источник: ${resLabel(m)}` : "",
        project.duration ? `Длительность: ${fmtDur(project.duration)}` : ""
      ].filter(Boolean).join(" · ");
      return;
    }
    if (project.status === "done") {
      closeTemplate(true);
      openProject(project.id);
    }
  } catch (err) {
    state.tmplTimer = setTimeout(tmplPoll, 1500);
  }
}

async function startFromTemplate() {
  if (!state.tmplPid || !state.tmplDetail) return;
  const btn = $("#tmplStart");
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Запуск';
  try {
    const project = state.tmplDetail.project;
    await api(`/api/projects/${project.id}/start`, {
      method: "POST",
      body: JSON.stringify({ options: templateOptions() })
    });
    const pid = project.id;
    closeTemplate(true);
    toast("Шаблон применён — нарезаю видео");
    await loadProjects();
    openProject(pid);
    schedulePoll(500);
  } catch (err) {
    toast(err.message, "err");
    btn.disabled = false;
    btn.textContent = "Сделать нарезки";
  }
}

/* ---------------- Editor ---------------- *//* ---------------- Editor ---------------- */

function clipUrl(clip) {
  const p = state.detail.project.id;
  return `/media/${p}/clips/clip_${String(clip.idx + 1).padStart(2, "0")}.mp4?v=${Math.round(clip.updated_at || 0)}`;
}

async function loadAudioTracks(pid) {
  const sel = $("#edAudio");
  if (!sel) return;
  try {
    const data = await api(`/api/projects/${pid}/audio`);
    const tracks = data.tracks || [];
    if (tracks.length < 2) { sel.closest(".field").style.display = "none"; return; }
    sel.innerHTML = tracks.map((t, i) => {
      const lang = (t.language && t.language !== "und") ? t.language.toUpperCase() : "—";
      const title = t.title ? ` · ${t.title}` : "";
      return `<option value="${i}" ${i === (data.selected || 0) ? "selected" : ""}>${i + 1}. ${lang}${title}</option>`;
    }).join("");
    sel.addEventListener("change", async () => {
      try {
        await api(`/api/projects/${pid}/audio`, { method: "POST", body: JSON.stringify({ index: Number(sel.value) }) });
        toast("Звуковая дорожка выбрана — подействует при следующем рендере");
      } catch (e) { toast(e.message, "err"); }
    });
  } catch (e) { console.error(e); }
}

function openEditor(clipId) {
  const clip = state.detail.clips.find((c) => c.id === clipId);
  if (!clip) return;
  const project = state.detail.project;
  const liveDur = (project.meta && project.meta.live_duration) || 0;
  const maxT = Math.max(1, clip.end, (project.duration || liveDur || clip.end) - 0.2);
  const s = clip.settings || {};
  const accent = s.accent || "yellow";
  const fontKey = s.sub_font || "montserrat";
  const fontSize = Number(s.sub_size || 118);
  const fontPos = s.sub_position || "bottom";
  const fontOffset = Number(s.sub_offset || 0);
  const subSpeed = s.sub_speed || "calm";

  $("#modal").innerHTML = `
    <div class="modal-backdrop" data-close></div>
    <div class="modal-panel workbench editor-panel" role="dialog" aria-modal="true" aria-labelledby="editorTitle">
      <div class="modal-head">
        <div><h3 id="editorTitle">Редактировать клип</h3><div class="dialog-subtitle">${esc(clip.title || "")}</div></div>
        <button class="icon-btn" data-close aria-label="Закрыть">${ICONS.close}</button>
      </div>
      <div class="modal-body editor-body">
        <div class="editor-preview">
          <div class="preview-heading"><b>Предпросмотр</b><span>${esc(s.aspect || "9:16")}</span></div>
          <div class="editor-video"><video id="edVideo" src="${clipUrl(clip)}" controls playsinline aria-label="Предпросмотр клипа"></video></div>
        </div>
        <div class="form-stack">
          <section class="form-card form-stack">
            <h4>Текст клипа</h4>
            <div class="field">
              <label for="edHook">Заголовок на видео (хук)</label>
              <input type="text" id="edHook" maxlength="90" value="${esc(clip.hook || clip.title || "")}" />
            </div>
            <div class="field">
              <label for="edText">Текст субтитров</label>
              <textarea id="edText" rows="3" style="width:100%;resize:vertical">${esc((clip.words || []).map((w) => w.word).join(" "))}</textarea>
              <small class="form-hint">При правке текста тайминги сохранятся.</small>
            </div>
          </section>
          <section class="form-card form-stack">
            <h4>Границы клипа</h4>
            <div class="row2">
              <div class="field">
                <label for="edStartNum">Начало</label>
                <div class="range-row">
                  <input type="range" id="edStart" min="0" max="${maxT}" step="0.1" value="${clip.start}" />
                  <input type="number" id="edStartNum" min="0" max="${maxT}" step="0.1" value="${clip.start.toFixed(1)}" />
                </div>
              </div>
              <div class="field">
                <label for="edEndNum">Конец</label>
                <div class="range-row">
                  <input type="range" id="edEnd" min="0" max="${maxT}" step="0.1" value="${clip.end}" />
                  <input type="number" id="edEndNum" min="0" max="${maxT}" step="0.1" value="${clip.end.toFixed(1)}" />
                </div>
              </div>
            </div>
          </section>
          <section class="form-card form-stack">
            <h4>Видео и звук</h4>
            <div class="row2">
              <div class="field">
                <label for="edAspect">Формат</label>
                <select id="edAspect">
                  ${["9:16", "1:1", "16:9", "4:5"].map((a) => `<option value="${a}" ${(s.aspect || "9:16") === a ? "selected" : ""}>${a}</option>`).join("")}
                </select>
              </div>
              <div class="field">
                <label>Звуковая дорожка</label>
                <select id="edAudio"><option value="0">основная</option></select>
              </div>
            </div>
            <div class="field">
              <label for="edMode">Кадрирование</label>
              <select id="edMode">
                <option value="auto" ${s.mode === "auto" ? "selected" : ""}>Умный кроп (по лицу)</option>
                <option value="blur" ${s.mode === "blur" || !s.mode ? "selected" : ""}>Размытый фон</option>
                <option value="crop" ${s.mode === "crop" ? "selected" : ""}>По центру</option>
              </select>
            </div>
          </section>
          ${!s.segments ? `
            <section class="form-card form-stack">
              <h4>Вставка видео</h4>
              <label class="toggle"><input type="checkbox" id="edInsert" ${s.composition_insert ? "checked" : ""}/><span class="track"></span><span>Добавить отрезок из своего файла</span></label>
              <div class="field">
                <label for="edInsertFile">${s.composition_insert ? `Файл: ${esc(s.composition_insert.name)}` : "Файл для вставки"}</label>
                <input type="file" id="edInsertFile" accept="video/*,.mkv,.mts,.m2ts" />
              </div>
              <div class="row2">
                <div class="field"><label for="edInsertStart">Начало отрезка, с</label><input type="number" id="edInsertStart" min="0" step="0.1" value="${s.composition_insert?.start ?? 0}" /></div>
                <div class="field"><label for="edInsertEnd">Конец отрезка, с</label><input type="number" id="edInsertEnd" min="0.1" step="0.1" value="${s.composition_insert?.end ?? ""}" /></div>
              </div>
              <div class="field"><label for="edInsertAt">Вставить на секунде клипа</label><input type="number" id="edInsertAt" min="0" step="0.1" value="${s.composition_insert?.at ?? 0}" /></div>
              <small class="form-hint">Точка отсчитывается от начала клипа после вырезания пауз. Вставка увеличивает длительность клипа.</small>
            </section>
            <section class="form-card form-stack">
              <h4>Видео снизу</h4>
              <label class="toggle"><input type="checkbox" id="edLower" ${s.composition_lower ? "checked" : ""}/><span class="track"></span><span>Разделить кадр на верх и низ</span></label>
              <div class="field">
                <label for="edLowerFile">${s.composition_lower ? `Файл: ${esc(s.composition_lower.name)}` : "Файл для нижней области"}</label>
                <input type="file" id="edLowerFile" accept="video/*,.mkv,.mts,.m2ts" />
              </div>
              <div class="field"><label for="edLowerPercent">Высота нижней области, %</label><input type="number" id="edLowerPercent" min="20" max="60" step="1" value="${s.composition_lower?.percent ?? 38}" /></div>
              <small class="form-hint">Верхнее видео и субтитры остаются сверху. Нижний ролик повторяется без звука.</small>
            </section>` : ""}
        </div>
        <div class="form-stack">
          <section class="form-card form-stack">
            <h4>Субтитры</h4>
            <div class="toggle-group editor-toggles">
              <label class="toggle"><input type="checkbox" id="edSubs" ${s.subtitles !== false ? "checked" : ""}/><span class="track"></span><span>Показывать</span></label>
              <label class="toggle"><input type="checkbox" id="edUpper" ${s.uppercase !== false ? "checked" : ""}/><span class="track"></span><span>КАПСОМ</span></label>
              <label class="toggle"><input type="checkbox" id="edShowHook" ${s.show_hook !== false ? "checked" : ""}/><span class="track"></span><span>Хук сверху</span></label>
              <label class="toggle"><input type="checkbox" id="edCutPauses" ${s.cut_pauses ? "checked" : ""}/><span class="track"></span><span>Вырезать паузы</span></label>
            </div>
            <div class="row2">
              <div class="field">
                <label for="edFont">Шрифт</label>
                <div class="font-pick">
                  <select id="edFont">
                    ${fontOptionsHTML(fontKey)}
                  </select>
                  <button type="button" class="font-add" id="edFontAdd" title="Загрузить свой шрифт">＋</button>
                </div>
                <div class="font-sample ed-sample" id="edFontSample" style="font-family:${FONT_CSS[fontKey] || "VCMontserrat"}">ПРИМЕР СУБТИТРОВ</div>
              </div>
              <div class="field">
                <label>Положение</label>
                <select id="edPos">
                  ${SUB_POSITIONS.map(([k, label]) => `<option value="${k}" ${fontPos === k ? "selected" : ""}>${label}</option>`).join("")}
                </select>
              </div>
            </div>
            <div class="row2">
              <div class="field">
                <label>Размер <b id="edSizeVal">${fontSize}</b></label>
                <input type="range" id="edSize" min="70" max="180" step="2" value="${fontSize}" />
              </div>
              <div class="field">
                <label>Сдвиг <b id="edOffVal">${fontOffset}</b></label>
                <input type="range" id="edOffset" min="-120" max="180" step="5" value="${fontOffset}" />
              </div>
            </div>
          </section>
          <div class="form-card field">
            <label>Темп субтитров</label>
            <div class="seg" id="edSpeed">
              ${SUB_SPEEDS.map(([k, label]) => `<button data-val="${k}" class="${subSpeed === k ? "active" : ""}">${label}</button>`).join("")}
            </div>
            <small class="form-hint">В режиме «Спокойно» фразы дольше остаются на экране.</small>
          </div>
          <div class="form-card field">
            <label>Цвет подсветки</label>
            <div class="swatches" id="edAccents">
              ${swatchesHTML(accent)}
            </div>
          </div>
          <div class="form-card field">
            <label for="edCaption">Подпись для публикации</label>
            <textarea id="edCaption">${esc(clip.caption || "")}</textarea>
          </div>
        </div>
      </div>
      <div class="modal-foot">
        <button class="btn-ghost" data-close>Отмена</button>
        <button class="btn-primary" id="edSave">Перерендерить</button>
      </div>
    </div>`;

  $("#modal").classList.remove("hidden");

  let chosenAccent = accent;
  $("#edAccents").addEventListener("click", (e) => {
    const b = e.target.closest(".swatch");
    if (!b) return;
    chosenAccent = b.dataset.val;
    $$(".swatch", $("#edAccents")).forEach((x) => x.classList.toggle("active", x === b));
  });

  $("#edSize").addEventListener("input", (e) => { $("#edSizeVal").textContent = e.target.value; });
  $("#edFont").addEventListener("change", () => {
    const sample = $("#edFontSample");
    if (sample) sample.style.fontFamily = FONT_CSS[$("#edFont").value] || "VCMontserrat";
  });
  const edFontAdd = $("#edFontAdd");
  if (edFontAdd) edFontAdd.addEventListener("click", () => {
    state.fontTarget = "#edFont";
    $("#fontInput").click();
  });
  $("#edSpeed").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-val]");
    if (!btn) return;
    $$("#edSpeed button").forEach((b) => b.classList.toggle("active", b === btn));
  });
  $("#edOffset").addEventListener("input", (e) => { $("#edOffVal").textContent = e.target.value; });

  const start = $("#edStart"), end = $("#edEnd");
  const startNum = $("#edStartNum"), endNum = $("#edEndNum");
  const video = $("#edVideo");
  const insertFile = $("#edInsertFile");
  const lowerFile = $("#edLowerFile");
  insertFile?.addEventListener("change", () => {
    const file = insertFile.files[0];
    if (!file) return;
    $("#edInsert").checked = true;
    const segmentStart = $("#edInsertStart");
    const segmentEnd = $("#edInsertEnd");
    segmentStart.value = "0";
    segmentEnd.value = "";
    const metadata = document.createElement("video");
    const url = URL.createObjectURL(file);
    metadata.preload = "metadata";
    metadata.addEventListener("loadedmetadata", () => {
      if (insertFile.files[0] === file && !segmentEnd.value && Number.isFinite(metadata.duration)) {
        segmentEnd.value = (Math.floor(metadata.duration * 10) / 10).toString();
      }
      URL.revokeObjectURL(url);
    }, { once: true });
    metadata.addEventListener("error", () => URL.revokeObjectURL(url), { once: true });
    metadata.src = url;
  });
  lowerFile?.addEventListener("change", () => {
    if (lowerFile.files[0]) $("#edLower").checked = true;
  });

  const syncNumbers = () => {
    startNum.value = Number(start.value).toFixed(1);
    endNum.value = Number(end.value).toFixed(1);
  };
  start.addEventListener("input", () => {
    if (Number(start.value) > Number(end.value) - 3) start.value = Math.max(0, Number(end.value) - 3);
    syncNumbers();
    try { video.currentTime = Number(start.value); } catch (_) {}
  });
  end.addEventListener("input", () => {
    if (Number(end.value) < Number(start.value) + 3) end.value = Math.min(maxT, Number(start.value) + 3);
    syncNumbers();
  });
  startNum.addEventListener("change", () => { start.value = startNum.value; start.dispatchEvent(new Event("input")); });
  endNum.addEventListener("change", () => { end.value = endNum.value; end.dispatchEvent(new Event("input")); });

  $("#edSave").addEventListener("click", async () => {
    const btn = $("#edSave");
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Рендер…';
    const payload = {
      start: Number(start.value),
      end: Number(end.value),
      audio_track: $("#edAudio").options.length > 1 ? Number($("#edAudio").value) : undefined,
      hook: $("#edHook").value,
      caption: $("#edCaption").value,
      text: (() => {
        const box = $("#edText");
        const before = (clip.words || []).map((w) => w.word).join(" ");
        return box && box.value.trim() !== before.trim() ? box.value.trim() : undefined;
      })(),
      aspect: $("#edAspect").value,
      mode: $("#edMode").value,
      subtitles: $("#edSubs").checked,
      uppercase: $("#edUpper").checked,
      show_hook: $("#edShowHook").checked,
      cut_pauses: $("#edCutPauses").checked,
      accent: chosenAccent,
      sub_font: $("#edFont").value,
      sub_size: Number($("#edSize").value),
      sub_position: $("#edPos").value,
      sub_offset: Number($("#edOffset").value),
      sub_speed: ($("#edSpeed .active") || {}).dataset?.val || "calm"
    };
    try {
      const insertEnabled = $("#edInsert")?.checked;
      const lowerEnabled = $("#edLower")?.checked;
      if (insertEnabled || lowerEnabled || s.composition_insert || s.composition_lower) {
        const number = (selector) => $(selector).valueAsNumber;
        payload.insert = insertEnabled ? {
          at: number("#edInsertAt"), start: number("#edInsertStart"), end: number("#edInsertEnd")
        } : null;
        payload.lower = lowerEnabled ? { percent: number("#edLowerPercent") } : null;
        const form = new FormData();
        form.append("edit", JSON.stringify(payload));
        if (insertEnabled && insertFile.files[0]) form.append("insert_file", insertFile.files[0]);
        if (lowerEnabled && lowerFile.files[0]) form.append("lower_file", lowerFile.files[0]);
        await api(`/api/clips/${clip.id}/composition`, { method: "POST", body: form });
      } else {
        await api(`/api/clips/${clip.id}/rerender`, { method: "POST", body: JSON.stringify(payload) });
      }
      closeModal();
      toast("Клип перерендеривается");
      await loadDetail(true);
      schedulePoll(900);
    } catch (e) {
      toast(e.message, "err");
      btn.disabled = false;
      btn.textContent = "Перерендерить";
    }
  });
}

function closeModal() {
  $("#modal").classList.add("hidden");
  $("#modal").innerHTML = "";
}

$("#main").addEventListener("click", async (e) => {
  if (!e.target.closest("#mcAdd")) return;
  if (!state.current) return;
  const start = $("#mcStart").value.trim();
  const end = $("#mcEnd").value.trim();
  if (!start || !end) { toast("Укажите начало и конец", "err"); return; }
  const btn = e.target.closest("#mcAdd");
  btn.disabled = true;
  try {
    await api(`/api/projects/${state.current}/clips`, {
      method: "POST",
      body: JSON.stringify({ start, end, trim_silence: $("#mcTrim").checked }),
    });
    toast("Клип добавлен — рендерю");
    poll();
  } catch (err) {
    toast(err.message, "err");
  } finally { btn.disabled = false; }
});

$("#modal").addEventListener("click", (e) => {
  if (!e.target.closest("[data-close]")) return;
  if (state.probeOpen) closeProbe();
  else if (state.tmplPid) closeTemplate();
  else closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || $("#modal").classList.contains("hidden")) return;
  if (state.probeOpen) closeProbe();
  else if (state.tmplPid) closeTemplate();
  else closeModal();
});

/* ---------------- Boot ---------------- */

$("#newBtn").addEventListener("click", () => {
  state.current = null;
  state.detail = null;
  state.mainKey = "";
  state.homeView = "";
  clearTimeout(state.pollTimer);
  history.replaceState(null, "", location.pathname);
  renderMain(true);
  renderSidebar();
  const input = $("#urlInput");
  if (input) input.focus();
});

$("#streamBtn")?.addEventListener("click", () => {
  state.current = null;
  state.detail = null;
  state.homeView = "streams";
  clearTimeout(state.pollTimer);
  history.replaceState(null, "", location.pathname);
  renderMain(true);
});

$("#main").addEventListener("click", async (e) => {
  if (e.target.closest("#streamStartBtn")) {
    const input = $("#streamInput");
    const url = (input && input.value || "").trim();
    if (!url) { toast("Вставьте ссылку на эфир", "err"); return; }
    try {
      const project = await api("/api/streams", { method: "POST", body: JSON.stringify({ url, options: heroOptions() }) });
      await loadProjects();
      openProject(project.id);
    } catch (err) { toast(err.message, "err"); }
    return;
  }
});

$("#fileInput").addEventListener("change", (e) => {
  const file = e.target.files && e.target.files[0];
  e.target.value = "";
  uploadFile(file);
});

$("#fontInput").addEventListener("change", (e) => {
  const file = e.target.files && e.target.files[0];
  e.target.value = "";
  uploadFont(file);
});

document.addEventListener("click", (e) => {
  const link = e.target.closest("a[data-external]");
  if (!link) return;
  e.preventDefault();
  const url = link.getAttribute("data-external") || "";
  const api = window.pywebview && window.pywebview.api;
  if (api && api.open_url) {
    api.open_url(url).catch(() => { try { window.open(url, "_blank", "noopener"); } catch (_) {} });
  } else {
    try { window.open(url, "_blank", "noopener"); } catch (_) {}
  }
});

async function checkHealth() {
  try {
    const h = await api("/api/health");
    state.health = h;
    const el = $("#health");
    $("#appVersion").textContent = h.version || "";
    el.classList.toggle("ok", !!h.ok);
    el.classList.toggle("bad", !h.ok);
    $("#healthText").textContent = h.ok
      ? (h.model === false
          ? "Готов · модель скачается при первом видео"
          : `Движок готов · ffmpeg${h.whisper ? " · Whisper" : " · без Whisper"}`)
      : "ffmpeg не найден";
  } catch (_) {
    $("#health").classList.add("bad");
    $("#healthText").textContent = "Сервер недоступен";
  }
}

async function checkUpdates() {
  try {
    const res = await fetch("/api/update");
    if (!res.ok) return;
    renderUpdate(await res.json());
  } catch (_) { /* офлайн — просто не показываем */ }
}

function renderUpdate(data) {
  const card = $("#updateCard");
  if (!card) return;
  const dismissed = localStorage.getItem("vcUpdateDismissed");
  if (!data || !data.available || !data.latest || dismissed === data.latest) {
    card.hidden = true;
    return;
  }
  const url = data.url || "https://github.com/vanwild11/viralcut/releases/latest";
  card.href = url;
  card.setAttribute("data-external", url);
  $("#updateTitle").textContent = `Доступна версия ${data.latest}`;
  const note = String(data.notes || "").split("\n").map((l) => l.replace(/^#+\s*/, "").trim()).find(Boolean);
  $("#updateSub").textContent = note ? note.slice(0, 70) : "Скачать с GitHub";
  card.hidden = false;
  if (localStorage.getItem("vcUpdateSeen") !== data.latest) {
    localStorage.setItem("vcUpdateSeen", data.latest);
    toast(`Вышла новая версия ${data.latest} — скачать на GitHub`);
  }
}

async function pollSystem() {
  try {
    const res = await fetch("/api/system");
    if (!res.ok) return;
    renderSystem(await res.json());
  } catch (_) { /* сервер недоступен — оставляем прошлые значения */ }
}

function sysLevel(percent) {
  if (percent == null) return "";
  if (percent >= 85) return "hot";
  if (percent >= 60) return "warn";
  return "";
}

const fmtGb = (mb) => (mb / 1024).toFixed(1).replace(".", ",");

function renderSystem(data) {
  if (!data) return;
  const fallback = data.app?.encoder_fallback;
  if (fallback && fallback.id !== state.encoderFallbackId) {
    state.encoderFallbackId = fallback.id;
    const reason = fallback.reason === "gpu_unavailable"
      ? "Аппаратный кодировщик недоступен."
      : "Кодирование на видеокарте не удалось.";
    toast(`${reason} ViralCut продолжает на процессоре.`, "err");
  }
  if (data.disabled) {
    const card = $("#sysCard");
    if (card) card.style.display = "none";
    return;
  }
  const set = (barId, valId, percent) => {
    const bar = $(barId);
    const val = $(valId);
    if (!bar || !val) return;
    if (percent == null || Number.isNaN(percent)) {
      bar.style.width = "0%";
      bar.className = "";
      val.textContent = "н/д";
      return;
    }
    bar.style.width = `${Math.max(2, Math.min(100, percent))}%`;
    bar.className = sysLevel(percent);
    val.textContent = `${Math.round(percent)}%`;
  };
  set("#sysCpuBar", "#sysCpuVal", data.cpu);
  set("#sysRamBar", "#sysRamVal", data.ram ? data.ram.percent : null);
  set("#sysGpuBar", "#sysGpuVal", data.gpu ? data.gpu.percent : null);

  // память отдельной строкой — проценты в полоске, гигабайты текстом
  const ramText = $("#sysRamText");
  if (ramText) {
    const ram = data.ram || {};
    ramText.textContent = ram.total_mb
      ? `RAM ${fmtGb(ram.used_mb)} / ${fmtGb(ram.total_mb)} ГБ`
      : "RAM н/д";
  }

  const chip = $("#sysHw");
  if (chip) {
    const name = data.gpu && data.gpu.name ? String(data.gpu.name) : "";
    chip.textContent = name || (data.app && data.app.hw ? String(data.app.hw).replace("h264_", "") : "GPU");
    // откуда цифра: pdh (Intel/AMD/NVIDIA), nvidia-smi или ADL для AMD
    const gpu = data.gpu || {};
    chip.title = [
      gpu.vendor ? gpu.vendor.toUpperCase() : "",
      gpu.discrete ? "дискретная" : "",
      gpu.source && gpu.source !== "none" ? `источник: ${gpu.source}` : "",
      Array.isArray(gpu.adapters) && gpu.adapters.length > 1 ? `адаптеры: ${gpu.adapters.join(", ")}` : ""
    ].filter(Boolean).join(" · ");
    chip.classList.toggle("discrete", Boolean(gpu.discrete));
  }

  // текущий процесс: что именно делает приложение
  const job = $("#sysJob");
  const dot = $("#sysDot");
  if (job) {
    if (data.job && data.job.stage) {
      const pct = Math.round(data.job.progress || 0);
      const stage = String(data.job.stage).replace(/ · \d+ с$/, "");
      job.textContent = `${stage}${pct > 0 ? ` · ${pct}%` : ""}`;
      job.classList.add("active");
      job.title = data.job.title || "";
      if (dot) dot.classList.add("active");
    } else {
      job.textContent = "Простой";
      job.classList.remove("active");
      job.title = "";
      if (dot) dot.classList.remove("active");
    }
  }

  const worst = Math.max(data.cpu || 0, (data.ram && data.ram.percent) || 0, (data.gpu && data.gpu.percent) || 0);
  if (dot) {
    dot.className = `hud-dot ${sysLevel(worst)}`.trim();
  }
}

/* ---------------- Настройки ---------------- */

async function chooseFolder(kind) {
  const native = window.pywebview && window.pywebview.api;
  const input = kind === "download" ? $("#setDownloadDir") : $("#setClipsDir");
  if (!native || !native.choose_folder) {
    toast("Выбор папки доступен в настольном приложении");
    return;
  }
  try {
    const res = await native.choose_folder(input ? input.value : "");
    if (res && res.ok && res.path && input) input.value = res.path;
  } catch (e) {
    toast(e.message || "Не удалось выбрать папку", "err");
  }
}

const POWER_STEPS = [
  [0, "Экономно"], [25, "Тихо"], [50, "Баланс"], [75, "Быстро"], [90, "Максимум"], [100, "Максимум"],
];

function powerLabel(value) {
  const v = Math.max(0, Math.min(100, Number(value) || 0));
  if (v <= 12) return "Экономно";
  if (v <= 37) return "Тихо";
  if (v <= 62) return "Баланс";
  if (v <= 87) return "Быстро";
  return "Максимум";
}

function cpuLimitLabel(value) {
  const v = Math.max(25, Math.min(100, Number(value) || 100));
  return v >= 100 ? "Без лимита" : `Не более ${v}%`;
}

function cpuLimitHint(value, cap) {
  const v = Math.max(25, Math.min(100, Number(value) || 100));
  if (v >= 100) return "Процессор не ограничен: обработка идёт на полной скорости.";
  const mechanism = cap && cap.mechanism === "job_object"
    ? "Windows сам держит процесс ниже потолка."
    : "Рендеры приостанавливаются, чтобы не занимать машину целиком.";
  return `Не более ${v}% процессора. ${mechanism}`;
}

function gpuPreferenceHint(preference) {
  if (preference === "integrated") return "Считать на встроенной видеокарте: тише и холоднее, кодирование медленнее.";
  if (preference === "discrete") return "Считать на дискретной карте: быстрее кодирование. На Windows предпочтение записывается в систему.";
  return "Система решает сама: обычно встроенная карта, пока не нужна дискретная.";
}

const AI_PROVIDER_ORDER = ["deepseek", "polza", "openai", "custom"];
const AI_FALLBACK_MODELS = {
  deepseek: ["deepseek-chat", "deepseek-reasoner"],
  polza: ["openai/gpt-4o-mini", "openai/gpt-4o", "deepseek/deepseek-chat"],
  openai: ["gpt-4o-mini", "gpt-4o"],
  custom: [],
};

function aiProviderButtons(current, providers) {
  const known = providers && providers.length ? providers : [];
  const list = known.length
    ? known
    : AI_PROVIDER_ORDER.map((key) => ({ key, label: key }));
  return list.map((p) => `<button data-val="${esc(p.key)}" class="${current === p.key ? "active" : ""}">${esc(p.label)}</button>`).join("");
}

function aiProviderHint(conf) {
  const note = conf.ai && conf.ai.note ? `${esc(conf.ai.note)} ` : "";
  if ((conf.ai_provider || "deepseek") === "custom") {
    return `${note}Укажите базовый URL OpenAI-совместимого сервера, например http://127.0.0.1:11434/v1.`;
  }
  return `${note}Запросы уходят с вашим ключом напрямую провайдеру. Без ключа кнопка «Совет ИИ» не работает.`;
}

async function loadAiModels(selected, force) {
  const select = $("#setAiModel");
  if (!select) return;
  const provider = (window.__aiProvider || "deepseek");
  const fallback = AI_FALLBACK_MODELS[provider] || [];
  const hint = $("#setAiModelHint");
  if (hint) hint.textContent = "Загружаю список моделей…";
  try {
    const query = `?provider=${encodeURIComponent(provider)}${force ? "&force=true" : ""}`;
    const data = await api(`/api/ai/models${query}`);
    const models = (data.models || []).slice(0, 500);
    if (!models.length) throw new Error("пусто");
    select.innerHTML = models.map((m) =>
      `<option value="${esc(m.id)}" ${m.id === selected ? "selected" : ""}>${esc(m.name || m.id)}</option>`).join("");
    if (selected && !models.some((m) => m.id === selected)) {
      select.insertAdjacentHTML("afterbegin", `<option value="${esc(selected)}" selected>${esc(selected)}</option>`);
    }
    if (hint) {
      const current = models.find((m) => m.id === select.value);
      const total = `Моделей в каталоге: ${models.length}.`;
      const desc = current && current.description ? ` ${current.description}` : "";
      hint.textContent = (data.warning ? `${data.warning} ` : "") + total + desc;
    }
  } catch (err) {
    select.innerHTML = (fallback.length ? fallback : [selected].filter(Boolean))
      .map((id) => `<option value="${esc(id)}" ${id === selected ? "selected" : ""}>${esc(id)}</option>`).join("");
    if (!fallback.length) {
      select.insertAdjacentHTML("afterbegin", `<option value="${esc(selected || "")}" selected>${esc(selected || "модель не выбрана")}</option>`);
    }
  }
}

function gpuListHint(gpus) {
  if (!gpus || !Array.isArray(gpus.list) || !gpus.list.length) return "";
  const names = gpus.list.map((name) => esc(name)).join(", ");
  const discrete = gpus.discrete ? ` Дискретная: ${esc(gpus.discrete)}.` : "";
  return `<br />Найдено видеокарт: ${names}.${discrete}`;
}

function ruPlural(count, one, few, many) {
  const abs = Math.abs(Math.round(count)) % 100;
  const tail = abs % 10;
  if (abs > 10 && abs < 20) return many;
  if (tail > 1 && tail < 5) return few;
  if (tail === 1) return one;
  return many;
}

function powerHint(limits) {
  if (!limits) return "Приложение не займёт всю машину: число рендеров и потоков зависит от этого ползунка.";

  const parts = [];
  if (limits.render_workers) parts.push(`${limits.render_workers} ${ruPlural(limits.render_workers, "рендер", "рендера", "рендеров")}`);
  if (limits.ffmpeg_threads) parts.push(`${limits.ffmpeg_threads} ${ruPlural(limits.ffmpeg_threads, "поток", "потока", "потоков")} ffmpeg`);
  if (limits.whisper_threads) parts.push(`${limits.whisper_threads} ${ruPlural(limits.whisper_threads, "поток", "потока", "потоков")} распознавания`);
  const cpu = limits.cpu ? ` из ${limits.cpu} ядер` : "";
  return parts.length ? `Сейчас: ${parts.join(" · ")}${cpu}.` : "Лимиты применятся к следующей задаче.";
}

async function openAiAdvice(project) {
  $("#modal").innerHTML = `
    <div class="modal-backdrop" data-close></div>
    <div class="modal-panel workbench advice-panel" role="dialog" aria-modal="true" aria-labelledby="adviceTitle">
      <div class="modal-head">
        <h3 id="adviceTitle">Совет ИИ</h3>
        <button class="icon-btn" data-close aria-label="Закрыть">${ICONS.close}</button>
      </div>
      <div class="modal-body advice-body">
        <div class="advice-loading" id="adviceBody"><span class="spinner"></span> Думаю над клипом…</div>
        <div class="set-hint advice-hint">
          Модель смотрит на субтитры клипа и тайминги. Хук, тайминг и разбивку
          применяйте вручную — приложение ничего не меняет само.
        </div>
      </div>
      <div class="modal-foot">
        <button class="btn-ghost" data-close>Закрыть</button>
        <button class="btn-ghost" id="adviceCopy">Скопировать</button>
      </div>
    </div>`;
  $("#modal").classList.remove("hidden");
  const body = $("#adviceBody");
  let text = "";
  try {
    const data = await api("/api/ai/advice", {
      method: "POST",
      body: JSON.stringify({ project_id: project.id }),
    });
    text = data.advice || "";
    body.classList.remove("advice-loading");
    body.innerHTML = text.split("\n").map((line) => `<p>${esc(line)}</p>`).join("");
    body.insertAdjacentHTML("beforeend",
      `<div class="set-hint">Модель: ${esc(data.model || "")} · ${esc(String(data.took || ""))} с</div>`);
  } catch (err) {
    const message = String(err.message || err);
    body.classList.remove("advice-loading");
    body.innerHTML = `<div class="error-box">${esc(message)}</div>`;
    if (/ключ|настройк/i.test(message)) {
      body.insertAdjacentHTML("afterbegin",
        `<div class="set-hint">Откройте «Настройки → ИИ-помощник» и вставьте ключ DeepSeek (или выберите другого провайдера).</div>`);
    }
  }
  const copy = $("#adviceCopy");
  if (copy) copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast("Совет скопирован");
    } catch (e) {
      toast("Не удалось скопировать", "err");
    }
  });
}

const ASSISTANT = { open: false, history: [], booted: false, busy: false };

function assistantEls() {
  return { drawer: $("#assistant"), body: $("#assistantBody"), input: $("#assistantInput") };
}

function ensureAssistant() {
  if ($("#assistant")) return;
  const wrap = document.createElement("aside");
  wrap.id = "assistant";
  wrap.className = "assistant hidden";
  wrap.innerHTML = `
    <div class="assistant-head">
      <div class="assistant-title">${ICONS.spark}<span>Помощник</span></div>
      <div class="assistant-actions">
        <button class="icon-btn" id="assistantClear" title="Очистить диалог">↺</button>
        <button class="icon-btn" id="assistantClose" aria-label="Закрыть">${ICONS.close}</button>
      </div>
    </div>
    <div class="assistant-body" id="assistantBody"></div>
    <div class="assistant-suggest" id="assistantSuggest"></div>
    <form class="assistant-form" id="assistantForm">
      <textarea id="assistantInput" rows="1" maxlength="600"
        placeholder="Спросите что угодно про приложение…"></textarea>
      <button class="btn-primary" type="submit" id="assistantSend">Спросить</button>
    </form>`;
  document.body.appendChild(wrap);
  $("#assistantClose").addEventListener("click", () => closeAssistant());
  $("#assistantClear").addEventListener("click", () => {
    ASSISTANT.history = [];
    const { body } = assistantEls();
    if (body) body.innerHTML = "";
    assistantWelcome(true);
  });
  $("#assistantForm").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const { input } = assistantEls();
    if (input) askAssistant(input.value);
  });
  $("#assistantInput").addEventListener("keydown", (ev) => {
    if (ev.key === "Enter" && !ev.shiftKey) {
      ev.preventDefault();
      askAssistant(ev.target.value);
    }
  });
}

function assistantMsg(role, text, extra) {
  const { body } = assistantEls();
  if (!body) return;
  const item = document.createElement("div");
  item.className = `assistant-msg ${role}`;
  item.innerHTML = text.split("\n").map((line) => `<p>${esc(line)}</p>`).join("");
  if (extra) item.insertAdjacentHTML("beforeend", `<div class="set-hint">${esc(extra)}</div>`);
  body.appendChild(item);
  body.scrollTop = body.scrollHeight;
  return item;
}

async function assistantWelcome(silent) {
  const { body } = assistantEls();
  if (!body) return;
  let data = null;
  try {
    const query = state.current ? `?project_id=${encodeURIComponent(state.current)}` : "";
    data = await api(`/api/assistant${query}`);
  } catch (e) {
    data = { welcome: "Помощник недоступен — сервер не отвечает.", suggestions: [] };
  }
  ASSISTANT.booted = true;
  body.innerHTML = "";
  assistantMsg("bot", data.welcome || "");
  const box = $("#assistantSuggest");
  if (box) {
    box.innerHTML = (data.suggestions || [])
      .map((text) => `<button class="assistant-chip" type="button">${esc(text)}</button>`)
      .join("");
    $$(".assistant-chip", box).forEach((chip) => chip.addEventListener("click", () => {
      askAssistant(chip.textContent);
    }));
  }
  if (!silent) body.scrollTop = 0;
}

async function askAssistant(raw) {
  const question = String(raw || "").trim();
  if (!question || ASSISTANT.busy) return;
  const { input } = assistantEls();
  if (input) { input.value = ""; input.style.height = "auto"; }
  ASSISTANT.busy = true;
  assistantMsg("user", question);
  const pending = assistantMsg("bot pending", "Думаю…");
  try {
    const data = await api("/api/assistant", {
      method: "POST",
      body: JSON.stringify({
        message: question,
        history: ASSISTANT.history.slice(-8),
        project_id: state.current || null,
      }),
    });
    pending.remove();
    assistantMsg("bot", data.answer || "Пустой ответ.");
    if (data.hint) assistantMsg("note", data.hint);
    const steps = (data.steps || []).filter((step) => (step.actions || []).length);
    if (steps.length > 1 || (steps.length === 1 && data.source === "ai")) {
      const lines = [];
      steps.forEach((step) => {
        (step.actions || []).forEach((action) => {
          lines.push(`${action.ok ? "✓" : "✗"} ${action.type}: ${String(action.message || "").slice(0, 90)}`);
        });
      });
      if (lines.length) assistantMsg("note", "Шаги агента:\n" + lines.join("\n"));
    }
    await applyAssistantUI(data);
    if (data.source === "local" && !data.hint) {
      assistantMsg("note", "Отвечаю по встроенной инструкции: ключ ИИ не задан (настройки → ИИ-помощник).");
    }
    ASSISTANT.history.push({ role: "user", content: question });
    ASSISTANT.history.push({ role: "assistant", content: String(data.answer || "").slice(0, 2000) });
  } catch (e) {
    pending.remove();
    assistantMsg("bot", "Не получилось: " + String(e.message || e));
  } finally {
    ASSISTANT.busy = false;
  }
}

async function applyAssistantUI(data) {
  const ui = (data && data.ui) || {};
  const actions = (data && data.actions) || [];
  // что-то изменилось на сервере — обновляем виджеты и список проектов
  if (actions.some((a) => a.type === "set_settings")) {
    try { pollSystem(); } catch (e) {}
    try { await loadAiStatus(); } catch (e) {}
  }
  if (actions.some((a) => a.type === "start_cut")) {
    try { await loadProjects(); } catch (e) {}
    if (ui.open_project) return applyAssistantUI({ ui });
  }
  if (ui.ai_mode !== undefined) {
    state.opts.aiMode = Boolean(ui.ai_mode);
    if (ui.prompt) state.opts.aiPrompt = String(ui.prompt);
    const toggle = $("#aiModeToggle");
    if (toggle) toggle.checked = state.opts.aiMode;
    const card = $("#aiModeCard");
    if (card) card.classList.toggle("on", state.opts.aiMode);
  }
  if (ui.open_settings) {
    try { await openSettings(); } catch (e) { console.error(e); }
  }
  if (ui.open_project) {
    try {
      await loadProjects();
      openProject(ui.open_project);
    } catch (e) { console.error(e); }
  }
}

function openAssistant(silent) {
  ensureAssistant();
  const drawer = $("#assistant");
  if (!drawer) return;
  drawer.classList.remove("hidden");
  ASSISTANT.open = true;
  try { localStorage.setItem("vcAssistantSeen", "1"); } catch (e) {}
  if (!ASSISTANT.booted) assistantWelcome(silent);
  $("#assistantInput")?.focus();
}

function closeAssistant() {
  const drawer = $("#assistant");
  if (drawer) drawer.classList.add("hidden");
  ASSISTANT.open = false;
  try { localStorage.setItem("vcAssistantSeen", "1"); } catch (e) {}
}

async function openSettings() {
  let conf = { encoder: "auto", download_dir: "", clips_dir: "", ask_folder: true,
               hw_available: null, power: 50, cpu_limit: 100, gpu_preference: "auto",
               ai_provider: "deepseek", ai_model: "", ai_key_set: false, ai: null,
               agent_mode: false };
  try { conf = await api("/api/settings"); } catch (e) { console.error(e); }
  const modes = [["auto", "Авто"], ["gpu", "Видеокарта"], ["cpu", "Процессор"]];
  $("#modal").innerHTML = `
    <div class="modal-backdrop" data-close></div>
    <div class="modal-panel workbench settings-panel" role="dialog" aria-modal="true" aria-labelledby="settingsTitle">
      <div class="modal-head">
        <h3 id="settingsTitle">Настройки</h3>
        <button class="icon-btn" data-close aria-label="Закрыть">${ICONS.close}</button>
      </div>
      <div class="modal-body settings-body">
        <div class="form-card set-section">
          <h4>Кодирование клипов</h4>
          <div class="set-seg" id="setEncoder">
            ${modes.map(([k, label]) => `<button data-val="${k}" class="${conf.encoder === k ? "active" : ""}">${label}</button>`).join("")}
          </div>
          <div class="set-hint">
            Видеокарта ускоряет кодирование, когда доступен аппаратный кодировщик${conf.hw_available ? ` (${esc(conf.hw_available)})` : ""}.
            ${gpuListHint(conf.gpus)}
          </div>
          <label class="set-label" for="setGpuPref">На какой видеокарте считать</label>
          <div class="set-seg" id="setGpuPref">
            ${[["auto", "Авто"], ["integrated", "Встроенная"], ["discrete", "Дискретная"]]
              .map(([k, label]) => `<button data-val="${k}" class="${(conf.gpu_preference || "auto") === k ? "active" : ""}">${label}</button>`).join("")}
          </div>
          <div class="set-hint" id="setGpuHint">${gpuPreferenceHint(conf.gpu_preference || "auto")}</div>
        </div>
        <div class="form-card set-section power-section">
          <h4>Мощность</h4>
          <div class="power-row">
            <input type="range" id="setPower" min="0" max="100" step="5"
                   value="${Number(conf.power ?? 50)}" aria-label="Мощность обработки" />
            <output id="setPowerValue" class="power-value">${powerLabel(conf.power ?? 50)}</output>
          </div>
          <div class="power-scale"><span>Экономно</span><span>Баланс</span><span>Максимум</span></div>
          <div class="set-hint" id="setPowerHint">${powerHint(conf.limits)}</div>
          <div class="power-row cpu-row">
            <input type="range" id="setCpuLimit" min="25" max="100" step="5"
                   value="${Number(conf.cpu_limit ?? 100)}" aria-label="Потолок загрузки процессора" />
            <output id="setCpuLimitValue" class="power-value">${cpuLimitLabel(conf.cpu_limit ?? 100)}</output>
          </div>
          <div class="power-scale"><span>25%</span><span>50%</span><span>75%</span><span>100%</span></div>
          <div class="set-hint" id="setCpuLimitHint">${cpuLimitHint(conf.cpu_limit ?? 100, conf.cpu_cap)}</div>
        </div>
        <div class="form-card set-section ai-section">
          <h4>ИИ-помощник</h4>
          <div class="set-seg" id="setAiProvider">
            ${aiProviderButtons(conf.ai_provider || "deepseek", conf.ai && conf.ai.providers)}
          </div>
          <div class="set-hint" id="setAiProviderHint">${aiProviderHint(conf)}</div>
          <label class="set-label" for="setAiModel">Модель</label>
          <div class="set-row">
            <select id="setAiModel" class="set-select">
              <option value="${esc(conf.ai_model || "")}">${esc(conf.ai_model || "Загрузка…")}</option>
            </select>
            <button class="btn-ghost" type="button" id="setAiRefresh" title="Обновить список моделей">Обновить</button>
          </div>
          <div class="set-hint" id="setAiModelHint"></div>
          <label class="set-label" for="setAiKey">API-ключ</label>
          <input type="password" id="setAiKey" class="set-input" autocomplete="off" spellcheck="false"
                 placeholder="${conf.ai_key_set ? "ключ сохранён — оставьте пустым, чтобы не менять" : "вставьте ключ"}" />
          <div class="set-hint">
            ${conf.ai_key_set ? `Ключ сохранён${conf.ai && conf.ai.key_hint ? ` (${esc(conf.ai.key_hint)})` : ""}. ` : ""}
            ${conf.ai && conf.ai.key_url ? `<a href="${esc(conf.ai.key_url)}" target="_blank" rel="noopener">Получить ключ</a>. ` : ""}
            Запрос уходит на сервер провайдера только по кнопке «Совет ИИ».
          </div>
          <div class="set-row">
            <button class="btn-ghost" type="button" id="setLocalDetect">Найти локальный сервер</button>
            <span class="set-hint" id="setLocalInfo"></span>
          </div>
          <label class="toggle agent-toggle"><input type="checkbox" id="setAgentMode" ${conf.agent_mode ? "checked" : ""}/><span class="track"></span><span><b>Агент-режим</b> — выполняет задание по шагам, пока не доведёт до результата</span></label>
        </div>
        <div class="form-card set-section paths-section">
          <h4>Папки сохранения</h4>
          <label for="setDownloadDir">Скачанные видео</label>
          <div class="set-path">
            <input type="text" id="setDownloadDir" placeholder="Спросить при первом сохранении" value="${esc(conf.download_dir || "")}" />
            <button class="btn-ghost" type="button" id="setDownloadPick">Выбрать…</button>
          </div>
          <label for="setClipsDir">Готовые клипы</label>
          <div class="set-path">
            <input type="text" id="setClipsDir" placeholder="Загрузки/ViralCut" value="${esc(conf.clips_dir || "")}" />
            <button class="btn-ghost" type="button" id="setClipsPick">Выбрать…</button>
          </div>
          <label class="toggle"><input type="checkbox" id="setAskFolder" ${conf.ask_folder ? "checked" : ""}/><span class="track"></span><span>Спрашивать папку при каждом сохранении</span></label>
        </div>
        <div class="form-card set-section">
          <h4>Журнал приложения</h4>
          <div class="settings-log">
            <div class="set-hint">Показывает, на каком этапе произошла ошибка.</div>
            <button class="btn-ghost" type="button" id="setDiag">Разобрать журнал</button>
          </div>
          <pre id="setDiagOut" class="diag-out hidden"></pre>
        </div>
      </div>
      <div class="modal-foot">
        <button class="btn-ghost" data-close>Отмена</button>
        <button class="btn-primary" id="setSave">Сохранить</button>
      </div>
    </div>`;
  $("#modal").classList.remove("hidden");
  const diagBtn = $("#setDiag");
  if (diagBtn) diagBtn.addEventListener("click", async () => {
    const out = $("#setDiagOut");
    diagBtn.disabled = true;
    diagBtn.innerHTML = '<span class="spinner"></span> Читаю…';
    try {
      const data = await api("/api/diagnostics?tail=15");
      if (out) {
        out.textContent = data.report || "Пусто";
        out.classList.remove("hidden");
      }
    } catch (err) {
      toast(err.message, "err");
    } finally {
      diagBtn.disabled = false;
      diagBtn.textContent = "Разобрать журнал";
    }
  });
  const cpuInput = $("#setCpuLimit");
  if (cpuInput) {
    const syncCpu = () => {
      const value = Number(cpuInput.value);
      const label = $("#setCpuLimitValue");
      if (label) label.textContent = cpuLimitLabel(value);
      const hint = $("#setCpuLimitHint");
      if (hint) hint.textContent = cpuLimitHint(value, conf.cpu_cap);
    };
    cpuInput.addEventListener("input", syncCpu);
  }
  window.__aiProviders = (conf.ai && conf.ai.providers) || null;
  window.__aiProvider = conf.ai_provider || "deepseek";
  let aiProvider = conf.ai_provider || "deepseek";
  $$("#setAiProvider button").forEach((b) => b.addEventListener("click", () => {
    if (aiProvider === b.dataset.val) return;
    aiProvider = b.dataset.val;
    window.__aiProvider = aiProvider;
    $$("#setAiProvider button").forEach((x) => x.classList.toggle("active", x === b));
    const hint = $("#setAiProviderHint");
    if (hint) hint.textContent = aiProviderHint({ ...conf, ai_provider: aiProvider });
    const modelSelect = $("#setAiModel");
    if (modelSelect) modelSelect.innerHTML = `<option value="">Загрузка…</option>`;
    loadAiModels("");
  }));
  loadAiModels(conf.ai_model || "");
  $("#setAiModel")?.addEventListener("change", () => {
    const hint = $("#setAiModelHint");
    const option = $("#setAiModel")?.selectedOptions?.[0];
    if (hint && option) hint.textContent = `Выбрано: ${option.textContent}`;
  });
  $("#setAiRefresh")?.addEventListener("click", (ev) => {
    ev.preventDefault();
    loadAiModels($("#setAiModel")?.value || "", true);
  });

  let agentMode = Boolean(conf.agent_mode);
  const agentToggle = $("#setAgentMode");
  if (agentToggle) agentToggle.addEventListener("change", () => { agentMode = agentToggle.checked; });

  $("#setLocalDetect")?.addEventListener("click", async (ev) => {
    ev.preventDefault();
    const info = $("#setLocalInfo");
    if (info) info.textContent = "Ищу Ollama или LM Studio…";
    try {
      const found = await api("/api/ai/local");
      if (!info) return;
      if (found.available) {
        info.textContent = `Найдено: ${found.models.slice(0, 4).join(", ")}`;
        aiProvider = "local";
        window.__aiProvider = "local";
        $$("#setAiProvider button").forEach((x) => x.classList.toggle("active", x.dataset.val === "local"));
        const select = $("#setAiModel");
        if (select) {
          select.innerHTML = found.models.map((id) => `<option value="${esc(id)}">${esc(id)}</option>`).join("");
        }
      } else {
        info.textContent = "Локальный сервер не отвечает: запустите Ollama (11434) или LM Studio (1234).";
      }
    } catch (e) {
      if (info) info.textContent = "Не удалось проверить локальный сервер.";
    }
  });

  let gpuPreference = conf.gpu_preference || "auto";
  $$("#setGpuPref button").forEach((b) => b.addEventListener("click", () => {
    gpuPreference = b.dataset.val;
    $$("#setGpuPref button").forEach((x) => x.classList.toggle("active", x === b));
    const hint = $("#setGpuHint");
    if (hint) hint.textContent = gpuPreferenceHint(gpuPreference);
  }));

  const powerInput = $("#setPower");
  if (powerInput) {
    const syncPower = () => {
      const value = Number(powerInput.value);
      const label = $("#setPowerValue");
      if (label) label.textContent = powerLabel(value);
      const hint = $("#setPowerHint");
      if (hint) hint.textContent = powerHint(conf.limits) + (value > 0 ? "" : " Экономный режим: один рендер.");
    };
    powerInput.addEventListener("input", syncPower);
  }
  $("#setDownloadPick").addEventListener("click", () => chooseFolder("download"));
  $("#setClipsPick").addEventListener("click", () => chooseFolder("clips"));
  let encoder = conf.encoder || "auto";
  $$("#setEncoder button").forEach((b) => b.addEventListener("click", () => {
    encoder = b.dataset.val;
    $$("#setEncoder button").forEach((x) => x.classList.toggle("active", x === b));
  }));
  $("#setSave").addEventListener("click", async () => {
    const btn = $("#setSave");
    btn.disabled = true;
    try {
      const payload = {
        encoder,
        download_dir: $("#setDownloadDir").value.trim(),
        clips_dir: $("#setClipsDir").value.trim(),
        ask_folder: $("#setAskFolder").checked,
        power: Number($("#setPower").value),
        cpu_limit: Number($("#setCpuLimit").value),
        gpu_preference: gpuPreference,
        ai_provider: aiProvider,
        ai_model: $("#setAiModel") ? $("#setAiModel").value : "",
        agent_mode: agentMode,
      };
      // пустое поле = «не менять ключ», иначе сохранение стирало бы его
      const aiKey = ($("#setAiKey")?.value || "").trim();
      if (aiKey) payload.ai_key = aiKey;
      const saved = await api("/api/settings", { method: "POST", body: JSON.stringify(payload) });
      closeModal();
      if (saved.encoder_warning) toast(saved.encoder_warning, "err");
      else toast("Настройки сохранены");
      pollSystem();
    } catch (e) {
      toast(e.message, "err");
    } finally {
      btn.disabled = false;
    }
  });
}

function bindHud() {
  const head = $("#sysToggle");
  const card = $("#sysCard");
  const dock = $("#hudDock");
  if (!head || !card || !dock) return;
  const setCollapsed = (collapsed) => {
    card.classList.toggle("collapsed", collapsed);
    head.setAttribute("aria-expanded", String(!collapsed));
  };
  try {
    setCollapsed(localStorage.getItem("vcHudCollapsed") !== "0");
  } catch (_) {}

  // сохранённая позиция: пользователь мог перетащить панель
  const placeHud = (x, y) => {
    if (card.parentElement === dock) document.body.append(card);
    const r = card.getBoundingClientRect();
    const left = Math.min(Math.max(8, x), Math.max(8, window.innerWidth - r.width - 8));
    const top = Math.min(Math.max(8, y), Math.max(8, window.innerHeight - r.height - 8));
    card.style.left = `${left}px`;
    card.style.top = `${top}px`;
    card.style.right = "auto";
    card.style.bottom = "auto";
    return { left, top };
  };
  const saved = (() => {
    try { return JSON.parse(localStorage.getItem("vcHudPos") || "null"); } catch (_) { return null; }
  })();
  if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
    const pos = placeHud(saved.x, saved.y);
    try { localStorage.setItem("vcHudPos", JSON.stringify({ x: pos.left, y: pos.top })); } catch (_) {}
  }
  window.addEventListener("resize", () => {
    const stored = (() => {
      try { return JSON.parse(localStorage.getItem("vcHudPos") || "null"); } catch (_) { return null; }
    })();
    if (stored && Number.isFinite(stored.x)) placeHud(stored.x, stored.y);
  });

  let drag = null;
  head.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    const r = card.getBoundingClientRect();
    drag = { offX: e.clientX - r.left, offY: e.clientY - r.top, moved: false,
             startX: e.clientX, startY: e.clientY };
    card.classList.add("dragging");
    try { head.setPointerCapture(e.pointerId); } catch (_) {}
  });
  head.addEventListener("pointermove", (e) => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < 4) return;
    const undocking = card.parentElement === dock;
    drag.moved = true;
    placeHud(e.clientX - drag.offX, e.clientY - drag.offY);
    if (undocking) {
      try { head.setPointerCapture(e.pointerId); } catch (_) {}
    }
  });
  const finish = (e) => {
    if (!drag) return;
    const moved = drag.moved;
    drag = null;
    card.classList.remove("dragging");
    try { head.releasePointerCapture(e.pointerId); } catch (_) {}
    if (moved) {
      const r = card.getBoundingClientRect();
      try { localStorage.setItem("vcHudPos", JSON.stringify({ x: r.left, y: r.top })); } catch (_) {}
      return;
    }
    toggleHud();
  };
  const toggleHud = () => {
    setCollapsed(!card.classList.contains("collapsed"));
    try {
      localStorage.setItem("vcHudCollapsed", card.classList.contains("collapsed") ? "1" : "0");
    } catch (_) {}
  };
  head.addEventListener("pointerup", finish);
  head.addEventListener("pointercancel", finish);
  head.addEventListener("click", (e) => { if (!e.detail) toggleHud(); });
}

/* ---------------- Окно стримера (камера) ---------------- */

function manualClipHTML() {
  return `
    <div class="pip-card" id="manualCard">
      <div class="pip-head">
        <div>
          <div class="pip-title">Добавить по таймкоду</div>
          <div class="pip-sub">Свой момент, мимо алгоритма. Время в формате мм:сс или секунды.</div>
        </div>
      </div>
      <div class="pip-controls">
        <input type="text" id="mcStart" placeholder="00:00" style="width:90px;padding:8px 10px;border-radius:10px;border:1px solid var(--separator);background:var(--grouped-2);color:var(--text)" />
        <span>—</span>
        <input type="text" id="mcEnd" placeholder="00:45" style="width:90px;padding:8px 10px;border-radius:10px;border:1px solid var(--separator);background:var(--grouped-2);color:var(--text)" />
        <label class="toggle"><input type="checkbox" id="mcTrim" checked/><span class="track"></span><span>Подрезать тишину</span></label>
        <button class="btn-primary" id="mcAdd" type="button">Добавить клип</button>
      </div>
    </div>`;
}

function pipCardHTML(detail) {
  const project = detail.project;
  if (!project) return "";
  const conf = (project.options && project.options.pip) || {};
  const on = conf.enabled !== false;
  const pos = conf.pos || [0.72, 0.78];
  const corner = conf.cam_corner || "bottom-right";
  const corners = [["top-left", "↖"], ["top-right", "↗"], ["bottom-left", "↙"], ["bottom-right", "↘"]];
  const slots = [];
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      const x = col / 2;
      const y = row / 2;
      const active = Math.abs(pos[0] - x) < 0.04 && Math.abs(pos[1] - y) < 0.04;
      slots.push(`<button class="pip-slot ${active ? "active" : ""}" data-x="${x}" data-y="${y}" type="button" aria-label="окно ${col},${row}"></button>`);
    }
  }
  return `
    <div class="pip-card" id="pipCard">
      <div class="pip-head">
        <div>
          <div class="pip-title">Окно стримера</div>
          <div class="pip-sub">Главным остаётся рабочее поле, а камера стримера — отдельным окном. Выберите, где она в кадре и куда поставить окно.</div>
        </div>
        <label class="toggle"><input type="checkbox" id="pipToggle" ${on ? "checked" : ""}/><span class="track"></span></label>
      </div>
      <div class="pip-grid">
        <div class="pip-block">
          <div class="pip-label">Камера в кадре</div>
          <div class="pip-corners" id="pipCamCorner">
            ${corners.map(([key, icon]) => `<button class="pip-corner ${corner === key ? "active" : ""}" data-corner="${key}" type="button">${icon}</button>`).join("")}
          </div>
          <div class="pip-hint">В каком углу исходника сидит стример</div>
        </div>
        <div class="pip-block">
          <div class="pip-label">Окно на клипе</div>
          <div class="pip-slots" id="pipSlots">${slots.join("")}</div>
          <div class="pip-hint">Куда его поставить: края или по центру</div>
        </div>
        <div class="pip-block">
          <div class="pip-label">Размер окна</div>
          <input type="range" id="pipSize" min="16" max="42" value="${Math.round((conf.size || 0.28) * 100)}"/>
          <div class="pip-hint"><span id="pipSizeVal">${Math.round((conf.size || 0.28) * 100)}%</span> ширины клипа</div>
        </div>
      </div>
      <div class="pip-controls">
        <button class="btn-primary" id="pipApply" type="button">Применить</button>
        <button class="btn-ghost" id="pipRebuild" type="button">Пересобрать с окном</button>
      </div>
    </div>`;
}

async function initPip(detail) {
  const card = $("#pipCard");
  if (!card || !detail || !detail.project) return;
  const project = detail.project;
  let conf = (project.options && project.options.pip) || {};
  conf = {
    enabled: conf.enabled !== false,
    pos: conf.pos || [0.72, 0.78],
    cam_corner: conf.cam_corner || "bottom-right",
    size: conf.size || 0.28,
    radius: conf.radius || 20,
  };

  async function savePip() {
    try {
      await api(`/api/projects/${project.id}/pip`, {
        method: "POST",
        body: JSON.stringify({
          enabled: conf.enabled,
          pos: conf.pos,
          cam_corner: conf.cam_corner,
          size: conf.size,
          radius: conf.radius,
        }),
      });
    } catch (e) { console.error("pip save", e); }
  }

  $("#pipToggle").checked = conf.enabled;
  $("#pipToggle").addEventListener("change", () => { conf.enabled = $("#pipToggle").checked; savePip(); });

  $("#pipCamCorner").addEventListener("click", (e) => {
    const btn = e.target.closest(".pip-corner");
    if (!btn) return;
    conf.cam_corner = btn.dataset.corner;
    $$("#pipCamCorner .pip-corner").forEach((b) => b.classList.toggle("active", b === btn));
    savePip();
  });

  $("#pipSlots").addEventListener("click", (e) => {
    const btn = e.target.closest(".pip-slot");
    if (!btn) return;
    conf.pos = [Number(btn.dataset.x), Number(btn.dataset.y)];
    $$("#pipSlots .pip-slot").forEach((b) => b.classList.toggle("active", b === btn));
    savePip();
  });

  $("#pipSize").addEventListener("input", (e) => {
    conf.size = Number(e.target.value) / 100;
    $("#pipSizeVal").textContent = `${e.target.value}%`;
  });
  $("#pipSize").addEventListener("change", savePip);

  $("#pipApply").addEventListener("click", async () => { await savePip(); toast("Окно сохранено"); });
  $("#pipRebuild").addEventListener("click", async () => {
    await savePip();
    try {
      const res = await api(`/api/projects/${project.id}/pip/apply`, { method: "POST", body: JSON.stringify({}) });
      toast(`Пересобираю клипов: ${res.clips}`);
      poll();
    } catch (e) { toast(e.message, "err"); }
  });
}

function bindUpdateCard() {
  const card = $("#updateCard");
  if (!card) return;
  const hide = $("#updateHide");
  if (hide) {
    hide.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const title = $("#updateTitle").textContent || "";
      const version = title.replace(/^[^\d]*/, "").trim();
      if (version) localStorage.setItem("vcUpdateDismissed", version);
      card.hidden = true;
    });
  }
}

window.addEventListener("hashchange", () => {
  const id = location.hash.replace("#", "");
  if (id && id !== state.current) {
    openProject(id);
  } else if (!id && state.current) {
    state.current = null;
    state.detail = null;
    state.mainKey = "";
    clearTimeout(state.pollTimer);
    renderMain(true);
    renderSidebar();
  }
});

/* ---------------- Надёжный старт ---------------- */

function showFatal(message, details) {
  const main = $("#main");
  if (!main) return;
  main.innerHTML = `
    <div class="fatal-box">
      <div class="fatal-title">Интерфейс не загрузился</div>
      <p class="fatal-text">${esc(message)}</p>
      ${details ? `<pre class="fatal-details">${esc(details)}</pre>` : ""}
      <div class="fatal-actions">
        <button class="btn-primary" id="fatalReload">Перезагрузить</button>
        <button class="btn-ghost" id="fatalCopy">Скопировать ошибку</button>
      </div>
      <p class="fatal-hint">Если не помогает — закройте приложение и откройте заново. Файл лога: в папке данных ViralCut, app.log.</p>
    </div>`;
  const reload = $("#fatalReload");
  if (reload) reload.addEventListener("click", () => location.reload());
  const copy = $("#fatalCopy");
  if (copy) copy.addEventListener("click", () => {
    const text = `${message}\n${details || ""}`;
    try { navigator.clipboard.writeText(text); toast("Ошибка скопирована"); }
    catch (_) { toast("Не удалось скопировать", "err"); }
  });
}

window.addEventListener("error", (event) => {
  if (state.bootDone) return;
  showFatal("Ошибка в скрипте приложения", String(event.message || event.error || ""));
});
window.addEventListener("unhandledrejection", (event) => {
  if (state.bootDone) return;
  showFatal("Не удалось загрузить данные", String((event.reason && event.reason.message) || event.reason || ""));
});

async function withRetry(fn, tries = 4, delay = 500) {
  let lastError = null;
  for (let i = 0; i < tries; i += 1) {
    try { return await fn(); } catch (err) { lastError = err; await new Promise((r) => setTimeout(r, delay)); }
  }
  throw lastError;
}

(async function boot() {
  // каждый шаг изолирован: падение одного не должно оставлять пустой экран
  const watchdog = setTimeout(() => {
    if (!state.bootDone) showFatal("Интерфейс не загрузился за 12 секунд",
      "Сервер мог не ответить. Проверьте, что не блокирует антивирус/файрвол.");
  }, 12000);

  try { bindUpdateCard(); } catch (e) { console.error(e); }
  try { $("#settingsBtn")?.addEventListener("click", openSettings); } catch (e) { console.error(e); }
  try {
    $("#helpBtn")?.addEventListener("click", () => (ASSISTANT.open ? closeAssistant() : openAssistant()));
  } catch (e) { console.error(e); }
  try { bindHud(); } catch (e) { console.error(e); }
  try { pollSystem(); setInterval(pollSystem, 2000); } catch (e) { console.error(e); }
  try { checkUpdates(); setInterval(checkUpdates, 30 * 60 * 1000); } catch (e) { console.error(e); }

  try {
    await withRetry(() => checkHealth(), 5, 700);
  } catch (e) {
    console.error(e);
  }

  try { await loadFontCatalog(); } catch (e) { console.error(e); }
  try { await loadAiStatus(); } catch (e) { console.error(e); }
  try {
    // первый запуск: помощник сам рассказывает, что делать
    if (localStorage.getItem("vcAssistantSeen") !== "1") {
      setTimeout(() => openAssistant(true), 1200);
    }
  } catch (e) { console.error(e); }

  try {
    await withRetry(() => loadProjects(), 4, 600);
  } catch (e) {
    clearTimeout(watchdog);
    showFatal("Не удалось получить список проектов", String((e && e.message) || e));
    return;
  }

  state.bootDone = true;
  clearTimeout(watchdog);

  try {
    const hash = location.hash.replace("#", "");
    if (hash && state.projects.some((p) => p.id === hash)) {
      openProject(hash);
    } else {
      renderMain(true);
    }
  } catch (e) {
    console.error(e);
    showFatal("Не удалось отрисовать экран", String((e && e.stack) || e));
  }
  setInterval(checkHealth, 20000);
})();
