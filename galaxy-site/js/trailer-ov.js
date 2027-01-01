/* ============================================================
   Трейлер 27.1 (6:00): локализованные титры поверх записи ОС.
   Видео одно для всех языков — это реальная запись системы
   (мастер первого запуска, рабочий стол, приложения, эффект
   «джинна», максимизация, обновление до 27.1). Здесь поверх
   чёрных кадров по таймкодам монтажа (30 кадров/с) рисуются
   карточки: интро, восемь глав с номером, карточка новых
   функций 27.1 и финальная карточка. Тексты — из словаря
   GalaxyI18n текущего языка сайта.
   ============================================================ */
(function () {
  'use strict';
  var I18n = window.GalaxyI18n;
  var frame = document.querySelector('.trailer-frame');
  var video = document.getElementById('trailer-video');
  if (!frame || !video || !I18n) return;

  var FPS = 30, TOTAL = 10800; // 360 с
  // кадры [a, b) — из монтажного листа (edl.py); b == 10800
  var CARDS = [
    { id: 'intro', a: 0, b: 240 },
    { id: 'ch1', a: 240, b: 396, num: '01', tk: 'tr-ch1-title', sk: 'tr-ch1-sub' },
    { id: 'ch2', a: 2520, b: 2676, num: '02', tk: 'tr-ch2-title', sk: 'tr-ch2-sub' },
    { id: 'ch3', a: 2937, b: 3093, num: '03', tk: 'tr-ch3-title', sk: 'tr-ch3-sub' },
    { id: 'ch4', a: 4458, b: 4614, num: '04', tk: 'tr-ch4-title', sk: 'tr-ch4-sub' },
    { id: 'ch5', a: 5481, b: 5655, num: '05', tk: 'tr-k1-t', sk: 'tr-k1-s', nw: true },
    { id: 'ch6', a: 6541, b: 6715, num: '06', tk: 'tr-k2-t', sk: 'tr-k2-s', nw: true },
    { id: 'ch7', a: 7157, b: 7331, num: '07', tk: 'tr-k3-t', sk: 'tr-k3-s', nw: true },
    { id: 'ch8', a: 8060, b: 8234, num: '08', tk: 'tr-k4-t', sk: 'tr-k4-s', nw: true },
    { id: 'recap', a: 9230, b: 9635 },
    { id: 'end', a: 10017, b: 10800 }
  ];
  var END_FADE_AT = 22.5; // с начала финальной карточки: затемнение за 3.6 с до конца ролика

  function T(k) { var v = I18n.t(k); return v == null || v === '' ? k : String(v); }
  function fill(tpl, a) { return tpl.replace(/\{0\}/g, a); }
  function isRtl(code) {
    for (var i = 0; i < I18n.langs.length; i++) if (I18n.langs[i][0] === code) return !!I18n.langs[i][4];
    return false;
  }
  // цифры языка сайта (из GalaxyDates: dg — строка цифр 0..9)
  function dg(s) {
    var D = (window.GalaxyDates || {})[I18n.lang] || (window.GalaxyDates || {}).ru || {};
    var d = D.dg || '0123456789';
    return String(s).replace(/[0-9]/g, function (c) { return d.charAt(+c); });
  }

  // ---------- разметка сцены 1280×720 ----------
  var ov = document.createElement('div');
  ov.className = 'tr-ov';
  ov.setAttribute('aria-hidden', 'true');
  var recItems = '';
  for (var ri = 1; ri <= 4; ri++) {
    recItems += '<div class="tr-rec-item" style="--i:' + (ri - 1) + '"><span class="tr-rec-n"></span><div class="tr-rec-b">' +
      '<div class="tr-rec-t"></div><div class="tr-rec-s"></div></div></div>';
  }
  ov.innerHTML =
    '<div class="tr-stage">' +
      '<div class="tr-c tr-c-intro"><div class="tr-i-kicker"></div><div class="tr-i-ver"><span></span></div><div class="tr-i-foot"></div></div>' +
      '<div class="tr-c tr-c-ch"><div class="tr-chip"><span></span></div><div class="tr-k"></div><div class="tr-h1"></div><div class="tr-sub"></div></div>' +
      '<div class="tr-c tr-c-rec"><div class="tr-rec-chip"><span></span></div><div class="tr-rec-list">' + recItems + '</div></div>' +
      '<div class="tr-c tr-c-end"><div class="tr-tag"></div><div class="tr-small"></div><div class="tr-fade"></div></div>' +
      '<div class="tr-c tr-c-poster"><div class="tr-tag"></div><div class="tr-small"></div></div>' +
    '</div>';
  var stage = ov.firstChild;
  var btn = frame.querySelector('.trailer-play');
  frame.insertBefore(ov, btn || null);

  function q(sel) { return ov.querySelector(sel); }
  var el = {
    intro: q('.tr-c-intro'), ch: q('.tr-c-ch'), rec: q('.tr-c-rec'), end: q('.tr-c-end'), poster: q('.tr-c-poster'),
    iKick: q('.tr-i-kicker'), iVer: q('.tr-i-ver span'), iFoot: q('.tr-i-foot'),
    chip: q('.tr-c-ch .tr-chip'), chipT: q('.tr-c-ch .tr-chip span'), k: q('.tr-c-ch .tr-k'), h1: q('.tr-c-ch .tr-h1'), sub: q('.tr-c-ch .tr-sub'),
    recChipT: q('.tr-rec-chip span'), recItems: ov.querySelectorAll('.tr-rec-item'),
    eTag: q('.tr-c-end .tr-tag'), eSmall: q('.tr-c-end .tr-small'), fade: q('.tr-c-end .tr-fade'),
    pTag: q('.tr-c-poster .tr-tag'), pSmall: q('.tr-c-poster .tr-small')
  };

  // ---------- тексты текущего языка ----------
  function fillStatic() {
    el.iKick.textContent = T('tr-intro-kicker');
    el.iVer.textContent = T('tr-intro-ver');
    el.iFoot.textContent = T('tr-intro-foot');
    el.eTag.textContent = T('tr-end-tag'); el.eSmall.textContent = T('tr-end-small');
    el.pTag.textContent = T('tr-end-tag'); el.pSmall.textContent = T('tr-end-small');
    el.chipT.textContent = T('tr-k-new');
    el.recChipT.textContent = T('tr-k-new');
    for (var i = 0; i < 4; i++) {
      var it = el.recItems[i];
      it.querySelector('.tr-rec-n').textContent = dg('0' + (i + 1));
      it.querySelector('.tr-rec-t').textContent = T('tr-k' + (i + 1) + '-t');
      it.querySelector('.tr-rec-s').textContent = T('tr-k' + (i + 1) + '-s');
    }
    el.fade.style.setProperty('--fd', END_FADE_AT + 's');
  }

  var curCard = null, curDef = null;
  function fillCard(c) {
    if (!c.tk) return;
    var num = dg(c.num);
    var gl = T('tr-glava-n');
    el.k.textContent = gl === 'tr-glava-n' ? T('tr-glava') : fill(gl, num);
    el.chip.classList.toggle('is-off', !c.nw);
    el.h1.textContent = T(c.tk);
    el.sub.textContent = T(c.sk);
    el.h1.style.fontSize = '';
    el.sub.style.fontSize = '';
    // подгонка под ширину сцены: заголовок в одну строку, подзаголовок — не выше трёх строк
    var w = el.h1.scrollWidth;
    if (w > 1160) el.h1.style.fontSize = Math.max(22, Math.floor(48 * 1160 / w)) + 'px';
    el.sub.style.maxWidth = '1040px';
    var lh = parseFloat(getComputedStyle(el.sub).lineHeight) || 32;
    if (el.sub.scrollHeight > lh * 3 + 2) el.sub.style.fontSize = '20px';
  }

  // ---------- переключение карточек ----------
  // у всех глав один элемент .tr-c-ch, у ch1..ch8; у recap — .tr-c-rec
  function elOf(id) { return el[id === 'recap' ? 'rec' : /^ch\d$/.test(id) ? 'ch' : id]; }
  function setCard(id) {
    if (id === curCard) return;
    if (curCard) elOf(curCard).classList.remove('is-on');
    curCard = id;
    if (id) elOf(id).classList.add('is-on');
  }
  function render(tm) {
    var f = tm * FPS, range = null;
    for (var i = 0; i < CARDS.length; i++) if (f >= CARDS[i].a && f < CARDS[i].b) { range = CARDS[i]; break; }
    if (range !== curDef) { curDef = range; if (range && range.tk) fillCard(range); }
    setCard(range ? range.id : null);
    if (range) elOf(range.id).style.setProperty('--tl', (tm - range.a / FPS).toFixed(3) + 's');
  }

  var started = false, raf = 0;
  function sync() {
    if (!started) { setCard('poster'); return; }
    if (video.ended || video.currentTime >= TOTAL / FPS) { setCard(null); return; }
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
  curDef = null;
  function applyLang() {
    var rtl = isRtl(I18n.lang);
    ov.dir = rtl ? 'rtl' : 'ltr';
    ov.classList.toggle('is-rtl', rtl);
    fillStatic();
    curDef = null;
    if (started) { var c = curCard; curCard = null; setCard(c); sync(); } else sync();
  }
  applyLang();
  if (I18n.onChange) I18n.onChange(applyLang);
  else window.addEventListener('galaxy-lang', applyLang);

  video.addEventListener('play', function () { started = true; sync(); kick(); });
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
