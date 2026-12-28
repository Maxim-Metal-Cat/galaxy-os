/* ============================================================
   Трейлер, главы 3–4 (кадры 1208–3500): рабочий стол, приложения,
   публичный меню-бар и меню Galaxy на языке сайта.
   В записи видеоролика интерфейс снят на русском, поэтому поверх
   видео рисуется такой же рабочий стол: обои, док, окна Finder,
   Терминала, Launchpad, Настроек, Центра управления, Календаря,
   Заметок, Калькулятора, TextEdit, «О системе», обновления и меню.
   Кадр видео (30 к/с) задаёт, что и в какой момент видно.
   ============================================================ */
(function () {
  'use strict';
  var I18n = window.GalaxyI18n;
  var frame = document.querySelector('.trailer-frame');
  if (!frame || !I18n) return;
  var Icons = (window.Galaxy && window.Galaxy.icons) || {};
  // у каждой копии значка свои id градиентов (см. trailer-lock.js)
  var icN = 0;
  function ic(id) {
    var n = ++icN;
    return String(Icons[id] || Icons.app || '')
      .replace(/id="([^"]+)"/g, function (m, k) { return 'id="' + k + '-tr' + n + '"'; })
      .replace(/url\(#([^)]+)\)/g, function (m, k) { return 'url(#' + k + '-tr' + n + ')'; });
  }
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

  var A = 1208, B = 3500;                       // кадры главы 3 и 4 (кроме финального титра)
  var WALL = { aurora: 'assets/wallpapers/aurora.svg', galaxy: 'assets/wallpapers/galaxy.svg', sunset: 'assets/wallpapers/sunset.svg' };
  var THUMB = { galaxy: WALL.galaxy, aurora: WALL.aurora, sunset: WALL.sunset, midnight: 'assets/wallpapers/midnight.svg', graphite: 'assets/wallpapers/graphite.svg' };
  var SWATCH = { blue: '#0a84ff', purple: '#bf5af2', red: '#ff453a', green: '#30d158', orange: '#ff9f0a', gray: '#8e8e93' };

  // сцена: app — приложение в строке меню, z — порядок окон (первое — под всеми),
  // wall — обои (по умолчанию aurora), lock — экран входа, lp — Launchpad ('grid' | 'search')
  var SCENES = [
    { a: 1208, b: 1271, app: 'finder', z: ['finder'] },
    { a: 1271, b: 1375, app: 'terminal', z: ['terminal'] },
    { a: 1375, b: 1458, app: 'lp', lp: 'grid' },
    { a: 1458, b: 1583, app: 'settings', z: ['settings'] },
    { a: 1583, b: 1771, app: 'calendar', z: ['settings', 'calendar', 'cc'] },
    { a: 1771, b: 1833, app: 'lp', lp: 'grid', wall: 'galaxy' },
    { a: 1833, b: 1875, app: 'finder', z: [], wall: 'galaxy' },
    { a: 1875, b: 1883, lock: true },
    { a: 1883, b: 1937, app: 'finder', z: [] },
    { a: 1937, b: 2042, app: 'notes', z: ['notes'] },
    { a: 2042, b: 2222, app: 'calculator', z: ['notes', 'calc'] },
    { a: 2222, b: 2292, app: 'notes', z: ['notes'] },
    { a: 2292, b: 2542, app: 'textedit', z: ['notes', 'textedit'] },
    { a: 2542, b: 2625, app: 'notes', z: ['notes', 'textedit', 'calc'] },
    { a: 2625, b: 2833, app: 'finder', z: ['notes', 'about'] },
    { a: 2833, b: 2917, app: 'finder', z: ['update'] },
    { a: 2917, b: 2979, app: 'finder', z: [] },
    { a: 2979, b: 3062, app: 'finder', z: [] },
    { a: 3062, b: 3168, app: 'calendar', z: ['calendar', 'cc'] },
    { a: 3168, b: 3228, app: 'calendar', z: ['calendar', 'cc'], wall: 'sunset' },
    { a: 3228, b: 3312, app: 'calendar', z: ['calendar', 'cc'] },
    { a: 3312, b: 3436, app: 'lp', lp: 'search' },
    { a: 3436, b: 3500, app: 'calculator', z: ['calc'] }
  ];

  // порядок окон появления: [a, b] — кадры, когда окно видно (для анимации появления и зума)
  var SPANS = {
    finder: [[1208, 1271]],
    terminal: [[1271, 1375]],
    settings: [[1458, 1771]],
    calendar: [[1583, 1771], [3062, 3312]],
    cc: [[1583, 1771], [3062, 3312]],
    notes: [[1937, 2625]],
    calc: [[2042, 2292], [2542, 2625], [3436, 3500]],
    textedit: [[2292, 2625]],
    about: [[2625, 2833]],
    update: [[2833, 2917]]
  };
  var WIN_CLASS = {
    finder: 'tr-re-finder', terminal: 'tr-re-dk tr-re-terminal', settings: 'tr-re-dk tr-re-settings',
    calendar: 'tr-re-calendar', cc: 'tr-re-cc', notes: 'tr-re-notes', calc: 'tr-re-dk tr-re-calc',
    textedit: 'tr-re-dk tr-re-textedit', about: 'tr-re-about', update: 'tr-re-update'
  };

  // меню-бар: название приложения и пункты после него
  var APPS = {
    finder: { name: function () { return 'Finder'; }, menus: ['fayl', 'perehod'] },
    terminal: { name: function () { return tr('terminal'); }, menus: ['fayl', 'pravka'] },
    settings: { name: function () { return tr('nastroyki'); }, menus: ['tr-re-view'] },
    calendar: { name: function () { return tr('kalendar'); }, menus: ['tr-re-view'] },
    notes: { name: function () { return tr('zametki'); }, menus: ['fayl', 'pravka'] },
    calculator: { name: function () { return tr('kalkulyator'); }, menus: ['pravka'] },
    textedit: { name: function () { return 'TextEdit'; }, menus: ['fayl', 'pravka'] },
    lp: { name: function () { return 'Launchpad'; }, menus: [] }
  };
  function nm(k) { return k === 'tr-re-view' ? tr('tr-re-view') : tr(k); }

  var LOCK_MARK =
    '<div class="tr-slk is-off">' +
      '<div class="tr-slk-bg"></div>' +
      '<div class="tr-slk-clock"><div class="tr-slk-date"></div><div class="tr-slk-time"></div></div>' +
      '<div class="tr-slk-card">' +
        '<div class="tr-slk-avatar"></div><div class="tr-slk-name"></div>' +
        '<div class="tr-slk-field"><span class="tr-slk-val"></span><span class="tr-slk-caret"></span></div>' +
        '<div class="tr-slk-btn"></div><div class="tr-slk-hint"></div>' +
      '</div>' +
    '</div>';

  // title с '=' — дословный (Finder, TextEdit), иначе ключ словаря
  function tb(title) {
    return '<div class="tr-re-tb"><i class="tr-re-tl r"></i><i class="tr-re-tl y"></i><i class="tr-re-tl g"></i>' +
      '<div class="tr-re-tbt" data-t="' + title + '" dir="auto"></div></div>';
  }
  function srow(icon, key, sel) {
    return '<div class="tr-re-srow' + (sel ? ' is-sel' : '') + '">' + ic(icon) + '<span data-t="' + key + '" dir="auto"></span></div>';
  }
  function swRow() {
    return ['blue', 'purple', 'red', 'green', 'orange', 'gray'].map(function (c) {
      return '<span class="tr-re-sw' + (c === 'purple' ? ' is-sel' : '') + '" style="background:' + SWATCH[c] + '"></span>';
    }).join('');
  }
  var WALL_NAMES = ['galaxy', 'aurora', 'sunset', 'midnight', 'graphite'];
  function wthRow(sel) {
    return WALL_NAMES.map(function (w) {
      return '<span class="tr-re-wth' + (w === sel ? ' is-sel' : '') + '" style="background-image:url(' + THUMB[w] + ')"></span>';
    }).join('');
  }

  var CAL_WD = ['', '', '', '', '', '', ''].map(function () { return '<div class="tr-re-calwd"></div>'; }).join('');
  var CAL_CELLS = (function () {
    var out = '';
    for (var i = 0; i < 35; i++) {
      var day = i;                         // 1 декабря 2026 — вторник, понедельник в первой колонке
      var out2 = day < 1 || day > 31;
      out += '<div class="tr-re-cald' + (out2 ? ' is-out' : '') + (day === 28 ? ' is-today' : '') + '"><em>' + i + '</em></div>';
    }
    return out;
  })();

  var NOTE_P = '<p dir="auto"></p><p dir="auto"></p><p dir="auto"></p>';
  var CALC_KEYS =
    '<span class="tr-re-ck fn">AC</span><span class="tr-re-ck fn">±</span><span class="tr-re-ck fn">%</span><span class="tr-re-ck op">÷</span>' +
    '<span class="tr-re-ck">7</span><span class="tr-re-ck">8</span><span class="tr-re-ck">9</span><span class="tr-re-ck op">×</span>' +
    '<span class="tr-re-ck">4</span><span class="tr-re-ck">5</span><span class="tr-re-ck">6</span><span class="tr-re-ck op">−</span>' +
    '<span class="tr-re-ck">1</span><span class="tr-re-ck">2</span><span class="tr-re-ck">3</span><span class="tr-re-ck op">+</span>' +
    '<span class="tr-re-ck z">0</span><span class="tr-re-ck tr-re-cdec">,</span><span class="tr-re-ck op">=</span>';

  var ABOUT_ROWS = [
    ['tr-re-r-name', '=Galaxy OS 26.12'], ['tr-re-r-user', 'tr-su-name'], ['tr-re-r-base', 'tr-re-r-baseval'],
    ['tr-re-r-kernel', '=Galaxy Kernel 26.12'], ['tr-re-r-shell', '=gsh 26.12'], ['tr-re-r-cpu', 'tr-re-cpuval'],
    ['tr-re-r-display', '=1280 × 720']
  ].map(function (p) {
    return '<div class="tr-re-arow"><span class="tr-re-ak" data-t="' + p[0] + '" dir="auto"></span><span class="tr-re-av" data-t="' + p[1] + '" dir="auto"></span></div>';
  }).join('');

  var DOCK_IDS = ['launchpad', 'finder', 'calendar', 'notes', 'calculator', 'terminal', 'settings', 'trash'];
  var LP_APPS = [
    ['finder', null, 'Finder'], ['calendar', 'kalendar'], ['notes', 'zametki'], ['calculator', 'kalkulyator'],
    ['terminal', 'terminal'], ['textedit', null, 'TextEdit'], ['settings', 'nastroyki'], ['about', 'tr-re-about']
  ];

  var ov = document.createElement('div');
  ov.className = 'tr-ov tr-re-ov';
  ov.setAttribute('aria-hidden', 'true');
  ov.hidden = true;
  ov.innerHTML =
    '<div class="tr-stage">' +
      '<div class="tr-re-walls">' +
        '<div class="tr-re-wall" data-w="aurora" style="background-image:url(' + WALL.aurora + ')"></div>' +
        '<div class="tr-re-wall" data-w="galaxy" style="background-image:url(' + WALL.galaxy + ')"></div>' +
        '<div class="tr-re-wall" data-w="sunset" style="background-image:url(' + WALL.sunset + ')"></div>' +
        '<div class="tr-re-flash"></div>' +
      '</div>' +
      LOCK_MARK +
      '<div class="tr-mb tr-re-mb is-off">' +
        '<span class="tr-mb-btn tr-mb-logo-btn"><span class="tr-mb-logo">' + ic('galaxy') + '</span></span>' +
        '<div class="tr-mb-apps"><span class="tr-mb-btn"><span class="tr-mb-appname"></span></span>' +
          '<span class="tr-mb-btn tr-re-m1" dir="auto"></span><span class="tr-mb-btn tr-re-m2" dir="auto"></span></div>' +
        '<div class="tr-mb-spacer"></div>' +
        '<div class="tr-mb-right">' +
          '<span class="tr-mb-icon">' + ic('controlCenter') + '</span>' +
          '<span class="tr-mb-wifi">' + ic('wifi') + '</span>' +
          '<span class="tr-mb-bat"><span class="tr-mb-bat-ico">' + ic('battery') + '</span><span class="tr-mb-bat-txt"></span></span>' +
          '<span class="tr-mb-clock"><span class="tr-mb-date"></span><span class="tr-mb-time"></span></span>' +
        '</div>' +
      '</div>' +

      /* Finder */
      '<div class="tr-re-win tr-re-finder is-off">' + tb('=Finder') +
        '<div class="tr-re-bd">' +
          '<div class="tr-re-fside"><div class="tr-re-shead" data-t="tr-re-fav" dir="auto"></div>' +
            srow('folder', 'tr-re-home', true) + srow('folder', 'tr-re-desktop') + srow('folder', 'tr-re-docs') +
            srow('folder', 'tr-re-downloads') + srow('folder', 'tr-re-pics') +
          '</div>' +
          '<div class="tr-re-fmain">' +
            '<div class="tr-re-crumb"><span>Galaxy OS</span><span>›</span><span data-t="tr-re-home" dir="auto"></span></div>' +
            '<div class="tr-re-ftiles">' +
              ['tr-re-desktop', 'tr-re-docs', 'tr-re-downloads', 'tr-re-pics'].map(function (k) {
                return '<div class="tr-re-ftile">' + ic('folder') + '<span data-t="' + k + '" dir="auto"></span></div>';
              }).join('') +
            '</div>' +
            '<div class="tr-re-fstatus" data-t="tr-re-items" dir="auto"></div>' +
          '</div>' +
        '</div></div>' +

      /* Терминал */
      '<div class="tr-re-win tr-re-terminal is-off">' + tb('terminal') +
        '<div class="tr-re-bd"><div class="tr-re-term">' +
          '<div class="tr-re-tl2 tr-re-dim" dir="auto"><b>Galaxy OS 26.12</b> (gsh) — <span data-t="tr-re-help" dir="auto"></span></div>' +
          '<div class="tr-re-tl2" dir="auto"><span class="u" data-t="tr-su-user"></span>@<span class="h">galaxy</span> ~ % <span class="c">neofetch</span></div>' +
          '<div class="tr-re-tn"></div>' +
        '</div></div></div>' +

      /* Настройки */
      '<div class="tr-re-win tr-re-settings is-off">' + tb('nastroyki') +
        '<div class="tr-re-bd">' +
          '<div class="tr-re-setside">' +
            srow('settings', 'tr-re-appearance', true) + srow('sound', 'tr-re-sound') +
            srow('lock', 'tr-re-accounts') + srow('info', 'tr-re-aboutdev') +
          '</div>' +
          '<div class="tr-re-setmain">' +
            '<div class="tr-re-seth" data-t="tr-re-appearance" dir="auto"></div>' +
            '<div class="tr-re-setp" data-t="tr-re-slogan-2" dir="auto"></div>' +
            '<div class="tr-re-looks">' +
              ['dark', 'light', 'auto'].map(function (l, i) {
                return '<div class="tr-re-look' + (i === 0 ? ' is-sel' : '') + '" data-look="' + l + '"><div class="tr-re-lookscreen"></div>' +
                  '<span dir="auto" data-t="' + ['temnoe', 'svetloe', 'avto'][i] + '"></span></div>';
              }).join('') +
            '</div>' +
            '<div class="tr-re-sh" data-t="aktsentnyy-tsvet" dir="auto"></div>' +
            '<div class="tr-re-sws">' + swRow() + '</div>' +
            '<div class="tr-re-sh" data-t="oboi" dir="auto"></div>' +
            '<div class="tr-re-wths">' + wthRow('aurora') + '</div>' +
          '</div>' +
        '</div></div>' +

      /* Центр управления */
      '<div class="tr-re-win tr-re-cc is-off">' +
        ['wifi', 'bluetooth', 'moon', 'tema'].map(function (a, i) {
          var ico = ['wifi', 'bluetooth', 'moon', 'display'][i];
          return '<div class="tr-re-ccrow"><span>' + ic(ico) + '</span><span class="tr-re-ccn" data-t="' + ['tr-re-wifi', 'tr-re-bt', 'tr-re-dnd', 'tema'][i] + '" dir="auto"></span>' +
            '<span class="tr-re-ccv' + (i === 2 ? ' is-off2' : '') + '" data-t="' + ['tr-re-on', 'tr-re-on', 'tr-re-off', 'tr-re-theme-dark'][i] + '" dir="auto"></span></div>';
        }).join('') +
        '<div class="tr-re-slider"><i style="width:70%"></i><span data-t="tr-re-bright" dir="auto"></span></div>' +
        '<div class="tr-re-slider"><i style="width:55%"></i><span data-t="tr-re-vol" dir="auto"></span></div>' +
        '<div class="tr-re-sh" data-t="aktsentnyy-tsvet" dir="auto"></div>' +
        '<div class="tr-re-sws">' + swRow() + '</div>' +
        '<div class="tr-re-sh" data-t="oboi" dir="auto"></div>' +
        '<div class="tr-re-wths">' + wthRow('aurora') + '</div>' +
      '</div>' +

      /* Календарь */
      '<div class="tr-re-win tr-re-calendar is-off">' + tb('kalendar') +
        '<div class="tr-re-bd" style="flex-direction:column">' +
          '<div class="tr-re-calh"><span class="tr-re-calnav">' + ic('chevronLeft') + '</span><b class="tr-re-calm" dir="auto"></b>' +
            '<span class="tr-re-calall" data-t="tr-re-today" dir="auto"></span><span class="tr-re-calnav">' + ic('chevronRight') + '</span></div>' +
          '<div class="tr-re-calgrid">' + CAL_WD + CAL_CELLS + '</div>' +
          '<div class="tr-re-calf tr-re-calfd" dir="auto"></div>' +
        '</div></div>' +

      /* Заметки */
      '<div class="tr-re-win tr-re-notes is-off">' + tb('zametki') +
        '<div class="tr-re-bd">' +
          '<div class="tr-re-nside">' +
            '<div class="tr-re-nhead"><span data-t="tr-re-all-notes" dir="auto"></span><span class="tr-re-nplus">' + ic('plus') + '</span></div>' +
            '<div class="tr-re-nrow tr-re-nrow-plan is-sel"><span class="tr-re-nt" data-t="tr-re-plan-title" dir="auto"></span><span class="tr-re-np tr-re-np-plan" dir="auto"></span></div>' +
            '<div class="tr-re-nrow"><span class="tr-re-nt" data-t="tr-re-notes-welcome" dir="auto"></span><span class="tr-re-np" data-t="tr-re-notes-body-1" dir="auto"></span></div>' +
          '</div>' +
          '<div class="tr-re-nmain"><div class="tr-re-ntitle" dir="auto"></div><div class="tr-re-nbody">' + NOTE_P + '</div>' +
            '<div class="tr-re-nfoot" dir="auto"></div></div>' +
        '</div></div>' +

      /* Калькулятор */
      '<div class="tr-re-win tr-re-calc is-off">' + tb('kalkulyator') +
        '<div class="tr-re-bd" style="flex-direction:column">' +
          '<div class="tr-re-cdisp" dir="ltr"></div>' +
          '<div class="tr-re-ckeys">' + CALC_KEYS + '</div>' +
        '</div></div>' +

      /* TextEdit */
      '<div class="tr-re-win tr-re-textedit is-off">' + tb('=TextEdit') +
        '<div class="tr-re-bd"><div class="tr-re-te">' +
          '<div class="tr-re-teph" dir="auto"><span class="tr-re-tepht" data-t="tr-re-type-here"></span><i class="tr-re-tecaret tr-re-tec0"></i></div>' +
          '<div class="tr-re-tel"><span class="tr-re-tet1"></span><i class="tr-re-tecaret tr-re-tec1"></i></div>' +
          '<div class="tr-re-tel2 is-off"><span class="tr-re-tet2"></span><i class="tr-re-tecaret tr-re-tec2"></i></div>' +
        '</div></div></div>' +

      /* О системе */
      '<div class="tr-re-win tr-re-about is-off">' + tb('tr-re-about') +
        '<div class="tr-re-bd"><div class="tr-re-abd">' +
          '<div class="tr-re-ablogo">' + ic('about') + '</div>' +
          '<div class="tr-re-abname">Galaxy OS 26.12</div><div class="tr-re-abver" data-t="tr-re-version" dir="auto"></div>' +
          '<div class="tr-re-abrows">' + ABOUT_ROWS + '</div>' +
        '</div></div></div>' +

      /* Обновление ПО */
      '<div class="tr-re-win tr-re-update is-off">' + tb('tr-re-update') +
        '<div class="tr-re-bd tr-re-upbd">' +
          '<b data-t="tr-re-up-to-date" dir="auto"></b>' +
          '<div class="tr-re-uptxt" data-t="tr-re-check-again" dir="auto"></div>' +
          '<div class="tr-re-upsub" data-t="tr-re-up-checked" dir="auto"></div>' +
        '</div></div>' +

      /* Launchpad */
      '<div class="tr-re-lp is-off">' +
        '<div class="tr-re-lpgrid">' +
          LP_APPS.map(function (a) {
            return '<div class="tr-re-lpt"><div class="tr-re-lpi">' + ic(a[0]) + '</div><div class="tr-re-lpn" dir="auto"' + (a[1] ? ' data-t="' + a[1] + '"' : '') + '>' + (a[1] ? '' : esc(a[2])) + '</div></div>';
          }).join('') +
        '</div>' +
        '<div class="tr-re-lps is-off">' +
          '<div class="tr-re-lpfield">' + ic('search') + '<span class="tr-re-lpq" dir="auto"></span><i class="tr-re-lpc"></i></div>' +
          '<div class="tr-re-lpres"><div class="tr-re-lpi">' + ic('calculator') + '</div><div class="tr-re-lpn" data-t="kalkulyator" dir="auto"></div></div>' +
        '</div>' +
      '</div>' +

      /* Док */
      '<div class="tr-re-dock is-off">' +
        DOCK_IDS.map(function (id) { return '<div class="tr-re-di">' + ic(id) + '</div>'; }).join('') +
      '</div>' +

      /* Меню Galaxy */
      '<div class="tr-re-menu is-off">' +
        '<div class="tr-re-mi" dir="auto"><span data-t="tr-re-about"></span></div>' +
        '<div class="tr-re-mi" dir="auto"><span data-t="tr-re-syspref"></span></div>' +
        '<div class="tr-re-mi" dir="auto"><span>Launchpad</span></div>' +
        '<div class="tr-re-msep"></div>' +
        '<div class="tr-re-mi" dir="auto"><span data-t="tr-re-lock"></span><span class="tr-re-mk">⌃⌘Q</span></div>' +
        '<div class="tr-re-msep"></div>' +
        '<div class="tr-re-mi" dir="auto"><span data-t="tr-re-shutdown"></span></div>' +
        '<div class="tr-re-mi" dir="auto"><span data-t="tr-re-restart"></span></div>' +
      '</div>' +

      /* Уведомление */
      '<div class="tr-toast is-off"><span class="tr-toast-ico">' + ic('galaxy') + '</span>' +
        '<div style="flex:1 1 auto;min-width:0"><div class="tr-toast-title">Galaxy OS 26.12</div><div class="tr-toast-text" data-t="tr-re-toast-welcome"></div></div></div>' +
    '</div>';

  var playBtn = frame.querySelector('.trailer-play');
  var firstOv = frame.querySelector('.tr-ov:not(.tr-re-ov)');
  frame.insertBefore(ov, firstOv || playBtn || null);
  var stage = ov.firstChild;
  function q(s) { return stage.querySelector(s); }
  function qa(s) { return Array.prototype.slice.call(stage.querySelectorAll(s)); }

  var R = {
    mb: q('.tr-re-mb'), mbApp: q('.tr-mb-appname'), m1: q('.tr-re-m1'), m2: q('.tr-re-m2'),
    pct: q('.tr-mb-bat-txt'), mbDate: q('.tr-mb-date'), mbTime: q('.tr-mb-time'),
    dock: q('.tr-re-dock'), lp: q('.tr-re-lp'), lpGrid: q('.tr-re-lpgrid'), lps: q('.tr-re-lps'),
    lpQ: q('.tr-re-lpq'), lpRes: q('.tr-re-lpres'), lpCaret: q('.tr-re-lpc'),
    menu: q('.tr-re-menu'), toast: q('.tr-toast'), toastTxt: q('.tr-toast-text'),
    lock: q('.tr-slk'), lockDate: q('.tr-slk-date'), lockTime: q('.tr-slk-time'), lockAv: q('.tr-slk-avatar'),
    lockName: q('.tr-slk-name'), lockVal: q('.tr-slk-val'), lockCaret: q('.tr-slk-caret'), lockBtn: q('.tr-slk-btn'), lockHint: q('.tr-slk-hint'),
    flash: q('.tr-re-flash'),
    walls: {}, win: {},
    fTb: q('.tr-re-finder .tr-re-tbt'),
    setTb: q('.tr-re-settings .tr-re-tbt'), calTb: q('.tr-re-calendar .tr-re-tbt'),
    teTb: q('.tr-re-textedit .tr-re-tbt'),
    term: q('.tr-re-tn'),
    calM: q('.tr-re-calm'), calF: q('.tr-re-calfd'), calWd: qa('.tr-re-calwd'), calD: qa('.tr-re-cald em'),
    nTitle: q('.tr-re-ntitle'), nP: qa('.tr-re-nbody p'), nFoot: q('.tr-re-nfoot'),
    nRowPlan: q('.tr-re-nrow-plan'), nRowWel: qa('.tr-re-nrow')[1], nPPlan: q('.tr-re-np-plan'),
    cDisp: q('.tr-re-cdisp'), cDec: q('.tr-re-cdec'),
    tePh: q('.tr-re-teph'), teL2: q('.tr-re-tel2'), teT1: q('.tr-re-tet1'), teT2: q('.tr-re-tet2'),
    teC0: q('.tr-re-tec0'), teC1: q('.tr-re-tec1'), teC2: q('.tr-re-tec2')
  };
  qa('.tr-re-wall').forEach(function (w) { R.walls[w.getAttribute('data-w')] = w; });
  Object.keys(WIN_CLASS).forEach(function (id) { R.win[id] = q('.tr-re-win.' + WIN_CLASS[id].split(' ').pop()); });

  function setT(el, s) { if (el && el._t !== s) { el._t = s; el.textContent = s; } }
  function setOff(el, isOff) { if (el && el._o !== isOff) { el._o = isOff; el.classList.toggle('is-off', isOff); } }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* ---------- тексты, форматы даты, чисел и раскладки для языка сайта ---------- */
  var S = {}, Q = [];            // Q — строка запроса в поиске Launchpad, по буквам
  function cap(s) { var a = Array.from(String(s)); return a.length ? a[0].toLocaleUpperCase(S.loc) + a.slice(1).join('') : s; }

  function fmtTexts() {
    var info = langInfo(I18n.lang);
    var loc = (info && info[3]) || 'en-US';
    var DATE = new Date(2026, 11, 28);
    function tm(h, m) {
      try { return new Intl.DateTimeFormat(loc, { hour: '2-digit', minute: '2-digit' }).format(new Date(2026, 11, 28, h, m)); }
      catch (e) { return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; }
    }
    function fmt(o, d) { try { return new Intl.DateTimeFormat(loc, o).format(d); } catch (e) { return ''; } }
    var longDate = fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, DATE) || '28.12.2026';
    var shortDate = (fmt({ weekday: 'short', day: 'numeric', month: 'short' }, DATE) || '28.12').replace(/\.$/, '');
    var pct = '100 %', nf0 = null, nf2 = null, dec = ',';
    try { pct = new Intl.NumberFormat(loc, { style: 'percent' }).format(1); } catch (e) {}
    try { nf0 = new Intl.NumberFormat(loc, { useGrouping: false }); } catch (e) {}
    try {
      nf2 = new Intl.NumberFormat(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      var parts = nf2.formatToParts(1.1), i;
      for (i = 0; i < parts.length; i++) if (parts[i].type === 'decimal') dec = parts[i].value;
    } catch (e) { nf2 = { format: function (v) { return String(v).replace('.', dec); } }; }
    function dg(n) { try { return nf0 ? nf0.format(n) : String(n); } catch (e) { return String(n); } }

    // дни недели с понедельника и сетка декабря 2026 (1 декабря — вторник)
    var wds = [];
    for (var i = 0; i < 7; i++) wds.push(cap(fmt({ weekday: 'short' }, new Date(2026, 11, 28 + i)) || ''));
    var monthTitle = cap(fmt({ month: 'long', year: 'numeric' }, new Date(2026, 11, 1)) || '');

    // готовые форматы из js/dates.js: одинаковы во всех браузерах, не зависят от ICU посетителя
    var G = (window.GalaxyDates || {})[I18n.lang];
    if (G) {
      longDate = G.ld; shortDate = G.sd; pct = G.pct; wds = G.wd.slice(); monthTitle = G.mt;
      T9 = G.t929; T16 = G.t1016; T17 = G.t1017; T28 = G.t928; dec = G.dec;
      dg = function (n) {
        var s = String(n), o = '';
        for (var j = 0; j < s.length; j++) { var c = s.charCodeAt(j) - 48; o += (c >= 0 && c <= 9) ? G.dg.charAt(c) : s.charAt(j); }
        return o;
      };
      nf2 = { format: function (v) { return v === 26.12 ? G.n26 : G.n313; } };
    }

    var name = tr('tr-su-name') || tr('tr-re-r-user');
    var first = name;
    try {
      if (window.Intl && Intl.Segmenter) first = new Intl.Segmenter(loc, { granularity: 'grapheme' }).segment(name)[Symbol.iterator]().next().value.segment;
      else first = Array.from(name)[0];
    } catch (e) { first = name.charAt(0); }
    try { first = first.toLocaleUpperCase(loc); } catch (e) { first = first.toUpperCase(); }

    var T9 = tm(9, 29), T16 = tm(10, 16), T17 = tm(10, 17), T28 = tm(9, 28);
    S = {
      loc: loc, name: name, initial: first, shortDate: shortDate, longDate: longDate, pct: pct,
      t929: T9, t1016: T16, t1017: T17, t928: T28, dec: dec, dg: dg, nf2: nf2,
      slogan: tr('tr-re-slogan'), slogan2: tr('tr-re-slogan-2'),
      calcName: tr('kalkulyator'), user: tr('tr-su-user'),
      lockPh: tr('vvedite-parol'), lockBtn: tr('voyti'), lockHint: tr('vvedite-parol-uchyonnoy-zapisi'),
      saved: tr('tr-re-saved') + ' · ' + T16,
      l1: Array.from(tr('tr-re-slogan') || ''), l2: Array.from(tr('tr-re-slogan-2') || '')
    };
    ov.dir = 'ltr';

    // все узлы с data-t: ключ словаря или дословный текст с '='
    qa('[data-t]').forEach(function (el) {
      var k = el.getAttribute('data-t');
      var v = k.charAt(0) === '=' ? k.slice(1) : tr(k);
      if (v != null && v !== el._t) { el._t = v; el.textContent = v; }
    });
    // части, которые собираются из нескольких строк
    setT(R.fTb, tr('tr-re-home'));
    setT(R.setTb, tr('nastroyki') + ' — ' + tr('tr-re-appearance'));
    setT(R.calTb, tr('kalendar') + ' — ' + monthTitle);
    setT(R.teTb, 'TextEdit — ' + tr('tr-re-untitled'));
    setT(R.calM, monthTitle);
    setT(R.calF, tr('tr-re-today') + ' · ' + longDate);
    R.calWd.forEach(function (el, i) { setT(el, wds[i]); });
    // 1 декабря 2026 — вторник: ячейка 0 — 30 ноября (тусклая), 32–34 — 1–3 января
    R.calD.forEach(function (el, i) { setT(el, i === 0 ? dg(30) : i <= 31 ? dg(i) : dg(i - 31)); });
    setT(R.nPPlan, tr('tr-re-plan-1') + ' ' + tr('tr-re-plan-2') + '…');
    setT(R.cDec, dec);
    setT(R.mbDate, shortDate);
    setT(R.pct, pct);
    // Терминал: вывод neofetch
    var tn = ['tr-re-t-os', 'tr-re-t-host', 'tr-re-t-kernel', 'tr-re-t-uptime', 'tr-re-t-shell', 'tr-re-t-res', 'tr-re-t-de', 'tr-re-t-theme', 'tr-re-t-mem'];
    R.term.innerHTML = tn.map(function (k) {
      return '<div class="tr-re-tl2" dir="auto"><span class="k">' + esc(tr(k)) + '</span></div>';
    }).join('');
    // Экран входа
    R.lockDate.textContent = longDate;
    R.lockTime.textContent = T16;
    R.lockAv.textContent = first;
    R.lockName.textContent = name;
    R.lockVal.textContent = S.lockPh;
    R.lockBtn.textContent = S.lockBtn;
    R.lockHint.textContent = S.lockHint;
    // Launchpad: подписи сетки приложений и результат поиска
    qa('.tr-re-lpgrid .tr-re-lpn').forEach(function (el, i) { setT(el, LP_APPS[i][1] ? tr(LP_APPS[i][1]) : LP_APPS[i][2]); });
    Q = Array.from(S.calcName);
    // Заметки: вторая строка списка — начало текста приветственной заметки (эллипсис делает CSS)
    setT(R.nRowWel && R.nRowWel.querySelector('.tr-re-np'), tr('tr-re-notes-body-1'));
    // Calculator: дисплей
    R.cDisp._t = null;
    R.cDisp.textContent = S.nf2.format(26.12);
    cur._ = {};
  }
  var cur = { _: {} };

  /* ---------- кадр → что видно ---------- */
  var on = false;
  var W3 = ['aurora', 'galaxy', 'sunset'];
  function sceneAt(f) {
    for (var i = 0; i < SCENES.length; i++) if (f >= SCENES[i].a && f < SCENES[i].b) return SCENES[i];
    return null;
  }
  function spanStart(id, f) {
    var sp = SPANS[id] || [];
    for (var i = 0; i < sp.length; i++) if (f >= sp[i][0] && f < sp[i][1]) return sp[i][0];
    return -1e9;
  }
  function easeOut(u) { return 1 - Math.pow(1 - u, 3); }
  function wallShow(el, v) { if (el && el._w !== v) { el._w = v; el.classList.toggle('is-on', v); } }

  var TE = { T1A: 2392, T1B: 2470, T2A: 2482, T2B: 2528 };   // печать в TextEdit
  var N_ZOOM_A = 2222, N_ZOOM_B = 2292, N_ZOOM = 0.684;       // наезд на Заметки
  var MENU_A = 2542, MENU_B = 2625;
  var SUN_A = 3168, SUN_B = 3228;
  var LP_TYPING_A = 3368, LP_TYPING_STEP = 7, LP_RES_A = 3375;

  // f — кадр видео; f < 0 — постер (всё скрыто)
  function render(fr) {
    var f = Math.floor(fr);
    if (!(f >= A && f < B)) {
      if (on) { on = false; ov.hidden = true; }
      return;
    }
    if (!on) { on = true; ov.hidden = false; }
    var sc = sceneAt(f);
    if (!sc) return;

    /* обои: aurora по умолчанию; galaxy в главе 4 (с медленным наездом), sunset в кадре 36 */
    var wall = sc.wall || 'aurora';
    for (var wi = 0; wi < 3; wi++) wallShow(R.walls[W3[wi]], W3[wi] === wall);
    if (wall === 'galaxy') {
      var gz = 1 + 0.09 * clamp((f - 1750) / 120, 0, 1);
      if (R.walls.galaxy._g !== gz) { R.walls.galaxy._g = gz; R.walls.galaxy.style.transform = 'scale(' + gz.toFixed(4) + ')'; }
    }
    var fl = f === SUN_A ? 0.8 : f === SUN_A + 1 ? 0.35 : f === SUN_A + 2 ? 0.1 : 0;
    if (R.flash._f !== fl) { R.flash._f = fl; R.flash.style.opacity = String(fl); }

    /* строка меню и док */
    var chrome = !sc.lock && sc.app !== 'lp';
    setOff(R.mb, !chrome); setOff(R.dock, !chrome);
    if (chrome) {
      var ap = APPS[sc.app];
      setT(R.mbApp, ap.name());
      var mn = ap.menus || [];
      setT(R.m1, mn[0] ? nm(mn[0]) : ''); setT(R.m2, mn[1] ? nm(mn[1]) : '');
      R.m1.style.display = mn[0] ? '' : 'none';
      R.m2.style.display = mn[1] ? '' : 'none';
      setT(R.mbTime, f < 1937 ? S.t929 : f < 2542 ? S.t1016 : f < MENU_B ? S.t1017 : S.t1016);
    }

    /* окна: видимость, порядок, появление и наезд на Заметки */
    var z = sc.z || [];
    Object.keys(R.win).forEach(function (id) {
      var idx = z.indexOf(id), vis = idx >= 0, el = R.win[id];
      setOff(el, !vis);
      if (!vis) return;
      el.style.zIndex = String(10 + idx);   // первое окно в списке — нижнее
      var k = clamp((f - spanStart(id, f)) / 8, 0, 1), trf = '', op = 1;
      if (id === 'notes' && f >= N_ZOOM_A && f < N_ZOOM_B) {
        trf = 'scale(' + (1 + N_ZOOM * easeOut(clamp((f - N_ZOOM_A) / 70, 0, 1))).toFixed(4) + ')';
      } else if (k < 1) {
        var e = easeOut(k);
        trf = 'translateY(' + ((1 - e) * 14).toFixed(1) + 'px) scale(' + (0.965 + 0.035 * e).toFixed(4) + ')';
        op = e;
      }
      if (el._tr !== trf) { el._tr = trf; el.style.transform = trf; }
      if (el._op !== op) { el._op = op; el.style.opacity = op === 1 ? '1' : op.toFixed(3); }
    });

    /* Заметки: приветственная заметка, затем «План на неделю» */
    if (z.indexOf('notes') >= 0) {
      var plan = f >= 2212;
      setT(R.nTitle, plan ? tr('tr-re-plan-title') : tr('tr-re-notes-welcome'));
      var lines = plan ? [tr('tr-re-plan-1'), tr('tr-re-plan-2'), tr('tr-re-plan-3')] : [tr('tr-re-notes-body-1'), tr('tr-re-notes-body-2'), ''];
      for (var pi = 0; pi < 3; pi++) {
        setT(R.nP[pi], lines[pi]);
        R.nP[pi].style.display = lines[pi] ? '' : 'none';
      }
      setT(R.nFoot, S.saved);
      R.nRowPlan.classList.toggle('is-sel', plan);
      R.nRowWel.classList.toggle('is-sel', !plan);
    }

    /* Калькулятор: 26,12 до главы 3, итог 313,44 после финального поиска */
    if (z.indexOf('calc') >= 0) setT(R.cDisp, S.nf2.format(f >= 3436 ? 313.44 : 26.12));

    /* TextEdit: подсказка, затем печать слогана по буквам */
    if (z.indexOf('textedit') >= 0) {
      var L1 = S.l1 || [], L2 = S.l2 || [];
      var n1 = clamp(Math.round(L1.length * (f - TE.T1A) / (TE.T1B - TE.T1A)), 0, L1.length);
      var n2 = clamp(Math.round(L2.length * (f - TE.T2A) / (TE.T2B - TE.T2A)), 0, L2.length);
      setT(R.teT1, L1.slice(0, n1).join(''));
      setT(R.teT2, L2.slice(0, n2).join(''));
      setOff(R.teL2, n2 <= 0);
      setOff(R.tePh, n1 > 0);
      var typing = f >= TE.T1A && f < TE.T2B;
      var cv = typing || ((f >> 4) & 1) === 0 ? 'visible' : 'hidden';
      R.teC0.style.visibility = n1 > 0 ? 'hidden' : cv;
      R.teC1.style.visibility = (n1 > 0 && n2 <= 0) ? cv : 'hidden';
      R.teC2.style.visibility = n2 > 0 ? cv : 'hidden';
    }

    /* меню Galaxy */
    setOff(R.menu, !(f >= MENU_A && f < MENU_B));

    /* Launchpad: сетка приложений или поиск с набором «Каль…» */
    var lpOn = sc.app === 'lp';
    setOff(R.lp, !lpOn);
    if (lpOn) {
      var search = sc.lp === 'search';
      setOff(R.lpGrid, search);
      setOff(R.lps, !search);
      if (search) {
        var nq = clamp(Math.floor((f - LP_TYPING_A) / LP_TYPING_STEP), 0, Q.length);
        setT(R.lpQ, Q.slice(0, nq).join(''));
        var showRes = nq >= 1;
        setOff(R.lpRes, !showRes);
        if (showRes) {
          var rk = easeOut(clamp((f - LP_RES_A) / 6, 0, 1));
          R.lpRes.style.opacity = rk.toFixed(3);
          R.lpRes.style.transform = 'scale(' + (0.9 + 0.1 * rk).toFixed(4) + ')';
        }
      }
    }

    /* уведомление: приветствие после входа и «Добро пожаловать в Заметки» */
    var op = 0, tin = 0;
    if (f >= 1903 && f < 1925) { tin = clamp((f - 1903) / 8, 0, 1); op = tin * clamp((1925 - f) / 6, 0, 1); }
    else if (f >= 1938 && f < 1964) { tin = clamp((f - 1938) / 4, 0, 1); op = tin * clamp((1964 - f) / 10, 0, 1); }
    setOff(R.toast, op <= 0);
    if (op > 0) {
      setT(R.toastTxt, f < 1937 ? tr('tr-re-toast-welcome') : tr('tr-re-notes-welcome'));
      R.toast.style.opacity = op.toFixed(3);
      R.toast.style.transform = 'translateY(' + ((1 - tin) * -14).toFixed(1) + 'px)';
    }

    /* экран входа — только как переход от титра главы 4 к рабочему столу */
    var lk = !!sc.lock;
    setOff(R.lock, !lk);
    if (lk) R.lock.style.opacity = f < 1879 ? '1' : clamp((1883 - f) / 4, 0, 1).toFixed(3);
  }

  /* ---------- язык, масштаб, запуск ---------- */
  function onLang() { fmtTexts(); render(lastF); }
  var lastF = -1;

  function resize() {
    var w = frame.clientWidth || 0;
    stage.style.transform = 'scale(' + (w / 1280) + ')';
  }
  resize();
  if (window.ResizeObserver) new ResizeObserver(resize).observe(frame);
  else window.addEventListener('resize', resize);

  fmtTexts();
  if (I18n.onChange) I18n.onChange(onLang);
  else window.addEventListener('galaxy-lang', onLang);

  window.GalaxyTrailerRe = {
    render: function (f) { lastF = Math.floor(f); render(f); },
    resize: resize,
    onLang: onLang
  };
  render(-1);
})();
