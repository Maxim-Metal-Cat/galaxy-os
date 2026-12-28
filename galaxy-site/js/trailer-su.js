/* ============================================================
   Трейлер: сцена мастера настройки Galaxy OS на языке сайта.
   В записанном видео мастер идёт на русском, поэтому поверх него
   рисуется такой же мастер (разметка, классы и размеры — из
   galaxy-os/css/setup.css): экран загрузки, выбор языка и страны
   (первым — страна языка сайта), клавиатура, Wi-Fi, приватность,
   Galaxy ID, условия, учётная запись (имя и логин — популярные
   в стране языка), оформление и финальный прогресс. Какое поле
   заполнено и что выбрано — определяется кадром видео (30 к/с).
   ============================================================ */
(function () {
  'use strict';
  var I18n = window.GalaxyI18n;
  var frame = document.querySelector('.trailer-frame');
  if (!frame || !I18n) return;

  // Кадры монтажа: экран загрузки и мастер (взяты из записанного прохождения)
  var BOOT_A = 208, SU_A = 251, SU_B = 834;
  var STEPS = [
    ['lang', 251], ['country', 276], ['kb', 334], ['wifi', 376], ['privacy', 418],
    ['galaxyid', 458], ['terms', 500], ['account', 563], ['look', 668], ['finish', 770]
  ];
  // Экран загрузки: заполнение полосы (%), подсказка и затухание сняты с записи покадрово
  var BOOT_FILL = [0, 0, 0, 5, 5, 10, 14, 20, 27, 33, 33, 40, 44, 48, 56, 56, 56, 60, 68, 73, 77, 83, 83, 87, 92, 96, 100];
  var BOOT_FADE = [.97, .86, .86, .71, .43, .43, .37, .23, .14, .11, .04, .04, .03, 0]; // с кадра 237
  // Финал: ширина полосы (доля от 360px) по кадрам FIN_A..816
  var FIN_A = 784;
  var FIN_W = [16, 32, 48, 48, 71, 87, 103, 119, 119, 119, 119, 119, 119, 143, 160, 160, 184, 200, 217,
    241, 241, 241, 241, 241, 241, 249, 265, 265, 289, 305, 320, 344, 360].map(function (v) { return v / 360; });

  var ACCENTS = [['blue', '#0a84ff'], ['purple', '#bf5af2'], ['pink', '#ff375f'], ['orange', '#ff9f0a'], ['green', '#30d158'], ['graphite', '#8e8e93']];
  var WALLS = ['galaxy', 'aurora', 'sunset', 'midnight', 'graphite'];
  var KB = ['ru', 'en', 'de', 'fr', 'es'];
  // возможные соседи по списку стран: в словаре каждого языка лежат ровно шесть tr-su-c-XX
  var WORLD = ['RU', 'BY', 'KZ', 'UA', 'US', 'GB', 'DE', 'FR', 'ES', 'IT', 'TR', 'JP'];
  var LOGO = '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="trsu-gal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5c9dff"/><stop offset=".5" stop-color="#8a5cff"/><stop offset="1" stop-color="#ff5c9d"/></linearGradient></defs><g transform="rotate(-24 32 32)"><ellipse cx="32" cy="32" rx="25" ry="10" fill="none" stroke="url(#trsu-gal)" stroke-width="5"/><ellipse cx="32" cy="32" rx="15" ry="5.5" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2.5"/></g><circle cx="32" cy="32" r="6" fill="#fff"/></svg>';
  var WIFI = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 9.5a14 14 0 0 1 18 0"/><path d="M6.5 13a9 9 0 0 1 11 0"/><path d="M10 16.5a4 4 0 0 1 4 0"/><circle cx="12" cy="19.4" r="1.2" fill="currentColor" stroke="none"/></svg>';

  var ov = document.createElement('div');
  ov.className = 'tr-ov tr-su-ov';
  ov.setAttribute('aria-hidden', 'true');
  ov.hidden = true;
  ov.innerHTML =
    '<div class="tr-stage">' +
      '<div class="tr-sboot is-off">' +
        '<div class="boot-logo">' + LOGO + '</div>' +
        '<div class="boot-title">Galaxy OS <span>26.12</span></div>' +
        '<div class="boot-bar"><span class="boot-bar-fill"></span></div>' +
        '<div class="boot-hint"></div>' +
      '</div>' +
      '<div class="tr-ssu is-off">' +
        '<div class="setup-card">' +
          '<div class="setup-progress"><span></span></div>' +
          '<div class="setup-body"></div>' +
          '<div class="setup-foot"></div>' +
        '</div>' +
      '</div>' +
    '</div>';
  var playBtn = frame.querySelector('.trailer-play');
  frame.insertBefore(ov, playBtn || null);
  var stage = ov.firstChild;
  var bootEl = stage.querySelector('.tr-sboot');
  var suEl = stage.querySelector('.tr-ssu');
  var bootFill = bootEl.querySelector('.boot-bar-fill');
  var bootHint = bootEl.querySelector('.boot-hint');
  var progEl = suEl.querySelector('.setup-progress span');
  var bodyEl = suEl.querySelector('.setup-body');
  var footEl = suEl.querySelector('.setup-foot');
  var nextBtn = null;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function tr(k) { return I18n.t(k); }
  function native(code) {
    for (var i = 0; i < I18n.langs.length; i++) if (I18n.langs[i][0] === code) return I18n.langs[i][1];
    return 'English';
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  // сколько символов строки из n уже «набрано» к кадру f
  function typed(f, a, b, n) {
    if (f <= a) return 0;
    if (f >= b) return n;
    return clamp(Math.round((f - a) / (b - a) * n), 1, n);
  }

  /* ---------- детали мастера (те же классы, что в galaxy-os/js/setup.js) ---------- */
  function head(title, sub) {
    return '<div class="su-title">' + esc(title) + '</div>' + (sub ? '<div class="su-sub">' + esc(sub) + '</div>' : '');
  }
  function foot(o) {
    var h = '';
    if (o.back) h += '<button type="button" class="su-btn su-back" tabindex="-1">' + esc(tr('tr-su-back')) + '</button>';
    if (o.ghost) h += '<button type="button" class="su-btn su-ghost" tabindex="-1">' + esc(o.ghost) + '</button>';
    h += '<span class="su-grow"></span>';
    if (o.next) h += '<button type="button" class="su-btn su-primary" data-next tabindex="-1"' + (o.disabled ? ' disabled' : '') + '>' + esc(o.next) + '</button>';
    return h;
  }
  function opts(items, selected) {
    return '<div class="su-list">' + items.map(function (it) {
      var on = it[0] === selected;
      return '<button type="button" class="su-opt' + (on ? ' selected' : '') + '" data-choice="' + esc(it[0]) + '" tabindex="-1">' +
        '<span class="su-radio"></span><span>' + esc(it[1]) + '</span></button>';
    }).join('') + '</div>';
  }
  function field(id, label, type, attr, hint) {
    return '<label class="su-field"><span class="su-label">' + esc(label) + '</span>' +
      '<input class="su-input" id="' + id + '" type="' + type + '" readonly tabindex="-1" ' + attr + '>' +
      (hint ? '<span class="su-hint">' + esc(hint) + '</span>' : '') + '</label>';
  }
  function countryList() {
    var d = I18n.dict ? I18n.dict() : null;
    var own = tr('tr-su-own') || 'US';
    var list = [own];
    if (d) WORLD.forEach(function (c) { if (c !== own && d['tr-su-c-' + c]) list.push(c); });
    return list;
  }
  function finTasks() {
    var name = tr('tr-su-name');
    return [tr('tr-su-fin-1').replace('{name}', name), tr('tr-su-fin-2'), tr('tr-su-fin-3')];
  }

  var R = {
    lang: function () {
      var en = I18n.lang === 'en';
      var items = en ? [['en', 'English'], ['ru', 'Русский']] : [['own', native(I18n.lang)], ['en', 'English']];
      return { body: head(tr('tr-su-lang-title'), tr('tr-su-lang-sub')) + opts(items, items[0][0]), foot: foot({ back: 1, next: tr('tr-su-next') }) };
    },
    country: function () {
      var items = countryList().map(function (c) { return [c, tr('tr-su-c-' + c)]; });
      return { body: head(tr('tr-su-country-title'), tr('tr-su-country-sub')) + opts(items, ''), foot: foot({ back: 1, next: tr('tr-su-next'), disabled: true }) };
    },
    kb: function () {
      var items = KB.map(function (k) { return [k, tr('tr-su-kb-' + k)]; });
      return { body: head(tr('tr-su-kb-title'), tr('tr-su-kb-sub')) + opts(items, 'ru'), foot: foot({ back: 1, next: tr('tr-su-next') }) };
    },
    wifi: function () {
      return {
        body: head(tr('tr-su-wifi-title')) +
          '<div class="su-empty">' + WIFI + '<strong>' + esc(tr('tr-su-wifi-none')) + '</strong></div>' +
          '<p class="su-note">' + esc(tr('tr-su-wifi-note')) + '</p>',
        foot: foot({ back: 1, next: tr('tr-su-wifi-next') })
      };
    },
    privacy: function () {
      return {
        body: head(tr('tr-su-priv-title')) + [1, 2, 3, 4].map(function (i) { return '<p class="su-p">' + esc(tr('tr-su-priv-' + i)) + '</p>'; }).join(''),
        foot: foot({ back: 1, next: tr('tr-su-next') })
      };
    },
    galaxyid: function () {
      return {
        body: head(tr('tr-su-id-title'), tr('tr-su-id-sub')) +
          field('su-id-email', tr('tr-su-id-email'), 'email', 'placeholder="name@example.com"') +
          field('su-id-pass', tr('tr-su-id-pass'), 'password', '') +
          '<div class="su-err"></div><p class="su-note">' + esc(tr('tr-su-id-note')) + '</p>',
        foot: foot({ back: 1, ghost: tr('tr-su-id-skip'), next: tr('tr-su-next') })
      };
    },
    terms: function () {
      var text = [tr('tr-su-terms-1'), ''].concat([2, 3, 4, 5, 6, 7].map(function (i) { return tr('tr-su-terms-' + i); })).join('\n');
      return {
        body: head(tr('tr-su-terms-title')) +
          '<div class="su-terms">' + esc(text) + '</div>' +
          '<label class="su-check"><input type="checkbox" tabindex="-1"><span>' + esc(tr('tr-su-terms-check')) + '</span></label>',
        foot: foot({ back: 1, next: tr('tr-su-terms-accept'), disabled: true })
      };
    },
    account: function () {
      return {
        body: head(tr('tr-su-acc-title'), tr('tr-su-acc-sub')) +
          field('su-acc-name', tr('tr-su-f-name'), 'text', 'data-f="0"') +
          field('su-acc-user', tr('tr-su-f-user'), 'text', 'data-f="1"', tr('tr-su-user-hint')) +
          field('su-acc-pass', tr('tr-su-f-pass'), 'password', 'data-f="2"') +
          field('su-acc-pass2', tr('tr-su-f-pass2'), 'password', 'data-f="3"') +
          field('su-acc-hint', tr('tr-su-f-hint'), 'text', 'data-f="4" placeholder="' + esc(tr('tr-su-f-hint-ph')) + '"') +
          '<div class="su-err"></div>',
        foot: foot({ back: 1, next: tr('tr-su-next') })
      };
    },
    look: function () {
      var looks = [['light', tr('tr-su-look-light')], ['dark', tr('tr-su-look-dark')], ['auto', tr('tr-su-look-auto')]];
      return {
        body: head(tr('tr-su-look-title'), tr('tr-su-look-sub')) +
          '<div class="su-looks">' + looks.map(function (l) {
            return '<button type="button" class="su-look" data-look="' + l[0] + '" tabindex="-1">' +
              '<span class="su-look-screen"><span class="su-look-bar"></span><span class="su-look-win"></span><span class="su-look-dock"></span></span>' +
              '<span>' + esc(l[1]) + '</span></button>';
          }).join('') + '</div>' +
          '<p class="su-group">' + esc(tr('tr-su-accent')) + '</p>' +
          '<div class="su-swatches">' + ACCENTS.map(function (a) {
            return '<button type="button" class="su-swatch" data-accent="' + a[0] + '" tabindex="-1" style="--sw:' + a[1] + '"></button>';
          }).join('') + '</div>' +
          '<p class="su-group">' + esc(tr('tr-su-wall')) + '</p>' +
          '<div class="su-walls">' + WALLS.map(function (w) {
            return '<button type="button" class="su-wall" data-wall="' + w + '" tabindex="-1"><img src="assets/wallpapers/' + w + '.svg" alt=""></button>';
          }).join('') + '</div>',
        foot: foot({ back: 1, next: tr('tr-su-next') })
      };
    },
    finish: function () {
      return {
        body: head(tr('tr-su-fin-title'), tr('tr-su-fin-sub')) +
          '<div class="su-finish"><div class="su-fin-bar"><span></span></div><div class="su-fin-list">' +
          finTasks().map(function (s, i) {
            return '<div class="su-fin-item" data-i="' + i + '"><span class="su-fin-mark"></span><span>' + esc(s) + '</span></div>';
          }).join('') + '</div></div>',
        foot: ''
      };
    }
  };

  var stepId = '', stepIdx = 0;
  function build(id) {
    stepId = id;
    for (var i = 0; i < STEPS.length; i++) if (STEPS[i][0] === id) stepIdx = i;
    var r = R[id]();
    progEl.style.width = Math.round((stepIdx + 1) / (STEPS.length + 1) * 100) + '%';
    bodyEl.innerHTML = r.body;
    footEl.innerHTML = r.foot;
    nextBtn = footEl.querySelector('[data-next]');
    bodyEl.scrollTop = 0;
    suEl.setAttribute('data-step', id);
    suEl.removeAttribute('data-wall');
  }

  function selAll(list, on) {
    Array.prototype.forEach.call(list, function (el) { el.classList.toggle('selected', on(el)); });
  }

  // состояние шага к кадру f (номера кадров — из записи)
  function apply(f) {
    if (stepId === 'country') {
      var own = tr('tr-su-own'), on = f >= 313;
      selAll(bodyEl.querySelectorAll('.su-opt'), function (el) { return on && el.getAttribute('data-choice') === own; });
      if (nextBtn) nextBtn.disabled = !on;
    } else if (stepId === 'terms') {
      var ok = f >= 539;
      var cb = bodyEl.querySelector('input');
      if (cb) cb.checked = ok;
      if (nextBtn) nextBtn.disabled = !ok;
    } else if (stepId === 'account') {
      var name = tr('tr-su-name') || '', user = tr('tr-su-user') || 'galaxy';
      var focus = f < 616 ? 0 : f < 633 ? 1 : f < 645 ? 2 : 3;
      var vals = [
        name.slice(0, typed(f, 592, 607, name.length)),
        user.slice(0, typed(f, 616, 622, user.length)),
        'x'.repeat(typed(f, 633, 642, 7)),
        'x'.repeat(typed(f, 645, 654, 7)),
        ''
      ];
      Array.prototype.forEach.call(bodyEl.querySelectorAll('.su-input'), function (inp, i) {
        if (inp.value !== vals[i]) inp.value = vals[i];
        inp.classList.toggle('is-focus', i === focus);
      });
    } else if (stepId === 'look') {
      var look = f >= 704 ? 'light' : 'dark', accent = f >= 718 ? 'purple' : 'blue', wall = f >= 734 ? 'aurora' : 'galaxy';
      suEl.setAttribute('data-wall', wall);
      selAll(bodyEl.querySelectorAll('[data-look]'), function (el) { return el.getAttribute('data-look') === look; });
      selAll(bodyEl.querySelectorAll('[data-accent]'), function (el) { return el.getAttribute('data-accent') === accent; });
      selAll(bodyEl.querySelectorAll('[data-wall]'), function (el) { return el.getAttribute('data-wall') === wall; });
    } else if (stepId === 'finish') {
      var done = f >= 809 ? 3 : f >= 797 ? 2 : f >= 784 ? 1 : 0;
      Array.prototype.forEach.call(bodyEl.querySelectorAll('.su-fin-item'), function (el, i) {
        var on = i < done;
        el.classList.toggle('done', on);
        var mark = el.querySelector('.su-fin-mark');
        if (mark) mark.textContent = on ? '✓' : '';
      });
      var bar = bodyEl.querySelector('.su-fin-bar span');
      var w = f < FIN_A ? 0 : f >= FIN_A + FIN_W.length ? 1 : FIN_W[f - FIN_A];
      if (bar) bar.style.width = (w * 100).toFixed(2) + '%';
    }
  }

  function applyBoot(f) {
    var k = f - BOOT_A;
    bootFill.style.width = (k < BOOT_FILL.length ? BOOT_FILL[k] : 100) + '%';
    var hint = k < 6 ? 1 : k < 13 ? 2 : k < 21 ? 3 : 4;
    var s = tr('tr-su-boot-' + hint) || 'Galaxy OS';
    if (bootHint.textContent !== s) bootHint.textContent = s;
    bootEl.style.opacity = k < 29 ? 1 : (BOOT_FADE[k - 29] == null ? 0 : BOOT_FADE[k - 29]);
  }

  function stepAt(f) {
    var id = STEPS[0][0];
    for (var i = 0; i < STEPS.length; i++) if (f >= STEPS[i][1]) id = STEPS[i][0];
    return id;
  }

  var visible = false;
  // f — кадр видео (можно дробный); f < 0 — показать постер (сцена скрыта)
  function render(f) {
    f = Math.floor(f); // кадр видео дробный — таблицы покадровые
    var show = f >= BOOT_A && f < SU_B;
    if (!show) {
      if (visible) { visible = false; ov.hidden = true; bootEl.classList.add('is-off'); suEl.classList.add('is-off'); }
      return;
    }
    if (!visible) { visible = true; ov.hidden = false; }
    if (f < SU_A) {
      suEl.classList.add('is-off');
      bootEl.classList.remove('is-off');
      applyBoot(f);
      stepId = '';
      return;
    }
    bootEl.classList.add('is-off');
    suEl.classList.remove('is-off');
    var id = stepAt(f);
    if (id !== stepId) build(id);
    apply(f);
  }

  // масштаб системы 1280×720 под ширину кадра
  function resize() { stage.style.transform = 'scale(' + ((frame.clientWidth || 0) / 1280) + ')'; }
  resize();
  if (window.ResizeObserver) new ResizeObserver(resize).observe(frame);
  else window.addEventListener('resize', resize);

  // язык сайта: перерисовать текущий шаг (если ролик стоит на паузе — сразу)
  var video = document.getElementById('trailer-video');
  function onLang() {
    stepId = '';
    render(video ? video.currentTime * 30 : -1);
  }
  if (I18n.onChange) I18n.onChange(onLang);
  else window.addEventListener('galaxy-lang', onLang);

  window.GalaxyTrailerSetup = { render: render };
})();
