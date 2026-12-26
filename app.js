/* 재물운 행운아이템 — 화면·상호작용·공유 카드 (app.js) */
(function (root) {
  'use strict';
  var S = root.WF.Saju, D = root.WF.Data, D60 = root.WF.Data60 || {}, V2 = root.WF.DataV2 || {}, V3 = root.WF.DataV3 || {}, doc = root.document;

  var KEY_PROFILE = 'wf_profile_v1';
  var KEY_CHECK = 'wf_checklist_v1';
  var KEY_COLOR = 'wf_color_v1';
  var KEY_STREAK = 'wf_streak_v1';
  var KEY_CARD = 'wf_luckycard_v1';

  var state = {
    profile: null, guest: null,
    view: 'input', tab: 'today',
    otherMode: false, editMode: false,
    input: { y: null, m: null, d: null, calendar: 'solar', leap: false, gender: 'male', timeUnknown: true, hour: 0, minute: 0 },
    checks: { ymd: '', done: [false, false, false] },
    colorSel: 0,
    daeunSel: null,
    monthSel: null,
    yearSel: null,
    openAcc: {},
    accSeeded: {},
    todayYMD: S.kstTodayYMD(),
    dayOffset: 0,
    streak: { lastYMD: '', streak: 0, best: 0, total: 0 },
    cardOpened: false,
    cardAnim: false,
    selV3: null,
    share: { dataUrl: '', text: '', v3: null }
  };
  var ACC_DEFAULTS = { saju: 'saju-1', lucky: 'lucky-1', '2027': 'y2027-1' };

  function $(id) { return doc.getElementById(id); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function storeGet(key) { try { var raw = root.localStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch (e) { return null; } }
  function storeSet(key, val) { try { root.localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }
  function storeDel(key) { try { root.localStorage.removeItem(key); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  var toastTimer = null;
  function toast(msg) {
    var t = $('toast'); if (!t) return;
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 1800);
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    try {
      var ta = doc.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.left = '-9999px'; ta.style.top = '0';
      doc.body.appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0, text.length);
      var ok = doc.execCommand('copy'); doc.body.removeChild(ta); return ok;
    } catch (e) { return false; }
  }

  function elColor(i) { return D.ELEMENTS[i].ink; }
  function elByIdx(i) { return D.ELEMENTS[i]; }

  /* ────────────────────────── 프로필·입력 ────────────────────────── */
  function profileDateText(p) {
    return p.y + '년 ' + p.m + '월 ' + p.d + '일';
  }
  function profileShort(p) {
    return p.y + '.' + pad2(p.m) + '.' + pad2(p.d);
  }
  function currentProfile() { return state.guest || state.profile; }

  function populateSelects() {
    var hs = $('hourSel'), ms = $('minSel'); if (!hs || hs.options.length) return;
    for (var h = 0; h < 24; h++) { var o = doc.createElement('option'); o.value = String(h); o.textContent = h + '시'; hs.appendChild(o); }
    for (var m = 0; m < 60; m += 10) { var o2 = doc.createElement('option'); o2.value = String(m); o2.textContent = pad2(m) + '분'; ms.appendChild(o2); }
  }

  function setInputFromProfile(p) {
    state.input = {
      y: p.y, m: p.m, d: p.d, calendar: p.calendar, leap: !!p.leap, gender: p.gender,
      timeUnknown: p.hour == null, hour: p.hour == null ? 0 : p.hour, minute: p.minute || 0
    };
    syncOnboardingUI();
  }
  function resetInput() {
    state.input = { y: null, m: null, d: null, calendar: 'solar', leap: false, gender: 'male', timeUnknown: true, hour: 0, minute: 0 };
    syncOnboardingUI();
  }
  function syncOnboardingUI() {
    var inp = state.input;
    var bi = $('birthInput');
    if (inp.y && inp.m && inp.d) {
      bi.value = inp.y + '.' + pad2(inp.m) + '.' + pad2(inp.d);
    } else { bi.value = ''; }
    bi.classList.remove('is-error'); $('birthError').hidden = true;
    doc.querySelectorAll('#calSeg .seg__btn').forEach(function (b) {
      var on = b.getAttribute('data-cal') === inp.calendar; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $('leapSeg').hidden = inp.calendar !== 'lunar';
    doc.querySelectorAll('#leapSeg .seg__btn').forEach(function (b) {
      var on = (b.getAttribute('data-leap') === '1') === !!inp.leap; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    doc.querySelectorAll('#genderSeg .seg__btn').forEach(function (b) {
      var on = b.getAttribute('data-gender') === inp.gender; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var tt = $('timeToggle');
    tt.classList.toggle('is-active', inp.timeUnknown);
    tt.setAttribute('aria-pressed', inp.timeUnknown ? 'true' : 'false');
    $('timeSelects').hidden = inp.timeUnknown;
    $('hourSel').value = String(inp.hour);
    $('minSel').value = String(Math.round((inp.minute || 0) / 10) * 10 % 60);
    $('submitLabel').textContent = state.editMode ? '수정 완료하고 다시 보기' : (state.otherMode ? '이 사람 운세 보기' : '내 재물운 보기');
    $('cancelEdit').hidden = !(state.editMode || state.otherMode) || !state.profile;
  }

  function showOnboarding(opts) {
    opts = opts || {};
    state.view = 'input';
    $('onboarding').hidden = false;
    $('tabsView').hidden = true;
    $('bottomNav').hidden = true;
    $('profileChip').hidden = true;
    $('guestBanner').hidden = true;
    $('topSub').textContent = opts.edit ? '내 정보 수정' : opts.other ? '다른 사람 운세 보기' : '재물운·사주·대운·행운 처방';
    syncOnboardingUI();
    root.scrollTo(0, 0);
  }

  function parseBirthInput() {
    var digits = ($('birthInput').value || '').replace(/\D/g, '');
    if (digits.length !== 8) return { error: '생년월일 8자리 숫자를 모두 입력해 주세요.' };
    var y = +digits.slice(0, 4), m = +digits.slice(4, 6), d = +digits.slice(6, 8);
    if (y < 1920 || y > 2026) return { error: '출생 연도는 1920년에서 2026년 사이로 입력해 주세요.' };
    if (m < 1 || m > 12) return { error: '월은 01에서 12 사이로 입력해 주세요.' };
    var check = new Date(Date.UTC(y, m - 1, d));
    if (check.getUTCFullYear() !== y || check.getUTCMonth() + 1 !== m || check.getUTCDate() !== d) return { error: '달력에 없는 날짜예요. 생일을 다시 확인해 주세요.' };
    return { y: y, m: m, d: d };
  }

  function onSubmit(e) {
    if (e) e.preventDefault();
    var inp = state.input;
    var parsed = parseBirthInput();
    var err = parsed.error || null;
    var bi = $('birthInput'), be = $('birthError');
    if (!err) {
      inp.y = parsed.y; inp.m = parsed.m; inp.d = parsed.d;
      if (inp.calendar === 'lunar') {
        var conv = S.lunarToSolar(inp.y, inp.m, inp.d, !!inp.leap);
        if (!conv) err = inp.leap ? '그 해에는 이 달에 윤달이 없어요. 평달이나 다른 달을 확인해 주세요.' : '음력 날짜를 확인해 주세요.';
      }
    }
    if (err) { be.textContent = err; be.hidden = false; bi.classList.add('is-error'); bi.focus(); return; }
    var profile = {
      y: inp.y, m: inp.m, d: inp.d, calendar: inp.calendar, leap: !!inp.leap, gender: inp.gender,
      hour: inp.timeUnknown ? null : Number(inp.hour), minute: inp.timeUnknown ? 0 : Number(inp.minute || 0)
    };
    var test = S.analyze(profile);
    if (!test.ok) { be.textContent = test.error || '날짜를 다시 확인해 주세요.'; be.hidden = false; bi.classList.add('is-error'); return; }

    if (state.otherMode) {
      state.guest = profile;
      state.otherMode = false;
    } else {
      state.profile = profile; state.guest = null;
      storeSet(KEY_PROFILE, profile);
      state.editMode = false;
    }
    state.daeunSel = null; state.monthSel = null; state.yearSel = null; state.colorSel = 0;
    state.openAcc = {}; state.accSeeded = {};
    state.dayOffset = 0; state.selV3 = null; state.cardAnim = false;
    loadChecks(true);
    loadStreak();
    loadCardOpened();
    state.tab = 'today';
    renderAll();
    root.scrollTo(0, 0);
  }

  /* ────────────────────────── 체크리스트·컬러 저장 ────────────────────────── */
  function loadChecks(force) {
    var saved = storeGet(KEY_CHECK);
    if (!force && saved && saved.ymd === state.todayYMD && saved.done && saved.done.length === 3) { state.checks = saved; return; }
    if (saved && saved.ymd === state.todayYMD && saved.done && saved.done.length === 3) { state.checks = saved; return; }
    state.checks = { ymd: state.todayYMD, done: [false, false, false] };
  }
  function saveChecks() { storeSet(KEY_CHECK, state.checks); }
  function loadColor() {
    var saved = storeGet(KEY_COLOR);
    if (saved && saved.ymd === state.todayYMD && typeof saved.idx === 'number') state.colorSel = saved.idx;
    else state.colorSel = 0;
  }
  function saveColor(idx) { state.colorSel = idx; storeSet(KEY_COLOR, { ymd: state.todayYMD, idx: idx }); }

  /* ────────────────────────── v3: 출석 스트릭 · 행운 카드 상태 ────────────────────────── */
  function loadStreak() {
    var saved = storeGet(KEY_STREAK);
    if (saved && typeof saved.streak === 'number' && typeof saved.lastYMD === 'string' && saved.lastYMD.length === 8) {
      state.streak = { lastYMD: saved.lastYMD, streak: saved.streak, best: Math.max(saved.best || 0, saved.streak), total: Math.max(saved.total || 0, saved.streak) };
    } else {
      state.streak = { lastYMD: '', streak: 0, best: 0, total: 0 };
    }
  }
  function saveStreak() { storeSet(KEY_STREAK, state.streak); }
  function stampState() {
    var today = state.todayYMD, s = state.streak;
    if (s.lastYMD === today) return 'done';
    if (s.lastYMD === S.addDaysYMD(today, -1) && (s.streak || 0) > 0) return 'alive';
    return 'new';
  }
  function stampToday() {
    var today = state.todayYMD, s = state.streak;
    if (s.lastYMD === today) return null;
    if (s.lastYMD === S.addDaysYMD(today, -1) && (s.streak || 0) > 0) s.streak = (s.streak || 0) + 1;
    else s.streak = 1;
    s.lastYMD = today;
    s.total = (s.total || 0) + 1;
    s.best = Math.max(s.best || 0, s.streak);
    saveStreak();
    return s.streak;
  }
  function streakToast(day) {
    var msg = V3.STREAK_MSGS && V3.STREAK_MSGS[day];
    return msg || (day + '일째 복 기운을 모았어요!');
  }
  function loadCardOpened() {
    var saved = storeGet(KEY_CARD);
    state.cardOpened = !!(saved && saved.ymd === state.todayYMD && saved.opened);
  }
  function saveCardOpened() { state.cardOpened = true; storeSet(KEY_CARD, { ymd: state.todayYMD, opened: true }); }

  /* ────────────────────────── 계산 ────────────────────────── */
  function computeCtx(profile) {
    var saju = S.analyze(profile);
    if (!saju.ok) return null;
    var lite = S.analyze({ y: profile.y, m: profile.m, d: profile.d, calendar: profile.calendar, leap: !!profile.leap, gender: profile.gender, hour: null, minute: 0 });
    var daeun = S.daeun(saju, state.todayYMD);
    var today = S.todayFortune(lite, state.todayYMD);
    var v3 = S.dayV3(lite, state.todayYMD);
    var week = S.weekStrip(lite, state.todayYMD);
    var y27 = S.year2027(saju);
    var st = S.strength(saju);
    var ys = S.yongsin(saju, st);
    var pat = S.wealthPattern(saju, st, ys);
    var se = S.seun(saju, st, ys, daeun, 2027, 2036);
    var jp = S.jobProfile(saju, st, ys, pat);
    var env = S.environment(saju, st, ys);
    var nob = S.noble(saju, st, ys, pat);
    var d60 = null, di = -1;
    for (var n = 0; n < 60; n++) { if (n % 10 === saju.pillars.day.stem && n % 12 === saju.pillars.day.branch) { di = n; break; } }
    if (di >= 0) d60 = D60[di] || null;
    return { profile: profile, saju: saju, lite: lite, daeun: daeun, today: today, v3: v3, week: week, dayCache: {}, dayV3Sel: null, y27: y27, st: st, ys: ys, pat: pat, seun: se, jp: jp, env: env, noble: nob, d60: d60, d60Idx: di };
  }

  function renderAll() {
    var profile = currentProfile();
    if (!profile) { showOnboarding(); return; }
    var ctx = computeCtx(profile);
    if (!ctx) { toast('입력 정보를 다시 확인해 주세요.'); showOnboarding(); return; }
    state.ctx = ctx;
    $('onboarding').hidden = true;
    $('tabsView').hidden = false;
    $('bottomNav').hidden = false;
    $('profileChip').hidden = false;
    $('topSub').textContent = state.guest ? '다른 사람 운세 보기' : '오늘의 재물운·사주·대운';
    var dm = ctx.saju.dayMaster;
    $('profileChipText').textContent = profileShort(ctx.saju.solar) + ' · ' + dm.ko + dm.elName;
    $('guestBanner').hidden = !state.guest;
    renderTab(state.tab, true);
    if (state.view !== 'tabs') { state.view = 'tabs'; root.scrollTo(0, 0); }
  }

  function renderTab(tab, force) {
    if (!state.ctx) return;
    var ctx = state.ctx;
    var prevScroll = root.scrollY;
    seedAcc(tab);
    if (tab === 'today') $('tab-today').innerHTML = renderToday(ctx);
    if (tab === 'saju') $('tab-saju').innerHTML = renderSaju(ctx);
    if (tab === 'lucky') $('tab-lucky').innerHTML = renderLucky(ctx);
    if (tab === '2027') $('tab-2027').innerHTML = render2027(ctx);
    ['today', 'saju', 'lucky', '2027'].forEach(function (t) {
      var page = $('tab-' + t); if (!page) return;
      var on = t === tab; page.hidden = !on;
    });
    doc.querySelectorAll('.nav-item').forEach(function (b) {
      var on = b.getAttribute('data-tab') === tab;
      b.classList.toggle('is-active', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    if (!force) root.scrollTo(0, prevScroll);
  }

  /* ── 접이식 섹션(아코디언) 도우미 ── */
  function seedAcc(tab) {
    if (state.accSeeded[tab]) return;
    state.accSeeded[tab] = true;
    var id = ACC_DEFAULTS[tab];
    if (id && state.openAcc[id] === undefined) state.openAcc[id] = true;
  }
  function accOpen(id) { return state.openAcc[id] === true; }
  function accCard(id, eyebrow, title, sub, bodyHtml) {
    var open = accOpen(id);
    return '<section class="card card--acc' + (open ? ' is-open' : '') + '">' +
      '<button type="button" class="acc-head" data-acc="' + id + '" aria-expanded="' + (open ? 'true' : 'false') + '" aria-controls="acc-' + id + '">' +
      '<span class="acc-head__text"><span class="acc-head__eyebrow">' + eyebrow + '</span>' +
      '<span class="acc-head__title">' + title + '</span>' +
      (sub ? '<span class="acc-head__sub">' + sub + '</span>' : '') + '</span>' +
      '<span class="acc-chev" aria-hidden="true">' + (open ? '−' : '+') + '</span>' +
      '</button>' +
      '<div class="acc-body" id="acc-' + id + '"' + (open ? '' : ' hidden') + '>' + bodyHtml + '</div>' +
      '</section>';
  }

  /* ────────────────────────── 탭 1 · 오늘의 재물운 ────────────────────────── */
  function svgIcon(name) {
    var p = {
      'in': '<path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 19.5h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
      'warn': '<path d="M12 4l8 14H4L12 4z" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/><path d="M12 10v4.2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="16.6" r="1.2" fill="currentColor"/>',
      'tip': '<path d="M9 18h6M10 21h4" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/><path d="M12 3.5a6 6 0 00-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0012 3.5z" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/>',
      'check': '<path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
      'avoid': '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
      'share': '<path d="M12 15V4M8 8l4-4 4 4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 13v5.5a1.5 1.5 0 001.5 1.5h11a1.5 1.5 0 001.5-1.5V13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
      'copy': '<rect x="8.5" y="8.5" width="11" height="11" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.1"/><path d="M15.5 8.5V6.5a2 2 0 00-2-2h-7a2 2 0 00-2 2v7a2 2 0 002 2h2" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>'
    };
    return '<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true">' + p[name] + '</svg>';
  }

  function gaugeHtml(score) {
    var r = 86, C = 2 * Math.PI * r;
    var dash = Math.max(0.001, (score / 100) * C);
    var ang = (-90 + score * 3.6) * Math.PI / 180;
    var x = 100 + r * Math.cos(ang), y = 100 + r * Math.sin(ang);
    return '<svg class="gauge" viewBox="0 0 200 200" aria-hidden="true">' +
      '<defs><linearGradient id="gaugeGrad" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#D9B25F"/><stop offset="1" stop-color="#C2703D"/></linearGradient></defs>' +
      '<circle class="gauge-track" cx="100" cy="100" r="' + r + '"/>' +
      '<circle class="gauge-arc" cx="100" cy="100" r="' + r + '" stroke-dasharray="' + C.toFixed(1) + ' ' + C.toFixed(1) + '" stroke-dashoffset="' + (C - dash).toFixed(1) + '" transform="rotate(-90 100 100)"/>' +
      '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="7.5" fill="#FFFDF8" stroke="#C2703D" stroke-width="4"/>' +
      '</svg>';
  }

  /* ── v3: 날짜 선택·출석 스트릭·4대 운세 카드·오늘의 행운 한 장 ── */
  function ymdToUTC(ymd) { return Date.UTC(+ymd.slice(0, 4), +ymd.slice(4, 6) - 1, +ymd.slice(6, 8)); }
  function dayDiffFromToday(ymd) { return Math.round((ymdToUTC(ymd) - ymdToUTC(state.todayYMD)) / 86400000); }
  function dayEyebrow(ymd, m, d) {
    var df = dayDiffFromToday(ymd);
    return (V3.DAY_EYEBROW && V3.DAY_EYEBROW[String(df)]) || (m + '월 ' + d + '일 재물운');
  }
  function selectedDayV3(ctx) {
    var off = state.dayOffset || 0;
    if (off === 0) return ctx.v3;
    ctx.dayCache = ctx.dayCache || {};
    if (!ctx.dayCache[off]) ctx.dayCache[off] = S.dayV3(ctx.lite, S.addDaysYMD(state.todayYMD, off));
    return ctx.dayCache[off];
  }
  function stampSealSvg(done) {
    return '<svg viewBox="0 0 44 44" width="34" height="34" aria-hidden="true"><circle cx="22" cy="22" r="20" fill="' + (done ? '#C2703D' : 'none') + '" stroke="' + (done ? '#A4582B' : '#C9B98F') + '" stroke-width="2.4" stroke-dasharray="' + (done ? '0' : '3 3') + '"/><path d="M13 22.5l6 6 12-13" fill="none" stroke="' + (done ? '#FFF9EE' : '#BFAE83') + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function renderDayHead(ctx) {
    var tv = ctx.v3.fortune.today;
    var st = stampState(), s = state.streak;
    var title, sub, cls;
    if (st === 'done') {
      cls = 'is-done';
      title = s.streak + '일째 복 기운 모으는 중';
      sub = '최고 ' + s.best + '일 · 누적 ' + s.total + '일 · 오늘 도장을 찍었어요';
    } else if (st === 'alive') {
      cls = 'is-alive';
      title = s.streak + '일째 복 기운 모으는 중';
      sub = '오늘 도장을 찍으면 ' + (s.streak + 1) + '일째! · 최고 ' + s.best + '일 · 누적 ' + s.total + '일';
    } else {
      cls = 'is-new';
      title = '오늘부터 복 기운 모으기 시작';
      sub = s.total ? ('누적 ' + s.total + '일 · 다시 도장을 찍어 이어 가세요') : '도장을 찍으면 1일째! · 하루 한 번, 연속 기록이 쌓여요';
    }
    var btn = st === 'done'
      ? '<span class="stamp-btn is-done" role="img" aria-label="오늘의 개운 출석 도장 찍음">' + stampSealSvg(true) + '<b>찍음</b></span>'
      : '<button type="button" class="stamp-btn" data-action="stamp" aria-label="오늘의 개운 출석 도장 찍기">' + stampSealSvg(false) + '<b>도장 찍기</b></button>';
    return '<section class="day-head">' +
      '<div class="day-head__row">' +
      '<div class="day-head__date"><b>' + tv.m + '월 ' + tv.d + '일</b> ' + ctx.v3.fortune.weekday + '</div>' +
      '<span class="ganji-badge">' + tv.ganjiHanja + '일 · ' + tv.ganjiKo + '</span>' +
      '</div>' +
      '<div class="streak-card ' + cls + '">' +
      '<div class="streak-card__body">' +
      '<div class="streak-card__title">' + title + '</div>' +
      '<div class="streak-card__sub">' + sub + '</div>' +
      '</div>' + btn +
      '</div>' +
      '</section>';
  }

  function renderDaySwitch(ctx) {
    var wk = ctx.week, off = state.dayOffset || 0;
    var chipDefs = [{ o: -1, k: '어제' }, { o: 0, k: '오늘' }, { o: 1, k: '내일' }];
    if (off >= 2 && wk.days[off]) chipDefs.push({ o: off, k: wk.days[off].m + '/' + wk.days[off].d + ' (' + wk.days[off].wd + ')' });
    var chips = chipDefs.map(function (c) {
      var on = c.o === off;
      return '<button type="button" class="day-chip' + (on ? ' is-active' : '') + '" data-day-offset="' + c.o + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + c.k + '</button>';
    }).join('');
    var cells = wk.days.map(function (d) {
      var pct = Math.max(14, Math.min(100, Math.round(14 + ((d.score - 20) / 76) * 86)));
      var cls = 'week-cell' + (d.offset === 0 ? ' is-today' : '') + (d.offset === wk.bestIdx ? ' is-best' : '') + (d.offset === wk.worstIdx ? ' is-worst' : '') + (d.offset === off ? ' is-selected' : '');
      var mark = d.offset === wk.bestIdx ? '★' : (d.offset === wk.worstIdx ? '!' : '');
      return '<button type="button" class="' + cls + '" data-day-offset="' + d.offset + '" aria-pressed="' + (d.offset === off ? 'true' : 'false') + '" aria-label="' + d.m + '월 ' + d.d + '일 ' + d.wdKo + ' 재물운 ' + d.score + '점 · ' + d.ganjiHanja + '일">' +
        '<span class="week-cell__wd">' + d.wd + '</span>' +
        '<span class="week-cell__day">' + d.d + '</span>' +
        '<span class="week-cell__barwrap"><span class="week-cell__bar" style="height:' + pct + '%"></span></span>' +
        '<span class="week-cell__score">' + d.score + '</span>' +
        '<span class="week-cell__mark" aria-hidden="true">' + mark + '</span>' +
        '</button>';
    }).join('');
    var bestTxt;
    if (wk.best.score === wk.worst.score) {
      bestTxt = '향후 7일은 고른 흐름이에요 · 가장 높은 날 <b>' + wk.best.m + '/' + wk.best.d + ' (' + wk.best.wd + ') ' + wk.best.score + '점</b>';
    } else {
      bestTxt = '향후 7일 · 가장 좋은 날 <b>' + wk.best.m + '/' + wk.best.d + ' (' + wk.best.wd + ') ' + wk.best.score + '점</b> · 조심할 날 <b>' + wk.worst.m + '/' + wk.worst.d + ' (' + wk.worst.wd + ') ' + wk.worst.score + '점</b>';
    }
    return '<section class="day-switch" aria-label="날짜별 재물운">' +
      '<div class="day-chips" role="group" aria-label="어제·오늘·내일 선택">' + chips + '</div>' +
      '<div class="week-strip" role="group" aria-label="향후 7일 미니 재물운">' + cells + '</div>' +
      '<p class="week-best">' + bestTxt + '</p>' +
      '</section>';
  }

  function renderHero(ctx, t, off) {
    var le = D.ELEMENTS[ctx.ys.yongEl];
    var eyebrow = dayEyebrow(t.today.ymd, t.today.m, t.today.d);
    var scoreLabel = off === -1 ? '어제의 재물 지수' : (off === 1 ? '내일의 재물 지수' : (off === 0 ? '오늘의 재물 지수' : '그날의 재물 지수'));
    return '<section class="hero-card">' +
      '<div class="hero-top"><span class="eyebrow eyebrow--gold">' + eyebrow + '</span><span class="hero-date">' + (t.today.m) + '월 ' + (t.today.d) + '일 ' + t.weekday + '</span></div>' +
      '<div class="gauge-wrap">' + gaugeHtml(t.score) +
      '<div class="gauge-center"><div class="score-line"><span class="score-num">' + t.score + '</span><span class="score-unit">점</span></div><span class="score-label">' + scoreLabel + '</span></div>' +
      '</div>' +
      '<div><span class="tier-badge tier-badge--' + t.tier.key + '">' + t.tier.label + '</span></div>' +
      '<div class="tier-sub">' + t.tier.badge + '</div>' +
      '<p class="hero-summary">' + t.summary + '</p>' +
      '<div class="hero-meta"><span class="meta-pill">' + t.today.fullGanji + '</span><span class="meta-pill">용신 · ' + le.name + '(' + le.hanja + ') 보충</span></div>' +
      '<p class="hero-explain">생년월일과 ' + (off === 0 ? '오늘' : '그날') + ' 일진(' + t.today.ganjiHanja + '일)의 기운을 합쳐 계산한 재물 지수예요.</p>' +
      '</section>';
  }

  function renderFourCards(v, off) {
    var c = v.byKey;
    var headTitle = off === 0 ? '오늘의 운세 한눈에' : (off === -1 ? '어제의 운세 한눈에' : (off === 1 ? '내일의 운세 한눈에' : '그날의 운세 한눈에'));
    function fcCard(card, wide) {
      return '<article class="fc-card fc-card--' + card.tierKey + (wide ? ' fc-card--wide' : '') + '">' +
        '<div class="fc-card__head"><span class="fc-card__label">' + card.label + '</span><span class="fc-card__tier">' + card.tierLabel + '</span></div>' +
        '<div class="fc-card__score"><b>' + card.score + '</b><span>점</span></div>' +
        '<div class="fc-card__bar" aria-hidden="true"><i style="width:' + card.score + '%"></i></div>' +
        '<p class="fc-card__line">' + card.line + '</p>' +
        '</article>';
    }
    var order = [c.overall, c.love, c.health, c.work];
    var ix = v.interactions || {};
    var ixChips = '';
    if (ix.stemHap) ixChips += '<span class="ix-chip ix-chip--hap">천간 합</span>';
    if (ix.branchHap) ixChips += '<span class="ix-chip ix-chip--hap">지지 육합</span>';
    if (ix.branchChung) ixChips += '<span class="ix-chip ix-chip--chung">지지 충</span>';
    return '<section class="four-cards" aria-label="4대 운세">' +
      '<div class="card-head"><h2 class="card-title">' + headTitle + '</h2><span class="card-head__sub">4대 운세</span></div>' +
      '<div class="fc-grid">' + fcCard(order[0], true) + fcCard(order[1], false) + fcCard(order[2], false) + fcCard(order[3], true) + '</div>' +
      '<div class="ix-line"><span class="ix-line__label">일진 ' + v.fortune.today.ganjiHanja + '일 × 내 원국</span>' + (ixChips || '<span class="ix-chip">합·충 없음</span>') + '</div>' +
      '<p class="note">4대 점수는 그날 일진의 십성과 내 사주 원국·용신·희신·기신, 합·충을 함께 계산했어요.</p>' +
      '</section>';
  }

  function renderLuckyDraw(ctx, v) {
    var lc = v.luckyCard;
    var opened = state.cardOpened;
    var h = '<section class="card lucky-draw" id="luckyDraw">' +
      '<div class="card-head"><h2 class="card-title">오늘의 행운 한 장</h2><span class="card-head__sub">' + (opened ? '오늘 뽑은 카드' : '하루 1회 뽑기') + '</span></div>';
    if (!opened) {
      h += '<button type="button" class="lucky-back" data-action="open-lucky-card" aria-label="오늘의 행운 카드 뒤집어 열기">' +
        '<span class="lucky-back__glow" aria-hidden="true"></span>' +
        '<span class="lucky-back__seal" aria-hidden="true">福</span>' +
        '<span class="lucky-back__title">탭해서 오늘의 행운 카드 열기</span>' +
        '<span class="lucky-back__hint">재물 키워드 · 행운 행동 · 피해야 할 지출 한 가지</span>' +
        '<span class="lucky-back__cta">카드 뒤집기</span>' +
        '</button>';
    } else {
      h += '<div class="lucky-open' + (state.cardAnim ? ' is-revealed' : '') + '">' +
        '<div class="lucky-open__top"><span class="lucky-open__tone lucky-open__tone--' + lc.tone + '">' + lc.toneLabel + '</span><span class="lucky-open__el">' + lc.elementHanja + ' · ' + lc.elementName + ' 기운</span></div>' +
        '<div class="lucky-open__wordwrap"><span class="lucky-open__kicker">오늘의 재물 키워드</span><div class="lucky-open__word">' + lc.keyword + '</div><p class="lucky-open__desc">' + lc.keywordDesc + '</p></div>' +
        '<div class="lucky-open__row"><span class="lo-label lo-label--good">' + svgIcon('check') + ' 오늘의 행운 행동</span><p class="lucky-open__text">' + lc.action + '</p></div>' +
        '<div class="lucky-open__row lucky-open__row--avoid"><span class="lo-label">' + svgIcon('avoid') + ' 오늘 피해야 할 지출 한 가지</span><p class="lucky-open__text">' + lc.avoid + '</p></div>' +
        '<p class="lucky-open__tone-line">' + lc.toneLine + '</p>' +
        '<button type="button" class="copy-btn copy-btn--wide" data-action="copy-card">이 카드 문구 복사</button>' +
        '</div>';
    }
    h += '</section>';
    return h;
  }

  function renderToday(ctx) {
    var off = state.dayOffset || 0;
    var v = selectedDayV3(ctx);
    state.selV3 = v; state.selOffset = off;
    ctx.dayV3Sel = v;
    var t = v.fortune, dm = ctx.lite.dayMaster;
    var le = D.ELEMENTS[ctx.ys.yongEl];
    var luckNum = le.numbers[t.today.d % le.numbers.length];
    var item0 = le.items && le.items[0];
    var h = '';
    h += renderDayHead(ctx);
    h += renderDaySwitch(ctx);
    h += renderHero(ctx, t, off);
    h += renderFourCards(v, off);
    if (off === 0) h += renderLuckyDraw(ctx, v);

    /* 오늘의 한 줄 명리 근거 (일간 × 오늘 일진 십성) */
    var dmT = ctx.lite.dayMaster;
    h += '<section class="card reason-card">' +
      '<div class="card-head"><h2 class="card-title">오늘의 명리 근거</h2><span class="card-head__sub">일간 × 오늘 일진</span></div>' +
      '<div class="reason-formula">' +
      '<span class="reason-chip">' + dmT.ko + dmT.elName + ' 일간</span>' +
      '<span class="reason-op">×</span>' +
      '<span class="reason-chip">' + t.today.ganjiHanja + ' 일진</span>' +
      '<span class="reason-op">=</span>' +
      '<span class="reason-chip reason-chip--tg">' + t.todayTG + '</span>' +
      '</div>' +
      '<p class="reason-text"><b>' + t.dayStemHanja + '(' + t.dayStemKo + ') 일간</b> 위에 오늘은 ' + t.today.ganjiHanja + '(' + t.today.ganjiKo + ')일이 들어와, 내게 <b>' + t.todayTG + '</b>의 기운이 들어요.</p>' +
      '<p class="reason-text">' + t.reason + '</p>' +
      '<p class="reason-text reason-text--dim">' + t.stance + '</p>' +
      (t.reasonBranch ? '<p class="note">오늘 지지의 본기 기운은 <b>' + t.todayBranchTG + '</b> — ' + t.reasonBranch + '</p>' : '') +
      '</section>';

    /* 타이밍 */
    h += '<section class="card">' +
      '<div class="card-head"><h2 class="card-title">오늘의 재물 타이밍</h2><span class="card-head__sub">언제 움직일까요</span></div>' +
      '<div class="timing-list">' + t.timing.map(function (s) {
        return '<div class="timing-row timing-row--' + s.levelKey + '">' +
          '<div class="timing-row__head"><span class="timing-row__name">' + s.name + '</span><span class="timing-row__range">' + s.range + '</span>' +
          '<span class="timing-row__level" style="background:' + s.color + '">' + s.levelLabel + '</span></div>' +
          '<p class="timing-row__text">' + s.text + '</p></div>';
      }).join('') + '</div>' +
      '<p class="timing-best">가장 활발한 때는 <b>' + t.bestSlot.name + ' (' + t.bestSlot.range + ')</b>예요.' + (t.bestSlot.level === 2 ? ' 중요한 결정이나 거래는 이 시간대에 몰아 보세요.' : ' 오늘은 시간대별 차이가 크지 않으니 무리해서 몰아붙이지 않아도 괜찮아요.') + '</p>' +
      '</section>';

    /* 재물 흐름 3줄 */
    h += '<section class="card">' +
      '<div class="card-head"><h2 class="card-title">오늘의 재물 흐름</h2><span class="card-head__sub">3가지 흐름</span></div>' +
      '<ul class="flow-list">' +
      '<li class="flow-item"><span class="flow-item__icon flow-item__icon--in">' + svgIcon('in') + '</span><div class="flow-item__body"><span class="flow-item__label">들어오는 기운</span><p class="flow-item__text">' + t.lines.incoming + '</p></div></li>' +
      '<li class="flow-item"><span class="flow-item__icon flow-item__icon--warn">' + svgIcon('warn') + '</span><div class="flow-item__body"><span class="flow-item__label flow-item__label--warn">주의할 지출</span><p class="flow-item__text">' + t.lines.caution + '</p></div></li>' +
      '<li class="flow-item"><span class="flow-item__icon flow-item__icon--tip">' + svgIcon('tip') + '</span><div class="flow-item__body"><span class="flow-item__label flow-item__label--tip">오늘의 팁</span><p class="flow-item__text">' + t.lines.tip + '</p></div></li>' +
      '</ul></section>';

    /* 하면 좋은 일 / 피할 일 */
    h += '<section class="card">' +
      '<div class="card-head"><h2 class="card-title">오늘 이렇게 해 보세요</h2></div>' +
      '<div class="do-blocks">' +
      '<div class="do-block do-block--good"><div class="do-block__label">' + svgIcon('check') + ' 오늘 하면 좋은 일</div><p class="do-block__text">' + t.good + '</p></div>' +
      '<div class="do-block do-block--avoid"><div class="do-block__label">' + svgIcon('avoid') + ' 오늘은 피할 일</div><p class="do-block__text">' + t.avoid + '</p></div>' +
      '</div></section>';

    /* 행운 한 조각: 컬러·숫자·방향 + 행운 아이템 */
    h += '<section class="card">' +
      '<div class="card-head"><h2 class="card-title">오늘의 행운 한 조각</h2><span class="card-head__sub">' + dm.ko + dm.elName + ' 일간</span></div>' +
      '<div class="lucky-strip">' +
      '<div class="lucky-mini"><span class="lucky-mini__label">행운 컬러</span><span class="lucky-mini__value"><span class="color-dot" style="background:' + le.colors[0].hex + '"></span>' + le.colors[0].name + '</span></div>' +
      '<div class="lucky-mini"><span class="lucky-mini__label">행운 숫자</span><span class="lucky-mini__value">' + luckNum + '</span></div>' +
      '<div class="lucky-mini"><span class="lucky-mini__label">방향</span><span class="lucky-mini__value">' + le.direction + '</span></div>' +
      '</div>' +
      (item0 ? '<div class="lucky-item-line"><span class="lucky-item-line__cat">' + item0.cat + '</span><div class="lucky-item-line__body"><b>오늘 챙기면 좋은 아이템 · ' + item0.title + '</b><span>' + item0.desc + '</span></div></div>' : '') +
      '<button type="button" class="link-btn" data-tab="lucky">오늘의 개운 체크리스트 3가지 채우러 가기 →</button>' +
      '</section>';

    h += '<div class="share-row">' +
      '<button type="button" class="btn btn--primary" data-action="open-share">' + svgIcon('share') + ' 공유 카드 만들기</button>' +
      '<button type="button" class="btn btn--ghost" data-action="copy-oneline">' + svgIcon('copy') + ' 1줄 문구 복사</button>' +
      '</div>' +
      '<button type="button" class="btn btn--outline btn--wide btn--slim" data-action="copy-text">전체 운세 텍스트 복사</button>';
    return h;
  }

  /* ────────────────────────── 탭 2 · 사주·대운 ────────────────────────── */
  function pillarCell(p) {
    if (!p) {
      return '<div class="pillar pillar--empty"><div class="pillar__head">시주</div><div style="font-size:14px;font-weight:700;line-height:1.5">시간 모름</div></div>';
    }
    var isDay = p.key === 'day';
    return '<div class="pillar' + (isDay ? ' pillar--day' : '') + '">' +
      '<div class="pillar__head">' + p.label + (isDay ? '<span class="pillar__me">나</span>' : '') + '</div>' +
      '<div class="pillar__tg">' + p.stemTG + '</div>' +
      '<div class="pillar__hanja" style="color:' + elColor(p.stemEl) + '">' + p.stemHanja + '</div>' +
      '<div class="pillar__ko">' + p.stemKo + '</div>' +
      '<div class="pillar__divider"></div>' +
      '<div class="pillar__hanja" style="color:' + elColor(p.branchEl) + '">' + p.branchHanja + '</div>' +
      '<div class="pillar__ko">' + p.branchKo + '</div>' +
      '<div class="pillar__tg pillar__tg--dim" style="margin-top:4px">' + p.branchTG + '</div>' +
      '</div>';
  }

  function smoothPath(pts) {
    if (!pts.length) return '';
    var d = 'M' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      var c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6;
      var c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
      d += ' C' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ',' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ',' + p2.x.toFixed(1) + ' ' + p2.y.toFixed(1);
    }
    return d;
  }

  function daeunChart(items, selectedIdx, currentIdx) {
    var n = items.length;
    var left = 22, right = 318, top = 30, bottom = 148;
    var pts = items.map(function (d, i) {
      var x = n === 1 ? 170 : left + i * ((right - left) / (n - 1));
      var y = bottom - ((d.score - 20) / 80) * (bottom - top);
      return { x: x, y: Math.max(top - 8, Math.min(bottom, y)), d: d, i: i };
    });
    var line = smoothPath(pts);
    var area = line + ' L' + pts[n - 1].x.toFixed(1) + ' ' + bottom + ' L' + pts[0].x.toFixed(1) + ' ' + bottom + ' Z';
    var svg = '<svg class="daeun-chart" viewBox="0 0 340 200" role="img" aria-label="10년 대운 재물 지수 흐름 그래프">' +
      '<defs><linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9B25F" stop-opacity=".38"/><stop offset="1" stop-color="#D9B25F" stop-opacity="0"/></linearGradient></defs>' +
      '<line x1="16" y1="' + (bottom - 0.55 * (bottom - top)) + '" x2="324" y2="' + (bottom - 0.55 * (bottom - top)) + '" stroke="#EEE7D9" stroke-width="1"/>' +
      '<line x1="16" y1="' + top + '" x2="324" y2="' + top + '" stroke="#EEE7D9" stroke-width="1"/>' +
      '<path d="' + area + '" fill="url(#chartGrad)"/>' +
      '<path d="' + line + '" fill="none" stroke="#C2703D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
    pts.forEach(function (p) {
      var d = p.d, sel = p.i === selectedIdx, cur = p.i === currentIdx;
      if (d.highlight) svg += '<text x="' + p.x + '" y="' + (p.y - 13) + '" text-anchor="middle" font-size="14" fill="#B5892E">★</text>';
      if (sel) svg += '<circle cx="' + p.x + '" cy="' + p.y + '" r="10" fill="#F8E8DB" stroke="#C2703D" stroke-width="2"/>';
      svg += '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + (sel ? 5.5 : 4.5) + '" fill="' + (sel ? '#C2703D' : (cur ? '#B5892E' : '#FFFDF8')) + '" stroke="' + (cur ? '#8F6A1E' : '#C2703D') + '" stroke-width="' + (cur ? 3 : 2.4) + '"/>';
      svg += '<text class="chart-axis" x="' + p.x + '" y="169" text-anchor="middle">' + d.ageStart + '세</text>';
      svg += '<text class="chart-axis chart-axis--year" x="' + p.x + '" y="186" text-anchor="middle">' + d.yearStart + '</text>';
      svg += '<circle class="chart-pt" cx="' + p.x + '" cy="' + p.y + '" r="18" fill="transparent" data-daeun-idx="' + p.i + '" role="button" aria-label="만 ' + d.ageStart + '세 ' + d.yearStart + '년부터 대운 ' + d.ko + ' 보기"/>';
    });
    svg += '</svg>';
    return svg;
  }

  function daeunDetailHtml(d, isCur) {
    var tg = D.TEN_GODS[d.stemTG];
    var h = '<div class="daeun-detail">' +
      '<div class="daeun-detail__head"><span class="daeun-detail__title">만 ' + d.ageStart + '~' + d.ageEnd + '세 · ' + d.hanja + '(' + d.ko + ') · ' + d.yearStart + '~' + d.yearEnd + '년</span>' +
      (isCur ? '<span class="hl-badge hl-badge--cur">지금</span>' : '') +
      (d.highlight ? '<span class="hl-badge">★ ' + d.highlight + '</span>' : '') + '</div>' +
      '<div class="daeun-line"><b>재물</b><span>' + tg.daeunWealth + '</span></div>' +
      '<div class="daeun-line"><b>커리어</b><span>' + tg.daeunCareer + '</span></div>' +
      '<div class="daeun-score"><span class="daeun-score__label">재물 지수</span><div class="daeun-score__track"><div class="daeun-score__fill" style="width:' + d.score + '%"></div></div><span class="daeun-score__num">' + d.score + '점</span></div>' +
      '</div>';
    return h;
  }

  /* ────────────────────────── 탭 2 · 사주·대운 (v2) ────────────────────────── */
  function strengthMeterHtml(st) {
    var zones = [
      { k: '극신약', w: 20 }, { k: '신약', w: 24 }, { k: '중화', w: 12 }, { k: '신강', w: 14 }, { k: '극신강', w: 30 }
    ];
    var flags = [
      { label: '득령', on: st.deukryeong }, { label: '득지', on: st.deukji }, { label: '득세', on: st.deukse }, { label: '뿌리(통근)', on: st.root }
    ];
    return '<div class="strength-box">' +
      '<div class="strength-head"><span class="strength-level" style="color:' + st.color + '">' + st.level + '</span>' +
      '<span class="strength-pct">나를 돕는 기운 <b>' + st.pct + '%</b></span></div>' +
      '<div class="strength-meter" role="img" aria-label="신강·신약 지원 기운 ' + st.pct + '퍼센트">' +
      '<div class="strength-zones">' + zones.map(function (z) { return '<span style="width:' + z.w + '%"' + (z.k === st.level ? ' class="is-on"' : '') + '>' + z.k + '</span>'; }).join('') + '</div>' +
      '<div class="strength-marker" style="left:' + st.pct + '%"></div>' +
      '</div>' +
      '<div class="strength-flags">' + flags.map(function (f) { return '<span class="sflag' + (f.on ? ' is-on' : '') + '">' + f.label + ' ' + (f.on ? '○' : '✕') + '</span>'; }).join('') + '</div>' +
      '<p class="note strength-basis">점수 근거 · ' + st.parts.map(function (p) { return p.label + ' ' + p.weight; }).join(' · ') + ' (총 ' + st.total + '점 기준, 나를 돕는 기운만 합산)</p>' +
      '<p class="read-block__text">' + st.summary + '</p>' +
      '<p class="note"><b>조언</b> · ' + st.advice + '</p>' +
      '</div>';
  }

  function renderSaju(ctx) {
    var sj = ctx.saju, dm = sj.dayMaster, dmData = D.DAY_MASTERS[sj.pillars.day.stem];
    var da = ctx.daeun, st = ctx.st, ys = ctx.ys, pat = ctx.pat, jp = ctx.jp, se = ctx.seun, d60 = ctx.d60;
    var h = '';

    /* ───── 섹션 1: 사주 팔자 · 신강·신약 · 용신 ───── */
    var s1 = '';
    s1 += '<div class="birth-line">' +
      '<span class="birth-pill">' + sj.solar.text + ' ' + (sj.hasTime ? sj.timeText : '') + '</span>' +
      '<span class="birth-pill">' + (sj.calendar === 'lunar' ? '음력 입력' : '양력') + '</span>' +
      (sj.calendar === 'lunar' ? '' : (sj.lunarText ? '<span class="birth-pill">음력 ' + sj.lunarText + '</span>' : '')) +
      '<span class="birth-pill">' + (sj.gender === 'male' ? '남성' : '여성') + '</span>' +
      '</div>' +
      '<div class="pillars">' +
      pillarCell(sj.pillars.hour) + pillarCell(sj.pillars.day) + pillarCell(sj.pillars.month) + pillarCell(sj.pillars.year) +
      '</div>' +
      '<p class="hidden-line"><b>지장간</b> · ' + sj.list.map(function (p) { return p.label.replace('주', '') + ' ' + p.hiddenHanja; }).join(' / ') + '</p>' +
      (sj.hasTime
        ? '<p class="hidden-line">각 기둥의 위 글자는 천간(십성), 아래 글자는 지지(본기 십성)예요. 23시~자정 출생은 다음 날 일주로 계산했어요.</p>'
        : '<p class="hidden-line">태어난 시간을 몰라 연·월·일 <b>삼주</b>로 풀이했어요. 시간을 넣으면 시주까지 볼 수 있어요.</p>');

    /* 신강·신약 + 용신 */
    s1 += '<h3 class="sub-title">신강·신약 — 내 기운의 세기</h3>' + strengthMeterHtml(st);
    var ysEls = [ys.yongEl, ys.heeEl, ys.giEl];
    var ysRoles = ['용신', '희신', '기신'];
    var ysRoleKeys = [ys.yongRole, ys.heeRole, ys.giRole];
    var ysCls = ['yong', 'hee', 'gi'];
    s1 += '<h3 class="sub-title">용신 · 희신 · 기신</h3>' +
      '<div class="ys-grid">' + ysEls.map(function (e, i) {
        var E = D.ELEMENTS[e];
        return '<div class="ys-card ys-card--' + ysCls[i] + '">' +
          '<span class="ys-card__role">' + ysRoles[i] + '</span>' +
          '<span class="ys-card__hanja" style="color:' + E.color + '">' + E.hanja + '</span>' +
          '<span class="ys-card__name">' + E.name + ' · ' + ysRoleKeys[i] + '</span>' +
          '</div>';
      }).join('') + '</div>' +
      '<p class="ys-line">' + ys.reasons[1] + '</p>' +
      '<p class="ys-line">' + ys.reasons[2] + '</p>' +
      '<p class="ys-climate">' + ys.reasons[3] + '</p>';

    /* 오행 분포 */
    var el = sj.elements;
    s1 += '<h3 class="sub-title">오행 분포</h3>' +
      '<div class="el-bars">' + el.counts.map(function (c, i) {
        var e = D.ELEMENTS[i];
        return '<div class="el-row"><span class="el-name">' + e.name + '<small>' + e.hanja + '</small></span>' +
          '<div class="el-track"><div class="el-fill" style="width:' + Math.max(6, el.pct[i]) + '%;background:' + e.color + '"></div></div>' +
          '<span class="el-val">' + c + '개 <small>' + el.pct[i] + '%</small></span></div>';
      }).join('') + '</div>' +
      '<div class="el-badges">' +
      '<span class="el-badge el-badge--lack">가장 적은 기운 · ' + el.lackingName + '(' + el.lackingHanja + ')</span>' +
      '<span class="el-badge el-badge--over">가장 많은 기운 · ' + el.excessName + '(' + el.excessHanja + ')</span>' +
      '</div>' +
      '<p class="note">' + (sj.hasTime ? '여덟 글자' : '여섯 글자') + '(천간·지지) 기준이에요. 지장간은 분포에 넣지 않았어요.' +
      (el.lackingTie ? ' 가장 적은 오행이 같아서 일간을 도와주는 기운을 우선 골랐어요.' : '') + '</p>';

    h += accCard('saju-1', 'STEP 01 · 사주 원국', '사주 팔자 · 신강·신약 · 용신', '득령·득지·득세 비율로 본 내 기운의 세기', s1);

    /* ───── 섹션 2: 60갑자 일주 심층 리포트 ───── */
    var s2 = '';
    if (d60) {
      s2 += '<div class="d60-hero">' +
        '<div class="d60-hanja">' + d60.hanja + '<span>' + d60.ko + ' 일주</span></div>' +
        '<div class="d60-alias">' + d60.alias + '</div>' +
        '<div class="chips">' + d60.keywords.map(function (k) { return '<span class="chip chip--tg"># ' + k + '</span>'; }).join('') + '</div>' +
        '</div>' +
        '<div class="read-block"><div class="read-block__label">물상(物象) — 타고난 모습</div><p class="read-block__text">' + d60.imagery + '</p></div>' +
        '<div class="read-block"><div class="read-block__label">타고난 재물 성격</div><p class="read-block__text">' + d60.wealth + '</p></div>' +
        '<div class="read-box read-box--tip"><div class="read-block__label">돈을 끌어당기는 강점</div><p class="read-block__text">' + d60.magnet + '</p></div>' +
        '<div class="read-box read-box--warn"><div class="read-block__label">돈이 새는 결정적 함정</div><p class="read-block__text">' + d60.leak + '</p></div>' +
        '<div class="read-block"><div class="read-block__label">어울리는 돈 버는 구조</div><p class="read-block__text">' + d60.structure + '</p></div>' +
        '<div class="read-block"><div class="read-block__label">어울리는 직업·부업 키워드</div><div class="chips">' + d60.jobs.map(function (j) { return '<span class="chip">' + j + '</span>'; }).join('') + '</div></div>' +
        '<p class="note"><b>일간 기본 기질</b> · ' + dmData.tagline + ' — ' + dmData.moneyType + '</p>';
    } else {
      s2 += '<p class="note">일주 데이터를 불러오지 못했어요.</p>';
    }
    h += accCard('saju-2', 'STEP 02 · 60갑자 일주', (d60 ? d60.hanja + ' ' + d60.ko + ' 일주 · ' + d60.alias : '60갑자 일주'), '물상·재물 성격·강점·함정·돈 버는 구조', s2);

    /* ───── 섹션 3: 십성·격국 재물 구조 ───── */
    var pp = pat.pattern || {};
    var grpColors = { '비겁': '#7A6A8A', '식상': '#2F6B4E', '재성': '#B5892E', '관성': '#3B5B7A', '인성': '#8A5A44' };
    var s3 = '<div class="pattern-head"><span class="pattern-badge">격국 · ' + pat.geukName + '</span>' +
      '<span class="pattern-badge pattern-badge--main">' + pp.name + ' ' + pp.hanja + '</span></div>' +
      '<p class="pattern-tagline">' + pp.tagline + '</p>' +
      '<p class="read-block__text">' + pp.summary + '</p>' +
      '<div class="pattern-formula"><span>내 돈 공식</span><b>' + pp.formula + '</b></div>' +
      '<div class="read-box read-box--tip"><div class="read-block__label">이 구조의 강점</div><p class="read-block__text">' + pp.strength + '</p></div>' +
      '<div class="read-box read-box--warn"><div class="read-block__label">조심할 함정</div><p class="read-block__text">' + pp.trap + '</p></div>' +
      '<div class="read-block"><div class="read-block__label">오늘부터의 팁</div><p class="read-block__text">' + pp.tip + '</p></div>';

    s3 += '<h3 class="sub-title">십성 다섯 갈래 비율</h3><div class="el-bars">' + ['비겁', '식상', '재성', '관성', '인성'].map(function (k) {
      var g = V2.GROUPS[k] || { hanja: '', name: k };
      return '<div class="el-row el-row--grp"><span class="el-name">' + g.name + '<small>' + g.hanja + '</small></span>' +
        '<div class="el-track"><div class="el-fill" style="width:' + Math.max(6, pat.catPct[k]) + '%;background:' + grpColors[k] + '"></div></div>' +
        '<span class="el-val">' + pat.catPct[k] + '%</span></div>';
    }).join('') + '</div>';

    var top = sj.tenGodTop || [];
    s3 += '<div class="tg-note"><div class="tg-note__head">사주에서 많이 보이는 십성 · ' + top.slice(0, 3).map(function (k) { return k + '(' + D.TEN_GODS[k].hanja + ') ' + sj.tenGodCounts[k] + '개'; }).join(' · ') + '</div>' +
      '<p class="tg-note__text">' + top[0] + ' — ' + D.TEN_GODS[top[0]].one + '. ' + D.TEN_GODS[top[0]].wealthStyle + '</p>' +
      (top[1] ? '<p class="tg-note__text" style="margin-top:8px">' + top[1] + ' — ' + D.TEN_GODS[top[1]].one + '. ' + D.TEN_GODS[top[1]].wealthStyle + '</p>' : '') +
      '</div>';
    h += accCard('saju-3', 'STEP 03 · 십성·격국', pat.pattern.name + ' ' + pat.pattern.hanja + ' · 내 돈 공식', '격국 ' + pat.geukName + '과 십성 비율로 본 재물 구조', s3);

    /* ───── 섹션 4: 돈 버는 방식 + 직업 Top 5 ───── */
    var s4 = '<div class="style-bar" role="img" aria-label="돈 버는 방식 비율">' + jp.items.map(function (it) {
      return '<span class="style-bar__seg style-bar__seg--' + it.key + '" style="width:' + it.pct + '%">' + (it.pct >= 14 ? it.pct + '%' : '') + '</span>';
    }).join('') + '</div>' +
      '<div class="style-list">' + jp.items.slice().sort(function (a, b) { return b.pct - a.pct; }).map(function (it) {
        return '<div class="style-row"><span class="style-dot style-dot--' + it.key + '"></span><div class="style-row__body">' +
          '<div class="style-row__top"><b>' + it.label + '</b><span>' + it.pct + '%</span></div><p>' + it.desc + '</p></div></div>';
      }).join('') + '</div>' +
      '<p class="note">가장 큰 비중은 <b>' + jp.top.label + ' ' + jp.top.pct + '%</b>예요. 용신·희신의 기운과 십성 비율을 함께 계산했어요.</p>' +
      '<h3 class="sub-title">잘 어울리는 직업·업종·부업 Top 5</h3><ol class="job-list">' + jp.jobs.map(function (j) {
        return '<li class="job-card"><span class="job-card__rank">' + j.rank + '</span><div class="job-card__body">' +
          '<div class="job-card__head"><b>' + j.title + '</b><span class="job-card__kind">' + j.kind + '</span></div>' +
          '<p class="job-card__why">' + j.why + '</p><p class="job-card__desc">' + j.desc + '</p></div></li>';
      }).join('') + '</ol>';
    h += accCard('saju-4', 'STEP 04 · 돈 버는 방식', '직장·사업·프리랜서·자산형 비율 & 직업 Top 5', '용신·희신과 가장 강한 십성으로 뽑았어요', s4);

    /* ───── 섹션 5: 대운 로드맵 + 타이밍 ───── */
    var listAll = da.list;
    var curIdx = da.currentIndex;
    var selIdx = state.daeunSel != null ? state.daeunSel : (curIdx >= 0 ? curIdx : 0);
    var chartItems = listAll.slice(0, 8);
    if (selIdx > chartItems.length - 1) selIdx = chartItems.length - 1;
    var selD = chartItems[selIdx];
    var curD = curIdx >= 0 && curIdx < chartItems.length ? chartItems[curIdx] : null;
    var nextD = da.nextDaeun;
    var transItem = se.list.filter(function (x) { return x.year === se.transition; })[0] || se.list[0];
    var cautionItem = se.list.filter(function (x) { return x.year === se.caution; })[0] || se.list[0];
    var goldenItems = se.golden.map(function (y) { return se.list.filter(function (x) { return x.year === y; })[0]; });

    var s5 = '<div class="timing-hero">' +
      '<p class="eyebrow eyebrow--gold">언제부터 돈이 슬슬 들어올까?</p>' +
      '<div class="timing-hero__main">' + transItem.year + '년 · ' + transItem.hanja + '(' + transItem.ko + ')년</div>' +
      '<p class="timing-hero__text">' + se.transitionReason + '</p>' +
      '<div class="timing-hero__grid">' +
      '<div class="th-cell"><span>지금 대운</span><b>' + (curD ? curD.ko + '(' + curD.hanja + ')' : '첫 대운 전') + '</b><small>' + (curD ? curD.yearStart + '~' + curD.yearEnd + '년' : '') + '</small></div>' +
      '<div class="th-cell"><span>다음 대운</span><b>' + (nextD ? nextD.ko + '(' + nextD.hanja + ')' : '-') + '</b><small>' + (nextD ? nextD.yearStart + '년 시작 · ' + da.yearsToNextChange + '년 남음' : '') + '</small></div>' +
      '<div class="th-cell"><span>황금 해 Top 2</span><b>' + goldenItems.map(function (x) { return x.year + ' ' + x.ko; }).join(' · ') + '</b><small>10년 중 재물 지수 최고</small></div>' +
      '<div class="th-cell"><span>조심할 해</span><b>' + cautionItem.year + ' ' + cautionItem.hanja + '(' + cautionItem.ko + ')</b><small>' + cautionItem.keyword + '</small></div>' +
      '</div></div>';

    s5 += '<div class="daeun-info">' +
      '<span class="birth-pill">' + (sj.gender === 'male' ? '남성' : '여성') + ' · ' + (da.yangYear ? '양간' : '음간') + ' → ' + da.directionLabel + '</span>' +
      '<span class="birth-pill">대운수 ' + da.startAge + '세</span>' +
      '<span class="birth-pill">지금 만 ' + (da.currentAge != null ? da.currentAge : '?') + '세</span>' +
      '</div>';
    if (curD) {
      var ctg = D.TEN_GODS[curD.stemTG];
      s5 += '<div class="daeun-current">' +
        '<div class="daeun-current__head"><span class="daeun-current__badge">지금 대운</span><span class="daeun-current__age">만 ' + curD.ageStart + '~' + curD.ageEnd + '세 · ' + curD.yearStart + '~' + curD.yearEnd + '년</span></div>' +
        '<div class="daeun-hero"><div><div class="daeun-hero__hanja">' + curD.hanja + ' <span class="daeun-hero__ko">' + curD.ko + '</span></div></div>' +
        '<div class="daeun-hero__tg"><b>' + curD.stemTG + ' 대운</b><span>' + ctg.keyword + '의 기운</span></div></div>' +
        '<div class="daeun-line"><b>재물</b><span>' + ctg.daeunWealth + '</span></div>' +
        '<div class="daeun-line"><b>커리어</b><span>' + ctg.daeunCareer + '</span></div>' +
        (curD.highlight ? '<div style="margin-top:10px"><span class="hl-badge">★ ' + curD.highlight + '</span></div>' : '') +
        '<div class="daeun-score"><span class="daeun-score__label">재물 지수</span><div class="daeun-score__track"><div class="daeun-score__fill" style="width:' + curD.score + '%"></div></div><span class="daeun-score__num">' + curD.score + '점</span></div>' +
        (nextD ? '<p class="note" style="margin-top:10px"><b>다음 대운 ' + nextD.ko + '(' + nextD.hanja + ')</b>까지 <b>' + da.yearsToNextChange + '년</b> 남았어요. ' + nextD.yearStart + '년부터 ' + nextD.yearEnd + '년까지 이어져요.</p>' : '') +
        '</div>';
    } else if (curIdx >= 0) {
      s5 += '<div class="daeun-current"><div class="daeun-current__head"><span class="daeun-current__badge">지금 대운</span><span class="daeun-current__age">만 ' + (da.currentAge != null ? da.currentAge : '?') + '세</span></div>' +
        '<div class="daeun-line"><span>대운의 흐름이 이어지는 시기예요. 아래 그래프에서 지나온 대운과 앞으로의 대운을 눌러 확인해 보세요.</span></div></div>';
    } else {
      s5 += '<div class="daeun-current"><div class="daeun-current__head"><span class="daeun-current__badge">첫 대운 전</span><span class="daeun-current__age">' + da.startAge + '세부터 대운 시작</span></div>' +
        '<div class="daeun-line"><span>지금은 타고난 기운을 바탕으로 하는 시기예요. 첫 대운까지 ' + (da.startAge - (da.currentAge || 0)) + '년 남았어요.</span></div></div>';
    }
    s5 += '<div class="chart-wrap">' + daeunChart(chartItems, selIdx, curIdx) + '</div>' +
      '<p class="note" style="margin-top:0">그래프의 점을 눌러 그 시기의 풀이를 볼 수 있어요. <b>★</b> 표시는 기운이 좋은 전성기 대운이에요.</p>' +
      '<div class="daeun-chips">' + chartItems.map(function (d, i) {
        var cls = 'daeun-chip' + (i === curIdx ? ' is-current' : '') + (i === selIdx ? ' is-selected' : '');
        return '<button type="button" class="' + cls + '" data-daeun-idx="' + i + '"><span class="daeun-chip__age">' + d.ageStart + '세~</span><span class="daeun-chip__hanja">' + d.ko + '</span><span class="daeun-chip__tg">' + d.stemTG + '</span><span class="daeun-chip__yr">' + d.yearStart + '~' + d.yearEnd + '</span></button>';
      }).join('') + '</div>' +
      (selIdx === curIdx ? '<p class="note" style="margin-top:0">다른 대운을 누르면 그 시기의 재물·커리어 풀이가 여기에 보여요. 대운 카드의 점수는 그 10년의 재물 기운을 100점 만점으로 나타낸 것이에요.</p>' : daeunDetailHtml(selD, false)) +
      '<p class="note">대운수는 출생 시각에서 절입 시각까지의 일수를 3일=1년으로 나눈 값이에요(약 ' + da.startAgeExact + '년, 학파에 따라 ±1세 차이가 있어요). ' +
      (da.approx ? '<b>태어난 시간을 몰라 정오 기준으로 계산한 근사값이에요.</b>' : '출생 시각 기준으로 계산했어요.') + '</p>';
    h += accCard('saju-5', 'STEP 05 · 대운 로드맵', '10년 대운 로드맵 · 돈이 슬슬 들어오는 시기', '대운 전환 연도와 전성기', s5);

    return h;
  }

  /* ────────────────────────── 탭 3 · 행운 처방 (v2) ────────────────────────── */
  function fhCell(label, val) {
    return '<div class="fh-cell"><span class="fh-cell__label">' + label + '</span><span class="fh-cell__value">' + (val || '-') + '</span></div>';
  }

  function renderLucky(ctx) {
    var sj = ctx.saju, st = ctx.st, ys = ctx.ys;
    var yEl = D.ELEMENTS[ys.yongEl], gEl = D.ELEMENTS[ys.giEl];
    var pp = (ctx.pat && ctx.pat.pattern) || {};
    loadColorFresh();
    if (state.colorSel >= yEl.colors.length) state.colorSel = 0;
    var selColor = yEl.colors[state.colorSel] || yEl.colors[0];
    var h = '';

    /* ① 용신 처방 — 컬러·아이템·체크리스트 */
    var s1 = '<div class="prescription-head"><span class="el-emblem" style="background:' + yEl.soft + ';color:' + yEl.ink + '">' + yEl.hanja + '</span>' +
      '<div><h2>용신 ' + yEl.name + '(' + yEl.hanja + ')으로 채워요</h2><p>' + yEl.full + '의 기운 · ' + yEl.nature + ' · ' + ys.yongRole + '</p></div></div>' +
      '<p class="section-lead">' + yEl.summary + '</p>' +
      '<div class="excess-note"><b>기신 ' + gEl.name + '(' + gEl.hanja + ') 주의</b> — ' + gEl.excessCaution + '</div>';

    s1 += '<h3 class="sub-title">행운 컬러</h3>' +
      '<div class="swatches">' + yEl.colors.map(function (c, i) {
        var on = i === state.colorSel;
        return '<button type="button" class="swatch' + (on ? ' is-selected' : '') + '" data-color-idx="' + i + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
          '<span class="swatch__chip" style="background:' + c.hex + '"><span class="swatch__check">' + svgIcon('check') + '</span></span>' +
          '<span class="swatch__name">' + c.name + '</span><span class="swatch__hex">' + c.hex + '</span><span class="swatch__use">' + c.use + '</span></button>';
      }).join('') + '</div>' +
      '<div class="swatch-copy-row"><div class="swatch-copy-row__text">오늘의 컬러 · ' + selColor.name + ' <small>' + selColor.hex + ' · ' + selColor.use + '</small></div>' +
      '<button type="button" class="copy-btn" data-action="copy-color">코드 복사</button></div>';

    s1 += '<h3 class="sub-title">행운 아이템 4가지</h3>' +
      '<div class="item-list">' + yEl.items.map(function (it) {
        return '<div class="item-card"><span class="item-card__cat" style="background:' + yEl.soft + ';color:' + yEl.ink + '">' + it.cat + '</span>' +
          '<div><div class="item-card__title">' + it.title + '</div><p class="item-card__desc">' + it.desc + '</p></div></div>';
      }).join('') + '</div>';

    s1 += '<h3 class="sub-title">숫자 · 방향 · 장소</h3>' +
      '<div class="stat-grid">' +
      '<div class="stat-box"><span class="stat-box__label">행운의 숫자</span><span class="stat-box__value">' + yEl.numbers.join(' · ') + '</span></div>' +
      '<div class="stat-box"><span class="stat-box__label">행운의 방향</span><span class="stat-box__value">' + yEl.direction + '<small style="font-size:14px;color:var(--muted);font-weight:700"> · ' + yEl.directionSub + '</small></span></div>' +
      '<div class="stat-box stat-box--wide"><span class="stat-box__label">어울리는 장소</span><span class="stat-box__value stat-box__value--sm">' + yEl.places + '</span></div>' +
      '</div>' +
      '<ul class="habit-list">' + yEl.habits.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';

    var done = state.checks.done, n = done.filter(Boolean).length;
    s1 += '<h3 class="sub-title">오늘의 개운 체크리스트</h3>' +
      '<div class="checklist-progress"><div class="checklist-progress__bar"><div class="checklist-progress__fill" style="width:' + Math.round(n / 3 * 100) + '%"></div></div><span class="checklist-progress__num">' + n + ' / 3 완료</span></div>' +
      '<div class="checklist">' + yEl.checklist.map(function (txt, i) {
        var on = !!done[i];
        return '<button type="button" class="check-item' + (on ? ' is-done' : '') + '" data-check-idx="' + i + '" aria-pressed="' + (on ? 'true' : 'false') + '"><span class="check-item__box"></span><span class="check-item__text">' + txt + '</span></button>';
      }).join('') + '</div>' +
      (n === 3 ? '<p class="checklist-done">오늘의 개운 완료! 부족한 기운을 잘 채웠어요.' + (stampState() === 'done' ? ' 오늘의 복 기운 출석 도장도 찍혀 있어요.' : '') + '</p>' : '<p class="note">체크한 내용은 이 기기에 오늘 하루 동안 저장돼요. 3가지 모두 하면 오늘의 개운 출석 도장도 함께 찍혀요.</p>');

    h += accCard('lucky-1', '행운 처방 ① · 용신', '용신 ' + yEl.name + '(' + yEl.hanja + ') 행운 컬러 · 아이템 · 체크리스트', '컬러 3 · 아이템 4 · 오늘의 개운 체크리스트 3', s1);

    /* ② 사는 환경 + 풍수 */
    var env = ctx.env, best = env.best;
    var s2 = '<p class="section-lead">내 사주가 편안함을 느끼는 곳은 <b>' + best.name + '</b>이에요. ' + best.reason + '</p>' +
      '<div class="env-list">' + env.list.map(function (e) {
        return '<div class="env-row' + (e.isBest ? ' is-best' : '') + '">' +
          '<div class="env-row__top"><span class="env-row__name">' + (e.isBest ? '★ ' : '') + e.name + ' <small>' + e.hanja + '</small></span><span class="env-row__pct">' + e.pct + '%</span></div>' +
          '<div class="env-track"><div class="env-fill" style="width:' + e.pct + '%"></div></div>' +
          '<p class="env-row__reason">' + e.reason + '</p></div>';
      }).join('') + '</div>' +
      '<div class="env-best">' +
      '<p class="eyebrow eyebrow--gold">추천 환경 · ' + best.name + '</p>' +
      '<h3 class="env-best__title">' + best.tagline + '</h3>' +
      '<p class="read-block__text">' + best.vibe + '</p>' +
      '<div class="read-block"><div class="read-block__label">이런 동네가 좋아요</div><p class="read-block__text">' + best.neighborhoods + '</p></div>' +
      '<div class="read-box read-box--tip"><div class="read-block__label">집 안에서는 이렇게</div><p class="read-block__text">' + best.livingTip + '</p></div>' +
      '</div>';
    var fh = env.house || {};
    s2 += '<h3 class="sub-title">집 안 풍수 — 용신 ' + yEl.name + '의 기운을 들여요</h3>' +
      '<div class="fh-grid">' +
      fhCell('방향', fh.direction) + fhCell('빛', fh.light) + fhCell('층수 감각', fh.floor) +
      fhCell('인테리어 재질', fh.material) + fhCell('식물', fh.plants) + fhCell('소품·장식', fh.decor) +
      '<div class="fh-cell fh-cell--wide"><span class="fh-cell__label">배치</span><span class="fh-cell__value">' + (fh.layout || '-') + '</span></div>' +
      '</div>';
    h += accCard('lucky-2', '행운 처방 ② · 사는 곳', '나와 맞는 사는 환경 · 집 안 풍수', '바다·강 vs 산·숲 vs 도심 vs 교외', s2);

    /* ③ 귀인 + 조심할 거래 */
    var nob = ctx.noble;
    var s3 = '<p class="section-lead">내 돈을 도와주는 귀인 띠와 유형이에요. 천을귀인과 용신 삼합을 함께 봤어요.</p>' +
      '<div class="noble-chips">' + nob.animals.map(function (a) {
        return '<span class="noble-chip"><b>' + a.animal + '</b><span class="noble-chip__hanja">' + a.hanja + '</span><small>' + a.kinds.join(' · ') + '</small></span>';
      }).join('') + '</div>' +
      '<h3 class="sub-title">돈을 부르는 귀인 유형</h3>' +
      nob.types.map(function (tp) {
        return '<div class="noble-card"><div class="noble-card__head"><span class="noble-card__cat">' + tp.cat + ' 귀인</span><b>' + tp.who + '</b></div>' +
          '<p class="noble-card__style">' + tp.style + '</p><p class="noble-card__tip">' + tp.tip + '</p></div>';
      }).join('') +
      '<h3 class="sub-title">조심할 돈 거래 유형 — 기신 ' + gEl.name + '(' + gEl.hanja + ')</h3>' +
      '<ul class="caution-list">' + nob.cautionDeal.map(function (c) { return '<li>' + c + '</li>'; }).join('') + '</ul>' +
      (pp.trap ? '<div class="read-box read-box--warn"><div class="read-block__label">내 돈 구조에서 특히 조심할 점</div><p class="read-block__text">' + pp.trap + '</p></div>' : '');
    h += accCard('lucky-3', '행운 처방 ③ · 귀인', '돈을 부르는 귀인 띠 · 조심할 돈 거래', '천을귀인·용신 삼합 띠와 귀인 성향', s3);

    return h;
  }

  function loadColorFresh() {
    var saved = storeGet(KEY_COLOR);
    if (saved && saved.ymd === state.todayYMD && typeof saved.idx === 'number') state.colorSel = saved.idx;
  }

  /* ────────────────────────── 탭 4 · 미래 10년 (2027 + 2027~2036 세운) ────────────────────────── */
  function monthDetailText(mo) {
    var tg = D.TEN_GODS[mo.stemTG];
    var ko = S.STEM_KO[mo.stem] + S.BRANCH_KO[mo.branch];
    var s = mo.m + '월은 ' + mo.hanja + '(' + ko + ')월 — ' + mo.stemTG + ' 기운이 들어오는 달이에요. ' + tg.wealthStyle;
    if (mo.score >= 75) s += ' 재물 흐름이 활발하니, 중요한 결정이나 거래는 이 달에 몰아 보세요.';
    else if (mo.score <= 45) s += ' 흐름이 잠시 쉬어 가요. 지출을 살피고 준비하는 데 쓰면 좋아요.';
    else s += ' 무난한 흐름이에요. 하던 일을 차분히 이어 가면 좋아요.';
    return s;
  }

  function render2027(ctx) {
    var y = ctx.y27, Y = D.YEAR2027;
    var bestMs = y.best.map(function (b) { return b.m; });
    if (state.monthSel == null) state.monthSel = y.best[0].m;
    var selM = y.months.filter(function (m) { return m.m === state.monthSel; })[0] || y.months[0];
    var h = '';

    /* ① 2027 정미년 */
    var s1 = '<div class="year-hero"><div class="year-ganji" aria-hidden="true"><span class="year-ganji__stem">丁</span><span class="year-ganji__branch">未</span></div>' +
      '<div><h2>2027 정미년</h2><p>丁未年 · ' + Y.subtitle + '</p></div></div>' +
      '<p class="section-lead" style="margin-bottom:0">' + Y.intro + '</p>';

    s1 += '<div class="y27-score" style="margin-top:14px"><span class="y27-score__num">' + y.score + '<small>점</small></span>' +
      '<div class="y27-score__body"><div class="y27-score__headline">' + y.text.headline + '</div>' +
      '<div class="y27-score__track"><div class="y27-score__fill" style="width:' + y.score + '%"></div></div>' +
      '<div class="y27-score__cap">' + ctx.saju.dayMaster.ko + ctx.saju.dayMaster.elName + ' 일간 기준 · ' + y.hanja + '년 · ' + y.tenGod + '의 해</div></div></div>' +
      '<div class="y27-blocks">' +
      '<div class="y27-block"><div class="y27-block__label">재물 흐름</div><p class="y27-block__text">' + y.text.wealth + '</p></div>' +
      '<div class="y27-block"><div class="y27-block__label">기회가 오는 곳</div><p class="y27-block__text">' + y.text.chance + '</p></div>' +
      '<div class="y27-block"><div class="y27-block__label">조심할 부분</div><p class="y27-block__text">' + y.text.caution + '</p></div>' +
      '<div class="y27-block y27-block--tip"><div class="y27-block__label">2027년 한 해 팁</div><p class="y27-block__text">' + y.text.tip + '</p></div>' +
      '</div>';

    s1 += '<h3 class="sub-title">2027 월별 재물 달력</h3>' +
      '<div class="month-chart" role="group" aria-label="2027년 월별 재물 점수">' + y.months.map(function (mo) {
        var pct = 14 + ((mo.score - 20) / 76) * 86;
        pct = Math.max(12, Math.min(100, pct));
        var isBest = bestMs.indexOf(mo.m) !== -1, isLow = mo.m === y.low.m, isSel = mo.m === state.monthSel;
        return '<button type="button" class="month-bar' + (isBest ? ' is-best' : '') + (isLow ? ' is-low' : '') + (isSel ? ' is-selected' : '') + '" data-month="' + mo.m + '" aria-label="' + mo.m + '월 재물 점수 ' + mo.score + '점" aria-pressed="' + (isSel ? 'true' : 'false') + '">' +
          '<span class="month-bar__col" style="height:' + pct.toFixed(0) + '%"></span><span class="month-bar__m">' + mo.m + '</span></button>';
      }).join('') + '</div>' +
      '<div class="month-legend"><span><i class="legend-dot" style="background:linear-gradient(180deg,#D9A84A,#C2703D)"></i>재물이 움직이는 달</span><span><i class="legend-dot" style="background:#E4DCCB"></i>무난한 달</span><span><i class="legend-dot" style="background:#C9D3DE"></i>쉬어 가는 달</span></div>' +
      '<div class="month-detail">' +
      '<div class="month-detail__head"><span class="month-detail__title">' + selM.m + '월 · ' + selM.hanja + '월</span>' +
      (bestMs.indexOf(selM.m) !== -1 ? '<span class="hl-badge">★ 재물월</span>' : '') +
      '<span class="month-detail__score">' + selM.score + '점</span></div>' +
      '<p class="month-detail__text">' + monthDetailText(selM) + '</p>' +
      '</div>' +
      '<p class="month-summary">2027년에는 <b>' + y.best.map(function (b) { return b.m + '월'; }).join(', ') + '</b>에 재물의 흐름이 가장 활발해요. ' + y.low.m + '월은 한 박자 쉬어 가며 지출을 살펴보세요.</p>';
    h += accCard('y2027-1', '미래 ① · 정미년', '2027 정미년 심층 풀이 · 월별 재물 달력', '정미년의 기운과 12개월 흐름', s1);

    /* ② 10년 세운 2027~2036 */
    var se = ctx.seun;
    if (state.yearSel == null || !se.list.some(function (x) { return x.year === state.yearSel; })) state.yearSel = se.transition;
    var selY = se.list.filter(function (x) { return x.year === state.yearSel; })[0] || se.list[0];
    var transItem = se.list.filter(function (x) { return x.year === se.transition; })[0] || se.list[0];
    var cautionItem = se.list.filter(function (x) { return x.year === se.caution; })[0] || se.list[0];
    var goldenItems = se.golden.map(function (yy) { return se.list.filter(function (x) { return x.year === yy; })[0]; });

    var s2 = '<div class="y10-summary">' +
      '<div class="y10-pill y10-pill--trans"><span>돈이 들어오는 전환 해</span><b>' + transItem.year + '년 ' + transItem.hanja + '</b></div>' +
      '<div class="y10-pill y10-pill--gold"><span>황금 해 Top 2</span><b>' + goldenItems.map(function (x) { return x.year + ' ' + x.hanja; }).join(' · ') + '</b></div>' +
      '<div class="y10-pill y10-pill--caution"><span>조심할 해</span><b>' + cautionItem.year + '년 ' + cautionItem.hanja + '</b></div>' +
      '</div>';

    s2 += '<div class="y10-chart" role="group" aria-label="2027년부터 2036년까지 세운 재물 지수">' + se.list.map(function (x) {
      var pct = Math.max(12, Math.min(100, Math.round(12 + ((x.score - 20) / 76) * 88)));
      var cls = 'y10-bar' + (se.golden.indexOf(x.year) !== -1 ? ' is-golden' : '') + (x.year === se.transition ? ' is-transition' : '') + (x.year === se.caution ? ' is-caution' : '') + (x.year === state.yearSel ? ' is-selected' : '');
      return '<button type="button" class="' + cls + '" data-year="' + x.year + '" aria-label="' + x.year + '년 재물 지수 ' + x.score + '점" aria-pressed="' + (x.year === state.yearSel ? 'true' : 'false') + '">' +
        '<span class="y10-bar__score">' + x.score + '</span>' +
        '<span class="y10-bar__colwrap"><span class="y10-bar__col" style="height:' + pct + '%"></span></span>' +
        '<span class="y10-bar__year">' + String(x.year).slice(2) + '</span></button>';
    }).join('') + '</div>' +
      '<div class="month-legend"><span><i class="legend-dot" style="background:linear-gradient(180deg,#D9A84A,#C2703D)"></i>황금 해</span><span><i class="legend-dot" style="background:#2F6B4E"></i>돈이 들어오는 전환 해</span><span><i class="legend-dot" style="background:#C9D3DE"></i>조심할 해</span><span><i class="legend-dot" style="background:#E4DCCB"></i>무난한 해</span></div>';

    var badges = '';
    if (selY.year === se.transition) badges += '<span class="hl-badge">★ 돈이 들어오는 전환점</span>';
    if (se.golden.indexOf(selY.year) !== -1) badges += '<span class="hl-badge">★ 황금 해</span>';
    if (selY.year === se.caution) badges += '<span class="hl-badge hl-badge--cur">! 조심할 해</span>';
    if (selY.isDaeunStart) badges += '<span class="hl-badge hl-badge--cur">대운 시작 · ' + selY.daeunKo + '</span>';
    s2 += '<div class="y10-detail">' +
      '<div class="y10-detail__head"><span class="y10-detail__title">' + selY.year + '년 · ' + selY.hanja + '(' + selY.ko + ')</span>' +
      '<span class="y10-detail__score">' + selY.score + '점</span></div>' +
      '<div class="y10-detail__badges">' + badges + '<span class="chip chip--tg">' + selY.tg + ' · ' + selY.keyword + '</span><span class="chip">' + selY.levelLabel + '</span></div>' +
      '<p class="y10-detail__text">' + selY.detail + '</p>' +
      (selY.daeunKo ? '<p class="note">이 해의 대운 · <b>' + selY.daeunKo + '(' + selY.daeunHanja + ')</b>' + (selY.isDaeunStart ? ' — 올해 대운이 바뀌어요.' : '') + '</p>' : '') +
      '</div>' +
      '<p class="note">막대를 누르면 그 해의 간지·십성·풀이가 여기에 보여요. 재물 지수는 해마다 실제 연주 간지(2027 丁未 ~ 2036 丙辰)와 내 용신·희신·기신, 그 해 대운의 기운을 함께 계산한 값이에요.</p>';
    h += accCard('y2027-2', '미래 ② · 10년 세운', '향후 10년 세운 — 재물 흐름과 전환점', '2027~2036 연도별 간지·재물 지수·상세 풀이', s2);

    return h;
  }

  /* ────────────────────────── 공유 카드 (Canvas) ────────────────────────── */
  function shareText(ctx) {
    var v = ctx.dayV3Sel || ctx.v3;
    var t = v.fortune, sj = ctx.saju, le = D.ELEMENTS[ctx.ys.yongEl];
    var luckNum = le.numbers[t.today.d % le.numbers.length];
    var c = v.byKey, lc = v.luckyCard;
    var item0 = le.items && le.items[0];
    var lines = [
      '재물운 행운아이템 — ' + t.dateText,
      '',
      '오늘의 재물운 ' + t.score + '점 · ' + t.tier.label + ' (' + t.tier.badge + ')',
      t.summary,
      '',
      '· 종합 ' + c.overall.score + ' · 애정·대인 ' + c.love.score + ' · 건강 ' + c.health.score + ' · 직장·일 ' + c.work.score,
      '· 종합 한 줄: ' + c.overall.line,
      '· 들어오는 기운: ' + t.lines.incoming,
      '· 주의할 지출: ' + t.lines.caution,
      '· 오늘의 팁: ' + t.lines.tip,
      '· 하면 좋은 일: ' + t.good,
      '· 피할 일: ' + t.avoid,
      '· 오늘의 키워드: ‘' + lc.keyword + '’ — ' + lc.keywordDesc,
      '· 행운 행동: ' + lc.action + ' / 피할 지출: ' + lc.avoid,
      '· 오늘의 행운: ' + le.colors[0].name + ' ' + le.colors[0].hex + ' · 숫자 ' + luckNum + ' · ' + le.direction + (item0 ? ' · ' + item0.title : ''),
      '',
      '나는 ' + sj.dayMaster.ko + sj.dayMaster.elName + ' 일간(' + ctx.st.level + ') · 용신 ' + S.EL_NAME[ctx.ys.yongEl] + '(' + S.EL_HANJA[ctx.ys.yongEl] + ') · 2027년 ' + ctx.y27.tenGod + '의 해',
      D.DISCLAIMER
    ];
    return lines.join('\n');
  }

  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
  }
  function wrapLines(g, text, maxWidth) {
    var out = [], line = '';
    var chars = String(text).split('');
    for (var i = 0; i < chars.length; i++) {
      var test = line + chars[i];
      if (g.measureText(test).width > maxWidth && line.length) {
        /* 한글은 어절 중간에서도 자연스럽지만 공백 직전이면 그쪽에서 자름 */
        var sp = line.lastIndexOf(' ');
        if (sp > line.length - 8 && sp > 0) { out.push(line.slice(0, sp)); line = line.slice(sp + 1) + chars[i]; }
        else { out.push(line); line = chars[i]; }
      } else line = test;
    }
    if (line.length) out.push(line);
    return out;
  }
  function fitLines(g, text, maxWidth, maxLines) {
    var ls = wrapLines(g, text, maxWidth);
    if (ls.length > maxLines) {
      ls = ls.slice(0, maxLines);
      var last = ls[maxLines - 1];
      while (last.length > 1 && g.measureText(last + '…').width > maxWidth) last = last.slice(0, -1);
      ls[maxLines - 1] = last + '…';
    }
    return ls;
  }

  function drawShareCard(ctx) {
    var W = 1080, H = 1920;
    var cv = doc.createElement('canvas'); cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    var v = ctx.dayV3Sel || ctx.v3;
    var t = v.fortune, sj = ctx.saju, le = D.ELEMENTS[ctx.ys.yongEl];
    var c = v.byKey, lc = v.luckyCard;
    var luckNum = le.numbers[t.today.d % le.numbers.length];
    var item0 = le.items && le.items[0];
    var FONT = '"Apple SD Gothic Neo", "Noto Sans KR", "Noto Sans CJK KR", "Malgun Gothic", -apple-system, sans-serif';
    function font(w, size) { g.font = w + ' ' + size + 'px ' + FONT; }

    /* 배경 */
    g.fillStyle = '#FAF8F4'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(181,137,46,.08)'; g.beginPath(); g.arc(980, 80, 300, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(194,112,61,.07)'; g.beginPath(); g.arc(60, 1840, 280, 0, Math.PI * 2); g.fill();
    roundRect(g, 30, 30, W - 60, H - 60, 52); g.strokeStyle = '#E8DCC5'; g.lineWidth = 3; g.stroke();

    /* 상단 브랜드 */
    g.fillStyle = '#1E242B'; g.beginPath(); g.arc(92, 104, 30, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#D9B25F'; g.lineWidth = 4; g.beginPath(); g.arc(92, 104, 22, 0, Math.PI * 2); g.stroke();
    g.strokeRect(83, 95, 18, 18); g.fillStyle = '#D9B25F'; g.beginPath(); g.arc(92, 104, 3.4, 0, Math.PI * 2); g.fill();
    g.textAlign = 'left'; g.textBaseline = 'middle';
    font(800, 36); g.fillStyle = '#1E242B'; g.fillText('재물운 행운아이템', 138, 106);
    g.textAlign = 'right'; font(700, 27); g.fillStyle = '#8F6A1E';
    g.fillText(t.today.y + '.' + pad2(t.today.m) + '.' + pad2(t.today.d) + ' ' + t.weekday.replace('요일', ''), W - 78, 106);

    /* 제목 + 일진 */
    var cx = W / 2;
    g.textAlign = 'center';
    font(800, 30); g.fillStyle = '#A4582B'; g.fillText(dayEyebrow(v.ymd, t.today.m, t.today.d) + ' · ' + t.today.ganjiHanja + '일', cx, 190);

    /* 게이지 */
    var cy = 388, R = 144;
    g.lineWidth = 28; g.strokeStyle = '#EFE3C9'; g.lineCap = 'round';
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.stroke();
    var grad = g.createLinearGradient(cx - R, cy + R, cx + R, cy - R);
    grad.addColorStop(0, '#D9B25F'); grad.addColorStop(1, '#C2703D');
    g.strokeStyle = grad; g.lineWidth = 28;
    var start = -Math.PI / 2, end = start + (t.score / 100) * Math.PI * 2;
    g.beginPath(); g.arc(cx, cy, R, start, end); g.stroke();
    var ex = cx + R * Math.cos(end), ey = cy + R * Math.sin(end);
    g.fillStyle = '#FFFDF8'; g.beginPath(); g.arc(ex, ey, 14, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#C2703D'; g.lineWidth = 6; g.stroke();
    /* 점수 */
    font(800, 146); g.fillStyle = '#1E242B';
    var scoreStr = String(t.score);
    g.fillText(scoreStr, cx - 14, cy - 8);
    var sw = g.measureText(scoreStr).width;
    g.textAlign = 'left'; font(800, 40); g.fillStyle = '#3B444E'; g.fillText('점', cx - 14 + sw / 2 + 6, cy + 28);
    g.textAlign = 'center'; font(700, 26); g.fillStyle = '#6B7480'; g.fillText('100점 만점', cx, cy + 104);

    /* 등급 배지 */
    var tierColors = { gold: '#B5892E', good: '#C2703D', steady: '#4B5560', care: '#7C5442', guard: '#234B7C' };
    var bY = 552;
    font(800, 36); var bw = g.measureText(t.tier.label).width + 76;
    roundRect(g, cx - bw / 2, bY, bw, 70, 35); g.fillStyle = tierColors[t.tier.key] || '#B5892E'; g.fill();
    g.fillStyle = '#FFF9EE'; g.fillText(t.tier.label, cx, bY + 36);
    font(800, 29); g.fillStyle = '#8F6A1E'; g.fillText(t.tier.badge, cx, bY + 102);

    /* 한 줄 총평 */
    font(700, 33); g.fillStyle = '#1E242B';
    var sumLines = fitLines(g, t.summary, 900, 2);
    var sy = bY + 156;
    sumLines.forEach(function (ln) { g.fillText(ln, cx, sy); sy += 46; });

    /* 4대 운세 점수 밴드 */
    var band = [
      { label: '종합', score: c.overall.score, hot: true },
      { label: '애정·대인', score: c.love.score },
      { label: '건강', score: c.health.score },
      { label: '직장·일', score: c.work.score }
    ];
    var bx = 90, by = 806, bwid = 206, bgap = 12, bh = 100;
    band.forEach(function (b, i) {
      var x = bx + i * (bwid + bgap);
      roundRect(g, x, by, bwid, bh, 22);
      g.fillStyle = b.hot ? '#FFF3DA' : '#F4EFE5'; g.fill();
      g.strokeStyle = b.hot ? '#E6D2A6' : '#E7DFCF'; g.lineWidth = 2; g.stroke();
      g.textAlign = 'center';
      font(700, 23); g.fillStyle = b.hot ? '#8F6A1E' : '#6B7480'; g.fillText(b.label, x + bwid / 2, by + 28);
      font(800, 44); g.fillStyle = '#1E242B'; g.fillText(String(b.score), x + bwid / 2 - 8, by + 68);
      var nw = g.measureText(String(b.score)).width;
      g.textAlign = 'left'; font(700, 22); g.fillStyle = '#6B7480'; g.fillText('점', x + bwid / 2 - 8 + nw / 2 + 4, by + 74);
    });

    /* 오늘의 키워드 배너 */
    var ky = 922, kh = 108, kx = 90, kw = W - 180;
    roundRect(g, kx, ky, kw, kh, 24); g.fillStyle = '#1E242B'; g.fill();
    g.textAlign = 'left';
    font(700, 22); g.fillStyle = '#D9B25F'; g.fillText('오늘의 재물 키워드 · ' + lc.toneLabel, kx + 28, ky + 30);
    font(800, 46); g.fillStyle = '#FFF9EE'; g.fillText('‘' + lc.keyword + '’', kx + 28, ky + 74);
    var ww = g.measureText('‘' + lc.keyword + '’').width;
    var descX = kx + 28 + ww + 22;
    font(500, 23); g.fillStyle = '#E9E2D4';
    var dLines = fitLines(g, lc.keywordDesc, (kx + kw - 26) - descX, 2);
    var dy0 = ky + (dLines.length === 1 ? 68 : 50);
    dLines.forEach(function (ln, i) { g.fillText(ln, descX, dy0 + i * 30); });

    /* 구분선 */
    var divY = ky + kh + 26;
    g.strokeStyle = '#E5DAC5'; g.lineWidth = 2; g.beginPath(); g.moveTo(90, divY); g.lineTo(W - 90, divY); g.stroke();

    /* 재물 흐름 3줄 */
    var blocks = [
      { label: '들어오는 기운', text: t.lines.incoming, color: '#A4582B' },
      { label: '주의할 지출', text: t.lines.caution, color: '#7C5442' },
      { label: '오늘의 팁', text: t.lines.tip, color: '#8F6A1E' }
    ];
    g.textAlign = 'left';
    var fy = divY + 32;
    blocks.forEach(function (b) {
      font(800, 25); g.fillStyle = b.color; g.fillText(b.label, 96, fy + 4);
      font(500, 28); g.fillStyle = '#1E242B';
      var ls = fitLines(g, b.text, 884, 2);
      var ty = fy + 42;
      ls.forEach(function (ln) { g.fillText(ln, 96, ty); ty += 36; });
      fy += 126;
    });

    /* 가장 활발한 때 */
    var my = fy - 8;
    g.strokeStyle = '#E5DAC5'; g.lineWidth = 2; g.beginPath(); g.moveTo(90, my - 14); g.lineTo(W - 90, my - 14); g.stroke();
    font(800, 25); g.fillStyle = '#8F6A1E'; g.fillText('가장 활발한 때', 96, my + 16);
    font(700, 25); g.fillStyle = '#1E242B'; g.fillText(t.bestSlot.name + ' (' + t.bestSlot.range + ')', 96 + 204, my + 16);

    /* 행운 스트립 (컬러·숫자·방향) */
    var ly = my + 56;
    var cells = [
      { label: '행운 컬러', value: le.colors[0].name, swatch: le.colors[0].hex, w: 392 },
      { label: '행운 숫자', value: String(luckNum), w: 238 },
      { label: '방향', value: le.direction, w: 238 }
    ];
    var lx = 96;
    cells.forEach(function (c2) {
      roundRect(g, lx, ly, c2.w, 88, 22); g.fillStyle = '#F4EFE5'; g.fill(); g.strokeStyle = '#E7DFCF'; g.lineWidth = 2; g.stroke();
      g.textAlign = 'left'; font(700, 21); g.fillStyle = '#6B7480'; g.fillText(c2.label, lx + 20, ly + 25);
      var tx = lx + 20;
      if (c2.swatch) { roundRect(g, tx, ly + 44, 28, 28, 8); g.fillStyle = c2.swatch; g.fill(); g.strokeStyle = 'rgba(30,36,43,.18)'; g.lineWidth = 2; g.stroke(); tx += 38; }
      font(800, 28); g.fillStyle = '#1E242B'; g.fillText(c2.value, tx, ly + 61);
      lx += c2.w + 10;
    });

    /* 행운 아이템 */
    var iy = ly + 100;
    roundRect(g, 96, iy, 888, 80, 22); g.fillStyle = '#FFF3DA'; g.fill(); g.strokeStyle = '#E6D2A6'; g.lineWidth = 2; g.stroke();
    g.textAlign = 'left'; font(700, 21); g.fillStyle = '#8F6A1E'; g.fillText('오늘의 행운 아이템', 120, iy + 24);
    font(800, 27); g.fillStyle = '#1E242B';
    g.fillText(item0 ? (item0.title + ' · ' + item0.cat) : '행운 처방 탭에서 확인', 120, iy + 56);

    /* 하단 요약 + 고지 */
    g.textAlign = 'center';
    font(700, 26); g.fillStyle = '#3B444E';
    g.fillText(sj.dayMaster.ko + sj.dayMaster.elName + ' 일간 · 용신 ' + S.EL_NAME[ctx.ys.yongEl] + '(' + S.EL_HANJA[ctx.ys.yongEl] + ') · 2027년 ' + ctx.y27.tenGod + '의 해', cx, iy + 122);
    font(500, 20); g.fillStyle = '#8A8F96';
    var dls = wrapLines(g, D.DISCLAIMER, 860);
    var ddy = iy + 162;
    dls.forEach(function (ln) { g.fillText(ln, cx, ddy); ddy += 26; });
    return cv;
  }

  function openShare() {
    if (!state.ctx) return;
    var ctx = state.ctx;
    state.share.v3 = ctx.dayV3Sel || ctx.v3;
    state.share.text = shareText(ctx);
    try {
      var cv = drawShareCard(ctx);
      state.share.dataUrl = cv.toDataURL('image/png');
      $('sharePreview').src = state.share.dataUrl;
    } catch (e) { state.share.dataUrl = ''; }
    $('shareModal').hidden = false;
  }

  function closeShare() { $('shareModal').hidden = true; }

  function dataUrlToBlob(dataUrl) {
    var parts = dataUrl.split(','), bin = root.atob(parts[1]), len = bin.length, arr = new Uint8Array(len);
    for (var i = 0; i < len; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: 'image/png' });
  }
  function saveShareImage() {
    if (!state.share.dataUrl) { toast('공유 카드를 만들지 못했어요. 다시 열어 주세요.'); return; }
    var fname = '재물운_행운아이템_' + state.todayYMD + '.png';
    try {
      var blob = dataUrlToBlob(state.share.dataUrl);
      var file = null;
      try { file = new File([blob], fname, { type: 'image/png' }); } catch (e) {}
      if (file && navigator.canShare && navigator.share && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: '재물운 행운아이템', text: state.share.text }).then(function () { toast('공유 창을 열었어요.'); }).catch(function () {});
        return;
      }
      if (navigator.share) {
        navigator.share({ title: '재물운 행운아이템', text: state.share.text }).then(function () {}).catch(function () {});
        return;
      }
    } catch (e) {}
    try {
      var a = doc.createElement('a'); a.href = state.share.dataUrl; a.download = fname;
      doc.body.appendChild(a); a.click(); doc.body.removeChild(a);
      toast('이미지를 저장했어요. 안 되면 길게 눌러 저장해 주세요.');
    } catch (e2) { toast('이미지를 길게 눌러 저장해 주세요.'); }
  }

  /* ────────────────────────── 내 정보 시트 ────────────────────────── */
  function openProfileSheet() {
    if (!state.profile) return;
    var p = state.profile;
    var sj = S.analyze(p);
    var summary = $('profileSummary');
    if (sj && sj.ok) {
      summary.innerHTML = '<div class="profile-summary__title">' + sj.dayMaster.title + ' · ' + D.DAY_MASTERS[sj.pillars.day.stem].title + '</div>' +
        '<div class="profile-summary__line"><b>' + sj.solar.text + '</b> ' + (sj.hasTime ? sj.timeText : '시간 모름') + ' · ' + (sj.calendar === 'lunar' ? '음력' : '양력') + ' · ' + (sj.gender === 'male' ? '남성' : '여성') + '</div>' +
        '<div class="profile-summary__line">부족한 오행 <b>' + sj.elements.lackingName + '(' + sj.elements.lackingHanja + ')</b> · 현재 대운 <b>' + (ctxDaeun(p) || '-') + '</b></div>';
    }
    var rb = $('resetBtn'); rb.textContent = '내 정보 초기화'; rb.removeAttribute('data-confirm');
    $('profileModal').hidden = false;
  }
  function ctxDaeun(p) {
    var sj = S.analyze(p); if (!sj.ok) return '';
    var da = S.daeun(sj, state.todayYMD);
    if (da.currentIndex < 0) return '첫 대운 전';
    var d = da.list[da.currentIndex];
    return d.ko + '(' + d.stemTG + ')';
  }
  function closeProfileSheet() { $('profileModal').hidden = true; }

  /* ────────────────────────── 이벤트 ────────────────────────── */
  function onDocumentClick(e) {
    var target = e.target.closest ? e.target.closest('[data-action],[data-tab],[data-cal],[data-leap],[data-gender],[data-color-idx],[data-daeun-idx],[data-month],[data-check-idx],[data-acc],[data-year],[data-day-offset]') : null;
    if (!target) {
      if (e.target && e.target.classList && e.target.classList.contains('modal')) {
        if (e.target.id === 'shareModal') closeShare();
        if (e.target.id === 'profileModal') closeProfileSheet();
      }
      return;
    }
    if (target.hasAttribute('data-tab')) { state.tab = target.getAttribute('data-tab'); renderTab(state.tab, false); root.scrollTo({ top: 0, behavior: 'auto' }); return; }
    if (target.hasAttribute('data-day-offset')) {
      var offv = +target.getAttribute('data-day-offset');
      if (offv >= -1 && offv <= 6) { state.dayOffset = offv; renderTab('today', false); root.scrollTo({ top: 0, behavior: 'auto' }); }
      return;
    }
    if (target.hasAttribute('data-cal')) { state.input.calendar = target.getAttribute('data-cal'); syncOnboardingUI(); return; }
    if (target.hasAttribute('data-leap')) { state.input.leap = target.getAttribute('data-leap') === '1'; syncOnboardingUI(); return; }
    if (target.hasAttribute('data-gender')) { state.input.gender = target.getAttribute('data-gender'); syncOnboardingUI(); return; }
    if (target.hasAttribute('data-color-idx')) {
      var i = +target.getAttribute('data-color-idx');
      if (state.ctx) {
        var el = D.ELEMENTS[state.ctx.saju.elements.lacking];
        if (i < el.colors.length) { saveColor(i); renderTab('lucky', false); toast(el.colors[i].name + ' ' + el.colors[i].hex + ' 컬러를 골랐어요.'); }
      }
      return;
    }
    if (target.hasAttribute('data-acc')) { var aid = target.getAttribute('data-acc'); state.openAcc[aid] = !accOpen(aid); renderTab(state.tab, false); return; }
    if (target.hasAttribute('data-year')) { state.yearSel = +target.getAttribute('data-year'); renderTab('2027', false); return; }
    if (target.hasAttribute('data-daeun-idx')) { state.daeunSel = +target.getAttribute('data-daeun-idx'); renderTab('saju', false); return; }
    if (target.hasAttribute('data-month')) { state.monthSel = +target.getAttribute('data-month'); renderTab('2027', false); return; }
    if (target.hasAttribute('data-check-idx')) {
      if (state.checks.ymd !== state.todayYMD) state.checks = { ymd: state.todayYMD, done: [false, false, false] };
      var ci = +target.getAttribute('data-check-idx');
      state.checks.done[ci] = !state.checks.done[ci];
      saveChecks();
      var n = state.checks.done.filter(Boolean).length;
      if (n === 3) {
        if (stampState() !== 'done') {
          var dnum = stampToday();
          renderTab('lucky', false);
          toast('개운 체크리스트 완료! ' + streakToast(dnum));
        } else {
          renderTab('lucky', false);
          toast('오늘의 개운 체크리스트를 모두 해냈어요!');
        }
      } else {
        renderTab('lucky', false);
      }
      return;
    }
    var action = target.getAttribute('data-action');
    switch (action) {
      case 'stamp': {
        var day = stampToday();
        if (day == null) { toast('오늘 도장은 이미 찍었어요.'); break; }
        state.dayOffset = 0;
        renderTab('today', false);
        toast(streakToast(day));
        break;
      }
      case 'open-lucky-card': {
        if (!state.cardOpened) {
          saveCardOpened();
          state.cardAnim = true;
          renderTab('today', false);
          state.cardAnim = false;
          toast('오늘의 행운 카드를 열었어요!');
        }
        break;
      }
      case 'copy-card': {
        if (!state.selV3) break;
        var cc = state.selV3.luckyCard;
        var cardText = '오늘의 행운 한 장 — ‘' + cc.keyword + '’ ' + cc.keywordDesc + ' · 행운 행동: ' + cc.action + ' · 피할 지출: ' + cc.avoid + ' — 재물운 행운아이템';
        copyText(cardText).then(function (ok) { toast(ok ? '행운 카드 문구를 복사했어요.' : '복사가 되지 않으면 길게 눌러 선택해 주세요.'); });
        break;
      }
      case 'copy-oneline': {
        var ov = state.selV3 || (state.ctx && state.ctx.v3);
        copyText(ov ? S.oneLineOf(ov) : '').then(function (ok) { toast(ok ? '1줄 결과 문구를 복사했어요.' : '복사가 되지 않으면 길게 눌러 선택해 주세요.'); });
        break;
      }
      case 'share-oneline': {
        var sv = state.share.v3 || (state.ctx && state.ctx.v3);
        copyText(sv ? S.oneLineOf(sv) : '').then(function (ok) { toast(ok ? '1줄 결과 문구를 복사했어요.' : '복사가 되지 않으면 길게 눌러 선택해 주세요.'); });
        break;
      }
      case 'open-share': openShare(); break;
      case 'close-share': closeShare(); break;
      case 'share-image': saveShareImage(); break;
      case 'share-text': copyText(state.share.text || (state.ctx ? shareText(state.ctx) : '')).then(function (ok) { toast(ok ? '공유 문구를 복사했어요.' : '복사가 되지 않으면 길게 눌러 선택해 주세요.'); }); break;
      case 'copy-text': copyText(state.ctx ? shareText(state.ctx) : '').then(function (ok) { toast(ok ? '오늘의 재물운 문구를 복사했어요.' : '복사가 되지 않으면 길게 눌러 선택해 주세요.'); }); break;
      case 'copy-color': {
        if (!state.ctx) break;
        var el2 = D.ELEMENTS[state.ctx.saju.elements.lacking];
        var c = el2.colors[state.colorSel] || el2.colors[0];
        copyText(c.hex).then(function (ok) { toast(ok ? c.name + ' 색상 코드 ' + c.hex + '를 복사했어요.' : '색상 코드는 ' + c.hex + '예요.'); });
        break;
      }
      case 'close-profile': closeProfileSheet(); break;
      case 'edit-profile':
        closeProfileSheet();
        state.editMode = true; state.otherMode = false;
        setInputFromProfile(state.profile);
        showOnboarding({ edit: true });
        break;
      case 'other-profile':
        closeProfileSheet();
        state.otherMode = true; state.editMode = false;
        resetInput();
        showOnboarding({ other: true });
        break;
      case 'reset-profile': {
        var rb = $('resetBtn');
        if (rb.getAttribute('data-confirm') === '1') {
          storeDel(KEY_PROFILE); storeDel(KEY_CHECK); storeDel(KEY_COLOR);
          state.profile = null; state.guest = null; state.ctx = null;
          closeProfileSheet(); resetInput();
          showOnboarding({});
          toast('저장된 내 정보를 지웠어요.');
        } else {
          rb.setAttribute('data-confirm', '1');
          rb.textContent = '정말 초기화할까요? 한 번 더 눌러 주세요';
        }
        break;
      }
      case 'guest-return': state.guest = null; state.dayOffset = 0; renderAll(); break;
      case 'guest-save':
        if (state.guest) { state.profile = state.guest; storeSet(KEY_PROFILE, state.profile); state.guest = null; state.dayOffset = 0; renderAll(); toast('이 사람 정보를 내 정보로 저장했어요.'); }
        break;
    }
  }

  function bindEvents() {
    doc.addEventListener('click', onDocumentClick);
    $('profileForm').addEventListener('submit', onSubmit);
    $('profileChip').addEventListener('click', openProfileSheet);
    $('birthInput').addEventListener('input', function () {
      var digits = this.value.replace(/\D/g, '').slice(0, 8);
      var out = digits;
      if (digits.length > 6) out = digits.slice(0, 4) + '.' + digits.slice(4, 6) + '.' + digits.slice(6);
      else if (digits.length > 4) out = digits.slice(0, 4) + '.' + digits.slice(4);
      this.value = out;
      this.classList.remove('is-error'); $('birthError').hidden = true;
      if (digits.length === 8) {
        state.input.y = +digits.slice(0, 4); state.input.m = +digits.slice(4, 6); state.input.d = +digits.slice(6, 8);
      } else { state.input.y = null; state.input.m = null; state.input.d = null; }
    });
    $('timeToggle').addEventListener('click', function () {
      state.input.timeUnknown = !state.input.timeUnknown;
      syncOnboardingUI();
    });
    $('hourSel').addEventListener('change', function () { state.input.hour = Number(this.value); });
    $('minSel').addEventListener('change', function () { state.input.minute = Number(this.value); });
    $('cancelEdit').addEventListener('click', function () {
      state.editMode = false; state.otherMode = false;
      if (state.profile) { state.tab = state.tab || 'today'; renderAll(); }
      else showOnboarding({});
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { if (!$('shareModal').hidden) closeShare(); if (!$('profileModal').hidden) closeProfileSheet(); }
    });
  }

  /* ────────────────────────── 시작 ────────────────────────── */
  function init() {
    populateSelects();
    bindEvents();
    loadChecks(false);
    loadStreak();
    loadCardOpened();
    var saved = storeGet(KEY_PROFILE);
    if (saved && typeof saved.y === 'number') {
      var test = S.analyze(saved);
      if (test.ok) {
        state.profile = saved;
        setInputFromProfile(saved);
        renderAll();
        return;
      }
    }
    resetInput();
    showOnboarding({});
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : globalThis);
