/* ============================================================
   Трейлер GalaxyOS Mobile 26.12: локализованные титры поверх видео.
   Видео одно для всех языков — карточки (интро, пять глав, финал)
   рисуются здесь по таймкодам монтажа (30 кадров/с), текст берётся
   из словаря GalaxyI18n текущего языка сайта.
   ============================================================ */
(function () {
  'use strict';
  var I18n = window.GalaxyI18n;
  var frame = document.getElementById('m-trailer-frame');
  var video = document.getElementById('m-trailer-video');
  if (!frame || !video || !I18n) return;

  var FPS = 30;
  // [кадр начала, кадр конца) — границы карточек в монтаже, 85 секунд
  var CARDS = [
    { id: 'intro', a: 0, b: 138 },
    { id: 'ch1', a: 138, b: 240 },
    { id: 'ch2', a: 498, b: 570 },
    { id: 'ch3', a: 894, b: 966 },
    { id: 'ch4', a: 1320, b: 1380 },
    { id: 'ch5', a: 1806, b: 1860 },
    { id: 'end', a: 2058, b: 2550 }
  ];
  var CHAPTER = { ch1: '01', ch2: '02', ch3: '03', ch4: '04', ch5: '05' };

  var ov = document.createElement('div');
  ov.className = 'tr-ov trm-ov';
  ov.setAttribute('aria-hidden', 'true');
  ov.innerHTML =
    '<div class="tr-stage">' +
      '<div class="tr-c tr-c-intro">' +
        '<div class="tr-i-kicker"></div>' +
        '<div class="tr-i-ver"><span></span></div>' +
        '<div class="tr-i-foot"></div>' +
      '</div>' +
      '<div class="tr-c tr-c-ch">' +
        '<div class="tr-k"></div><div class="tr-h1"></div><div class="tr-sub"></div>' +
      '</div>' +
      '<div class="tr-c tr-c-end">' +
        '<div class="tr-tag"></div><div class="tr-small"></div><div class="tr-fade"></div>' +
      '</div>' +
      '<div class="tr-c tr-c-poster">' +
        '<div class="tr-tag"></div><div class="tr-small"></div>' +
      '</div>' +
    '</div>';
  var stageEl = ov.firstChild;
  var btn = frame.querySelector('.trailer-play');
  frame.insertBefore(ov, btn || null);

  function q(sel) { return ov.querySelector(sel); }
  var r = {
    iKick: q('.tr-i-kicker'), iVer: q('.tr-i-ver span'), iFoot: q('.tr-i-foot'),
    k: q('.tr-k'), h1: q('.tr-h1'), sub: q('.tr-sub'),
    eTag: q('.tr-c-end .tr-tag'), eSmall: q('.tr-c-end .tr-small'),
    pTag: q('.tr-c-poster .tr-tag'), pSmall: q('.tr-c-poster .tr-small')
  };
  var el = {
    intro: q('.tr-c-intro'), ch: q('.tr-c-ch'), end: q('.tr-c-end'), poster: q('.tr-c-poster')
  };

  function t(key) { return I18n.t(key); }
  function chapterNo(n) {
    var s = t('tr-glava');
    return /\d/.test(s) ? s.replace(/\d+/, n) : s + ' ' + n;
  }
  function isRtl(code) {
    for (var i = 0; i < I18n.langs.length; i++) if (I18n.langs[i][0] === code) return !!I18n.langs[i][4];
    return false;
  }

  // ширина строки: на миг сжимаем абсолютный блок по тексту
  function textWidth(node) {
    var prevRight = node.style.right, prevDisplay = node.style.display;
    node.style.right = 'auto';
    node.style.display = 'inline-block';
    var w = node.offsetWidth;
    node.style.right = prevRight;
    node.style.display = prevDisplay;
    return w;
  }
  // уменьшает шрифт, если строка не влезает в maxW (ширина в системе 1280px)
  function fit(node, maxW) {
    node.style.fontSize = '';
    var w = textWidth(node);
    if (w > maxW) {
      var base = parseFloat(getComputedStyle(node).fontSize) || 30;
      node.style.fontSize = Math.max(14, Math.floor(base * maxW / w)) + 'px';
    }
  }
  function fitSub(node) {
    node.style.fontSize = '';
    var w = node.scrollWidth, cw = node.clientWidth;
    if (cw && w > cw + 1) {
      var base = parseFloat(getComputedStyle(node).fontSize) || 23;
      node.style.fontSize = Math.max(14, Math.floor(base * cw / w)) + 'px';
    }
  }

  function fillCard(id) {
    if (id === 'intro') {
      r.iKick.textContent = t('tr-intro-kicker');
      r.iVer.textContent = t('tr-intro-ver');
      r.iFoot.textContent = t('tr-intro-foot');
      fit(r.iKick, 560); fit(r.iVer, 600); fit(r.iFoot, 600);
    } else if (CHAPTER[id]) {
      r.k.textContent = chapterNo(CHAPTER[id]);
      r.h1.textContent = t('tr-m-' + id);
      r.sub.textContent = t('tr-m-' + id + '-sub');
      fit(r.k, 600); fit(r.h1, 620); fitSub(r.sub);
    } else if (id === 'end' || id === 'poster') {
      var tag = id === 'end' ? r.eTag : r.pTag;
      var small = id === 'end' ? r.eSmall : r.pSmall;
      tag.textContent = t('tr-end-tag');
      small.textContent = id === 'end' ? t('tr-m-end-small') : t('tr-end-small');
      fit(tag, 1120); fit(small, 1100);
    }
  }

  var curCard = null, started = false, raf = 0;

  function cardEl(id) { return CHAPTER[id] ? el.ch : el[id]; }

  function setCard(id) {
    if (id === curCard) return;
    var prev = curCard ? cardEl(curCard) : null;
    if (prev) prev.classList.remove('is-on');
    curCard = id;
    if (!id) return;
    cardEl(id).classList.add('is-on');
    fillCard(id);
  }

  // анимации титров привязаны ко времени ролика: --tl задаёт застывшее время CSS-анимации
  function setCardTime(sec) {
    if (curCard) cardEl(curCard).style.setProperty('--tl', Math.max(0, sec) + 's');
  }

  function render(tm) {
    var f = tm * FPS, i, range = null;
    for (i = 0; i < CARDS.length; i++) {
      if (f >= CARDS[i].a && f < CARDS[i].b) { range = CARDS[i]; break; }
    }
    setCard(range ? range.id : null);
    if (range) setCardTime(tm - range.a / FPS);
  }

  function sync() {
    if (!started) { setCard('poster'); return; }
    render(video.currentTime);
  }
  function tick() {
    raf = 0;
    sync();
    if (!video.paused && !video.ended) raf = requestAnimationFrame(tick);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }

  // масштаб системы 1280×720 под ширину кадра
  function resize() {
    var w = frame.clientWidth || 0;
    stageEl.style.transform = 'scale(' + (w / 1280) + ')';
  }
  resize();
  if (window.ResizeObserver) new ResizeObserver(resize).observe(frame);
  else window.addEventListener('resize', resize);

  function applyLang() {
    var rtl = isRtl(I18n.lang);
    ov.dir = rtl ? 'rtl' : 'ltr';
    ov.classList.toggle('is-rtl', rtl);
    if (curCard) fillCard(curCard);
  }
  applyLang();

  if (I18n.onChange) I18n.onChange(applyLang);
  video.addEventListener('play', function () { started = true; kick(); });
  video.addEventListener('timeupdate', kick);
  video.addEventListener('seeked', function () { if (started) kick(); });
  video.addEventListener('ended', function () { started = false; setCard('poster'); });
  sync();
})();
