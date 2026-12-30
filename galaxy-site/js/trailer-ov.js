/* ============================================================
   Трейлер 26.12.1: титры и инсценировка системы на языке сайта.
   Видео одно для всех языков, а интерфейс ОС (меню-бар,
   уведомление, «Обновление ПО», «Об этом Galaxy», загрузка,
   экран входа) рисуется здесь поверх кадра по таймкодам монтажа
   (30 кадров/с). Тексты — из словаря GalaxyI18n и GalaxyDates
   текущего языка сайта.
   ============================================================ */
(function () {
  'use strict';
  var I18n = window.GalaxyI18n;
  var Dates = window.GalaxyDates || {};
  var Gal = window.Galaxy || {};
  var frame = document.querySelector('.trailer-frame');
  var video = document.getElementById('trailer-video');
  if (!frame || !video || !I18n) return;

  var FPS = 30, VER = '26.12.1', CUR = '26.12', TOTAL_MB = 1181.1, SPEED = 97.6;
  var CARDS = [
    { id: 'intro', a: 0, b: 168 },
    { id: 'end', a: 1208, b: 1457 }
  ];
  // сцены инсценировки, кадры включительно
  var SCN = {
    lock1: [168, 232], lock1type: 205,
    mb1: [233, 875],
    toastA: [250, 383],
    upd: [286, 875],
    boot: [876, 916],
    lock2: [917, 968], lock2type: 936,
    mb2: [967, 1208],
    toastB: [981, 1117],
    abt: [1010, 1125],
    utd: [1153, 1208]
  };
  // подсостояния окна «Обновление ПО» внутри [286, 875]
  var UPD = { avail: [286, 390], dl: [391, 736], ready: [737, 797], inst: [798, 875] };
  var F = { avail: 'tr-lbl-update', about: 'tr-lbl-about', finder: 'tr-lbl-finder' };

  // прогресс заставки, снятый с эталонного видео (кадр → %)
  var BOOTP = [[876, 0], [878, 2], [880, 5], [882, 14], [884, 26], [886, 30], [888, 40], [890, 53], [892, 58], [894, 70], [896, 84], [898, 90], [900, 100]];
  function bootPct(f) {
    if (f <= BOOTP[0][0]) return 0;
    for (var i = 1; i < BOOTP.length; i++) {
      if (f <= BOOTP[i][0]) {
        var a = BOOTP[i - 1], b = BOOTP[i];
        return a[1] + (b[1] - a[1]) * (f - a[0]) / (b[0] - a[0]);
      }
    }
    return 100;
  }
  function T(k) { var v = I18n.t(k); return v == null || v === '' ? k : String(v); }
  var ICN = 0;
  // дубли id градиентов ломают url(#id), если первый экземпляр скрыт (display:none) — делаем id уникальными
  function icon(id) {
    var s = ''; try { s = Gal.icon ? Gal.icon(id) : ''; } catch (e) { return ''; }
    if (!s) return '';
    var k = 'g' + (++ICN);
    return s.replace(/id="([^"]+)"/g, function (m, a) { return 'id="' + a + k + '"'; })
            .replace(/url\(#([^)]+)\)/g, function (m, a) { return 'url(#' + a + k + ')'; });
  }
  // белая монохромная планета для окна обновления (в трейлере она без градиента)
  function mono() {
    var k = 'pm' + (++ICN);
    return '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><mask id="' + k + '"><rect width="64" height="64" fill="#fff"/>' +
      '<circle cx="32" cy="32" r="8.4" fill="#000"/></mask></defs>' +
      '<g transform="rotate(-24 32 32)" mask="url(#' + k + ')"><ellipse cx="32" cy="31" rx="14.6" ry="5.75" fill="none" stroke="currentColor" stroke-width="3"/></g>' +
      '<circle cx="32" cy="31" r="6.6" fill="currentColor"/></svg>';
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function inR(f, r) { return f >= r[0] && f <= r[1]; }
  function isRtl(code) {
    for (var i = 0; i < I18n.langs.length; i++) if (I18n.langs[i][0] === code) return !!I18n.langs[i][4];
    return false;
  }

  // ---------- числа, даты, единицы текущего языка ----------
  function D() { return Dates[I18n.lang] || Dates.ru || {}; }
  function toAscii(s) {
    var dg = D().dg || '0123456789', out = '';
    for (var i = 0; i < s.length; i++) { var j = dg.indexOf(s[i]); out += j >= 0 ? String(j) : s[i]; }
    return out;
  }
  function dg(s) {
    var dg = D().dg || '0123456789';
    return String(s).replace(/[0-9]/g, function (c) { return dg.charAt(+c); });
  }
  function num(n, dec) {
    var s = dec == null ? String(Math.round(n)) : n.toFixed(dec);
    if (dec != null) s = s.replace('.', D().dec || '.');
    return dg(s);
  }
  function pct(n) {
    var tpl = toAscii(D().pct || '100%'), s = dg(tpl.replace(/100/, String(Math.round(n))));
    return s;
  }
  function pm(sfx) {
    var map = [['AM', 'PM'], ['am', 'pm'], ['ص', 'م'], ['上午', '下午'], ['오전', '오후'], ['午前', '午後'], ['PG', 'PTG'], ['ÖÖ', 'ÖS'], ['पूर्वाह्न', 'अपराह्न'], ['ق.ظ', 'ب.ظ']];
    for (var i = 0; i < map.length; i++) if (sfx.indexOf(map[i][0]) >= 0) return sfx.replace(map[i][0], map[i][1]);
    return sfx;
  }
  // время по образцу t929 текущего языка: 12/24 ч, склонения AM/PM, цифры локали
  function hm(h, m) {
    var a = toAscii(D().t929 || '09:29'), mm = ('0' + m).slice(-2), i = a.indexOf(':29');
    if (i < 0) return dg(('0' + h).slice(-2) + ':' + mm);
    var sfx = a.slice(i + 3), hh = sfx.trim() ? ('0' + (h % 12 || 12)).slice(-2) : ('0' + h).slice(-2);
    return dg(hh + ':' + mm) + (sfx.trim() ? pm(sfx) : '');
  }
  // сокращения единиц: язык → [МБ, ГБ, МБ/с]; для остальных — латинские SI
  var UNITS = {
    ru: ['МБ', 'ГБ', 'МБ/с'], uk: ['МБ', 'ГБ', 'МБ/с'], be: ['МБ', 'ГБ', 'МБ/с'], kk: ['МБ', 'ГБ', 'МБ/с'], ky: ['МБ', 'ГБ', 'МБ/с'],
    bg: ['МБ', 'ГБ', 'МБ/с'], mk: ['МБ', 'ГБ', 'МБ/с'], sr: ['МБ', 'ГБ', 'МБ/с'], tt: ['МБ', 'ГБ', 'МБ/с'], ba: ['МБ', 'ГБ', 'МБ/с'],
    tg: ['МБ', 'ГБ', 'МБ/с'], mn: ['МБ', 'ГБ', 'МБ/с'], cv: ['МБ', 'ГБ', 'МБ/с'], ce: ['МБ', 'ГБ', 'МБ/с'],
    fr: ['Mo', 'Go', 'Mo/s'], 'zh-CN': ['MB', 'GB', 'MB/s'], 'zh-TW': ['MB', 'GB', 'MB/s']
  };
  function units() { return UNITS[I18n.lang] || ['MB', 'GB', 'MB/s']; }
  function fmtSize(mb) {
    var u = units();
    if (mb >= 1023.95) { var g = Math.floor((mb / 1024) * 10) / 10; return num(g, 1) + ' ' + u[1]; }
    return num(Math.round(mb), 0) + ' ' + u[0];
  }
  function fmtSpeed(sp) { return num(sp, 1) + ' ' + units()[2]; }
  function fill(tpl, a, b) { return tpl.replace(/\{0\}/g, a).replace(/\{1\}/g, b); }

  // ---------- разметка сцены 1280×720 ----------
  var ov = document.createElement('div');
  ov.className = 'tr-ov';
  ov.setAttribute('aria-hidden', 'true');
  var dots3 = '<span class="trx-tl"><i></i><i></i><i></i></span>';
  ov.innerHTML =
    '<div class="tr-stage">' +
      '<div class="tr-c tr-c-intro"><div class="tr-i-kicker"></div><div class="tr-i-ver"><span></span></div><div class="tr-i-foot"></div></div>' +
      '<div class="tr-c tr-c-end"><div class="tr-tag"></div><div class="tr-small"></div><div class="tr-fade"></div></div>' +
      '<div class="tr-c tr-c-poster"><div class="tr-tag"></div><div class="tr-small"></div></div>' +
      '<div class="trx" hidden>' +
        '<div class="trx-mb trx-off"><div class="trx-mb-l"><span class="trx-mb-logo">' + icon('galaxy') + '</span>' +
          '<span class="trx-mb-app"></span><span class="trx-mb-w"></span></div><span class="trx-mb-sp"></span>' +
          '<div class="trx-mb-r"><span class="trx-mb-i">' + icon('controlCenter') + '</span><span class="trx-mb-i">' + icon('wifi') + '</span>' +
          '<span class="trx-mb-bat">' + icon('battery') + '<span class="trx-mb-pct"></span></span>' +
          '<span class="trx-mb-clk"><span class="trx-mb-date"></span><span class="trx-mb-time"></span></span></div></div>' +
        '<div class="trx-toast trx-off"><span class="trx-toast-ic">' + icon('galaxy') + '</span><div class="trx-toast-b">' +
          '<div class="trx-toast-t"></div><div class="trx-toast-x"></div></div></div>' +
        '<div class="trx-win trx-upd trx-off"><div class="trx-tb">' + dots3 + '<span class="trx-tbt"></span></div><div class="trx-body"><div class="trx-updbody"></div></div></div>' +
        '<div class="trx-win trx-abt trx-off"><div class="trx-tb">' + dots3 + '<span class="trx-tbt"></span></div><div class="trx-body"><div class="trx-abtbody"></div></div></div>' +
        '<div class="trx-boot trx-off"><div class="trx-boot-logo">' + icon('galaxy') + '</div><div class="trx-boot-title">Galaxy OS <span>' + VER + '</span></div>' +
          '<div class="trx-boot-bar"><span></span></div><div class="trx-boot-hint"></div></div>' +
        '<div class="trx-lock trx-off"><div class="trx-lock-clock"><div class="trx-lock-date"></div><div class="trx-lock-time"></div></div>' +
          '<div class="trx-lock-card"><div class="trx-lock-avatar"></div><div class="trx-lock-name"></div>' +
          '<div class="trx-lock-input"></div><div class="trx-lock-btn"></div><div class="trx-lock-hint"></div></div></div>' +
      '</div>' +
      '<div class="tr-lbl"></div>' +
    '</div>';
  var stage = ov.firstChild;
  var btn = frame.querySelector('.trailer-play');
  frame.insertBefore(ov, btn || null);

  function q(sel) { return ov.querySelector(sel); }
  var el = {
    intro: q('.tr-c-intro'), end: q('.tr-c-end'), poster: q('.tr-c-poster'), lbl: q('.tr-lbl'),
    trx: q('.trx'), mb: q('.trx-mb'), mbApp: q('.trx-mb-app'), mbW: q('.trx-mb-w'), mbPct: q('.trx-mb-pct'),
    mbDate: q('.trx-mb-date'), mbTime: q('.trx-mb-time'),
    toast: q('.trx-toast'), toastT: q('.trx-toast-t'), toastX: q('.trx-toast-x'),
    upd: q('.trx-upd'), updT: q('.trx-upd .trx-tbt'), updBody: q('.trx-updbody'),
    abt: q('.trx-abt'), abtT: q('.trx-abt .trx-tbt'), abtBody: q('.trx-abtbody'),
    boot: q('.trx-boot'), bootBar: q('.trx-boot-bar span'), bootHint: q('.trx-boot-hint'),
    lock: q('.trx-lock'), lkDate: q('.trx-lock-date'), lkTime: q('.trx-lock-time'), lkAv: q('.trx-lock-avatar'),
    lkName: q('.trx-lock-name'), lkInput: q('.trx-lock-input'), lkBtn: q('.trx-lock-btn'), lkHint: q('.trx-lock-hint'),
    iKick: q('.tr-i-kicker'), iVer: q('.tr-i-ver span'), iFoot: q('.tr-i-foot'),
    eTag: q('.tr-c-end .tr-tag'), eSmall: q('.tr-c-end .tr-small'),
    pTag: q('.tr-c-poster .tr-tag'), pSmall: q('.tr-c-poster .tr-small')
  };

  // ---------- тексты текущего языка ----------
  function fillStatic() {
    var d = D();
    el.iKick.textContent = T('tr-intro-kicker');
    el.iVer.textContent = T('tr-intro-ver');
    el.iFoot.textContent = T('tr-intro-foot');
    el.eTag.textContent = T('tr-end-tag'); el.eSmall.textContent = T('tr-end-small');
    el.pTag.textContent = T('tr-end-tag'); el.pSmall.textContent = T('tr-end-small');
    el.toastT.textContent = 'Galaxy OS ' + VER;
    el.toastX.textContent = T('tr-re-toast-welcome');
    el.mbPct.textContent = pct(100);
    el.mbDate.textContent = d.sd || '';
    el.mbTime.textContent = hm(18, 6);
    el.lkDate.textContent = d.ld || '';
    el.lkTime.textContent = hm(18, 6);
    var name = T('w.acc.nameval');
    el.lkName.textContent = name;
    el.lkAv.textContent = name.trim().charAt(0).toUpperCase();
    el.lkBtn.textContent = T('voyti');
    el.lkHint.textContent = T('vvedite-parol-uchyonnoy-zapisi');
  }

  function head(ic, logoCls, kicker, title, sub, subAttr) {
    return '<div class="trx-head"><div class="trx-logo ' + logoCls + '">' + (ic === 'mono' ? mono() : icon(ic)) + '</div><div>' +
      (kicker ? '<div class="trx-kicker">' + esc(kicker) + '</div>' : '') +
      '<div class="trx-title">' + esc(title) + '</div>' +
      (sub != null ? '<div class="trx-sub"' + (subAttr || '') + '>' + esc(sub) + '</div>' : '') +
      '</div></div>';
  }
  function notes(h, body, tag) {
    return '<div class="trx-notes ' + (tag || '') + '"><div class="trx-notes-h">' + esc(h) + '</div>' + body + '</div>';
  }
  function foot(cur, btns) {
    var h = '<div class="trx-foot">' + (cur ? '<span class="trx-cur">' + esc(cur) + '</span>' : '') + '<span class="trx-btns">';
    for (var i = 0; i < btns.length; i++) h += '<span class="trx-btn ' + btns[i][1] + '">' + esc(T(btns[i][0])) + '</span>';
    return h + '</span></div>';
  }
  // если текст не влезает, уменьшаем шрифт заметок (sm → xs)
  function fitNotes() {
    var n = el.updBody.querySelector('.trx-notes');
    if (!n) return;
    n.classList.remove('trx-sm', 'trx-xs');
    if (n.scrollHeight > n.clientHeight + 1) n.classList.add('trx-sm');
    if (n.scrollHeight > n.clientHeight + 1) n.classList.add('trx-xs');
  }
  function fitSpecs() {
    var b = el.abtBody;
    b.classList.remove('trx-sm', 'trx-xs');
    if (b.scrollHeight > b.clientHeight + 1) b.classList.add('trx-sm');
    if (b.scrollHeight > b.clientHeight + 1) b.classList.add('trx-xs');
  }

  var sizeTxt = function () { return fmtSize(TOTAL_MB); };
  function weightTxt() {
    var w = T('tr-u-weight');
    return w.indexOf('{0}') >= 0 ? fill(w, sizeTxt()) : w;
  }

  function buildUpd(state) {
    var html, title = T('tr-lbl-update');
    if (state === 'avail') {
      var n = '';
      for (var i = 1; i <= 5; i++) if (T('tr-u-n' + i) !== 'tr-u-n' + i) n += '<li>' + esc(T('tr-u-n' + i)) + '</li>';
      html = head('mono', '', T('tr-u-kicker'), 'Galaxy OS ' + VER, weightTxt() + ' · ' + T('tr-u-date')) +
        notes(T('tr-u-whatsnew'), '<ul>' + n + '</ul>') +
        foot(fill(T('tr-u-installed'), CUR), [['tr-u-later', 'sec'], ['tr-u-go', '']]);
    } else if (state === 'dl') {
      html = head('mono', '', '', fill(T('tr-u-dltitle'), VER), ' ', ' data-sub') +
        '<div class="trx-bar"><span></span></div><div class="trx-pct"></div><div class="trx-sp"></div>' +
        foot('', [['tr-u-cancel', 'sec']]);
    } else if (state === 'ready') {
      html = head('mono', 'ok', '', T('tr-u-ready'), 'Galaxy OS ' + VER + ' · ' + sizeTxt()) +
        notes(T('tr-u-readyk'), '<p>' + esc(T('tr-u-readyp')) + '</p>', 'trx-readyp') +
        foot(fill(T('tr-u-installed'), CUR), [['tr-u-later', 'sec'], ['tr-u-install', '']]);
    } else if (state === 'inst') {
      html = head('mono', '', '', T('tr-u-installing'), T('tr-u-instsub')) +
        '<div class="trx-bar indet"><span></span></div><div class="trx-pct" hidden></div><div class="trx-sp"></div>';
    } else {
      html = head('mono', 'ok', '', T('tr-u-uptodate'), fill(T('tr-u-uptosub'), VER)) +
        foot('', [['zakryt', 'sec'], ['tr-u-recheck', '']]);
    }
    el.updT.textContent = title;
    el.updBody.innerHTML = html;
    fitNotes();
  }

  function updDl(f) {
    var p = Math.max(0, Math.min(1, (f - 407) / (737 - 407)));
    var cur = TOTAL_MB * p, rem = Math.max(1, Math.round((1 - p) * TOTAL_MB / SPEED));
    var bar = el.updBody.querySelector('.trx-bar span');
    var pctEl = el.updBody.querySelector('.trx-pct');
    var subEl = el.updBody.querySelector('[data-sub]');
    if (bar) bar.style.width = (p * 100).toFixed(1) + '%';
    var dl = T('tr-u-dlsub');
    var sub = p < 0.004 ? '' : (dl.indexOf('{0}') >= 0 ? fill(dl, fmtSize(cur), sizeTxt()) + ' · ' + fmtSpeed(SPEED) : fmtSize(cur));
    if (subEl && subEl.textContent !== sub) subEl.textContent = sub;
    var pt = p < 0.004 ? '' : fill(T('tr-u-pct'), String(Math.round(p * 100)), fill(T('tr-u-sec'), String(rem)));
    if (pctEl && pctEl.textContent !== pt) pctEl.textContent = pt;
  }

  // индикатор установки в видео: две серии (798–837 и 838–875), [left, right] в px от левого края трека 470 px; снято с эталонных кадров
  var INST1 = [
    [0, 1], [0, 5], [0, 9], [0, 9], [0, 19], [0, 28], [0, 39], [0, 60],
    [0, 77], [0, 77], [0, 104], [0, 126], [0, 149], [21, 187], [47, 213], [48, 213],
    [91, 255], [119, 285], [151, 316], [196, 361], [227, 392], [227, 392], [271, 437], [299, 465],
    [327, 470], [366, 470], [389, 470], [389, 470], [423, 470], [442, 470], [467, 470], null,
    null, null, null, null, null, null, null, null];
  var INST2 = [
    [0, 2], [0, 7], [-1, 15], [0, 23], [0, 33], [0, 33], [0, 55], [0, 69],
    [0, 85], [0, 115], [0, 137], [0, 137], [8, 173], [35, 199], [63, 227], [105, 271],
    [135, 301], [135, 301], [181, 347], [211, 377], [256, 422], [285, 451], [313, 471], [313, 471],
    [353, 471], [377, 471], [411, 471], [432, 471], [451, 471], [451, 471], null, null,
    null, null, null, null, null, null];
  function updInst(f) {
    var bar = el.updBody.querySelector('.trx-bar.indet span'); if (!bar) return;
    var t = Math.floor(f < 838 ? f - 798 : f - 838), tbl = f < 838 ? INST1 : INST2;
    var k = t >= 0 && t < tbl.length ? tbl[t] : null;
    bar.style.marginLeft = k ? (Math.max(0, k[0]) / 470 * 100).toFixed(2) + '%' : '0';
    bar.style.width = k ? (Math.max(0, k[1] - Math.max(0, k[0])) / 470 * 100).toFixed(2) + '%' : '0';
  }

  function buildAbt() {
    var rows = [
      [T('tr-re-r-name'), 'Galaxy OS ' + VER],
      [T('tr-re-r-user'), T('w.acc.nameval') + ' (alex)'],
      [T('tr-re-r-base'), T('tr-re-r-baseval')],
      [T('tr-re-r-kernel'), 'Galaxy Web'],
      [T('tr-re-r-shell'), 'Galaxy Desktop Environment'],
      [T('tr-re-r-cpu'), T('tr-re-cpuval')],
      [T('tr-u-abwin'), '1280 × 720 px']
    ];
    var h = '<div class="trx-abt-head"><div class="trx-abt-logo">' + icon('about') + '</div>' +
      '<div class="trx-abt-name">Galaxy OS</div><div class="trx-abt-sub">' + esc(T('versiya-2612-26-god-12-mesya')) + '</div></div><dl class="trx-abt-specs">';
    for (var i = 0; i < rows.length; i++) h += '<div class="trx-abt-row"><dt>' + esc(rows[i][0]) + '</dt><dd>' + esc(rows[i][1]) + '</dd></div>';
    el.abtT.textContent = T('tr-lbl-about');
    el.abtBody.innerHTML = h + '</dl>';
    fitSpecs();
  }

  // ---------- переключение сцен ----------
  function on(node, v) { node.classList.toggle('trx-off', !v); }
  var prev = { win: '', abt: false, mb: false, mbApp: '', mbWin: null, toast: false, boot: false, lock: null };

  function resetPrev() { prev = { win: '', abt: false, mb: false, mbApp: '', mbWin: null, toast: false, boot: false, lock: null }; }

  function apply(f) {
    var any = f >= SCN.lock1[0] && f < CARDS[1].b;
    if (el.trx.hidden === any) el.trx.hidden = !any;
    if (!any) return;

    var win = null;
    if (inR(f, SCN.upd)) { for (var k in UPD) if (inR(f, UPD[k])) { win = k; break; } }
    if (inR(f, SCN.utd)) win = 'uptodate';
    var abt = inR(f, SCN.abt);
    var boot = inR(f, SCN.boot);
    var mb = inR(f, SCN.mb1) || inR(f, SCN.mb2);
    var mbApp = F.finder;
    if (win) mbApp = F.avail; else if (abt) mbApp = F.about;
    var mbWin = mbApp !== F.finder;
    var toast = inR(f, SCN.toastA) || inR(f, SCN.toastB);
    var lock = inR(f, SCN.lock1) ? (f >= SCN.lock1type ? 'l1d' : 'l1') : (inR(f, SCN.lock2) ? (f >= SCN.lock2type ? 'l2d' : 'l2') : null);

    if (win !== prev.win) { prev.win = win; on(el.upd, !!win); if (win) buildUpd(win); }
    if (win === 'dl') updDl(f);
    if (win === 'inst') updInst(f);
    if (abt !== prev.abt) { prev.abt = abt; on(el.abt, abt); if (abt) buildAbt(); }
    if (mb !== prev.mb) { prev.mb = mb; on(el.mb, mb); }
    if (mbApp !== prev.mbApp || mbWin !== prev.mbWin) {
      prev.mbApp = mbApp; prev.mbWin = mbWin;
      el.mbApp.textContent = T(mbApp);
      el.mbW.textContent = mbWin ? T('tr-u-abwin') : '';
      on(el.mbW, mbWin);
    }
    if (toast !== prev.toast) { prev.toast = toast; on(el.toast, toast); }
    if (boot !== prev.boot) {
      prev.boot = boot; on(el.boot, boot);
      if (boot) { el.bootBar.style.width = '0%'; el.bootHint.textContent = ''; el.boot.style.opacity = '1'; }
    }
    if (boot) {
      el.bootBar.style.width = bootPct(f).toFixed(1) + '%';
      var hk = f < 881 ? 'tr-su-boot-1' : f < 889 ? 'tr-su-boot-2' : f < 893 ? 'tr-su-boot-3' : 'tr-su-boot-4';
      if (el.bootHint.getAttribute('data-k') !== hk) { el.bootHint.setAttribute('data-k', hk); el.bootHint.textContent = T(hk); }
      // в видео с 904-го уже идёт её затухание на обоях (904–916), оверлей просто убираем
      el.boot.style.opacity = f < 904 ? '1' : '0';
    }
    if (lock !== prev.lock) {
      prev.lock = lock; on(el.lock, !!lock);
      if (lock) {
        var typed = lock === 'l1d' || lock === 'l2d';
        el.lkInput.textContent = typed ? '••••••' : T('vvedite-parol');
        el.lkInput.classList.toggle('ph', !typed);
      }
    }
  }

  // ---------- титры-карточки (как в прежнем оверлее) ----------
  function textWidth(node) {
    var prevRight = node.style.right, prevDisplay = node.style.display;
    node.style.right = 'auto'; node.style.display = 'inline-block';
    var w = node.offsetWidth;
    node.style.right = prevRight; node.style.display = prevDisplay;
    return w;
  }
  function fit(node, maxW) {
    node.style.fontSize = '';
    var w = textWidth(node);
    if (w > maxW) {
      var base = parseFloat(getComputedStyle(node).fontSize) || 30;
      node.style.fontSize = Math.max(14, Math.floor(base * maxW / w)) + 'px';
    }
  }
  function fitCards() { fit(el.iKick, 1150); fit(el.iVer, 1100); fit(el.iFoot, 1180); fit(el.eTag, 1160); fit(el.eSmall, 1120); fit(el.pTag, 1160); fit(el.pSmall, 1120); }

  var curCard = null, started = false, raf = 0;

  function setCard(id) {
    if (id === curCard) return;
    if (curCard) el[curCard].classList.remove('is-on');
    curCard = id;
    if (id) el[id].classList.add('is-on');
  }
  function setCardTime(sec) {
    if (curCard) el[curCard].style.setProperty('--tl', Math.max(0, sec) + 's');
  }

  function render(tm) {
    var f = tm * FPS, range = null, i;
    for (i = 0; i < CARDS.length; i++) if (f >= CARDS[i].a && f < CARDS[i].b) { range = CARDS[i]; break; }
    setCard(range ? range.id : null);
    if (range) setCardTime(tm - range.a / FPS);
    apply(f);
  }

  function sync() {
    if (!started) { setCard('poster'); el.trx.hidden = true; return; }
    render(video.currentTime);
  }
  function tick() {
    raf = 0; sync();
    if (!video.paused && !video.ended) raf = requestAnimationFrame(tick);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }

  function resize() {
    var w = frame.clientWidth || 0;
    stage.style.transform = 'scale(' + (w / 1280) + ')';
  }
  resize();
  if (window.ResizeObserver) new ResizeObserver(resize).observe(frame);
  else window.addEventListener('resize', resize);

  fillStatic();
  function applyLang() {
    var rtl = isRtl(I18n.lang);
    ov.dir = rtl ? 'rtl' : 'ltr';
    ov.classList.toggle('is-rtl', rtl);
    fillStatic();
    fitCards();
    resetPrev();
    if (started) sync();
  }
  applyLang();
  if (I18n.onChange) I18n.onChange(applyLang);
  else window.addEventListener('galaxy-lang', applyLang);

  video.addEventListener('play', function () { if (!started) { started = true; } sync(); kick(); });
  video.addEventListener('pause', sync);
  video.addEventListener('ended', function () {
    started = false;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    video.load();
    sync();
  });
  video.addEventListener('seeked', function () { if (started) sync(); });
  video.addEventListener('timeupdate', function () { if (started && !raf) sync(); });
  video.addEventListener('loadeddata', function () { if (!started) sync(); });

  sync();
})();
