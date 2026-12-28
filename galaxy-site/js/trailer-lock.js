/* ============================================================
   Трейлер: экран входа и рабочий стол после разблокировки на языке
   сайта. В записи экран входа на русском («Алекс Петров», «Войти»),
   поэтому поверх видео рисуется такой же экран (разметка, размеры и
   цвета — из galaxy-os/css/style.css): дата и время в формате языка
   сайта, популярное имя страны этого языка и первая буква имени,
   подсказка, кнопка, поле с точками пароля и курсором. После входа —
   строка меню, приветственное уведомление и подсказки дока: их текст
   тоже из словаря, а прозрачность и сдвиг задаёт кадр видео (30 к/с).
   ============================================================ */
(function () {
  'use strict';
  var I18n = window.GalaxyI18n;
  var frame = document.querySelector('.trailer-frame');
  if (!frame || !I18n) return;
  var Icons = (window.Galaxy && window.Galaxy.icons) || {};
  // у каждой копии значка свои id градиентов: иначе браузер берёт gradient
  // из значка сайта, а он может быть скрыт (display:none) — и заливка пропадает
  var icN = 0;
  function ic(id) {
    var n = ++icN;
    return String(Icons[id] || Icons.app || '')
      .replace(/id="([^"]+)"/g, function (m, k) { return 'id="' + k + '-tl' + n + '"'; })
      .replace(/url\(#([^)]+)\)/g, function (m, k) { return 'url(#' + k + '-tl' + n + ')'; });
  }

  // Кадры монтажа: экран входа (с зумом и затуханием) и рабочий стол до смены главы
  var LOCK_A = 875, LOCK_B = 1075, DESK_A = 1049, DESK_B = 1167;
  var ZOOM_A = 875, ZOOM_END = 1000, ZOOM = 0.0489;   // наезд камеры до кадра 1000
  var FADE_A = 1049;
  // Прозрачность экрана входа при затухании, кадры 1049..1074 (снята с записи)
  var LOCK_FADE = [.8214, .8214, .8214, .6574, .6574, .577, .577, .31, .31, .31, .2658, .2658,
    .1512, .1512, .1512, .0983, .0983, .0574, .0574, .015, .015, .015, .0078, .0078, .0004, .0002];
  var DOTS_F = [964, 975, 982, 993, 1005];            // кадры появления 2..6 точек пароля
  var CARET_A = 921, CARET_B = 1041, PH_BACK = 1047;  // курсор виден; с этого кадра снова подсказка
  var TICK_F = 1000;                                   // 09:28 → 09:29
  var DATE = new Date(2026, 11, 28);                   // понедельник, 28 декабря 2026
  var TOAST_A = 1083;
  var TOAST_OP = [.10, .36, .51, .51, .71, .82, .91, .99]; // появление уведомления, кадры 1083..1090
  // Подсказки дока: центр по X, ширина в записи (русский текст) и прозрачность по кадрам
  var TIPS = [
    { key: 'Launchpad', c: 422, w: 83, a: 1120, v: [.16, .70, .70, .94, 1, 1, 1, 1, 1, 1, .53, .14] },
    { key: 'Finder', c: 482, w: 57, a: 1130, v: [.49, .86, 1, 1, 1, 1, 1, 1, .85, .28, .28, .05] },
    { key: 'kalendar', c: 542, w: 84, a: 1138, v: [.17, .71, .71, .93, 1, 1, 1, 1, 1, 1, .52, .14] },
    { key: 'zametki', c: 602, w: 70, a: 1148, v: [.50, .86, 1, 1, 1, 1, 1, 1, .84, .28, .28, .14] },
    { key: 'kalkulyator', c: 662, w: 95, a: 1156, v: [.18, .71, .71, .86, 1, 1, 1, 1, 1, 1, .52] },
    { key: 'tr-lbl-terminal', c: 722, w: 90, a: 1166, v: [.48] }
  ];

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function tr(k) { return I18n.t(k); }
  function langInfo(code) {
    for (var i = 0; i < I18n.langs.length; i++) if (I18n.langs[i][0] === code) return I18n.langs[i];
    return null;
  }

  var ov = document.createElement('div');
  ov.className = 'tr-ov tr-desk-ov';
  ov.setAttribute('aria-hidden', 'true');
  ov.hidden = true;
  ov.innerHTML =
    '<div class="tr-stage">' +
      '<div class="tr-slk is-off">' +
        '<div class="tr-slk-bg"></div>' +
        '<div class="tr-slk-clock"><div class="tr-slk-date"></div><div class="tr-slk-time"></div></div>' +
        '<div class="tr-slk-card">' +
          '<div class="tr-slk-avatar"></div>' +
          '<div class="tr-slk-name"></div>' +
          '<div class="tr-slk-field"><span class="tr-slk-val"></span><span class="tr-slk-caret"></span></div>' +
          '<div class="tr-slk-btn"></div>' +
          '<div class="tr-slk-hint"></div>' +
        '</div>' +
      '</div>' +
      '<div class="tr-mb is-off">' +
        '<span class="tr-mb-btn tr-mb-logo-btn"><span class="tr-mb-logo">' + ic('galaxy') + '</span></span>' +
        '<div class="tr-mb-apps"><span class="tr-mb-btn"><span class="tr-mb-appname">Finder</span></span></div>' +
        '<div class="tr-mb-spacer"></div>' +
        '<div class="tr-mb-right">' +
          '<span class="tr-mb-icon">' + ic('controlCenter') + '</span>' +
          '<span class="tr-mb-wifi">' + ic('wifi') + '</span>' +
          '<span class="tr-mb-bat"><span class="tr-mb-bat-ico">' + ic('battery') + '</span><span class="tr-mb-bat-txt"></span></span>' +
          '<span class="tr-mb-clock"><span class="tr-mb-date"></span><span class="tr-mb-time"></span></span>' +
        '</div>' +
      '</div>' +
      '<div class="tr-toast is-off">' +
        '<span class="tr-toast-ico">' + ic('galaxy') + '</span>' +
        '<div><div class="tr-toast-title">Galaxy OS 26.12</div><div class="tr-toast-text"></div></div>' +
      '</div>' +
      '<div class="tr-tips is-off">' + TIPS.map(function (t, i) {
        return '<span class="tr-tip" data-i="' + i + '"></span>';
      }).join('') + '</div>' +
    '</div>';
  var playBtn = frame.querySelector('.trailer-play');
  frame.insertBefore(ov, playBtn || null);
  var stage = ov.firstChild;
  var slk = stage.querySelector('.tr-slk');
  var r = {
    date: stage.querySelector('.tr-slk-date'), time: stage.querySelector('.tr-slk-time'),
    av: stage.querySelector('.tr-slk-avatar'), name: stage.querySelector('.tr-slk-name'),
    val: stage.querySelector('.tr-slk-val'), caret: stage.querySelector('.tr-slk-caret'),
    btn: stage.querySelector('.tr-slk-btn'), hint: stage.querySelector('.tr-slk-hint'),
    mb: stage.querySelector('.tr-mb'), mbBat: stage.querySelector('.tr-mb-bat-txt'),
    mbDate: stage.querySelector('.tr-mb-date'), mbTime: stage.querySelector('.tr-mb-time'),
    toast: stage.querySelector('.tr-toast'), toastTxt: stage.querySelector('.tr-toast-text'),
    tipsBox: stage.querySelector('.tr-tips'),
    tips: Array.prototype.slice.call(stage.querySelectorAll('.tr-tip'))
  };
  TIPS.forEach(function (t, i) { r.tips[i].style.left = t.c + 'px'; r.tips[i].style.minWidth = t.w + 'px'; });

  /* ---------- тексты для текущего языка сайта ---------- */
  var S = {};
  function fmtTexts() {
    var info = langInfo(I18n.lang);
    var loc = (info && info[3]) || 'en-US';
    var name = tr('tr-su-name');
    var first = name;
    try {
      if (window.Intl && Intl.Segmenter) first = new Intl.Segmenter(loc, { granularity: 'grapheme' }).segment(name)[Symbol.iterator]().next().value.segment;
      else first = Array.from(name)[0];
    } catch (e) { first = name.charAt(0); }
    try { first = first.toLocaleUpperCase(loc); } catch (e) { first = first.toUpperCase(); }
    var G = (window.GalaxyDates || {})[I18n.lang];
    function tm(min) {
      if (G) return min === 28 ? G.t0928 : G.t0929;
      try { return new Intl.DateTimeFormat(loc, { hour: '2-digit', minute: '2-digit' }).format(new Date(2026, 11, 28, 9, min)); }
      catch (e) { return '09:' + min; }
    }
    var longDate, shortDate, pct;
    try { longDate = new Intl.DateTimeFormat(loc, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(DATE); }
    catch (e) { longDate = '28.12.2026'; }
    try { shortDate = new Intl.DateTimeFormat(loc, { weekday: 'short', day: 'numeric', month: 'short' }).format(DATE).replace('.', ''); }
    catch (e) { shortDate = '28.12'; }
    try { pct = new Intl.NumberFormat(loc, { style: 'percent' }).format(1); }
    catch (e) { pct = '100 %'; }
    if (G) { longDate = G.ld; shortDate = G.sd; pct = G.pct; }
    S = {
      loc: loc, date: longDate, t28: tm(28), t29: tm(29), shortDate: shortDate, pct: pct,
      name: name, initial: first,
      ph: tr('vvedite-parol'), btn: tr('voyti'), hint: tr('vvedite-parol-uchyonnoy-zapisi'),
      welcome: tr('dobro-pozhalovat-nazhmite-na-znachok-galaxy')
    };
    r.date.textContent = S.date;
    r.av.textContent = S.initial;
    r.name.textContent = S.name;
    r.btn.textContent = S.btn;
    r.hint.textContent = S.hint;
    r.mbBat.textContent = S.pct;
    r.mbDate.textContent = S.shortDate;
    r.mbTime.textContent = S.t29;
    r.toastTxt.textContent = S.welcome;
    TIPS.forEach(function (t, i) { r.tips[i].textContent = t.key === 'Launchpad' || t.key === 'Finder' ? t.key : tr(t.key); });
    ov.dir = info && info[4] ? 'rtl' : 'ltr';
    r.toast.dir = ov.dir;
    curPh = null;
  }

  var curPh = null;
  function applyField(f) {
    var ph = f < DOTS_F[0] || f >= PH_BACK, n = 0, i;
    for (i = 0; i < DOTS_F.length; i++) if (DOTS_F[i] <= f) n = i + 2;
    if (ph) { if (curPh !== 'ph') { curPh = 'ph'; r.val.textContent = S.ph; r.val.classList.add('is-ph'); } }
    else if (curPh !== n) {
      curPh = n;
      r.val.textContent = new Array(n + 1).join('\u2022');
      r.val.classList.remove('is-ph');
    }
    r.caret.style.visibility = f >= CARET_A && f <= CARET_B ? 'visible' : 'hidden';
  }

  var on = false;
  // f — кадр видео; f < 0 — постер (всё скрыто)
  function render(f) {
    f = Math.floor(f);
    var lockOn = f >= LOCK_A && f < LOCK_B;
    var deskOn = f >= DESK_A && f < DESK_B;
    if (!lockOn && !deskOn) {
      if (on) { on = false; ov.hidden = true; slk.classList.add('is-off'); r.mb.classList.add('is-off'); r.toast.classList.add('is-off'); r.tipsBox.classList.add('is-off'); }
      return;
    }
    if (!on) { on = true; ov.hidden = false; }

    if (lockOn) {
      slk.classList.remove('is-off');
      var op = f >= FADE_A ? (LOCK_FADE[f - FADE_A] == null ? 0 : LOCK_FADE[f - FADE_A]) : 1;
      var s = f < ZOOM_END ? 1 + ZOOM * (f - ZOOM_A) / (ZOOM_END - 1 - ZOOM_A) : 1;
      slk.style.opacity = op;
      slk.style.transform = s === 1 ? '' : 'scale(' + s.toFixed(4) + ')';
      var tm = f < TICK_F ? S.t28 : S.t29;
      if (r.time.textContent !== tm) r.time.textContent = tm;
      applyField(f);
    } else slk.classList.add('is-off');

    if (deskOn) r.mb.classList.remove('is-off'); else r.mb.classList.add('is-off');

    if (f >= TOAST_A && f < DESK_B) {
      r.toast.classList.remove('is-off');
      var k = f - TOAST_A, p = TOAST_OP[k] == null ? 1 : TOAST_OP[k];
      r.toast.style.opacity = p;
      r.toast.style.transform = p < 1 ? 'translateX(' + ((20 * (1 - p)).toFixed(1)) + 'px)' : '';
    } else r.toast.classList.add('is-off');

    if (f >= TIPS[0].a && f < DESK_B) {
      r.tipsBox.classList.remove('is-off');
      for (var i = 0; i < TIPS.length; i++) {
        var t = TIPS[i], a = f >= t.a && f - t.a < t.v.length ? t.v[f - t.a] : 0;
        r.tips[i].style.opacity = a;
        r.tips[i].style.visibility = a ? 'visible' : 'hidden';
      }
    } else r.tipsBox.classList.add('is-off');
  }

  // масштаб системы 1280×720 под ширину кадра
  function resize() { stage.style.transform = 'scale(' + ((frame.clientWidth || 0) / 1280) + ')'; }
  resize();
  if (window.ResizeObserver) new ResizeObserver(resize).observe(frame);
  else window.addEventListener('resize', resize);

  // язык сайта: перерисовать сразу (на паузе текст меняется без перезапуска)
  var video = document.getElementById('trailer-video');
  function onLang() {
    fmtTexts();
    render(video ? video.currentTime * 30 : -1);
  }
  fmtTexts();
  if (I18n.onChange) I18n.onChange(onLang);
  else window.addEventListener('galaxy-lang', onLang);

  window.GalaxyTrailerLock = { render: render };
})();
