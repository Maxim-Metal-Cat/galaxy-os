/* ============================================================
   GalaxyOS Mobile 26.12: макет телефона для сайта (герой,
   тур и трейлер). Все надписи берутся из словаря сайта и
   перерисовываются при смене языка. Состояние — data-s.
   ============================================================ */
window.GalaxyMobileUI = (function () {
  'use strict';
  var G = window.Galaxy || (window.Galaxy = {});
  var APPS = [
    ['clock', 'chasy'], ['calendar', 'kalendar'], ['notes', 'zametki'], ['calculator', 'kalkulyator'],
    ['settings', 'nastroyki'], ['about', 'o-sisteme'], ['tips', 'podskazki']
  ];
  var DOCK = [['notes', 'zametki'], ['calendar', 'kalendar'], ['calculator', 'kalkulyator'], ['settings', 'nastroyki']];
  var APP_STATES = ['app-clock', 'app-calc', 'app-notes', 'app-calendar'];

  function T(k, f) {
    var I = window.GalaxyI18n;
    var v = I ? I.t(k) : '';
    return (v && v !== k) ? v : (f || '');
  }
  function lang() { return window.GalaxyI18n ? window.GalaxyI18n.lang : 'ru'; }
  function dates() {
    var D = window.GalaxyDates || {};
    return D[lang()] || D.ru || D.en || {};
  }
  function digs(s, d) {
    var map = (d && d.dg) || '0123456789';
    return String(s).replace(/\d/g, function (c) { return map.charAt(+c) || c; });
  }
  function ic(id) { return G.icon ? G.icon(id) : ''; }
  function rtl() {
    var L = window.GalaxyI18n && window.GalaxyI18n.langs;
    if (!L) return false;
    for (var i = 0; i < L.length; i++) if (L[i][0] === lang()) return !!L[i][4];
    return false;
  }

  // декабрь 2026: 1-е — вторник, сетка с понедельника
  function monthGrid(d) {
    var OFFSET = 1, DAYS = 31, CELLS = 35;
    var wd = (d.wd || []).map(function (w) { return '<i>' + w + '</i>'; }).join('');
    var out = '';
    for (var i = 0; i < CELLS; i++) {
      var n = i - OFFSET + 1;
      if (n < 1 || n > DAYS) { out += '<span></span>'; continue; }
      out += '<span' + (n === 28 ? ' class="on"' : '') + '>' + digs(n, d) + '</span>';
    }
    return '<span class="gm-dow">' + wd + '</span><span class="gm-days">' + out + '</span>';
  }

  function cell(id, label) {
    return '<span class="gm-cell"><span class="gm-appic" data-ic="' + id + '">' + ic(id) + '</span><i>' + label + '</i></span>';
  }

  function build() {
    var root = document.createElement('div');
    root.className = 'gm';
    root.setAttribute('data-s', 'lock');
    root.setAttribute('data-theme', 'dark');
    root.setAttribute('role', 'img');

    root.innerHTML =
      '<div class="gm-wall" aria-hidden="true"></div>' +
      '<div class="gm-status"><b class="gm-t"></b><span class="gm-island"></span>' +
        '<span class="gm-sbr"><em class="gm-net"></em><span class="gm-batt"><i></i></span><span class="gm-pct"></span></span></div>' +

      '<div class="gm-home">' +
        '<div class="gm-widgets">' +
          '<div class="gm-w gm-w-clock"><b class="gm-wt"></b><span class="gm-wd"></span><em class="gm-wg"></em></div>' +
          '<div class="gm-w gm-w-cal"><b class="gm-cm"></b><span class="gm-cal"></span></div>' +
        '</div>' +
        '<div class="gm-grid"></div>' +
        '<div class="gm-dock"></div>' +
      '</div>' +

      '<div class="gm-cc">' +
        '<div class="gm-cc-t">' +
          '<span class="on" data-ic="wifi">' + ic('wifi') + '</span>' +
          '<span class="on" data-ic="bluetooth">' + ic('bluetooth') + '</span>' +
          '<span data-ic="moon">' + ic('moon') + '</span>' +
          '<span data-ic="lock">' + ic('lock') + '</span>' +
        '</div>' +
        '<div class="gm-slider gm-br"><span class="gm-sl"></span><span class="gm-bar"><b></b></span></div>' +
        '<div class="gm-slider gm-vol"><span class="gm-sl"></span><span class="gm-bar"><b></b></span></div>' +
      '</div>' +

      '<div class="gm-app gm-app-clock"><em class="gm-ah"></em><b class="gm-a-time"></b><span class="gm-a-date"></span></div>' +
      '<div class="gm-app gm-app-calc"><em class="gm-ah"></em><div class="gm-calc"><span class="gm-calc-d"></span><div class="gm-keys"></div></div></div>' +
      '<div class="gm-app gm-app-notes"><em class="gm-ah"></em><div class="gm-note"><b></b><i></i><i></i><i class="s"></i><i></i></div></div>' +
      '<div class="gm-app gm-app-calendar"><em class="gm-ah"></em><div class="gm-calgrid"><b class="gm-cm"></b><span class="gm-cal"></span></div></div>' +

      '<div class="gm-lock"><b class="gm-lt"></b><span class="gm-ld"></span><em class="gm-lh">' + ic('chevronRight') + '<i></i></em></div>';

    fill(root);
    return root;
  }

  // тексты и зависимые от языка элементы
  function fill(root) {
    if (!root) return;
    var I = window.GalaxyI18n;
    var d = dates();
    var map = {
      '.gm-t': digs(d.t1016 || '10:16', d),
      '.gm-net': T('tr-re-wifi', 'Wi‑Fi'),
      '.gm-pct': d.pct || '100%',
      '.gm-wt': digs(d.t1016 || '10:16', d),
      '.gm-wd': d.ld || '',
      '.gm-wg': T('dobryy-den', ''),
      '.gm-cm': d.mt || '',
      '.gm-lt': digs(d.t929 || '09:29', d),
      '.gm-ld': d.ld || '',
      '.gm-a-time': digs(d.t929 || '09:29', d),
      '.gm-a-date': d.sd || '',
      '.gm-calc-d': d.n313 || '313.44'
    };
    Object.keys(map).forEach(function (sel) {
      var el = root.querySelectorAll(sel);
      for (var i = 0; i < el.length; i++) el[i].textContent = map[sel];
    });
    root.querySelector('.gm-br .gm-sl').textContent = T('tr-re-bright', '');
    root.querySelector('.gm-vol .gm-sl').textContent = T('tr-re-vol', '');
    root.querySelector('.gm-lh i').textContent = T('provedite-vverh', '');
    [['clock','chasy'],['calc','kalkulyator'],['notes','zametki'],['calendar','kalendar']].forEach(function (a) {
      root.querySelector('.gm-app-' + a[0] + ' .gm-ah').textContent = T(a[1], a[0]);
    });
    root.querySelectorAll('.gm-w-cal .gm-cal, .gm-calgrid .gm-cal').forEach(function (el, i) {
      el.innerHTML = monthGrid(d);
      el.previousElementSibling.textContent = d.mt || '';
    });

    var grid = root.querySelector('.gm-grid');
    grid.innerHTML = APPS.map(function (a) { return cell(a[0], T(a[1], a[0])); }).join('');
    root.querySelector('.gm-dock').innerHTML = DOCK.map(function (a) { return cell(a[0], T(a[1], a[0])); }).join('');

    var keys = ['AC', '±', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '='];
    root.querySelector('.gm-keys').innerHTML = keys.map(function (k, i) {
      var op = i < 4 || i % 4 === 3;
      return '<span' + (op ? ' class="op"' : '') + (k === '=' ? ' class="op eq"' : '') + '>' + digs(k, d) + '</span>';
    }).join('');

    root.dir = rtl() ? 'rtl' : 'ltr';
    root.setAttribute('aria-label', 'GalaxyOS Mobile 26.12');
  }

  function setState(root, state) {
    root.setAttribute('data-s', state);
  }

  return { build: build, fill: fill, setState: setState, APP_STATES: APP_STATES };
})();
