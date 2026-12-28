/* Galaxy OS 26.12 — сайт: иконки, звёзды, экран загрузки, появление блоков, макет мастера, демо оформления, эффекты героя. */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var G = window.Galaxy || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  // перевод строк, которые сайт вставляет из JS (словари — js/i18n/*.js)
  function T(key) { var I = window.GalaxyI18n; return I ? I.t(key) : ''; }

  /* ---------- Иконки ---------- */
  function paintIcons(root) {
    $$('[data-icon]', root).forEach(function (el) {
      var svg = G.icon ? G.icon(el.getAttribute('data-icon')) : '';
      if (svg) el.innerHTML = svg;
    });
  }
  paintIcons();

  /* ---------- Шапка: фон при прокрутке ---------- */
  var nav = $('#nav');
  function onScroll() { if (nav) nav.classList.toggle('scrolled', window.scrollY > 12); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Появление блоков ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduce.matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        if (el.classList.contains('app')) {
          var i = Array.prototype.indexOf.call(el.parentNode.children, el) % 4;
          if (i) {
            el.style.transitionDelay = (i * 70) + 'ms';
            el.addEventListener('transitionend', function () { el.style.transitionDelay = ''; }, { once: true });
          }
        }
        el.classList.add('in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Звёздное небо в шапке ---------- */
  (function stars() {
    var cv = $('#stars');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d');
    if (!ctx) return;
    var hero = cv.parentNode;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0, pts = [], raf = 0, frame = 0;
    var N = 110;

    function size() {
      var r = hero.getBoundingClientRect();
      w = Math.max(1, r.width); h = Math.max(1, r.height);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts = [];
      for (var i = 0; i < N; i++) {
        var rnd = Math.random();
        pts.push({
          x: Math.random() * w, y: Math.random() * h,
          r: rnd * 1.4 + 0.4,
          a: rnd * 0.5 + 0.3,
          ph: Math.random() * Math.PI * 2,
          sp: Math.random() * 0.5 + 0.15,
          vx: (Math.random() - 0.5) * 0.14,
          vy: (Math.random() - 0.5) * 0.1,
          c: rnd > 0.82 ? '160,140,255' : (rnd > 0.62 ? '120,170,255' : '255,255,255')
        });
      }
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < -2) p.x = w + 2; else if (p.x > w + 2) p.x = -2;
        if (p.y < -2) p.y = h + 2; else if (p.y > h + 2) p.y = -2;
        var tw = 0.65 + 0.35 * Math.sin(frame * 0.02 * p.sp + p.ph);
        var a = p.a * tw;
        ctx.beginPath();
        ctx.fillStyle = 'rgba(' + p.c + ',' + a.toFixed(3) + ')';
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        if (p.r > 1.3) {
          ctx.beginPath();
          ctx.fillStyle = 'rgba(' + p.c + ',' + (a * 0.14).toFixed(3) + ')';
          ctx.arc(p.x, p.y, p.r * 3.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    function loop() { frame++; draw(); raf = requestAnimationFrame(loop); }
    function start() { if (!raf && !reduce.matches && !document.hidden) raf = requestAnimationFrame(loop); }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

    size();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { if (e[0].isIntersecting) start(); else stop(); }, { threshold: 0 }).observe(hero);
    }
    if (reduce.matches) draw(); else start();
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    var rt = 0;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { var run = raf; stop(); size(); draw(); if (run) start(); }, 150);
    });
    if (reduce.addEventListener) reduce.addEventListener('change', function () { if (reduce.matches) { stop(); draw(); } else start(); });
  })();

  /* ---------- Лёгкий наклон макета за курсором ---------- */
  (function tilt() {
    var mock = $('#mock');
    if (!mock || reduce.matches || !window.matchMedia || !window.matchMedia('(hover: hover)').matches) return;
    var screen = $('.mock-screen', mock);
    if (!screen) return;
    var raf = 0, rx = 0, ry = 0;
    mock.addEventListener('pointermove', function (e) {
      var r = mock.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      rx = (-py * 4).toFixed(2); ry = (px * 4).toFixed(2);
      if (!raf) raf = requestAnimationFrame(function () {
        screen.style.setProperty('--rx', rx + 'deg');
        screen.style.setProperty('--ry', ry + 'deg');
        raf = 0;
      });
    });
    mock.addEventListener('pointerleave', function () {
      screen.style.setProperty('--rx', '0deg');
      screen.style.setProperty('--ry', '0deg');
    });
  })();

  /* ---------- «Терминал» в макете: набирает команду ---------- */
  (function term() {
    var cmd = $('#mt-cmd'), out = $('#mt-out');
    if (!cmd || !out) return;
    var text = 'neofetch';
    if (reduce.matches) { cmd.textContent = text; out.classList.add('show'); return; }
    var i = 0;
    setTimeout(function tick() {
      i++;
      cmd.textContent = text.slice(0, i);
      if (i < text.length) setTimeout(tick, 85 + Math.random() * 70);
      else setTimeout(function () { out.classList.add('show'); }, 260);
    }, 1400);
  })();

  /* ---------- Мастер первого запуска (живой макет) ---------- */
  (function wizard() {
    var wiz = $('#wizard');
    if (!wiz) return;
    var body = $('#wiz-body'), bar = $('#wiz-bar'), dots = $('#wiz-dots');
    var btnPrev = $('#wiz-prev'), btnNext = $('#wiz-next'), btnPause = $('#wiz-pause');
    if (!body || !bar || !dots) return;

    var WALL = 'assets/wallpapers/';
    var opt = function (label, on, sub) {
      return '<li class="wiz-opt' + (on ? ' is-on' : '') + '"><span>' + label + (sub ? ' <small>' + sub + '</small>' : '') + '</span><span class="wiz-opt-ck" aria-hidden="true"></span></li>';
    };
    var field = function (label, value, focus) {
      return '<div class="wiz-field' + (focus ? ' is-focus' : '') + '"><span>' + label + '</span><b>' + value + '</b></div>';
    };
    function clock() {
      var d = new Date();
      var lang = window.GalaxyI18n ? window.GalaxyI18n.lang : 'ru';
      var G = window.GalaxyDates && window.GalaxyDates[lang];
      if (G) {
        var num = function (n) {
          var s = String(n), o = '';
          for (var j = 0; j < s.length; j++) o += G.dg.charAt(+s.charAt(j));
          return o;
        };
        var pad = function (n) { return n < 10 ? '0' + n : String(n); };
        var time = num(pad(d.getHours()) + ':' + pad(d.getMinutes()));
        var date = G.ws[d.getDay()] + ', ' + num(pad(d.getDate())) + ' ' + G.ms[d.getMonth()];
        return { time: time, date: date };
      }
      var loc = window.GalaxyI18n ? window.GalaxyI18n.locale() : 'ru-RU';
      var time2 = d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' });
      var date2 = d.toLocaleDateString(loc, { weekday: 'short', day: 'numeric', month: 'long' });
      return { time: time2, date: date2 };
    }

    var steps = [
      { id: 'welcome', dur: 3200, html: function () {
        return '<div class="wiz-center"><span class="wiz-logo" data-icon="galaxy"></span>' +
          '<h3 class="wiz-h">' + T('w.welcome.h') + '</h3>' +
          '<p class="wiz-p">' + T('w.welcome.p') + '</p>' +
          '<p class="wiz-ver">' + T('w.welcome.ver') + '</p></div>';
      } },
      { id: 'lang', dur: 2200, html: function () {
        return '<h3 class="wiz-h">' + T('w.lang.h') + '</h3><p class="wiz-p">' + T('w.lang.p') + '</p>' +
          '<ul class="wiz-list">' + opt('Русский', true) + opt('English', false) + '</ul>';
      } },
      { id: 'country', dur: 2200, html: function () {
        return '<h3 class="wiz-h">' + T('w.country.h') + '</h3><p class="wiz-p">' + T('w.country.p') + '</p>' +
          '<ul class="wiz-list">' + opt(T('w.country.ru'), true) + opt(T('w.country.kz'), false) + opt(T('w.country.by'), false) + '</ul>';
      } },
      { id: 'kb', dur: 2200, html: function () {
        return '<h3 class="wiz-h">' + T('w.kb.h') + '</h3><p class="wiz-p">' + T('w.kb.p') + '</p>' +
          '<ul class="wiz-list">' + opt(T('w.kb.ruen'), true) + opt(T('w.kb.en'), false) + opt(T('w.kb.de'), false) + '</ul>';
      } },
      { id: 'wifi', dur: 2800, html: function () {
        return '<h3 class="wiz-h">' + T('w.wifi.h') + '</h3>' +
          '<p class="wiz-p">' + T('w.wifi.p') + '</p>'
          +
          '<ul class="wiz-list">' + opt(T('w.wifi.opt'), true, '→') + '</ul>';
      } },
      { id: 'priv', dur: 3600, html: function () {
        return '<h3 class="wiz-h">' + T('w.priv.h') + '</h3><ul class="wiz-priv">' +
          '<li>' + T('w.priv.1') + '</li>' +
          '<li>' + T('w.priv.2') + '</li>' +
          '<li>' + T('w.priv.3') + '</li>' +
          '<li>' + T('w.priv.4') + '</li></ul>';
      } },
      { id: 'id', dur: 2600, html: function () {
        return '<h3 class="wiz-h">' + T('w.id.h') + '</h3><p class="wiz-p">' + T('w.id.p') + '</p>' +
          '<div class="wiz-fields">' + field(T('w.id.mail'), 'name@example.com', true) + field(T('w.pass'), '••••••') + '</div>' +
          '<ul class="wiz-list">' + opt(T('w.id.later'), false, '→') + '</ul>';
      } },
      { id: 'terms', dur: 2800, html: function () {
        return '<h3 class="wiz-h">' + T('w.terms.h') + '</h3>' +
          '<div class="wiz-terms" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>' +
          '<div class="wiz-age is-on"><span class="wiz-opt-ck" aria-hidden="true"></span>' + T('w.terms.accept') + '</div>';
      } },
      { id: 'acc', dur: 3200, html: function () {
        return '<h3 class="wiz-h">' + T('w.acc.h') + '</h3><p class="wiz-p">' + T('w.acc.p') + '</p>' +
          '<div class="wiz-fields">' + field(T('w.acc.name'), T('w.acc.nameval'), true) + field(T('w.acc.user'), 'alex') +
          field(T('w.pass'), '••••••••') + field(T('w.acc.confirm'), '••••••••') + '</div>';
      } },
      { id: 'look', dur: 3200, html: function () {
        return '<h3 class="wiz-h">' + T('w.look.h') + '</h3><p class="wiz-p">' + T('w.look.p') + '</p>' +
          '<div class="wiz-look">' +
          '<div class="wiz-wall is-on" style="background-image:url(' + WALL + 'galaxy.svg)"><b>' + T('w.look.galaxy') + '</b></div>' +
          '<div class="wiz-wall" style="background-image:url(' + WALL + 'aurora.svg)"><b>' + T('w.look.aurora') + '</b></div></div>' +
          '<div class="wiz-row"><span class="wiz-chip is-on"><i style="background:#0a84ff"></i>' + T('w.look.dark') + '</span>' +
          '<span class="wiz-chip"><i style="background:#bf5af2"></i>' + T('w.look.accent') + '</span></div>';
      } },
      { id: 'finish', dur: 4600, html: function () {
        return '<h3 class="wiz-h">' + T('w.finish.h') + '</h3><p class="wiz-p">' + T('w.finish.p') + '</p>' +
          '<div class="wiz-task"><span class="wiz-task-ic" aria-hidden="true"></span><span>' + T('w.finish.acc') + '</span></div>' +
          '<div class="wiz-task"><span class="wiz-task-ic" aria-hidden="true"></span><span>' + T('w.finish.look') + '</span></div>' +
          '<div class="wiz-task"><span class="wiz-task-ic" aria-hidden="true"></span><span>' + T('w.finish.desk') + '</span></div>' +
          '<div class="wiz-finbar"><span></span></div>' +
          '<span class="wiz-done">' + T('w.finish.done') + '</span>';
      }, after: function (root, later) {
        var tasks = $$('.wiz-task', root), fill = $('.wiz-finbar span', root), done = $('.wiz-done', root);
        tasks.forEach(function (t, i) {
          later(function () { t.classList.add('is-run'); }, 250 + i * 900);
          later(function () { t.classList.remove('is-run'); t.classList.add('is-on'); }, 950 + i * 900);
        });
        later(function () { if (fill) fill.style.width = '100%'; }, 350);
        later(function () { if (done) done.classList.add('show'); }, 2900);
      } },
      { id: 'lock', dur: 4200, html: function () {
        var c = clock();
        return '<div class="wiz-lockscr"><div class="wiz-time">' + c.time + '</div><div class="wiz-date">' + c.date + '</div>' +
          '<div class="wiz-ava">' + T('a') + '</div><div class="wiz-name">' + T('w.acc.nameval') + '</div>' +
          '<div class="wiz-pass" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><span></span></div>' +
          '<div class="wiz-ok">' + T('w.lock.ok') + '</div></div>';
      }, after: function (root, later) {
        var dotsEl = $$('.wiz-pass i', root), ok = $('.wiz-ok', root);
        dotsEl.forEach(function (d, i) { later(function () { d.classList.add('on'); }, 350 + i * 130); });
        later(function () { if (ok) ok.classList.add('show'); }, 350 + dotsEl.length * 130 + 250);
      } }
    ];

    dots.innerHTML = steps.map(function () { return '<i></i>'; }).join('');
    var idx = 0, timer = 0, stepTimers = [], hold = false, inView = true;

    function clearStepTimers() {
      clearTimeout(timer);
      stepTimers.forEach(clearTimeout);
      stepTimers = [];
    }
    function later(fn, ms) { stepTimers.push(setTimeout(fn, ms)); }
    function schedule() {
      clearTimeout(timer);
      if (paused || hold || !inView || reduce.matches) return;
      timer = setTimeout(function () { show(idx + 1); }, steps[idx].dur);
    }
    function markDots() {
      $$('i', dots).forEach(function (d, k) { d.classList.toggle('on', k === idx); });
    }
    function show(i) {
      clearStepTimers();
      idx = (i + steps.length) % steps.length;
      var s = steps[idx];
      body.innerHTML = s.html();
      paintIcons(body);
      bar.style.width = Math.round((idx + 1) / steps.length * 100) + '%';
      markDots();
      if (s.after) s.after(body, later);
      schedule();
    }

    var paused = reduce.matches;
    function syncPause() {
      if (!btnPause) return;
      btnPause.setAttribute('aria-pressed', paused ? 'true' : 'false');
      btnPause.textContent = paused ? T('w.play') : T('w.pause');
    }
    if (btnPause) btnPause.addEventListener('click', function () {
      paused = !paused;
      syncPause();
      schedule();
    });
    if (btnPrev) btnPrev.addEventListener('click', function () { show(idx - 1); });
    if (btnNext) btnNext.addEventListener('click', function () { show(idx + 1); });

    if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
      wiz.addEventListener('pointerenter', function () { hold = true; clearTimeout(timer); });
      wiz.addEventListener('pointerleave', function () { hold = false; schedule(); });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { inView = e[0].isIntersecting; if (inView) schedule(); else clearTimeout(timer); }, { threshold: 0.15 }).observe(wiz);
    }
    if (reduce.addEventListener) reduce.addEventListener('change', function () { paused = reduce.matches; syncPause(); schedule(); });

    syncPause();
    show(0);
    if (window.GalaxyI18n) window.GalaxyI18n.onChange(function () { syncPause(); show(idx); });
  })();

  /* ---------- Оформление: тема, акцент, обои ---------- */
  (function lookDemo() {
    var look = $('#look-demo');
    if (!look) return;
    var preview = $('#look-preview', look);
    var accWrap = $('#look-accents', look), wallWrap = $('#look-walls', look);
    if (!preview || !accWrap || !wallWrap) return;

        /** @type {Array<{id: string, name: string, color: string}>} */
    var accents = (G.accents && G.accents.length) ? G.accents : [{ id: 'blue', name: T('look.accent.blue') || 'Blue', color: '#0a84ff' }];
    var walls = [
      { id: 'galaxy' }, { id: 'aurora' }, { id: 'midnight' }, { id: 'sunset' }, { id: 'graphite' }
    ];
    var accIdx = 0, wallIdx = 0;
    function accName(a) { return T('look.accent.' + a.id) || a.name; }
    function wallName(w) { return T('look.wall.' + w.id); }
    function renderAccents() {
      accWrap.innerHTML = accents.map(function (a, i) {
        var n = accName(a);
        return '<button type="button" class="swatch' + (i === accIdx ? ' is-on' : '') + '" data-color="' + a.color + '" aria-label="' + T('look.aria.accent') + ' ' + n + '" aria-pressed="' + (i === accIdx) + '" title="' + n + '"><i style="background:' + a.color + '"></i></button>';
      }).join('');
    }
    function renderWalls() {
      wallWrap.innerHTML = walls.map(function (w, i) {
        return '<button type="button" class="wall' + (i === wallIdx ? ' is-on' : '') + '" data-wall="' + w.id + '" style="background-image:url(assets/wallpapers/' + w.id + '.svg)" aria-label="' + T('look.aria.wall') + ' ' + wallName(w) + '" aria-pressed="' + (i === wallIdx) + '"></button>';
      }).join('');
    }
    renderAccents();
    renderWalls();
    if (window.GalaxyI18n) window.GalaxyI18n.onChange(function () { renderAccents(); renderWalls(); });

    function swap() {
      preview.classList.remove('swap');
      void preview.offsetWidth;
      preview.classList.add('swap');
    }
    function pick(group, btn) {
      $$('button', group).forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    function applyTheme(name) {
      var t = name;
      if (t === 'auto') t = (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark';
      preview.setAttribute('data-theme', t);
    }

    look.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('button') : null;
      if (!btn) return;
      if (btn.classList.contains('seg-btn')) {
        pick(btn.parentNode, btn);
        applyTheme(btn.getAttribute('data-theme'));
        swap();
      } else if (btn.classList.contains('swatch')) {
        accIdx = accents.findIndex(function (a) { return a.color === btn.getAttribute('data-color'); });
        pick(accWrap, btn);
        preview.style.setProperty('--accent', btn.getAttribute('data-color'));
      } else if (btn.classList.contains('wall')) {
        wallIdx = walls.findIndex(function (w) { return w.id === btn.getAttribute('data-wall'); });
        pick(wallWrap, btn);
        var wall = $('.lp-wall', preview);
        if (wall) wall.style.backgroundImage = 'url(assets/wallpapers/' + btn.getAttribute('data-wall') + '.svg)';
        swap();
      }
    });

    var scheme = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
    if (scheme && scheme.addEventListener) scheme.addEventListener('change', function () {
      var auto = $('.seg-btn.is-on[data-theme="auto"]', look);
      if (auto) applyTheme('auto');
    });
    applyTheme('dark');
  })();

  /* ---------- Демонстрация: тур по системе ---------- */
  (function tourDemo() {
    var tour = $('#tour-demo');
    if (!tour) return;
    var screen = $('#tour-screen', tour);
    var steps = $$('.tour-step', tour);
    if (!screen || !steps.length) return;
    var playBtn = $('#tour-play', tour), prevBtn = $('#tour-prev', tour), nextBtn = $('#tour-next', tour);
    var cur = -1, playing = false, started = false, timer = 0;

    function dur(i) { return +steps[i].getAttribute('data-dur') || 4000; }

    // снимает подсветку, возвращает её нужной главе и перезапускает её полосу прогресса
    function mark(i) {
      var btn = steps[i];
      steps.forEach(function (b) {
        b.classList.remove('on');
        b.removeAttribute('aria-current');
      });
      btn.style.setProperty('--dur', dur(i) + 'ms');
      void btn.offsetWidth;
      btn.classList.add('on');
      btn.setAttribute('aria-current', 'step');
    }

    function schedule(ms) {
      clearTimeout(timer);
      timer = setTimeout(function () { activate(cur + 1); }, ms);
    }

    function activate(i) {
      cur = (i + steps.length) % steps.length;
      screen.setAttribute('data-scene', steps[cur].getAttribute('data-scene'));
      mark(cur);
      if (playing) schedule(dur(cur));
    }

    function setPlayUi() {
      if (!playBtn) return;
      playBtn.setAttribute('aria-pressed', playing ? 'false' : 'true');
      playBtn.textContent = playing ? T('tour.pause') : T('tour.play');
    }
    if (window.GalaxyI18n) window.GalaxyI18n.onChange(setPlayUi);

    function pause() {
      if (!playing) return;
      playing = false;
      clearTimeout(timer);
      tour.classList.add('is-paused');
      setPlayUi();
    }

    // после паузы текущая глава начинается заново
    function play() {
      if (playing || reduce.matches) return;
      playing = true;
      tour.classList.remove('is-paused');
      setPlayUi();
      if (cur < 0) { activate(0); return; }
      mark(cur);
      schedule(dur(cur));
    }

    if (playBtn) playBtn.addEventListener('click', function () { if (playing) pause(); else play(); });
    if (prevBtn) prevBtn.addEventListener('click', function () { activate(cur < 0 ? steps.length - 1 : cur - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { activate(cur + 1); });
    tour.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.tour-step') : null;
      var i = btn ? steps.indexOf(btn) : -1;
      if (i >= 0) activate(i);
    });

    if (reduce.matches) {
      if (playBtn) playBtn.hidden = true;
      return;
    }

    // автопоказ начинается, когда тур появляется на экране
    if ('IntersectionObserver' in window) {
      var tio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting || started) return;
          started = true;
          tio.disconnect();
          play();
        });
      }, { threshold: 0.35 });
      tio.observe(tour);
    } else {
      play();
    }
  })();

  /* ---------- Трейлер: большая кнопка поверх постера, дальше — родные элементы управления ---------- */
  (function trailer() {
    var box = $('#trailer-box');
    if (!box) return;
    var video = $('#trailer-video', box), btn = $('#trailer-play', box);
    if (!video || !btn) return;
    function hide() { btn.hidden = true; }
    btn.addEventListener('click', function () {
      hide();
      video.controls = true; // панель плеера появляется только после старта, постер остаётся чистым
      var p = video.play();
      if (p && p.catch) p.catch(function () { btn.hidden = false; video.controls = false; });
      if (video.focus) video.focus({ preventScroll: true });
    });
    video.addEventListener('play', hide);
    // после конца ролика кнопка возвращается, чтобы его можно было пересмотреть в один клик
    video.addEventListener('ended', function () { video.controls = false; btn.hidden = false; });
  })();

  /* ---------- Экран загрузки: передаём эстафету герою ---------- */
  (function boot() {
    if (!doc.classList.contains('booting')) return;
    setTimeout(function () {
      doc.classList.remove('booting');
      doc.classList.add('booted');
      try { sessionStorage.setItem('galaxy-boot', '1'); } catch (e) {}
    }, 1750);
  })();

  /* ---------- Полоса прокрутки и параллакс макета ---------- */
  (function scrollUi() {
    var bar = document.createElement('div');
    bar.className = 'scroll-prog';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    var screen = $('.mock-screen');
    var raf = 0;
    function upd() {
      raf = 0;
      var max = Math.max(1, doc.scrollHeight - window.innerHeight);
      var p = Math.min(1, Math.max(0, window.scrollY / max));
      bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      if (screen) {
        var py = reduce.matches ? 0 : Math.min(window.scrollY, 900) * 0.07;
        screen.style.setProperty('--py', py.toFixed(1) + 'px');
      }
    }
    function req() { if (!raf) raf = requestAnimationFrame(upd); }
    upd();
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
  })();

  /* ---------- Док в макете увеличивает иконки, как в macOS ---------- */
  (function dockZoom() {
    var dock = $('.mock-dock');
    if (!dock || reduce.matches) return;
    var ics = $$('.dock-ic', dock);
    dock.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      for (var i = 0; i < ics.length; i++) {
        var r = ics[i].getBoundingClientRect();
        var d = Math.abs((r.left + r.width / 2) - e.clientX);
        var f = Math.max(0, 1 - d / (r.width * 1.7));
        ics[i].style.transform = f > 0.01
          ? 'translateY(' + (-10 * f).toFixed(2) + 'px) scale(' + (1 + 0.5 * f * f).toFixed(3) + ')'
          : '';
      }
    });
    dock.addEventListener('pointerleave', function () {
      ics.forEach(function (ic) { ic.style.transform = ''; });
    });
  })();

  /* ---------- Подсветка карточек приложений за курсором ---------- */
  (function spotlight() {
    if (reduce.matches) return;
    $$('.app').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px');
      });
    });
  })();

  /* ---------- Копирование контрольных сумм ---------- */
  $$('.copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var el = document.getElementById(btn.getAttribute('data-copy'));
      if (!el) return;
      var text = el.textContent.trim(), ok = false;
      function done() {
        btn.textContent = ok ? T('copy.done') : T('copy.fail');
        btn.classList.toggle('ok', ok);
        setTimeout(function () { var I = window.GalaxyI18n; btn.textContent = T(btn.getAttribute('data-i18n')); btn.classList.remove('ok'); }, 1800);
      }
      function fallback() {
        try {
          var ta = document.createElement('textarea');
          ta.value = text; ta.setAttribute('readonly', '');
          ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          ok = document.execCommand('copy');
          ta.remove();
        } catch (e) { ok = false; }
        done();
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { ok = true; done(); }, fallback);
      } else fallback();
    });
  });
})();
