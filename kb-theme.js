/* kb-theme.js — 介面風格(主題)與閱讀舒適設定:全站共用,放在 <head> 最前面載入,頁面畫出來之前就套好(不閃一下)。
 * 風格: classic 還原本設計(預設) / 只換顏色: dawn 晨光 / night 夜讀 / paper 紙筆記 / vivid 活力 / forest 森林 / contrast 高對比 / soft 柔灰 / quiet 安靜
 *       呈現風格(連字型、形狀、質感一起換): mini 簡約 / indus 工業 / lab 科學 / kids 童趣 / book 書卷 / glass 霧面 / auto 跟隨裝置
 *   auto = 依手機或平板的系統設定: 要求「提高對比」→ 高對比; 深色模式 → 夜讀; 其他 → 還原本設計。
 * 閱讀舒適(跟風格分開、可以疊加): 字級(標準/大/特大)、粗體文字、行距(標準/寬鬆)、減少動畫、暖色護眼(關/淡/中/濃)、線型標記(關係線除了顏色,再加上不同的線型,不單靠顏色區分)。
 *   減少動畫沒有選過時, 會跟著裝置的「減少動態」設定。
 * 偏好存在使用者自己的瀏覽器(localStorage: kb_theme_v1 風格、kb_comfort_v1 閱讀舒適)。
 * 用法: KBTheme.set('night') / KBTheme.get()(實際使用中的風格) / KBTheme.getPref()(使用者選的, 可能是 auto) / KBTheme.palette() / KBTheme.ink(亮色, 深色)
 *       KBTheme.setComfort('size','lg') / KBTheme.comfort() / KBTheme.reduceMotion()
 *       KBTheme.menuHTML() 回傳設定面板的 HTML, KBTheme.wire(rootEl) 綁定按鈕。
 * 事件: 切換風格時在 window 觸發 'kbtheme'(detail.theme); 改閱讀舒適時觸發 'kbcomfort'。 */
