/* Galaxy OS 26.12 — страница GalaxyOS Mobile: макеты телефона, вкладки демо и запуск трейлера */
(function () {
  'use strict';
  var I18n = window.GalaxyI18n, UI = window.GalaxyMobileUI;
  if (!UI) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Заголовок вкладки на языке сайта ---------- */
  function setTitle() {
    var t = I18n && I18n.t('dlya-telefonov');
    document.title = 'GalaxyOS Mobile 26.12 — ' + (t || 'Для телефонов');
  }
  setTitle();
  if (I18n && I18n.onChange) I18n.onChange(function () { setTitle(); });

  /* ---------- Герой: телефон переключает экраны ---------- */
  var host = document.getElementById('hero-phone');
  if (host) {
    var gm = UI.build();
    host.appendChild(gm);
    UI.fill(gm);
    var CYCLE = ['lock', 'home', 'cc', 'app-clock', 'app-calc', 'app-calendar'];
    var i = 0, timer = 0, visible = false;
    function step() {
      i = (i + 1) % CYCLE.length;
      gm.setAttribute('data-theme', 'dark');
      UI.setState(gm, CYCLE[i]);
    }
    function start() { if (!timer && visible && !reduce) timer = setInterval(step, 3200); }
    function stop() { clearInterval(timer); timer = 0; }
    UI.setState(gm, reduce ? 'home' : 'lock');
    if (!reduce) {
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) {
          visible = es[0].isIntersecting;
          if (visible) start(); else stop();
        }, { threshold: 0.15 }).observe(host);
      } else { visible = true; start(); }
    }
    if (I18n && I18n.onChange) I18n.onChange(function () { UI.fill(gm); });
  }

  /* ---------- Демонстрация: вкладки экранов ---------- */
  var tphone = document.getElementById('tour-phone');
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.mob-tab'));
  if (tphone && tabs.length) {
    var tg = UI.build();
    tphone.appendChild(tg);
    UI.fill(tg);
    var VIEW = {
      lock: ['lock', 'dark'],
      home: ['home', 'dark'],
      cc: ['cc', 'dark'],
      apps: ['app-calc', 'dark'],
      look: ['home', 'light']
    };
    function show(tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle('is-on', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      var v = VIEW[tab.getAttribute('data-tab')] || VIEW.home;
      tg.setAttribute('data-theme', v[1]);
      UI.setState(tg, v[0]);
    }
    tabs.forEach(function (t) {
      t.addEventListener('click', function () { show(t); });
    });
    show(tabs[0]);
    if (I18n && I18n.onChange) I18n.onChange(function () { UI.fill(tg); });
  }

  /* ---------- Трейлер: большая кнопка поверх постера ---------- */
  var box = document.getElementById('m-trailer-box');
  if (box) {
    var video = document.getElementById('m-trailer-video');
    var btn = document.getElementById('m-trailer-play');
    if (video && btn) {
      btn.addEventListener('click', function () {
        btn.hidden = true;
        video.controls = true;
        var p = video.play();
        if (p && p.catch) p.catch(function () { btn.hidden = false; video.controls = false; });
      });
      video.addEventListener('play', function () { btn.hidden = true; });
      video.addEventListener('ended', function () { video.controls = false; btn.hidden = false; });
    }
  }
})();
