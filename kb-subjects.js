/* kb-subjects.js — 論壇第一頁的「班級 → 科目 → 討論區」(測試版)
 * 老師用點選建立班級(階段/年級/科別/班別)與科目;學生只看到自己班有討論區的科目。
 * 資料:班級 { level, grade, dept, label, subjects:[{n,i,c}] };討論區 topic.subject = 科目名稱(沒有 = 未分類)。
 * 我的科目庫 / 自訂科別存在 settings(subjectLib、deptLists)。不動登入、帳號與雲端規則。
 * 畫面只用論壇本來就有的 Tailwind 色名,所以會跟著「介面風格」一起換。 */
(function (g) {
  'use strict';
  var LV = ['國小', '國中', '高中', '高職'];
  var GR = { '國小': ['一年', '二年', '三年', '四年', '五年', '六年'], '國中': ['七年', '八年', '九年'], '高中': ['高一', '高二', '高三'], '高職': ['高一', '高二', '高三'] };
  var DEPT0 = { '高中': ['普通科', '資訊科', '電子科'], '高職': ['資訊科', '電子科', '機械科', '商業經營科'] };
  var STEM = '甲乙丙丁戊己庚辛壬癸'.split('');
  var PRE = { '國小': ['國語', '數學', '自然科學', '社會', '英語'], '國中': ['國文', '數學', '自然科學', '社會', '英語'], '高中': ['國文', '英文', '數學', '物理', '化學', '生物', '歷史', '地理', '公民'], '高職': ['國文', '英文', '數學', '專業科目'] };
  var DSUB = { '資訊科': ['程式設計', '資料庫', '網路概論'], '電子科': ['電子學', '電路學', '數位邏輯'], '機械科': ['機械製圖', '機械原理'], '商業經營科': ['會計', '行銷'] };
  var DEF = { '國小': ['國語', '自然科學', '社會'], '國中': ['國文', '自然科學', '社會'], '高中': ['國文', '英文', '數學'], '高職': ['國文', '英文', '數學'] };
  var ICON = { '國語': 'book', '國文': 'book', '英語': 'language', '英文': 'language', '數學': 'calculator', '自然科學': 'flask', '物理': 'atom', '化學': 'flask', '生物': 'leaf', '社會': 'earth-asia', '歷史': 'landmark', '地理': 'map', '公民': 'people-group', '程式設計': 'code', '資料庫': 'database', '網路概論': 'network-wired', '電子學': 'microchip', '電路學': 'bolt', '數位邏輯': 'microchip', '機械製圖': 'ruler-combined', '機械原理': 'gears', '會計': 'receipt', '行銷': 'bullhorn', '專業科目': 'toolbox' };
  var COLOF = { '國語': 'rose', '國文': 'rose', '自然科學': 'emerald', '物理': 'emerald', '化學': 'emerald', '生物': 'emerald', '社會': 'amber', '歷史': 'amber', '地理': 'amber', '公民': 'amber', '數學': 'indigo', '英語': 'violet', '英文': 'violet', '程式設計': 'indigo', '資料庫': 'indigo', '網路概論': 'indigo', '電子學': 'violet', '電路學': 'violet', '數位邏輯': 'violet' };
  var PICK = ['book-open', 'flask', 'earth-asia', 'calculator', 'music', 'palette', 'futbol', 'leaf', 'code', 'bolt', 'star', 'heart'];
  var COLORS = ['slate', 'indigo', 'emerald', 'amber', 'rose', 'violet'];
  // 每個色名寫成完整字串(風格產生器掃描檔案時才找得到)
  var CLS = { slate: 'bg-slate-100 text-slate-600', indigo: 'bg-indigo-100 text-indigo-700', emerald: 'bg-emerald-100 text-emerald-700', amber: 'bg-amber-100 text-amber-700', rose: 'bg-rose-100 text-rose-700', violet: 'bg-violet-100 text-violet-700' };
  var UNSORTED = '未分類';

  var S = { cr: null, add: null, msg: '', focus: '', menu: false, q: '', manage: false, mgErr: '' };
  var CH_OFF = 'px-3 py-2 md:py-1.5 rounded-lg text-sm border bg-white text-slate-600 border-slate-300 hover:bg-slate-50 transition';
  var CH_ON = 'px-3 py-2 md:py-1.5 rounded-lg text-sm border bg-indigo-50 text-indigo-700 border-indigo-200 font-bold transition';
  var CH_DASH = 'px-3 py-2 md:py-1.5 rounded-lg text-sm border border-dashed border-slate-300 bg-white text-slate-500 hover:bg-slate-50 transition';
  var CH_DONE = 'px-3 py-2 md:py-1.5 rounded-lg text-sm border border-slate-200 bg-slate-50 text-slate-500 line-through cursor-not-allowed';
  var INPUT = 'px-3 py-1.5 border border-slate-300 rounded-lg text-sm outline-none focus:border-indigo-500 bg-white';
  var BTN_P = 'px-4 py-2 bg-indigo-600 text-white rounded-lg shadow text-sm hover:bg-indigo-700 transition';
  var BTN_S = 'px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm transition';

  function K() { return g.KB; }
  function esc(s) { return g.app && g.app.escH ? g.app.escH(s) : String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function canTopic() { return !!K().can('topic.manage'); }
  function canClass() { return !!K().can('users.manage'); }
  function classById(id) { return K().classes.list().filter(function (c) { return c.id === id; })[0]; }
  function cname(o) { return o.grade + (o.dept || '') + o.label + '班'; }
  function topicSubject(t) { return (t && t.subject) || ''; }
  function topicsOf(classId) { return g.state.topics.filter(function (t) { return K().topicClass(t) === classId; }); }
  function lib() { var s = K().settings.get(); return Array.isArray(s.subjectLib) ? s.subjectLib : []; }
  function depts(level) { var s = K().settings.get(), d = s.deptLists && s.deptLists[level]; return Array.isArray(d) && d.length ? d : (DEPT0[level] || []); }
  function lastStyle(level) { var v = ''; try { v = localStorage.getItem('kb_sub_style_' + level) || ''; } catch (e) {} return v || (level === '國小' ? 'stem' : 'num'); }
  function saveStyle(level, v) { try { localStorage.setItem('kb_sub_style_' + level, v); } catch (e) {} }
  function iconOf(n) { return ICON[n] || 'book-open'; }
  function colorOf(n) { return COLOF[n] || 'slate'; }

  // 這個班的科目清單:老師設定的 + 討論區裡出現過的 + (有的話)未分類;每個附上討論區數量
  function subjectList(c) {
    var tops = topicsOf(c.id), list = [], seen = {};
    (c.subjects || []).forEach(function (s) { if (s && s.n && !seen[s.n]) { seen[s.n] = 1; list.push({ n: s.n, i: s.i || iconOf(s.n), c: CLS[s.c] ? s.c : colorOf(s.n) }); } });
    tops.forEach(function (t) { var n = topicSubject(t); if (n && !seen[n]) { seen[n] = 1; list.push({ n: n, i: iconOf(n), c: colorOf(n) }); } });
    list.forEach(function (s) { s.count = tops.filter(function (t) { return topicSubject(t) === s.n; }).length; });
    var un = tops.filter(function (t) { return !topicSubject(t); }).length;
    if (un) list.push({ n: UNSORTED, i: 'folder-open', c: 'slate', count: un, virtual: true });
    return list;
  }

  /* ---------- 畫面 ---------- */
  function chip(a, v, on, text, extra) {
    return '<button type="button" data-ks="' + a + '" data-v="' + esc(v) + '" aria-pressed="' + (on ? 'true' : 'false') + '" class="' + (on ? CH_ON : CH_OFF) + '"' + (extra || '') + '>' + esc(text) + '</button>';
  }
  function step(t, body) { return '<div class="mt-3"><div class="text-xs text-slate-500 mb-1.5">' + t + '</div><div class="flex flex-wrap gap-2 items-center">' + body + '</div></div>'; }

  // 班級選擇:一顆「目前班級」按鈕(點開是依階段分組的清單,班級多時有搜尋)+ 最近用過的 3 個班級快捷鈕。不管老師教幾個班,這一列都不會變長。
  function recentKey() { return 'kb_sub_recent_' + ((g.state.user && g.state.user.id) || ''); }
  function recents() { try { var r = JSON.parse(localStorage.getItem(recentKey()) || '[]'); return Array.isArray(r) ? r : []; } catch (e) { return []; } }
  function touchRecent(id) { if (!id) return; var r = recents().filter(function (x) { return x !== id; }); r.unshift(id); try { localStorage.setItem(recentKey(), JSON.stringify(r.slice(0, 8))); } catch (e) {} }
  function optLabel(c) { return c.name + (c.archived ? '(已封存)' : '') + (K().classes.isMaterial(c) ? '(教材班・只能看)' : ''); }
  function menuItem(id, text, on) {
    return '<button type="button" data-ks="cls" data-v="' + esc(id) + '"' + (on ? ' aria-current="true"' : '') + ' class="w-full text-left px-3 py-3 md:py-2 text-sm flex items-center justify-between gap-2 hover:bg-slate-50 transition ' + (on ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-700') + '"><span class="truncate">' + esc(text) + '</span>' + (on ? '<i class="fa-solid fa-check" aria-hidden="true"></i>' : '') + '</button>';
  }
  // 同一階段內:年級 → 科別 → 班別(甲乙丙 / 數字依序);舊班級(沒有這些欄位)維持建立順序
  function classOrder(a, b) {
    var gi = function (c) { var i = (GR[c.level] || []).indexOf(c.grade); return i < 0 ? 99 : i; };
    var li = function (c) { var l = c.label || '', i = STEM.indexOf(l); return i >= 0 ? i : (/^d+$/.test(l) ? 100 + parseInt(l, 10) : 1000); };
    return (gi(a) - gi(b)) || String(a.dept || '').localeCompare(String(b.dept || '')) || (li(a) - li(b));
  }
  function menuList(opts, cur, staff, q) {
    q = (q || '').trim(); var h = '', n = 0;
    if (staff && (!q || '全部班級'.indexOf(q) >= 0)) { h += menuItem('all', '全部班級', cur === 'all'); n++; }
    LV.concat(['']).forEach(function (lv) {
      var cs = opts.filter(function (c) { return (c.level || '') === lv && (!q || c.name.indexOf(q) >= 0); });
      if (!cs.length) return;
      if (lv) cs = cs.slice().sort(classOrder);
      h += '<div class="px-3 pt-2 pb-1 text-xs text-slate-500">' + (lv || '其他') + '</div>';
      cs.forEach(function (c) { h += menuItem(c.id, optLabel(c), cur === c.id); n++; });
    });
    return n ? h : '<p class="px-3 py-3 text-sm text-slate-500">找不到「' + esc(q) + '」</p>';
  }
  function classBar() {
    var opts = g.app.classOptions(), cur = g.app.currentClass(), staff = g.app.isStaffView();
    if (!staff && opts.length <= 1) {
      return opts.length ? '<div class="text-sm text-slate-600"><i class="fa-solid fa-people-roof text-indigo-500"></i> <span class="font-bold">' + esc(opts[0].name) + '</span></div>' : '';
    }
    touchRecent(cur);
    var curC = opts.filter(function (c) { return c.id === cur; })[0], curName = cur === 'all' ? '全部班級' : (curC ? optLabel(curC) : '選擇班級');
    var valid = function (id) { return id !== cur && (id === 'all' ? staff : opts.some(function (c) { return c.id === id; })); };
    var quick = recents().filter(valid).slice(0, 3);
    opts.forEach(function (c) { if (quick.length < 3 && c.id !== cur && !c.archived && quick.indexOf(c.id) < 0) quick.push(c.id); });
    var h = '<div class="relative"><div class="flex flex-wrap items-center gap-2" role="group" aria-label="選擇班級"><span class="text-xs text-slate-500"><i class="fa-solid fa-people-roof text-indigo-500"></i> 班級</span>';
    h += '<button type="button" id="kbs-trig" data-ks="menu" aria-haspopup="true" aria-expanded="' + !!S.menu + '" class="' + CH_ON + ' inline-flex items-center gap-2 max-w-full"><span class="truncate">' + esc(curName) + '</span><i class="fa-solid fa-chevron-down text-[11px]" aria-hidden="true"></i></button>';
    quick.forEach(function (id) {
      var c = opts.filter(function (x) { return x.id === id; })[0], t = id === 'all' ? '全部班級' : (c ? c.name : '');
      if (t) h += '<button type="button" data-ks="cls" data-v="' + esc(id) + '" title="' + esc(t) + '" class="' + CH_OFF + ' max-w-[9.5rem] truncate">' + esc(t) + '</button>';
    });
    if (staff && canClass()) h += '<button type="button" data-ks="newcls" aria-label="新增班級" title="新增班級" class="' + CH_DASH + '"><i class="fa-solid fa-plus" aria-hidden="true"></i></button>';
    if (staff && canClass() && cur !== 'all' && curC) h += '<button type="button" data-ks="manage" aria-label="管理這個班級" aria-expanded="' + !!S.manage + '" title="管理這個班級(封存、刪除)" class="' + CH_DASH + '"><i class="fa-solid fa-gear" aria-hidden="true"></i></button>';
    h += '</div>';
    if (S.menu) {
      h += '<div id="kbs-menu" class="absolute left-0 right-0 md:right-auto md:w-80 top-full mt-1 z-30 bg-white border rounded-xl shadow-lg overflow-hidden">';
      if (opts.length > 8) h += '<div class="p-2 border-b"><input id="kbs-q" type="search" placeholder="找班級,例如:資訊科" aria-label="找班級" value="' + esc(S.q || '') + '" class="' + INPUT + ' w-full"></div>';
      h += '<div id="kbs-list" class="overflow-y-auto py-1" style="max-height:min(18rem,55vh)">' + menuList(opts, cur, staff, S.q) + '</div>';
      if (staff && canClass()) h += '<button type="button" data-ks="newcls" class="w-full text-left px-3 py-3 md:py-2.5 text-sm text-indigo-700 border-t hover:bg-slate-50"><i class="fa-solid fa-plus" aria-hidden="true"></i> 新增班級</button>';
      h += '</div>';
    }
    return h + '</div>';
  }

  function creator() {
    var c = S.cr; if (!c) return '';
    var hasD = !!DEPT0[c.level];
    var h = '<div class="bg-white rounded-xl border p-4 mt-3" role="group" aria-label="新增班級"><div class="font-bold text-slate-800 mb-1">新增班級</div>';
    h += step('1 學習階段', LV.map(function (l) { return chip('lvl', l, c.level === l, l); }).join(''));
    if (c.level) h += step('2 年級', GR[c.level].map(function (x) { return chip('grade', x, c.grade === x, x); }).join(''));
    if (c.level && c.grade && hasD) {
      h += step('3 科別', chip('dept', '', c.dept === '', '不分科') + depts(c.level).map(function (d) { return chip('dept', d, c.dept === d, d); }).join('') + '<button type="button" data-ks="deptnew" class="' + CH_DASH + '"><i class="fa-solid fa-plus"></i> 新增科別</button>');
      if (c.addDept) h += '<div class="flex gap-2 mt-2"><input id="kbs-deptin" maxlength="6" placeholder="例如:資料處理科" aria-label="新科別名稱" class="' + INPUT + ' w-48"><button type="button" data-ks="deptadd" class="' + BTN_S + ' border border-slate-300">加入</button></div>';
    }
    if (c.grade && (!hasD || c.dept !== null)) {
      var seg = ['stem|甲乙丙', 'num|1 2 3', 'cus|自訂'].map(function (s) { var p = s.split('|'); return '<button type="button" data-ks="style" data-v="' + p[0] + '" aria-pressed="' + (c.style === p[0]) + '" class="px-3 py-1.5 text-sm ' + (c.style === p[0] ? 'bg-indigo-50 text-indigo-700 font-bold' : 'bg-white text-slate-600') + '">' + p[1] + '</button>'; }).join('');
      var b = '<div class="w-full inline-flex rounded-lg border border-slate-300 overflow-hidden w-fit divide-x divide-slate-300" style="width:fit-content">' + seg + '</div><div class="w-full"></div>';
      var mk = function (l) { return exists(c, l) ? '<button type="button" disabled title="已建立" class="' + CH_DONE + '">' + esc(l) + '班</button>' : chip('lab', l, c.labels.indexOf(l) >= 0, l + '班'); };
      if (c.style === 'stem') b += STEM.map(mk).join('');
      if (c.style === 'num') { for (var i = 1; i <= c.numMax; i++) b += mk(String(i)); b += '<button type="button" data-ks="more" aria-label="再多一個班別" class="' + CH_DASH + '"><i class="fa-solid fa-plus"></i></button>'; }
      if (c.style === 'cus') b += c.labels.filter(function (l) { return STEM.indexOf(l) < 0 && !/^\d+$/.test(l); }).map(function (l) { return chip('lab', l, true, l + '班'); }).join('') + '<input id="kbs-cusin" maxlength="4" placeholder="例如:忠、一" aria-label="自訂班別" class="' + INPUT + ' w-32"><button type="button" data-ks="cusadd" class="' + BTN_S + ' border border-slate-300">加入</button>';
      h += step((hasD ? '4' : '3') + ' 班別(可以一次點好幾個)', b);
      var names = c.labels.map(function (l) { return cname({ grade: c.grade, dept: c.dept, label: l }); });
      h += '<p class="text-sm text-slate-600 mt-3">' + (names.length ? '將建立:<b>' + esc(names.join('、')) + '</b>' : '還沒選班別') + '</p>';
    }
    if (c.err) h += '<p class="text-sm text-red-600 mt-2" role="alert">' + esc(c.err) + '</p>';
    h += '<div class="flex gap-2 mt-3 justify-end">' + '<button type="button" data-ks="cancel" class="' + BTN_S + '">取消</button>' + (c.grade && (!hasD || c.dept !== null) ? '<button type="button" data-ks="create" class="' + BTN_P + '"><i class="fa-solid fa-check"></i> 建立 ' + c.labels.length + ' 個班級</button>' : '') + '</div></div>';
    return h;
  }
  function newCr() { return { level: null, grade: null, dept: '', style: 'stem', labels: [], numMax: 8, addDept: false, err: '' }; }
  function exists(c, l) { var nm = cname({ grade: c.grade, dept: c.dept, label: l }); return K().classes.list().some(function (x) { return x.name === nm; }); }

  function tiles(c) {
    var staff = canTopic(), act = g.state.activeSubject || '';
    var list = subjectList(c); if (!staff) list = list.filter(function (s) { return s.count > 0; });
    var h = '<div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 mt-3">';
    list.forEach(function (s) {
      var on = act === s.n;
      h += '<button type="button" data-ks="sub" data-v="' + esc(s.n) + '" aria-pressed="' + on + '" class="kb-sub-tile text-left bg-white rounded-xl border p-3 md:p-4 flex flex-col gap-1.5 hover:shadow-lg hover:border-indigo-300 transition ' + (on ? 'ring-2 ring-indigo-400 border-indigo-400' : '') + '">'
        + '<span class="w-9 h-9 rounded-lg flex items-center justify-center text-lg ' + CLS[s.c] + '"><i class="fa-solid fa-' + esc(s.i) + '" aria-hidden="true"></i></span>'
        + '<span class="font-bold text-slate-800">' + esc(s.n) + '</span><span class="text-xs text-slate-500">' + s.count + ' 個討論區</span></button>';
    });
    if (staff) h += '<button type="button" data-ks="addsub" class="kb-sub-tile bg-white rounded-xl border border-dashed p-3 md:p-4 flex flex-col items-center justify-center gap-1 text-slate-500 hover:bg-slate-50 transition" style="min-height:92px"><i class="fa-solid fa-plus text-xl" aria-hidden="true"></i><span class="text-sm">新增科目</span></button>';
    if (!list.length && !staff) h += '<p class="col-span-full text-sm text-slate-500">這個班還沒有開放的討論區。</p>';
    return h + '</div>';
  }

  function addPanel(c) {
    var a = S.add; if (!a) return '';
    var have = subjectList(c).map(function (s) { return s.n; });
    var h = '<div class="bg-white rounded-xl border p-4 mt-3" role="group" aria-label="新增科目"><div class="font-bold text-slate-800 mb-1">為「' + esc(c.name) + '」新增科目</div>';
    if (!c.level) {
      h += step('先選這個班的學習階段(之後會依階段列出常用科目)', LV.map(function (l) { return chip('setlevel', l, false, l); }).join(''));
    } else {
      var pres = (PRE[c.level] || []).concat(c.dept && DSUB[c.dept] ? DSUB[c.dept] : []).filter(function (x) { return have.indexOf(x) < 0; });
      var lb = lib().filter(function (x) { return have.indexOf(x) < 0; });
      h += step('常用科目(' + esc(c.level + (c.dept ? ' ' + c.dept : '')) + ')', pres.length ? pres.map(function (x) { return chip('pre', x, false, x); }).join('') : '<span class="text-sm text-slate-500">常用科目都加好了</span>');
      h += step('我的科目庫', lb.length ? lb.map(function (x) { return chip('pre', x, false, x); }).join('') : '<span class="text-sm text-slate-500">自訂過的科目會存在這裡,別的班也能直接點</span>');
    }
    h += '<div class="mt-3"><div class="text-xs text-slate-500 mb-1.5">自訂科目</div><input id="kbs-subin" maxlength="8" placeholder="科目名稱,最多 8 個字" aria-label="科目名稱" value="' + esc(a.name || '') + '" class="' + INPUT + ' w-56">';
    h += '<div class="flex flex-wrap gap-2 mt-2" role="group" aria-label="選圖示">' + PICK.map(function (p) { return '<button type="button" data-ks="pic" data-v="' + p + '" aria-label="圖示 ' + p + '" aria-pressed="' + (a.icon === p) + '" class="' + (a.icon === p ? CH_ON : CH_OFF) + '"><i class="fa-solid fa-' + p + '" aria-hidden="true"></i></button>'; }).join('') + '</div>';
    h += '<div class="flex flex-wrap gap-2 mt-2" role="group" aria-label="選顏色">' + COLORS.map(function (k) { return '<button type="button" data-ks="col" data-v="' + k + '" aria-label="顏色 ' + k + '" aria-pressed="' + (a.color === k) + '" class="w-9 h-9 rounded-lg flex items-center justify-center border ' + CLS[k] + (a.color === k ? ' ring-2 ring-indigo-400' : '') + '">' + (a.color === k ? '<i class="fa-solid fa-check" aria-hidden="true"></i>' : '') + '</button>'; }).join('') + '</div></div>';
    if (a.err) h += '<p class="text-sm text-red-600 mt-2" role="alert">' + esc(a.err) + '</p>';
    h += '<div class="flex gap-2 mt-3 justify-end"><button type="button" data-ks="addclose" class="' + BTN_S + '">完成</button><button type="button" data-ks="addcus" class="' + BTN_P + '"><i class="fa-solid fa-plus"></i> 加入自訂科目</button></div></div>';
    return h;
  }

  // 這個班有多少資料(決定能不能刪除):學生、討論區、想法
  function classCounts(id) {
    var tops = topicsOf(id), ids = {}; tops.forEach(function (t) { ids[t.id] = 1; });
    return { users: K().users.list().filter(function (u) { return u.classId === id; }).length, topics: tops.length, nodes: g.state.nodes.filter(function (n) { return ids[n.topicId]; }).length };
  }
  function managePanel(c) {
    if (!S.manage || !c) return '';
    var n = classCounts(c.id), empty = !n.users && !n.topics, B = 'px-4 py-2 rounded-lg text-sm border transition ';
    var h = '<div class="bg-white rounded-xl border p-4 mt-3" role="group" aria-label="管理班級"><div class="font-bold text-slate-800">管理「' + esc(c.name) + '」</div>';
    h += '<p class="text-sm text-slate-600 mt-1">學生 ' + n.users + ' 人・討論區 ' + n.topics + ' 個・想法 ' + n.nodes + ' 則</p>';
    h += '<div class="mt-3 flex flex-wrap items-center gap-3"><button type="button" data-ks="archive" class="' + B + 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50"><i class="fa-solid fa-box-archive" aria-hidden="true"></i> ' + (c.archived ? '取消封存' : '封存這個班') + '</button><span class="text-sm text-slate-500">' + (c.archived ? '目前已封存:學生看不到這個班。' : '封存後學生看不到這個班,資料全部保留,隨時可以取消。') + '</span></div>';
    if (S.manage === 'confirm' && empty) {
      h += '<div class="mt-3 rounded-lg border border-red-300 bg-red-50 p-3" role="alert"><p class="text-sm text-red-700 font-bold">確定要刪除「' + esc(c.name) + '」嗎?刪除之後無法復原。</p><div class="flex gap-2 mt-2"><button type="button" data-ks="delok" class="' + B + 'border-red-600 bg-red-600 text-white hover:bg-red-700">確定刪除</button><button type="button" data-ks="delno" class="' + B + 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50">先不要</button></div></div>';
    } else if (empty) {
      h += '<div class="mt-3 flex flex-wrap items-center gap-3"><button type="button" data-ks="delask" class="' + B + 'border-red-300 bg-white text-red-600 hover:bg-red-50"><i class="fa-solid fa-trash" aria-hidden="true"></i> 刪除這個班</button><span class="text-sm text-slate-500">這個班沒有學生也沒有討論區,可以刪除(例如建錯的班)。</span></div>';
    } else {
      h += '<p class="mt-3 text-sm text-slate-500"><i class="fa-solid fa-lock" aria-hidden="true"></i> 這個班還有' + (n.users ? ' ' + n.users + ' 位學生' : '') + (n.users && n.topics ? '和' : '') + (n.topics ? ' ' + n.topics + ' 個討論區' : '') + ',不能刪除,避免學生的資料不見。想讓它從清單消失,請用「封存」。</p>';
    }
    if (S.mgErr) h += '<p class="text-sm text-red-600 mt-2" role="alert">' + esc(S.mgErr) + '</p>';
    h += '<div class="flex justify-end mt-3"><button type="button" data-ks="manage" class="' + BTN_S + '">關閉</button></div></div>';
    return h;
  }

  function inner() {
    var cur = g.app.currentClass(), staff = g.app.isStaffView();
    var h = classBar();
    if (S.msg) h += '<p class="text-sm text-emerald-700 mt-2" role="status">' + esc(S.msg) + '</p>';
    if (staff) { h += creator(); h += managePanel(classById(cur)); }
    if (cur === 'all') {
      return h + (staff ? '<p class="text-xs text-slate-500 mt-2">目前看的是全部班級。選一個班級,就可以依科目整理討論區。</p>' : '');
    }
    var c = classById(cur); if (!c) return h;
    h += tiles(c);
    if (staff) h += addPanel(c);
    var act = g.state.activeSubject;
    if (act) {
      var sj = subjectList(c).filter(function (s) { return s.n === act; })[0];
      h += '<div class="flex items-center justify-between gap-2 mt-4"><p class="text-sm text-slate-600">目前看:<b>' + esc(c.name) + ' / ' + esc(act) + '</b>(再點一次科目就看全部)</p>'
        + (staff && sj && !sj.virtual && sj.count === 0 ? '<button type="button" data-ks="rmsub" class="text-xs text-slate-500 hover:text-red-600 underline">移除這個科目(沒有討論區才能移除)</button>' : '') + '</div>';
    } else if (staff || subjectList(c).length) {
      h += '<p class="text-xs text-slate-500 mt-3">點一個科目,只看那個科目的討論區。</p>';
    }
    return h;
  }
  function html() { return '<div id="kbsub-home" class="mb-5">' + inner() + '</div>'; }
  function refresh(full) {
    if (full) { g.ui.renderEntrance(); return; }
    var el = document.getElementById('kbsub-home'); if (el) el.innerHTML = inner();
    if (S.focus) { var f = document.getElementById(S.focus); if (f) f.focus(); S.focus = ''; }
  }

  /* ---------- 操作 ---------- */
  function setSubjects(c, list) { K().classes.update(c.id, { subjects: list }); }
  function act(a, v) {
    var c0 = S.cr, cur = g.app.currentClass(), cls = classById(cur), full = false; S.msg = '';
    if (a === 'menu') { S.menu = !S.menu; S.q = ''; S.focus = S.menu ? (g.app.classOptions().length > 8 ? 'kbs-q' : '') : 'kbs-trig'; refresh(false); return; }
    S.menu = false;
    if (a === 'manage') { if (!canClass()) return; S.manage = S.manage ? false : true; S.mgErr = ''; S.cr = null; S.add = null; refresh(false); return; }
    if (a === 'archive' || a === 'delask' || a === 'delno' || a === 'delok') {
      if (!canClass() || !cls) return;
      S.mgErr = '';
      if (a === 'archive') { var r0 = K().classes.update(cls.id, { archived: !cls.archived }); if (r0.ok) S.msg = cls.archived ? '已取消封存「' + cls.name + '」。' : '已封存「' + cls.name + '」(資料都還在)。'; }
      else if (a === 'delask') S.manage = 'confirm';
      else if (a === 'delno') S.manage = true;
      else {
        var cn = classCounts(cls.id);
        if (cn.users || cn.topics) { S.mgErr = '這個班現在有學生或討論區,不能刪除。'; S.manage = true; }
        else {
          var r1 = K().classes.remove(cls.id);
          if (!r1.ok) { S.mgErr = r1.error || '刪除失敗'; S.manage = true; }
          else { S.manage = false; S.msg = '已刪除「' + cls.name + '」。'; g.state.activeSubject = null; g.app.setClass('all'); return; }
        }
      }
      refresh(true); return;
    }
    if (a === 'cls') { S.manage = false; g.app.setClass(v); return; }
    if (a === 'newcls') { if (!canClass()) return; S.cr = newCr(); S.add = null; }
    else if (a === 'cancel') S.cr = null;
    else if (a === 'lvl') { S.cr = newCr(); S.cr.level = v; S.cr.style = lastStyle(v); S.cr.dept = DEPT0[v] ? null : ''; }
    else if (a === 'grade') { c0.grade = v; c0.err = ''; }
    else if (a === 'dept') { c0.dept = v; c0.addDept = false; c0.err = ''; }
    else if (a === 'deptnew') { c0.addDept = true; S.focus = 'kbs-deptin'; }
    else if (a === 'deptadd') {
      var t = (document.getElementById('kbs-deptin').value || '').trim();
      if (!t) { c0.err = '請輸入科別名稱'; S.focus = 'kbs-deptin'; }
      else if (depts(c0.level).indexOf(t) >= 0) c0.err = '「' + t + '」已經在科別清單裡了';
      else { var patch = { deptLists: {} }; patch.deptLists[c0.level] = depts(c0.level).concat([t]); K().settings.update(patch); c0.dept = t; c0.addDept = false; c0.err = ''; }
    }
    else if (a === 'style') { c0.style = v; c0.err = ''; if (v === 'cus') S.focus = 'kbs-cusin'; }
    else if (a === 'lab') { var i = c0.labels.indexOf(v); if (i < 0) c0.labels.push(v); else c0.labels.splice(i, 1); c0.err = ''; }
    else if (a === 'more') c0.numMax = Math.min(c0.numMax + 1, 30);
    else if (a === 'cusadd') {
      var x = (document.getElementById('kbs-cusin').value || '').trim().replace(/班$/, '');
      if (!x) { c0.err = '請輸入班別,例如「忠」'; S.focus = 'kbs-cusin'; }
      else if (exists(c0, x)) c0.err = '「' + x + '班」已經建立過了';
      else if (c0.labels.indexOf(x) < 0) { c0.labels.push(x); c0.err = ''; S.focus = 'kbs-cusin'; }
    }
    else if (a === 'create') {
      if (!canClass()) return;
      if (!c0.labels.length) c0.err = '請先點選至少一個班別';
      else {
        var made = [], bad = '';
        c0.labels.forEach(function (l) {
          var o = { level: c0.level, grade: c0.grade, dept: c0.dept || '', label: l }, r = K().classes.create(cname(o), '');
          if (!r.ok) { bad = r.error || '建立失敗'; return; }
          var sub = (DEF[o.level] || []).concat(o.dept && DSUB[o.dept] ? [DSUB[o.dept][0]] : []).map(function (n) { return { n: n, i: iconOf(n), c: colorOf(n) }; });
          K().classes.update(r.id, { level: o.level, grade: o.grade, dept: o.dept, label: o.label, subjects: sub });
          made.push(r.id);
        });
        if (bad) c0.err = bad;
        if (made.length) { saveStyle(c0.level, c0.style); S.msg = '已建立 ' + made.length + ' 個班級,常用科目先放好了。'; S.cr = null; g.state.activeSubject = null; g.app.setClass(made[made.length - 1]); return; }
      }
    }
    else if (a === 'sub') { g.state.activeSubject = g.state.activeSubject === v ? null : v; full = true; }
    else if (a === 'addsub') { S.add = { name: '', icon: 'book-open', color: 'slate', err: '' }; S.cr = null; S.focus = 'kbs-subin'; }
    else if (a === 'addclose') S.add = null;
    else if (a === 'setlevel') { if (cls && canTopic()) K().classes.update(cls.id, { level: v }); }
    else if (a === 'pre') { if (cls && canTopic() && subjectList(cls).every(function (s) { return s.n !== v; })) { setSubjects(cls, (cls.subjects || []).concat([{ n: v, i: iconOf(v), c: colorOf(v) }])); } }
    else if (a === 'pic') S.add.icon = v;
    else if (a === 'col') S.add.color = v;
    else if (a === 'addcus') {
      var nm = (S.add.name || '').trim();
      if (!nm) { S.add.err = '請輸入科目名稱'; S.focus = 'kbs-subin'; }
      else if (nm === UNSORTED || subjectList(cls).some(function (s) { return s.n === nm; })) { S.add.err = '這個班已經有「' + nm + '」了'; S.focus = 'kbs-subin'; }
      else if (cls && canTopic()) {
        setSubjects(cls, (cls.subjects || []).concat([{ n: nm, i: S.add.icon, c: S.add.color }]));
        if (!PRE[cls.level || ''] || PRE[cls.level].indexOf(nm) < 0) { var L = lib(); if (L.indexOf(nm) < 0) K().settings.update({ subjectLib: L.concat([nm]) }); }
        S.add = { name: '', icon: 'book-open', color: 'slate', err: '' }; S.msg = '已加入「' + nm + '」,也存進我的科目庫了。'; S.focus = 'kbs-subin';
      }
    }
    else if (a === 'rmsub') {
      var an = g.state.activeSubject;
      if (cls && canTopic() && an && topicsOf(cls.id).every(function (t) { return topicSubject(t) !== an; })) {
        setSubjects(cls, (cls.subjects || []).filter(function (s) { return s.n !== an; })); g.state.activeSubject = null; S.msg = '已移除「' + an + '」(沒有刪除任何討論區)。'; full = true;
      }
    }
    refresh(full);
  }

  /* ---------- 建立/編輯討論區視窗 ---------- */
  function fillTopicSubject(sel) {
    var wrap = document.getElementById('topic-subject-wrap'), el = document.getElementById('topic-subject'); if (!wrap || !el) return;
    var cid = (document.getElementById('topic-class') || {}).value || '', c = cid ? classById(cid) : null;
    if (!c) { wrap.style.display = 'none'; el.innerHTML = '<option value=""></option>'; el.value = ''; return; }
    wrap.style.display = '';
    var list = subjectList(c).filter(function (s) { return !s.virtual; });
    el.innerHTML = '<option value="">' + UNSORTED + '</option>' + list.map(function (s) { return '<option value="' + esc(s.n) + '">' + esc(s.n) + '</option>'; }).join('');
    el.value = sel !== undefined && list.some(function (s) { return s.n === sel; }) ? sel : '';
  }
  function subjectChip(t) {
    var n = topicSubject(t); if (!n) return '';
    return '<span class="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-bold mr-1" title="這個討論區屬於哪個科目"><i class="fa-solid fa-' + esc(iconOf(n)) + '"></i> ' + esc(n) + '</span>';
  }

  document.addEventListener('click', function (e) {
    if (S.menu && e.target.closest && !e.target.closest('#kbs-menu') && !e.target.closest('[data-ks="menu"]')) { S.menu = false; refresh(false); }
    var b = e.target.closest ? e.target.closest('[data-ks]') : null; if (!b || b.disabled) return;
    act(b.getAttribute('data-ks'), b.getAttribute('data-v'));
  });
  document.addEventListener('input', function (e) {
    if (!e.target) return;
    if (e.target.id === 'kbs-subin' && S.add) S.add.name = e.target.value;
    if (e.target.id === 'kbs-q') { S.q = e.target.value; var l = document.getElementById('kbs-list'); if (l) l.innerHTML = menuList(g.app.classOptions(), g.app.currentClass(), g.app.isStaffView(), S.q); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && S.manage && !S.menu) { S.manage = false; refresh(false); return; }
    if (e.key === 'Escape' && S.menu) { S.menu = false; S.focus = 'kbs-trig'; refresh(false); return; }
    if (e.key !== 'Enter' || !e.target) return;
    var id = e.target.id; if (id === 'kbs-deptin') act('deptadd'); else if (id === 'kbs-cusin') act('cusadd'); else if (id === 'kbs-subin') act('addcus');
  });

  g.KBSub = { html: html, topicSubject: topicSubject, fillTopicSubject: fillTopicSubject, subjectChip: subjectChip, subjectList: subjectList, _act: act, _state: S };
})(window);