(function (g) {
  'use strict';
  var d = g.document; if (!d || g.KBTheme) return;
  var KEY = 'kb_theme_v1', CKEY = 'kb_comfort_v1';
  var LIST = [
    { id: 'classic', label: '還原本設計', note: '回到最原本的樣子', sw: ['#f8fafc', '#4f46e5', '#0f172a'] },
    { id: 'dawn', label: '晨光', note: '柔和明亮', sw: ['#f4f7f5', '#1f7a70', '#22313a'] },
    { id: 'night', label: '夜讀', note: '深色、不刺眼', sw: ['#14181f', '#8b9cf5', '#e6e9ee'], dark: true },
    { id: 'paper', label: '紙筆記', note: '像紙和墨水一樣溫暖', sw: ['#fbf6ea', '#2f5d8a', '#3b2f25'] },
    { id: 'vivid', label: '活力', note: '明亮、有精神', sw: ['#f2f8ff', '#d9481f', '#1f2a44'] },
    { id: 'forest', label: '森林', note: '深綠色、護眼', sw: ['#131c17', '#7ddc9a', '#e4ede7'], dark: true },
    { id: 'contrast', label: '高對比', note: '黑底亮字、最清楚', sw: ['#000000', '#ffd400', '#ffffff'], dark: true },
    { id: 'soft', label: '柔灰', note: '灰色底、不刺眼', sw: ['#ecedee', '#4d6f8f', '#2f3438'] },
    { id: 'quiet', label: '安靜', note: '低刺激、長時間閱讀', sw: ['#efece6', '#5f7f6e', '#4a4843'] },
    /* 呈現風格: 不只換顏色, 連字型、轉角、邊線、陰影、背景質感一起換(版型在 theme_styles.js) */
    { id: 'mini', label: '簡約', note: '少而輕、留白多、細線', sw: ['#f7f7f7', '#424757', '#2b2d31'], style: true },
    { id: 'indus', label: '工業', note: '鋼鐵灰、警示黃、直角粗框', sw: ['#272b2f', '#f2b705', '#e9eaeb'], dark: true, style: true },
    { id: 'lab', label: '科學', note: '方格紙、青藍、等寬數字', sw: ['#f5f8f9', '#186581', '#263136'], style: true },
    { id: 'kids', label: '童趣', note: '大圓角、貼紙感、立體按鈕', sw: ['#f6f2fc', '#611ab2', '#2a213b'], style: true },
    { id: 'book', label: '書卷', note: '宋體字、雙線框、象牙白', sw: ['#faf8f4', '#6a202a', '#3c3220'], style: true },
    { id: 'glass', label: '霧面', note: '毛玻璃、柔和漸層、大圓角', sw: ['#e4e6ff', '#1f4a94', '#20273c'], style: true },
    { id: 'auto', label: '跟隨裝置', note: '依手機或平板的設定自動換', sw: ['#f8fafc', '#4f46e5', '#14181f'], auto: true }
  ];
  /* 圖表、關係圖用的顏色(各風格一組)。classic 維持原本寫死的顏色, 所以回傳 null 代表「照舊」。 */
  var PAL = {
    classic: null,
    dawn: { text: '#22313a', muted: '#5b6b73', grid: '#dfe7e3', surface: '#ffffff', page: '#f4f7f5', accent: '#1f7a70', accentSoft: '#d5eeea' },
    night: { text: '#e6e9ee', muted: '#a4adba', grid: '#323a47', surface: '#1c222b', page: '#14181f', accent: '#8b9cf5', accentSoft: '#2a3350' },
    paper: { text: '#3b2f25', muted: '#7a6a58', grid: '#e8dcc4', surface: '#fffdf7', page: '#fbf6ea', accent: '#2f5d8a', accentSoft: '#dde7f2' },
    vivid: { text: '#1f2a44', muted: '#5a6785', grid: '#dbe7f5', surface: '#ffffff', page: '#f2f8ff', accent: '#d9481f', accentSoft: '#ffe3da' },
    forest: { text: '#e4ede7', muted: '#a3b3a8', grid: '#2c3a32', surface: '#1a2620', page: '#131c17', accent: '#7ddc9a', accentSoft: '#244634' },
    contrast: { text: '#ffffff', muted: '#d9d9d9', grid: '#6b6b6b', surface: '#0a0a0a', page: '#000000', accent: '#ffd400', accentSoft: '#2b2500' },
    soft: { text: '#2f3438', muted: '#5d656b', grid: '#d6d9db', surface: '#f7f7f6', page: '#ecedee', accent: '#4d6f8f', accentSoft: '#dbe4ec' },
    quiet: { text: '#4a4843', muted: '#78746b', grid: '#dedad2', surface: '#f7f5f0', page: '#efece6', accent: '#5f7f6e', accentSoft: '#dde7e0' },
    mini: { text: '#2b2d31', muted: '#6b6e75', grid: '#e2e3e4', surface: '#ffffff', page: '#f7f7f7', accent: '#424757', accentSoft: '#e6e8ee' },
    indus: { text: '#e9eaeb', muted: '#a9adb1', grid: '#393d40', surface: '#212426', page: '#272b2f', accent: '#f2b705', accentSoft: '#3a3320' },
    lab: { text: '#263136', muted: '#5b6a71', grid: '#dde5e9', surface: '#ffffff', page: '#f5f8f9', accent: '#186581', accentSoft: '#d6eaf2' },
    kids: { text: '#2a213b', muted: '#6a5f82', grid: '#dfd2f4', surface: '#ffffff', page: '#f6f2fc', accent: '#611ab2', accentSoft: '#e9defc' },
    book: { text: '#3c3220', muted: '#7a6c52', grid: '#eee6d8', surface: '#fffdf8', page: '#faf8f4', accent: '#6a202a', accentSoft: '#f1dede' },
    glass: { text: '#20273c', muted: '#586079', grid: '#d5dcf1', surface: '#ffffff', page: '#e4e6ff', accent: '#1f4a94', accentSoft: '#dbe6fb' }
  };
  var CDEF = { size: 'std', bold: 0, line: 'std', motion: null, warm: 0, cue: 0 };   // motion: null = 跟著裝置

  function find(id) { for (var i = 0; i < LIST.length; i++) if (LIST[i].id === id) return LIST[i]; return null; }
  function valid(id) { return !!find(id); }
  function mq(q) { try { return g.matchMedia ? g.matchMedia(q) : null; } catch (e) { return null; } }
  var mqDark = mq('(prefers-color-scheme: dark)'), mqContrast = mq('(prefers-contrast: more)'), mqMotion = mq('(prefers-reduced-motion: reduce)');
  function read() { try { var v = g.localStorage.getItem(KEY); if (valid(v)) return v; } catch (e) {} return 'classic'; }
  function resolve(p) { if (p !== 'auto') return p; if (mqContrast && mqContrast.matches) return 'contrast'; if (mqDark && mqDark.matches) return 'night'; return 'classic'; }
  function pageName() {
    var p = decodeURIComponent((g.location && g.location.pathname) || '').toLowerCase();
    if (/analytics-teacher/.test(p)) return 'teacher';
    if (/analytics-student/.test(p)) return 'student';
    if (/knowledge building forum|forum/.test(p)) return 'forum';
    if (/asra/.test(p)) return 'asra';
    if (/setup/.test(p)) return 'setup';
    if (/index|\/$|^$/.test(p)) return 'home';
    return 'other';
  }
  function readC() {
    var c = {}, k; for (k in CDEF) c[k] = CDEF[k];
    try { var o = JSON.parse(g.localStorage.getItem(CKEY) || 'null'); if (o && typeof o === 'object') { if (o.size === 'lg' || o.size === 'xl') c.size = o.size; if (o.bold === 1) c.bold = 1; if (o.line === 'loose') c.line = 'loose'; if (o.motion === 1 || o.motion === 0) c.motion = o.motion; if (o.warm >= 1 && o.warm <= 3) c.warm = o.warm | 0; if (o.cue === 1) c.cue = 1; } } catch (e) {}
    return c;
  }
  var pref = read(), cur = resolve(pref), comfort = readC();
  var VER = 'p5-1';   // 樣式表改版時改這個字, 避免瀏覽器用到舊的快取
  function reduced() { return comfort.motion === 1 ? true : comfort.motion === 0 ? false : !!(mqMotion && mqMotion.matches); }
  function comfortOn() { return comfort.size !== 'std' || comfort.bold || comfort.line !== 'std' || comfort.warm || comfort.cue || reduced(); }

  /* 只下載需要的樣式表(沒選風格、沒調閱讀舒適的人不下載)。第一次載入頁面時用 document.write 讓它擋住畫面、不閃一下; 之後切換時再動態加入。 */
  function ensureLink(id, href, early) {
    if (d.getElementById(id)) return;
    if (early) { try { d.write('<link rel="stylesheet" id="' + id + '" href="' + href + '">'); return; } catch (e) {} }
    var l = d.createElement('link'); l.rel = 'stylesheet'; l.id = id; l.href = href; (d.head || d.documentElement).appendChild(l);
  }
  function ensureCss(id, early) { if (id !== 'classic') ensureLink('kb-theme-css-' + id, 'kb-theme-' + id + '.css?v=' + VER, early); }
  function ensureComfortCss(early) { if (comfortOn()) ensureLink('kb-comfort-css', 'kb-comfort.css?v=' + VER, early); }
  var early0 = d.readyState === 'loading';
  ensureCss(cur, early0); ensureComfortCss(early0);

  function isDark() { var t = find(cur); return !!(t && t.dark); }
  function setAttr(h, name, v) { if (v == null || v === false) h.removeAttribute(name); else h.setAttribute(name, v); }
  function applyComfort() {
    var h = d.documentElement; ensureComfortCss(false);
    setAttr(h, 'data-size', comfort.size === 'std' ? null : comfort.size);
    setAttr(h, 'data-bold', comfort.bold ? '1' : null);
    setAttr(h, 'data-line', comfort.line === 'std' ? null : comfort.line);
    setAttr(h, 'data-motion', reduced() ? 'reduce' : null);
    setAttr(h, 'data-warm', comfort.warm ? String(comfort.warm) : null);
    setAttr(h, 'data-cue', comfort.cue ? '1' : null);
  }
  function apply() {
    cur = resolve(pref);
    ensureCss(cur, false);
    var h = d.documentElement;
    if (cur === 'classic') { h.removeAttribute('data-theme'); h.style.colorScheme = ''; } else { h.setAttribute('data-theme', cur); h.style.colorScheme = isDark() ? 'dark' : 'light'; }
    h.setAttribute('data-page', pageName());
    try {   // 手機網址列顏色
      var m = d.querySelector('meta[name="theme-color"]');
      if (cur === 'classic') { if (m && m.getAttribute('data-kbtheme')) m.parentNode.removeChild(m); }
      else { if (!m) { m = d.createElement('meta'); m.setAttribute('name', 'theme-color'); m.setAttribute('data-kbtheme', '1'); (d.head || h).appendChild(m); } m.setAttribute('content', PAL[cur].page); }
    } catch (e) {}
    applyComfort();
    syncChartDefaults();
    markButtons();
  }
  function syncChartDefaults() {
    try {
      var C = g.Chart; if (!C || !C.defaults) return;
      if (!C.__kbThemeBase) C.__kbThemeBase = { color: C.defaults.color, borderColor: C.defaults.borderColor };
      var p = PAL[cur];
      C.defaults.color = p ? p.muted : C.__kbThemeBase.color;
      C.defaults.borderColor = p ? p.grid : C.__kbThemeBase.borderColor;
    } catch (e) {}
  }
  /* 圖表、關係圖是畫在畫布上的(顏色在畫的時候就決定了), 換風格後要重畫才會換色。
   * 分析頁(老師、學生)換完風格會重新載入一次; 論壇與首頁沒有這種畫布, 直接換。 */
  var REPAINT_PAGES = { teacher: 1, student: 1 };
  function afterChange(prev, opts) {
    try { g.dispatchEvent(new g.CustomEvent('kbtheme', { detail: { theme: cur, pref: pref } })); } catch (e) {}
    if (cur !== prev && REPAINT_PAGES[pageName()] && !(opts && opts.noReload)) { setTimeout(function () { try { g.location.reload(); } catch (e) {} }, 350); }
  }
  function set(id, opts) {
    if (!valid(id)) return;
    var prev = cur; pref = id;
    try { g.localStorage.setItem(KEY, id); } catch (e) {}
    apply(); afterChange(prev, opts);
  }
  function saveC() { try { g.localStorage.setItem(CKEY, JSON.stringify(comfort)); } catch (e) {} }
  function setComfort(key, val) {
    if (!(key in CDEF)) return;
    if (key === 'bold' || key === 'cue') val = val ? 1 : 0;
    if (key === 'warm') val = Math.max(0, Math.min(3, val | 0));
    if (key === 'size' && val !== 'lg' && val !== 'xl') val = 'std';
    if (key === 'line' && val !== 'loose') val = 'std';
    if (key === 'motion') val = val === 1 || val === 0 ? val : null;
    comfort[key] = val; saveC(); applyComfort(); markButtons();
    try { g.dispatchEvent(new g.CustomEvent('kbcomfort', { detail: { key: key, value: val, reduceMotion: reduced() } })); } catch (e) {}
  }
  function comfortVal(key) { return key === 'motion' ? (reduced() ? '1' : '0') : String(comfort[key]); }
  function markButtons() {
    var bs = d.querySelectorAll ? d.querySelectorAll('[data-kbtheme],[data-kbc]') : [], i, on;
    for (i = 0; i < bs.length; i++) {
      if (bs[i].hasAttribute('data-kbtheme')) on = bs[i].getAttribute('data-kbtheme') === pref;
      else on = comfortVal(bs[i].getAttribute('data-kbc')) === bs[i].getAttribute('data-v');
      bs[i].setAttribute('aria-pressed', on ? 'true' : 'false'); bs[i].classList[on ? 'add' : 'remove']('on');
    }
  }
  function seg(key, label, opts) {
    var h = '<div class="kbcf-r"><span class="kbcf-l">' + label + '</span><div class="kbcf-seg" role="group" aria-label="' + label + '">';
    opts.forEach(function (o) { var on = comfortVal(key) === o[0]; h += '<button type="button" class="kbcf-b' + (on ? ' on' : '') + '" data-kbc="' + key + '" data-v="' + o[0] + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + o[1] + '</button>'; });
    return h + '</div></div>';
  }
  function menuHTML() {
    function btn(t) {
      return '<button type="button" class="kbth-btn' + (t.id === pref ? ' on' : '') + '" data-kbtheme="' + t.id + '" aria-pressed="' + (t.id === pref ? 'true' : 'false') + '" title="' + t.note + '">' +
        '<span class="kbth-sw"><i style="background:' + t.sw[0] + '"></i><i style="background:' + t.sw[1] + '"></i><i style="background:' + t.sw[2] + '"></i></span><span class="kbth-t">' + t.label + '</span></button>';
    }
    function grp(title, fn) { var r = '', n = 0; LIST.forEach(function (t) { if (fn(t)) { r += btn(t); n++; } }); return n ? '<div class="kbth-sub">' + title + '</div><div class="kbth-row">' + r + '</div>' : ''; }
    var h = '<div class="kbth-box" role="group" aria-label="介面風格"><div class="kbth-h"><i class="fa-solid fa-palette"></i>介面風格</div>';
    h += '<div class="kbth-row kbth-row1">' + btn(find('classic')) + '</div>';
    h += grp('呈現風格(連字型與形狀一起換)', function (t) { return t.style; });
    h += grp('只換顏色', function (t) { return t.id !== 'classic' && !t.style && !t.auto; });
    h += '<div class="kbth-row kbth-row1">' + btn(find('auto')) + '</div>';
    h += '</div><div class="kbth-box kbcf-box" role="group" aria-label="閱讀舒適"><div class="kbth-h"><i class="fa-solid fa-book-open-reader"></i>閱讀舒適</div>';
    h += seg('size', '字級', [['std', '標準'], ['lg', '大'], ['xl', '特大']]);
    h += seg('bold', '粗體文字', [['0', '一般'], ['1', '加粗']]);
    h += seg('line', '行距', [['std', '標準'], ['loose', '寬鬆']]);
    h += seg('motion', '動畫', [['0', '一般'], ['1', '減少']]);
    h += seg('warm', '暖色護眼', [['0', '關'], ['1', '淡'], ['2', '中'], ['3', '濃']]);
    h += seg('cue', '線型標記', [['0', '一般'], ['1', '加上']]);
    return h + '</div>';
  }
  function wire(root) {
    if (!root || !root.querySelectorAll) return;
    var bs = root.querySelectorAll('[data-kbtheme]'), i;
    for (i = 0; i < bs.length; i++) (function (b) { b.onclick = function (e) { e.stopPropagation(); set(b.getAttribute('data-kbtheme')); }; })(bs[i]);
    var cs = root.querySelectorAll('[data-kbc]');
    for (i = 0; i < cs.length; i++) (function (b) {
      b.onclick = function (e) {
        e.stopPropagation(); var k = b.getAttribute('data-kbc'), v = b.getAttribute('data-v');
        setComfort(k, (k === 'bold' || k === 'cue') ? (v === '1' ? 1 : 0) : k === 'warm' ? +v : k === 'motion' ? (v === '1' ? 1 : 0) : v);
      };
    })(cs[i]);
  }
  /* 沒有使用者選單的畫面(例如還沒登入的首頁)用的小按鈕: 點一下展開設定面板 */
  function mountFloating(host) {
    if (d.getElementById('kbth-float')) return;
    var w = d.createElement('div'); w.id = 'kbth-float'; w.className = 'kbth-float';
    w.innerHTML = '<button type="button" class="kbth-fab" aria-haspopup="true" aria-expanded="false" title="介面風格與閱讀舒適"><i class="fa-solid fa-palette"></i><span>風格</span></button><div class="kbth-pop" hidden>' + menuHTML() + '</div>';
    (host || d.body).appendChild(w);
    var fab = w.querySelector('.kbth-fab'), pop = w.querySelector('.kbth-pop');
    fab.onclick = function (e) { e.stopPropagation(); var open = pop.hidden; pop.hidden = !open; fab.setAttribute('aria-expanded', open ? 'true' : 'false'); };
    d.addEventListener('click', function (e) { if (!w.contains(e.target)) { pop.hidden = true; fab.setAttribute('aria-expanded', 'false'); } });
    wire(w);
  }
  /* 放在頁面頂端(使用者頭像旁)的「風格」圖示鈕: 每個頁面、登入前後位置都一樣, 點一下展開同一份設定面板。
     面板掛在 body、用固定位置, 不會被導覽列的裁切或捲動吃掉。 */
  function mountButton(host, opts) {
    if (!host || !d.createElement) return null;
    opts = opts || {};
    var old = host.querySelector('.kbth-nav'); if (old) return old;
    var b = d.createElement('button'); b.type = 'button';
    b.className = 'kbth-nav' + (opts.cls ? ' ' + opts.cls : '');
    b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-label', '介面風格與閱讀舒適'); b.title = '介面風格與閱讀舒適';
    b.innerHTML = '<i class="fa-solid fa-palette" aria-hidden="true"></i>';
    if (opts.before && opts.before.parentNode === host) host.insertBefore(b, opts.before); else host.appendChild(b);
    var pop = null;
    function place() {
      if (!pop) return;
      var r = b.getBoundingClientRect(), vw = g.innerWidth || 360, vh = g.innerHeight || 640;
      pop.style.top = Math.round(r.bottom + 8) + 'px';
      pop.style.right = Math.max(8, Math.round(vw - r.right)) + 'px';
      pop.style.maxHeight = Math.max(200, vh - r.bottom - 20) + 'px';
    }
    function close() { if (!pop) return; if (pop.parentNode) pop.parentNode.removeChild(pop); pop = null; b.setAttribute('aria-expanded', 'false'); }
    b.onclick = function (e) {
      e.stopPropagation();
      if (pop) { close(); return; }
      pop = d.createElement('div'); pop.className = 'kbth-pop kbth-fx'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', '介面風格與閱讀舒適');
      pop.innerHTML = menuHTML(); d.body.appendChild(pop); wire(pop); place();
      b.setAttribute('aria-expanded', 'true');
    };
    d.addEventListener('click', function (e) { if (pop && !pop.contains(e.target) && !b.contains(e.target)) close(); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pop) { close(); b.focus(); } });
    g.addEventListener('resize', place);
    var fl = d.getElementById('kbth-float'); if (fl && fl.parentNode) fl.parentNode.removeChild(fl);   // 有了頂端按鈕就不需要右下角的備用鈕
    return b;
  }
  apply();
  g.addEventListener('storage', function (e) { if (e.key === KEY) { var prev = cur; pref = read(); apply(); afterChange(prev); } else if (e.key === CKEY) { comfort = readC(); applyComfort(); markButtons(); } });
  function onDevice() { var prev = cur; if (pref === 'auto') { apply(); afterChange(prev); } if (comfort.motion == null) { applyComfort(); markButtons(); } }
  [mqDark, mqContrast, mqMotion].forEach(function (m) { if (m) { if (m.addEventListener) m.addEventListener('change', onDevice); else if (m.addListener) m.addListener(onDevice); } });
  d.addEventListener('DOMContentLoaded', function () { syncChartDefaults(); markButtons(); });
  g.addEventListener('load', syncChartDefaults);
  /* 保險: 任何頁面只要沒有使用者選單(例如還沒登入)又沒有浮動小按鈕, 就補上浮動小按鈕, 讓每一頁都能隨時換風格 */
  g.addEventListener('load', function () { setTimeout(function () { try { if (!d.querySelector('.kbth-nav,#kbth-float') && d.body) mountFloating(); } catch (e) {} }, 900); });
  g.KBTheme = {
    ink: function (light, night) { return isDark() ? night : light; }, isDark: isDark, list: LIST,
    get: function () { return cur; }, getPref: function () { return pref; }, set: set, palette: function () { return PAL[cur]; },
    comfort: function () { var c = {}, k; for (k in comfort) c[k] = comfort[k]; return c; }, setComfort: setComfort, reduceMotion: reduced,
    menuHTML: menuHTML, wire: wire, mountFloating: mountFloating, mountButton: mountButton, page: pageName
  };
})(typeof window !== 'undefined' ? window : globalThis);
