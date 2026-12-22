/* 재물운 행운아이템 — 화면·상호작용·공유 카드 (app.js) */
(function (root) {
  'use strict';
  var S = root.WF.Saju, D = root.WF.Data, doc = root.document;

  var KEY_PROFILE = 'wf_profile_v1';
  var KEY_CHECK = 'wf_checklist_v1';
  var KEY_COLOR = 'wf_color_v1';

  var state = {
    profile: null, guest: null,
    view: 'input', tab: 'today',
    otherMode: false, editMode: false,
    input: { y: null, m: null, d: null, calendar: 'solar', leap: false, gender: 'male', timeUnknown: true, hour: 0, minute: 0 },
    checks: { ymd: '', done: [false, false, false] },
    colorSel: 0,
    daeunSel: null,
    monthSel: null,
    todayYMD: S.kstTodayYMD(),
    share: { dataUrl: '', text: '' }
  };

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
    state.daeunSel = null; state.monthSel = null; state.colorSel = 0;
    loadChecks(true);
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

  /* ────────────────────────── 계산 ────────────────────────── */
  function computeCtx(profile) {
    var saju = S.analyze(profile);
    if (!saju.ok) return null;
    var lite = S.analyze({ y: profile.y, m: profile.m, d: profile.d, calendar: profile.calendar, leap: !!profile.leap, gender: profile.gender, hour: null, minute: 0 });
    var daeun = S.daeun(saju, state.todayYMD);
    var today = S.todayFortune(lite, state.todayYMD);
    var y27 = S.year2027(saju);
    return { profile: profile, saju: saju, lite: lite, daeun: daeun, today: today, y27: y27 };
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

  function renderToday(ctx) {
    var t = ctx.today, dm = ctx.lite.dayMaster;
    var le = D.ELEMENTS[ctx.lite.elements.lacking];
    var h = '';
    h += '<section class="hero-card">' +
      '<div class="hero-top"><span class="eyebrow eyebrow--gold">오늘의 재물운</span><span class="hero-date">' + (t.today.m) + '월 ' + (t.today.d) + '일 ' + t.weekday + '</span></div>' +
      '<div class="gauge-wrap">' + gaugeHtml(t.score) +
      '<div class="gauge-center"><div class="score-line"><span class="score-num">' + t.score + '</span><span class="score-unit">점</span></div><span class="score-label">오늘의 재물 지수</span></div>' +
      '</div>' +
      '<div><span class="tier-badge tier-badge--' + t.tier.key + '">' + t.tier.label + '</span></div>' +
      '<div class="tier-sub">' + t.tier.badge + '</div>' +
      '<p class="hero-summary">' + t.summary + '</p>' +
      '<div class="hero-meta"><span class="meta-pill">' + t.today.fullGanji + '</span><span class="meta-pill">부족한 오행 · ' + ctx.lite.elements.lackingName + '(' + ctx.lite.elements.lackingHanja + ') 보충</span></div>' +
      '<p class="hero-explain">생년월일과 오늘 일진(' + t.today.ganjiHanja + '일)의 기운을 합쳐 계산한 오늘의 재물 지수예요.</p>' +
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

    /* 행운 한 조각 */
    h += '<section class="card">' +
      '<div class="card-head"><h2 class="card-title">오늘의 행운 한 조각</h2><span class="card-head__sub">' + dm.ko + dm.elName + ' 일간</span></div>' +
      '<div class="lucky-strip">' +
      '<div class="lucky-mini"><span class="lucky-mini__label">행운 컬러</span><span class="lucky-mini__value"><span class="color-dot" style="background:' + le.colors[0].hex + '"></span>' + le.colors[0].name + '</span></div>' +
      '<div class="lucky-mini"><span class="lucky-mini__label">행운 숫자</span><span class="lucky-mini__value">' + t.lucky.number + '</span></div>' +
      '<div class="lucky-mini"><span class="lucky-mini__label">방향</span><span class="lucky-mini__value">' + le.direction + '</span></div>' +
      '</div></section>';

    h += '<div class="share-row">' +
      '<button type="button" class="btn btn--primary" data-action="open-share">' + svgIcon('share') + ' 공유 카드 만들기</button>' +
      '<button type="button" class="btn btn--ghost" data-action="copy-text">' + svgIcon('copy') + ' 텍스트 복사</button>' +
      '</div>';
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
    var W = 340, H = 190, left = 22, right = 318, top = 30, bottom = 150;
    var pts = items.map(function (d, i) {
      var x = n === 1 ? W / 2 : left + i * ((right - left) / (n - 1));
      var y = bottom - ((d.score - 20) / 80) * (bottom - top);
      return { x: x, y: Math.max(top - 8, Math.min(bottom, y)), d: d, i: i };
    });
    var line = smoothPath(pts);
    var area = line + ' L' + pts[n - 1].x.toFixed(1) + ' ' + bottom + ' L' + pts[0].x.toFixed(1) + ' ' + bottom + ' Z';
    var svg = '<svg class="daeun-chart" viewBox="0 0 340 186" role="img" aria-label="10년 대운 재물 지수 흐름 그래프">' +
      '<defs><linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9B25F" stop-opacity=".38"/><stop offset="1" stop-color="#D9B25F" stop-opacity="0"/></linearGradient></defs>' +
      '<line x1="16" y1="' + (bottom - 0.55 * (bottom - top)) + '" x2="324" y2="' + (bottom - 0.55 * (bottom - top)) + '" stroke="#EEE7D9" stroke-width="1"/>' +
      '<line x1="16" y1="' + top + '" x2="324" y2="' + top + '" stroke="#EEE7D9" stroke-width="1"/>' +
      '<path d="' + area + '" fill="url(#chartGrad)"/>' +
      '<path d="' + line + '" fill="none" stroke="#C2703D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
    pts.forEach(function (p) {
      var d = p.d, sel = p.i === selectedIdx, cur = p.i === currentIdx;
      if (d.highlight) {
        svg += '<text x="' + p.x + '" y="' + (p.y - 13) + '" text-anchor="middle" font-size="14" fill="#B5892E">★</text>';
      }
      if (sel) svg += '<circle cx="' + p.x + '" cy="' + p.y + '" r="10" fill="#F8E8DB" stroke="#C2703D" stroke-width="2"/>';
      svg += '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + (sel ? 5.5 : 4.5) + '" fill="' + (sel ? '#C2703D' : (cur ? '#B5892E' : '#FFFDF8')) + '" stroke="' + (cur ? '#8F6A1E' : '#C2703D') + '" stroke-width="' + (cur ? 3 : 2.4) + '"/>';
      svg += '<text class="chart-axis" x="' + p.x + '" y="172" text-anchor="middle">' + d.ageStart + '세</text>';
      svg += '<circle class="chart-pt" cx="' + p.x + '" cy="' + p.y + '" r="18" fill="transparent" data-daeun-idx="' + p.i + '" role="button" aria-label="만 ' + d.ageStart + '세 대운 ' + d.ko + ' 보기"/>';
    });
    svg += '</svg>';
    return svg;
  }

  function daeunDetailHtml(d, isCur) {
    var tg = D.TEN_GODS[d.stemTG];
    var h = '<div class="daeun-detail">' +
      '<div class="daeun-detail__head"><span class="daeun-detail__title">만 ' + d.ageStart + '~' + d.ageEnd + '세 · ' + d.hanja + '(' + d.ko + ')</span>' +
      (isCur ? '<span class="hl-badge hl-badge--cur">지금</span>' : '') +
      (d.highlight ? '<span class="hl-badge">★ ' + d.highlight + '</span>' : '') + '</div>' +
      '<div class="daeun-line"><b>재물</b><span>' + tg.daeunWealth + '</span></div>' +
      '<div class="daeun-line"><b>커리어</b><span>' + tg.daeunCareer + '</span></div>' +
      '<div class="daeun-score"><span class="daeun-score__label">재물 지수</span><div class="daeun-score__track"><div class="daeun-score__fill" style="width:' + d.score + '%"></div></div><span class="daeun-score__num">' + d.score + '점</span></div>' +
      '</div>';
    return h;
  }

  function renderSaju(ctx) {
    var sj = ctx.saju, dm = sj.dayMaster, dmData = D.DAY_MASTERS[sj.pillars.day.stem];
    var da = ctx.daeun;
    var h = '';

    /* 사주 팔자 */
    h += '<section class="card">' +
      '<div class="card-head"><h2 class="card-title">내 사주 팔자</h2><span class="card-head__sub">절기 기준 만세력</span></div>' +
      '<div class="birth-line">' +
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
        : '<p class="hidden-line">태어난 시간을 몰라 연·월·일 <b>삼주</b>로 풀이했어요. 시간을 넣으면 시주까지 볼 수 있어요.</p>') +
      '</section>';

    /* 오행 분포 */
    var el = sj.elements;
    h += '<section class="card">' +
      '<div class="card-head"><h2 class="card-title">오행 분포</h2><span class="card-head__sub">목·화·토·금·수</span></div>' +
      el.counts.map(function (c, i) {
        var e = D.ELEMENTS[i];
        return '<div class="el-row"><span class="el-name">' + e.name + '<small>' + e.hanja + '</small></span>' +
          '<div class="el-track"><div class="el-fill" style="width:' + Math.max(6, el.pct[i]) + '%;background:' + e.color + '"></div></div>' +
          '<span class="el-val">' + c + '개 <small>' + el.pct[i] + '%</small></span></div>';
      }).join('') +
      '<div class="el-badges">' +
      '<span class="el-badge el-badge--lack">부족한 오행 · ' + el.lackingName + '(' + el.lackingHanja + ') 보완</span>' +
      '<span class="el-badge el-badge--over">과한 오행 · ' + el.excessName + '(' + el.excessHanja + ') 주의</span>' +
      '</div>' +
      '<p class="note">' + (sj.hasTime ? '여덟 글자' : '여섯 글자') + '(천간·지지) 기준이에요. 지장간은 분포에 넣지 않았어요.' +
      (el.lackingTie ? ' 부족한 오행이 같아서 일간을 도와주는 기운을 우선 골랐어요.' : '') + '</p>' +
      '</section>';

    /* 타고난 재물 스타일 */
    var top = sj.tenGodTop || [];
    var topKey = top[0], top2Key = top[1];
    var tg = D.TEN_GODS[topKey];
    h += '<section class="card">' +
      '<p class="eyebrow">일간 풀이</p>' +
      '<div class="dm-head"><h3 class="dm-title">' + sj.dayMaster.title.replace(' 일간', '') + ' 일간 · ' + dmData.title + '</h3>' +
      '<p class="dm-tagline">' + dmData.tagline + '</p><span class="dm-pill">' + dmData.moneyType + '</span></div>' +
      '<div class="read-block"><div class="read-block__label">타고난 재물 스타일</div><p class="read-block__text">' + dmData.wealth + '</p></div>' +
      '<div class="read-block"><div class="read-block__label">돈 모으는 패턴</div><p class="read-block__text">' + dmData.pattern + '</p></div>' +
      '<div class="read-box read-box--warn"><div class="read-block__label">돈이 새는 결정적 습관</div><p class="read-block__text">' + dmData.leak + '</p></div>' +
      '<div class="read-box read-box--tip"><div class="read-block__label">내게 맞는 자산 관리</div><p class="read-block__text">' + dmData.manage + '</p></div>' +
      '<div class="chips">' + dmData.keywords.map(function (k) { return '<span class="chip"># ' + k + '</span>'; }).join('') + '</div>' +
      '<div class="tg-note">' +
      '<div class="tg-note__head">사주에서 많이 보이는 십성 · ' + top.slice(0, 3).map(function (k) { return k + '(' + D.TEN_GODS[k].hanja + ') ' + sj.tenGodCounts[k] + '개'; }).join(' · ') + '</div>' +
      '<p class="tg-note__text">' + topKey + ' — ' + tg.one + '. ' + tg.wealthStyle + ' ' + tg.saving + '</p>' +
      (top2Key ? '<p class="tg-note__text" style="margin-top:8px">' + top2Key + ' — ' + D.TEN_GODS[top2Key].one + '. ' + D.TEN_GODS[top2Key].wealthStyle + '</p>' : '') +
      '</div>' +
      '</section>';

    /* 10년 대운 */
    var listAll = da.list;
    var curIdx = da.currentIndex;
    var selIdx = state.daeunSel != null ? state.daeunSel : (curIdx >= 0 ? curIdx : 0);
    var chartItems = listAll.slice(0, 8);
    if (selIdx > chartItems.length - 1) selIdx = chartItems.length - 1;
    var selD = chartItems[selIdx];
    var curD = curIdx >= 0 && curIdx < chartItems.length ? chartItems[curIdx] : null;

    h += '<section class="card">' +
      '<p class="eyebrow eyebrow--gold">인생의 큰 계단</p>' +
      '<h2 class="card-title" style="margin-bottom:10px">10년 대운</h2>' +
      '<div class="daeun-info">' +
      '<span class="birth-pill">' + (sj.gender === 'male' ? '남성' : '여성') + ' · ' + (da.yangYear ? '양간' : '음간') + ' → ' + da.directionLabel + '</span>' +
      '<span class="birth-pill">대운수 ' + da.startAge + '세</span>' +
      '<span class="birth-pill">지금 만 ' + (da.currentAge != null ? da.currentAge : '?') + '세</span>' +
      '</div>';
    if (curD) {
      var ctg = D.TEN_GODS[curD.stemTG];
      h += '<div class="daeun-current">' +
        '<div class="daeun-current__head"><span class="daeun-current__badge">지금 대운</span><span class="daeun-current__age">만 ' + curD.ageStart + '~' + curD.ageEnd + '세</span></div>' +
        '<div class="daeun-hero"><div><div class="daeun-hero__hanja">' + curD.hanja + ' <span class="daeun-hero__ko">' + curD.ko + '</span></div></div>' +
        '<div class="daeun-hero__tg"><b>' + curD.stemTG + ' 대운</b><span>' + ctg.keyword + '의 기운</span></div></div>' +
        '<div class="daeun-line"><b>재물</b><span>' + ctg.daeunWealth + '</span></div>' +
        '<div class="daeun-line"><b>커리어</b><span>' + ctg.daeunCareer + '</span></div>' +
        (curD.highlight ? '<div style="margin-top:10px"><span class="hl-badge">★ ' + curD.highlight + '</span></div>' : '') +
        '<div class="daeun-score"><span class="daeun-score__label">재물 지수</span><div class="daeun-score__track"><div class="daeun-score__fill" style="width:' + curD.score + '%"></div></div><span class="daeun-score__num">' + curD.score + '점</span></div>' +
        '</div>';
    } else if (curIdx >= 0) {
      h += '<div class="daeun-current">' +
        '<div class="daeun-current__head"><span class="daeun-current__badge">지금 대운</span><span class="daeun-current__age">만 ' + (da.currentAge != null ? da.currentAge : '?') + '세</span></div>' +
        '<div class="daeun-line"><span>대운의 흐름이 이어지는 시기예요. 아래 그래프에서 지나온 대운과 앞으로의 대운을 눌러 확인해 보세요.</span></div>' +
        '</div>';
    } else {
      h += '<div class="daeun-current">' +
        '<div class="daeun-current__head"><span class="daeun-current__badge">첫 대운 전</span><span class="daeun-current__age">' + da.startAge + '세부터 대운 시작</span></div>' +
        '<div class="daeun-line"><span>지금은 타고난 기운을 바탕으로 하는 시기예요. 첫 대운까지 ' + (da.startAge - (da.currentAge || 0)) + '년 남았어요.</span></div>' +
        '</div>';
    }
    h += '<div class="chart-wrap">' + daeunChart(chartItems, selIdx, curIdx) + '</div>' +
      '<p class="note" style="margin-top:0">그래프의 점을 눌러 그 시기의 풀이를 볼 수 있어요. <b>★</b> 표시는 기운이 좋은 전성기 대운이에요.</p>' +
      '<div class="daeun-chips">' + chartItems.map(function (d, i) {
        var cls = 'daeun-chip' + (i === curIdx ? ' is-current' : '') + (i === selIdx ? ' is-selected' : '');
        return '<button type="button" class="' + cls + '" data-daeun-idx="' + i + '"><span class="daeun-chip__age">' + d.ageStart + '세~</span><span class="daeun-chip__hanja">' + d.ko + '</span><span class="daeun-chip__tg">' + d.stemTG + '</span></button>';
      }).join('') + '</div>' +
      (selIdx === curIdx ? '<p class="note" style="margin-top:0">다른 대운을 누르면 그 시기의 재물·커리어 풀이가 여기에 보여요. 위 대운 카드의 점수는 그 10년의 재물 기운을 100점 만점으로 나타낸 것이에요.</p>' : daeunDetailHtml(selD, false)) +
      '<p class="note">대운수는 출생 시각에서 절입 시각까지의 일수를 3일=1년으로 나눈 값이에요(약 ' + da.startAgeExact + '년, 학파에 따라 ±1세 차이가 있어요). ' +
      (da.approx ? '<b>태어난 시간을 몰라 정오 기준으로 계산한 근사값이에요.</b>' : '출생 시각 기준으로 계산했어요.') + '</p>' +
      '</section>';
    return h;
  }

  /* ────────────────────────── 탭 3 · 행운 처방 ────────────────────────── */
  function renderLucky(ctx) {
    var sj = ctx.saju, el = D.ELEMENTS[sj.elements.lacking], ex = D.ELEMENTS[sj.elements.excess];
    loadColorFresh();
    if (state.colorSel >= el.colors.length) state.colorSel = 0;
    var selColor = el.colors[state.colorSel] || el.colors[0];
    var h = '';

    h += '<section class="card">' +
      '<p class="eyebrow eyebrow--gold">개운 처방</p>' +
      '<div class="prescription-head"><span class="el-emblem" style="background:' + el.soft + ';color:' + el.ink + '">' + el.hanja + '</span>' +
      '<div><h2>부족한 ' + el.name + '(' + el.hanja + ')를 채워요</h2><p>' + el.full + '의 기운 · ' + el.nature + '</p></div></div>' +
      '<p class="section-lead">' + el.summary + '</p>' +
      '<div class="excess-note"><b>과한 기운은 ' + ex.name + '(' + ex.hanja + ')</b> — ' + ex.excessCaution + '</div>' +
      '</section>';

    /* 행운 컬러 */
    h += '<section class="card">' +
      '<div class="card-head"><h2 class="card-title">행운 컬러</h2><span class="card-head__sub">눌러서 오늘의 색 고르기</span></div>' +
      '<div class="swatches">' + el.colors.map(function (c, i) {
        var on = i === state.colorSel;
        return '<button type="button" class="swatch' + (on ? ' is-selected' : '') + '" data-color-idx="' + i + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
          '<span class="swatch__chip" style="background:' + c.hex + '"><span class="swatch__check">' + svgIcon('check') + '</span></span>' +
          '<span class="swatch__name">' + c.name + '</span><span class="swatch__hex">' + c.hex + '</span><span class="swatch__use">' + c.use + '</span></button>';
      }).join('') + '</div>' +
      '<div class="swatch-copy-row"><div class="swatch-copy-row__text">오늘의 컬러 · ' + selColor.name + ' <small>' + selColor.hex + ' · ' + selColor.use + '</small></div>' +
      '<button type="button" class="copy-btn" data-action="copy-color">코드 복사</button></div>' +
      '</section>';

    /* 행운 아이템 */
    h += '<section class="card">' +
      '<div class="card-head"><h2 class="card-title">행운 아이템 4가지</h2><span class="card-head__sub">일상에 하나씩</span></div>' +
      '<div class="item-list">' + el.items.map(function (it) {
        return '<div class="item-card"><span class="item-card__cat" style="background:' + el.soft + ';color:' + el.ink + '">' + it.cat + '</span>' +
          '<div><div class="item-card__title">' + it.title + '</div><p class="item-card__desc">' + it.desc + '</p></div></div>';
      }).join('') + '</div>' +
      '</section>';

    /* 숫자·방향·장소·습관 */
    h += '<section class="card">' +
      '<div class="card-head"><h2 class="card-title">숫자 · 방향 · 장소</h2><span class="card-head__sub">' + el.name + '의 기운</span></div>' +
      '<div class="stat-grid">' +
      '<div class="stat-box"><span class="stat-box__label">행운의 숫자</span><span class="stat-box__value">' + el.numbers.join(' · ') + '</span></div>' +
      '<div class="stat-box"><span class="stat-box__label">행운의 방향</span><span class="stat-box__value">' + el.direction + '<small style="font-size:14px;color:var(--muted);font-weight:700"> · ' + el.directionSub + '</small></span></div>' +
      '<div class="stat-box stat-box--wide"><span class="stat-box__label">어울리는 장소</span><span class="stat-box__value stat-box__value--sm">' + el.places + '</span></div>' +
      '</div>' +
      '<ul class="habit-list">' + el.habits.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
      '</section>';

    /* 체크리스트 */
    var done = state.checks.done, n = done.filter(Boolean).length;
    h += '<section class="card">' +
      '<div class="card-head"><h2 class="card-title">오늘의 개운 체크리스트</h2><span class="card-head__sub">오늘 하루 실천</span></div>' +
      '<div class="checklist-progress"><div class="checklist-progress__bar"><div class="checklist-progress__fill" style="width:' + Math.round(n / 3 * 100) + '%"></div></div><span class="checklist-progress__num">' + n + ' / 3 완료</span></div>' +
      '<div class="checklist">' + el.checklist.map(function (txt, i) {
        var on = !!done[i];
        return '<button type="button" class="check-item' + (on ? ' is-done' : '') + '" data-check-idx="' + i + '" aria-pressed="' + (on ? 'true' : 'false') + '"><span class="check-item__box"></span><span class="check-item__text">' + txt + '</span></button>';
      }).join('') + '</div>' +
      (n === 3 ? '<p class="checklist-done">오늘의 개운 완료! 부족한 기운을 잘 채웠어요.</p>' : '<p class="note">체크한 내용은 이 기기에 오늘 하루 동안 저장돼요. 모두 해내면 기운이 한결 맑아져요.</p>') +
      '</section>';
    return h;
  }

  function loadColorFresh() {
    var saved = storeGet(KEY_COLOR);
    if (saved && saved.ymd === state.todayYMD && typeof saved.idx === 'number') state.colorSel = saved.idx;
  }

  /* ────────────────────────── 탭 4 · 2027 정미년 ────────────────────────── */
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
    var maxS = Math.max.apply(null, y.months.map(function (m) { return m.score; }));
    var minS = Math.min.apply(null, y.months.map(function (m) { return m.score; }));
    var h = '';

    h += '<section class="card">' +
      '<p class="eyebrow eyebrow--gold">2027년 미리보기</p>' +
      '<div class="year-hero"><div class="year-ganji" aria-hidden="true"><span class="year-ganji__stem">丁</span><span class="year-ganji__branch">未</span></div>' +
      '<div><h2>2027 정미년</h2><p>丁未年 · ' + Y.subtitle + '</p></div></div>' +
      '<p class="section-lead" style="margin-bottom:0">' + Y.intro + '</p>' +
      '</section>';

    h += '<section class="card">' +
      '<div class="card-head"><h2 class="card-title">2027 내 재물운</h2><span class="card-head__sub">' + y.tenGod + '의 해</span></div>' +
      '<div class="y27-score"><span class="y27-score__num">' + y.score + '<small>점</small></span>' +
      '<div class="y27-score__body"><div class="y27-score__headline">' + y.text.headline + '</div>' +
      '<div class="y27-score__track"><div class="y27-score__fill" style="width:' + y.score + '%"></div></div>' +
      '<div class="y27-score__cap">' + ctx.saju.dayMaster.ko + ctx.saju.dayMaster.elName + ' 일간 기준 · ' + y.hanja + '년</div></div></div>' +
      '<div class="y27-blocks">' +
      '<div class="y27-block"><div class="y27-block__label">재물 흐름</div><p class="y27-block__text">' + y.text.wealth + '</p></div>' +
      '<div class="y27-block"><div class="y27-block__label">기회가 오는 곳</div><p class="y27-block__text">' + y.text.chance + '</p></div>' +
      '<div class="y27-block"><div class="y27-block__label">조심할 부분</div><p class="y27-block__text">' + y.text.caution + '</p></div>' +
      '<div class="y27-block y27-block--tip"><div class="y27-block__label">2027년 한 해 팁</div><p class="y27-block__text">' + y.text.tip + '</p></div>' +
      '</div></section>';

    h += '<section class="card">' +
      '<div class="card-head"><h2 class="card-title">2027 월별 재물 달력</h2><span class="card-head__sub">눌러서 달마다 보기</span></div>' +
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
      '<p class="month-summary">2027년에는 <b>' + y.best.map(function (b) { return b.m + '월'; }).join(', ') + '</b>에 재물의 흐름이 가장 활발해요. ' + y.low.m + '월은 한 박자 쉬어 가며 지출을 살펴보세요.</p>' +
      '</section>';
    return h;
  }

  /* ────────────────────────── 공유 카드 (Canvas) ────────────────────────── */
  function shareText(ctx) {
    var t = ctx.today, sj = ctx.saju, le = D.ELEMENTS[sj.elements.lacking];
    var lines = [
      '재물운 행운아이템 — ' + t.dateText,
      '',
      '오늘의 재물운 ' + t.score + '점 · ' + t.tier.label + ' (' + t.tier.badge + ')',
      t.summary,
      '',
      '· 들어오는 기운: ' + t.lines.incoming,
      '· 주의할 지출: ' + t.lines.caution,
      '· 오늘의 팁: ' + t.lines.tip,
      '· 하면 좋은 일: ' + t.good,
      '· 피할 일: ' + t.avoid,
      '· 오늘의 행운: ' + le.colors[0].name + ' ' + le.colors[0].hex + ' · 숫자 ' + t.lucky.number + ' · ' + le.direction,
      '',
      '나는 ' + sj.dayMaster.ko + sj.dayMaster.elName + ' 일간 · 부족한 ' + sj.elements.lackingName + '(' + sj.elements.lackingHanja + ') · 2027년 ' + ctx.y27.tenGod + '의 해',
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
    var t = ctx.today, sj = ctx.saju, le = D.ELEMENTS[sj.elements.lacking];
    var FONT = '"Apple SD Gothic Neo", "Noto Sans KR", "Noto Sans CJK KR", "Malgun Gothic", -apple-system, sans-serif';
    function font(w, size) { g.font = w + ' ' + size + 'px ' + FONT; }

    /* 배경 */
    g.fillStyle = '#FAF8F4'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(181,137,46,.08)'; g.beginPath(); g.arc(980, 80, 300, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(194,112,61,.07)'; g.beginPath(); g.arc(60, 1840, 280, 0, Math.PI * 2); g.fill();
    roundRect(g, 30, 30, W - 60, H - 60, 52); g.strokeStyle = '#E8DCC5'; g.lineWidth = 3; g.stroke();

    /* 상단 브랜드 */
    g.fillStyle = '#1E242B'; g.beginPath(); g.arc(92, 106, 32, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#D9B25F'; g.lineWidth = 4; g.beginPath(); g.arc(92, 106, 23, 0, Math.PI * 2); g.stroke();
    g.strokeRect(82, 96, 20, 20); g.fillStyle = '#D9B25F'; g.beginPath(); g.arc(92, 106, 3.6, 0, Math.PI * 2); g.fill();
    g.textAlign = 'left'; g.textBaseline = 'middle';
    font(800, 36); g.fillStyle = '#1E242B'; g.fillText('재물운 행운아이템', 140, 108);
    g.textAlign = 'right'; font(700, 28); g.fillStyle = '#8F6A1E';
    g.fillText(t.today.y + '.' + pad2(t.today.m) + '.' + pad2(t.today.d) + ' ' + t.weekday.replace('요일', ''), W - 78, 108);

    /* 게이지 */
    var cx = W / 2, cy = 400, R = 164;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    font(800, 30); g.fillStyle = '#A4582B'; g.fillText('오늘의 재물운', cx, 198);
    g.lineWidth = 30; g.strokeStyle = '#EFE3C9'; g.lineCap = 'round';
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.stroke();
    var grad = g.createLinearGradient(cx - R, cy + R, cx + R, cy - R);
    grad.addColorStop(0, '#D9B25F'); grad.addColorStop(1, '#C2703D');
    g.strokeStyle = grad; g.lineWidth = 30;
    var start = -Math.PI / 2, end = start + (t.score / 100) * Math.PI * 2;
    g.beginPath(); g.arc(cx, cy, R, start, end); g.stroke();
    var ex = cx + R * Math.cos(end), ey = cy + R * Math.sin(end);
    g.fillStyle = '#FFFDF8'; g.beginPath(); g.arc(ex, ey, 15, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#C2703D'; g.lineWidth = 7; g.stroke();
    /* 점수 */
    font(800, 168); g.fillStyle = '#1E242B';
    var scoreStr = String(t.score);
    g.fillText(scoreStr, cx - 16, cy - 4);
    var sw = g.measureText(scoreStr).width;
    g.textAlign = 'left'; font(800, 44); g.fillStyle = '#3B444E'; g.fillText('점', cx - 16 + sw / 2 + 6, cy + 34);
    g.textAlign = 'center'; font(700, 28); g.fillStyle = '#6B7480'; g.fillText('100점 만점', cx, cy + 114);

    /* 등급 배지 */
    var tierColors = { gold: '#B5892E', good: '#C2703D', steady: '#4B5560', care: '#7C5442', guard: '#234B7C' };
    var bY = 598;
    font(800, 40); var bw = g.measureText(t.tier.label).width + 84;
    roundRect(g, cx - bw / 2, bY, bw, 76, 38); g.fillStyle = tierColors[t.tier.key] || '#B5892E'; g.fill();
    g.fillStyle = '#FFF9EE'; g.fillText(t.tier.label, cx, bY + 39);
    font(800, 32); g.fillStyle = '#8F6A1E'; g.fillText(t.tier.badge, cx, bY + 116);

    /* 한 줄 총평 */
    font(700, 40); g.fillStyle = '#1E242B';
    var sumLines = fitLines(g, t.summary, 880, 3);
    var y = bY + 180;
    sumLines.forEach(function (ln) { g.fillText(ln, cx, y); y += 58; });

    /* 구분선 */
    var divY = y + 10;
    g.strokeStyle = '#E5DAC5'; g.lineWidth = 2; g.beginPath(); g.moveTo(90, divY); g.lineTo(W - 90, divY); g.stroke();

    /* 재물 흐름 3줄 */
    var blocks = [
      { label: '들어오는 기운', text: t.lines.incoming, color: '#A4582B' },
      { label: '주의할 지출', text: t.lines.caution, color: '#7C5442' },
      { label: '오늘의 팁', text: t.lines.tip, color: '#8F6A1E' }
    ];
    g.textAlign = 'left';
    var fy = divY + 36;
    blocks.forEach(function (b) {
      font(800, 28); g.fillStyle = b.color; g.fillText(b.label, 96, fy + 12);
      font(500, 31); g.fillStyle = '#1E242B';
      var ls = fitLines(g, b.text, 884, 2);
      var ty = fy + 52;
      ls.forEach(function (ln) { g.fillText(ln, 96, ty); ty += 43; });
      fy = ty + 4;
    });

    /* 하면 좋은 일 / 피할 일 */
    g.strokeStyle = '#E5DAC5'; g.lineWidth = 2; g.beginPath(); g.moveTo(90, fy + 4); g.lineTo(W - 90, fy + 4); g.stroke();
    var gy = fy + 44;
    font(800, 27); g.fillStyle = '#A4582B'; g.fillText('하면 좋은 일', 96, gy);
    font(600, 27); g.fillStyle = '#1E242B';
    fitLines(g, t.good, 884, 1).forEach(function (ln) { g.fillText(ln, 96, gy + 38); });
    gy += 80;
    font(800, 27); g.fillStyle = '#5F6B78'; g.fillText('피할 일', 96, gy);
    font(600, 27); g.fillStyle = '#1E242B';
    fitLines(g, t.avoid, 884, 1).forEach(function (ln) { g.fillText(ln, 96, gy + 38); });
    gy += 84;

    /* 가장 활발한 때 */
    font(800, 27); g.fillStyle = '#8F6A1E';
    g.fillText('가장 활발한 때', 96, gy);
    font(700, 27); g.fillStyle = '#1E242B';
    g.fillText(t.bestSlot.name + ' (' + t.bestSlot.range + ')', 96 + 216, gy);

    /* 행운 스트립 */
    var ly = gy + 42;
    var cells = [
      { label: '오늘의 컬러', value: le.colors[0].name, swatch: le.colors[0].hex, w: 360 },
      { label: '행운 숫자', value: String(t.lucky.number), w: 240 },
      { label: '방향', value: le.direction, w: 240 }
    ];
    var lx = 96;
    cells.forEach(function (c) {
      roundRect(g, lx, ly, c.w, 92, 22); g.fillStyle = '#F4EFE5'; g.fill(); g.strokeStyle = '#E7DFCF'; g.lineWidth = 2; g.stroke();
      g.textAlign = 'left'; font(700, 22); g.fillStyle = '#6B7480'; g.fillText(c.label, lx + 20, ly + 26);
      var tx = lx + 20;
      if (c.swatch) { roundRect(g, tx, ly + 48, 30, 30, 9); g.fillStyle = c.swatch; g.fill(); g.strokeStyle = 'rgba(30,36,43,.18)'; g.stroke(); tx += 40; }
      font(800, 29); g.fillStyle = '#1E242B'; g.fillText(c.value, tx, ly + 65);
      lx += c.w + 10;
    });

    /* 하단 요약 + 고지 */
    g.textAlign = 'center';
    font(700, 28); g.fillStyle = '#3B444E';
    g.fillText(sj.dayMaster.ko + sj.dayMaster.elName + ' 일간 · 부족한 ' + sj.elements.lackingName + '(' + sj.elements.lackingHanja + ') · 2027년 ' + ctx.y27.tenGod + '의 해', cx, ly + 140);
    font(500, 21); g.fillStyle = '#8A8F96';
    var dls = wrapLines(g, D.DISCLAIMER, 860);
    var dy = ly + 184;
    dls.forEach(function (ln) { g.fillText(ln, cx, dy); dy += 28; });
    return cv;
  }

  function openShare() {
    if (!state.ctx) return;
    var ctx = state.ctx;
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
    var target = e.target.closest ? e.target.closest('[data-action],[data-tab],[data-cal],[data-leap],[data-gender],[data-color-idx],[data-daeun-idx],[data-month],[data-check-idx]') : null;
    if (!target) {
      if (e.target && e.target.classList && e.target.classList.contains('modal')) {
        if (e.target.id === 'shareModal') closeShare();
        if (e.target.id === 'profileModal') closeProfileSheet();
      }
      return;
    }
    if (target.hasAttribute('data-tab')) { state.tab = target.getAttribute('data-tab'); renderTab(state.tab, false); root.scrollTo({ top: 0, behavior: 'auto' }); return; }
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
    if (target.hasAttribute('data-daeun-idx')) { state.daeunSel = +target.getAttribute('data-daeun-idx'); renderTab('saju', false); return; }
    if (target.hasAttribute('data-month')) { state.monthSel = +target.getAttribute('data-month'); renderTab('2027', false); return; }
    if (target.hasAttribute('data-check-idx')) {
      if (state.checks.ymd !== state.todayYMD) state.checks = { ymd: state.todayYMD, done: [false, false, false] };
      var ci = +target.getAttribute('data-check-idx');
      state.checks.done[ci] = !state.checks.done[ci];
      saveChecks();
      renderTab('lucky', false);
      var n = state.checks.done.filter(Boolean).length;
      if (n === 3) toast('오늘의 개운 체크리스트를 모두 해냈어요!');
      return;
    }
    var action = target.getAttribute('data-action');
    switch (action) {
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
      case 'guest-return': state.guest = null; renderAll(); break;
      case 'guest-save':
        if (state.guest) { state.profile = state.guest; storeSet(KEY_PROFILE, state.profile); state.guest = null; renderAll(); toast('이 사람 정보를 내 정보로 저장했어요.'); }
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
