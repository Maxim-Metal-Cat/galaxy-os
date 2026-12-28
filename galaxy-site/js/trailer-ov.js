/* ============================================================
   Трейлер: локализованные титры поверх видео.
   Видео одно для всех языков — карточки (интро, главы, финал) и
   подписи рисуются здесь по таймкодам монтажа (30 кадров/с),
   текст берётся из словаря GalaxyI18n текущего языка сайта.
   ============================================================ */
(function () {
  'use strict';
  var I18n = window.GalaxyI18n;
  var frame = document.querySelector('.trailer-frame');
  var video = document.getElementById('trailer-video');
  if (!frame || !video || !I18n) return;

  var FPS = 30;
  // [кадр начала, кадр конца) — границы сцен в монтаже
  var CARDS = [
    { id: 'intro', a: 0, b: 168 },
    { id: 'end', a: 1208, b: 1457 }
  ];
  // [ключ перевода, кадр начала, кадр конца) — подписи к сценам обновления 26.12.1
  var LABELS = [
    ['tr-lbl-update', 294, 876],
    ['tr-lbl-about', 969, 1107],
    ['tr-re-up-to-date', 1113, 1208]
  ];

  var ov = document.createElement('div');
  ov.className = 'tr-ov';
  ov.setAttribute('aria-hidden', 'true');
  ov.innerHTML =
    '<div class="tr-stage">' +
      '<div class="tr-c tr-c-intro">' +
        '<div class="tr-i-kicker"></div>' +
        '<div class="tr-i-ver"><span></span></div>' +
        '<div class="tr-i-foot"></div>' +
      '</div>' +
      '<div class="tr-c tr-c-end">' +
        '<div class="tr-tag"></div><div class="tr-small"></div><div class="tr-fade"></div>' +
      '</div>' +
      '<div class="tr-c tr-c-poster">' +
        '<div class="tr-tag"></div><div class="tr-small"></div>' +
      '</div>' +
      '<div class="tr-lbl"></div>' +
    '</div>';
  var stage = ov.firstChild;
  var btn = frame.querySelector('.trailer-play');
  frame.insertBefore(ov, btn || null);

  function q(sel) { return ov.querySelector(sel); }
  var r = {
    iKick: q('.tr-i-kicker'), iVer: q('.tr-i-ver span'), iFoot: q('.tr-i-foot'),
    eTag: q('.tr-c-end .tr-tag'), eSmall: q('.tr-c-end .tr-small'),
    pTag: q('.tr-c-poster .tr-tag'), pSmall: q('.tr-c-poster .tr-small'),
    lbl: q('.tr-lbl')
  };
  var el = {
    intro: q('.tr-c-intro'), end: q('.tr-c-end'),
    poster: q('.tr-c-poster'), lbl: r.lbl
  };

  function t(key) { return I18n.t(key); }
  function isRtl(code) {
    for (var i = 0; i < I18n.langs.length; i++) if (I18n.langs[i][0] === code) return !!I18n.langs[i][4];
    return false;
  }

  // ширина строки: на миг сжимаем абсолютный блок по тексту (right: auto + inline-block)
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

  function fillCard(id) {
    if (id === 'intro') {
      r.iKick.textContent = t('tr-intro-kicker');
      r.iVer.textContent = t('tr-intro-ver');
      r.iFoot.textContent = t('tr-intro-foot');
      fit(r.iKick, 1150); fit(r.iVer, 1100); fit(r.iFoot, 1180);
    } else if (id === 'end' || id === 'poster') {
      var tag = id === 'end' ? r.eTag : r.pTag;
      var small = id === 'end' ? r.eSmall : r.pSmall;
      tag.textContent = t('tr-end-tag');
      small.textContent = t('tr-end-small');
      fit(tag, 1160); fit(small, 1120);
    }
  }

  var curCard = null, curLabel = null, started = false, raf = 0;

  function setCard(id) {
    if (id === curCard) return;
    if (curCard) el[curCard].classList.remove('is-on');
    curCard = id;
    if (!id) return;
    el[id].classList.add('is-on');
    fillCard(id);
  }

  // анимации титров привязаны к времени ролика: сдвиг --tl (секунды от начала карточки)
  // задаёт, где именно стоит застывшая CSS-анимация — перемотка и пауза не сбивают тайминг
  function setCardTime(sec) {
    if (curCard) el[curCard].style.setProperty('--tl', Math.max(0, sec) + 's');
  }

  function setLabel(id) {
    if (id === curLabel) return;
    curLabel = id;
    if (!id) { el.lbl.classList.remove('is-on'); return; }
    el.lbl.textContent = t(id);
    el.lbl.classList.add('is-on');
    fit(el.lbl, 1200);
  }

  function render(tm) {
    var f = tm * FPS, i, range = null, label = null;
    for (i = 0; i < CARDS.length; i++) {
      if (f >= CARDS[i].a && f < CARDS[i].b) { range = CARDS[i]; break; }
    }
    setCard(range ? range.id : null);
    if (range) setCardTime(tm - range.a / FPS);
    for (i = 0; i < LABELS.length; i++) {
      if (f >= LABELS[i][1] && f < LABELS[i][2]) { label = LABELS[i][0]; break; }
    }
    setLabel(label);
  }

  function sync() {
    if (!started) {
      setCard('poster'); setLabel(null);
      return;
    }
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
    stage.style.transform = 'scale(' + (w / 1280) + ')';
  }
  resize();
  if (window.ResizeObserver) new ResizeObserver(resize).observe(frame);
  else window.addEventListener('resize', resize);

  // язык: направление текста, шрифты, тексты активных титров без перезапуска анимации
  function applyLang() {
    var rtl = isRtl(I18n.lang);
    ov.dir = rtl ? 'rtl' : 'ltr';
    ov.classList.toggle('is-rtl', rtl);
    if (curCard) fillCard(curCard);
    if (curLabel) { el.lbl.textContent = t(curLabel); fit(el.lbl, 1200); }
  }
  applyLang();

  if (I18n.onChange) I18n.onChange(applyLang);
  else window.addEventListener('galaxy-lang', applyLang);

  video.addEventListener('play', function () {
    if (!started) { started = true; sync(); }
    kick();
  });
  video.addEventListener('pause', sync);
  // после конца ролик возвращается к постеру (а не остаётся чёрным кадром), титры снова на постере
  video.addEventListener('ended', function () {
    started = false;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    video.load();
    sync();
  });
  video.addEventListener('seeked', sync);
  video.addEventListener('timeupdate', function () { if (!raf) sync(); });
  video.addEventListener('loadeddata', function () { if (!started) sync(); });

  sync();
})();
