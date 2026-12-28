/* GalaxyOS Mobile 26.12 — логика интерфейса. Все данные хранятся только на устройстве. */
(function () {
  'use strict';

  var G = window.Galaxy = window.Galaxy || {};
  var body = document.body;
  var $ = function (id) { return document.getElementById(id); };

  /* ── Иконки, которых нет в наборе рабочего стола ─────────────── */
  G.icons.clock = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="14" fill="#1c1c1e"/><circle cx="32" cy="32" r="23" fill="#fff"/><path d="M32 14 V32 L45 39" fill="none" stroke="#1c1c1e" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="32" r="2.6" fill="#ff9f0a"/><g fill="#8e8e93"><rect x="31" y="11" width="2" height="3"/><rect x="31" y="50" width="2" height="3"/><rect x="11" y="31" width="3" height="2"/><rect x="50" y="31" width="3" height="2"/></g></svg>';
  G.icons.plane = '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="ic-pln" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fb8ff"/><stop offset="1" stop-color="#1c7dff"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="14" fill="url(#ic-pln)"/><path d="M32 10 c3 0 5.5 3 5.5 7 v8 l15.5 9 v5 l-15.5 -4.5 v8 l4.5 3.5 v4 l-10 -2.5 -10 2.5 v-4 l4.5 -3.5 v-8 l-15.5 4.5 v-5 l15.5 -9 v-8 c0 -4 2.5 -7 5.5 -7 z" fill="#fff"/></svg>';
  G.icons.tips = '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="ic-tip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd84d"/><stop offset="1" stop-color="#ff9f0a"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="14" fill="url(#ic-tip)"/><circle cx="32" cy="26" r="12.5" fill="#fff"/><rect x="25.5" y="38" width="13" height="9" rx="3" fill="#fff"/><rect x="27.5" y="49" width="9" height="4" rx="2" fill="#fff" opacity=".8"/><path d="M28 26 c0 -4 1.8 -6.5 4 -6.5" fill="none" stroke="#ffb02e" stroke-width="2.6" stroke-linecap="round"/></svg>';

  /* ── Данные и настройки ──────────────────────────────────────── */
  var KEY = 'galaxyos.mobile.v1';
  var NOTES_KEY = 'galaxyos.mobile.notes.v1';
  var DEFAULTS = { theme: 'dark', accent: '#0a84ff', wall: 'galaxy', bright: 100, vol: 60, wifi: true, bt: false, airplane: false, dnd: false };

  function loadJSON(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; }
  }
  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* приватный режим: просто не сохраняем */ }
  }
  var S = Object.assign({}, DEFAULTS, loadJSON(KEY, {}));
  function saveS() { saveJSON(KEY, S); }

  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function isDark() { return S.theme === 'dark' || (S.theme === 'auto' && (!mq || mq.matches)); }

  function applySettings() {
    var dark = isDark();
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.documentElement.style.setProperty('--accent', S.accent);
    document.documentElement.style.setProperty('--wall', 'url("' + new URL('assets/wallpapers/' + S.wall + '.svg', location.href).href + '")');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#160f38' : '#e9ebf1');
    $('dim').style.opacity = String((100 - S.bright) / 100 * 0.65);
    updateCC();
  }
  if (mq) {
    var onScheme = function () { if (S.theme === 'auto') applySettings(); };
    if (mq.addEventListener) mq.addEventListener('change', onScheme); else if (mq.addListener) mq.addListener(onScheme);
  }

  /* ── Дата и время (русские названия, без зависимости от ICU) ───── */
  var MONTH_N = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  var MONTH_G = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  var MONTH_S = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  var DOW = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
  var DOW_S = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  var DOW_MON = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];

  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function hhmm(d) { return p2(d.getHours()) + ':' + p2(d.getMinutes()); }
  function dateShort(d) { return d.getDate() + ' ' + MONTH_G[d.getMonth()]; }
  function dateLong(d) { return DOW[d.getDay()] + ', ' + dateShort(d); }
  function dateFull(d) { return d.getDate() + ' ' + MONTH_G[d.getMonth()] + ' ' + d.getFullYear() + ', ' + DOW[d.getDay()]; }
  function sameDay(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
  function greeting(h) { return h < 6 ? 'Доброй ночи' : h < 12 ? 'Доброе утро' : h < 18 ? 'Добрый день' : 'Добрый вечер'; }
  function plural(n, one, few, many) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return one;
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return few;
    return many;
  }

  /* ── Мини-календарь виджета ──────────────────────────────────── */
  function renderMiniCal() {
    var now = new Date();
    $('wcal-head').textContent = MONTH_N[now.getMonth()] + ' ' + now.getFullYear();
    $('wcal-dow').innerHTML = DOW_MON.map(function (d) { return '<span>' + d + '</span>'; }).join('');
    var first = new Date(now.getFullYear(), now.getMonth(), 1);
    var lead = (first.getDay() + 6) % 7;
    var daysIn = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    var prevDays = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    var cells = '';
    for (var i = 0; i < 42; i++) {
      var num = i - lead + 1;
      var out = num < 1 || num > daysIn;
      var dayNum = num < 1 ? prevDays + num : num > daysIn ? num - daysIn : num;
      cells += '<span' + (out ? ' class="out"' : num === now.getDate() ? ' class="today"' : '') + '>' + dayNum + '</span>';
    }
    $('wcal-grid').innerHTML = cells;
  }

  /* ── Часы в строке состояния, виджете и на экране блокировки ──── */
  var battLevel = 1;
  function updateTime() {
    var now = new Date();
    var t = hhmm(now);
    $('sb-time').textContent = t;
    $('wc-time').textContent = t;
    $('wc-date').textContent = dateLong(now);
    $('wc-greet').textContent = greeting(now.getHours());
    $('lock-time').textContent = t;
    $('lock-date').textContent = dateLong(now);
    if (current === 'clock') updateClockApp(now);
  }
  function updateBattery() {
    var pct = Math.round(battLevel * 100);
    $('sb-batt-fill').style.width = Math.max(8, pct) + '%';
    $('sb-batt-fill').classList.toggle('low', pct <= 20);
    $('sb-batt-txt').textContent = pct + '%';
    if (current === 'about') renderAbout();
  }
  function updateNet() {
    $('sb-net').textContent = navigator.onLine ? 'Wi‑Fi' : 'Офлайн';
  }
  if (navigator.getBattery) {
    navigator.getBattery().then(function (b) {
      battLevel = b.level;
      updateBattery();
      b.addEventListener('levelchange', function () { battLevel = b.level; updateBattery(); });
    }).catch(function () { /* без Battery API показываем 100% */ });
  }
  window.addEventListener('online', updateNet);
  window.addEventListener('offline', updateNet);

  /* ── Экран блокировки ────────────────────────────────────────── */
  var lock = $('lock');
  function unlock() {
    body.classList.add('unlocked');
    document.activeElement && document.activeElement.blur && document.activeElement.blur();
  }
  function lockScreen() {
    closeCC();
    if (body.classList.contains('app-open')) closeApp(true);
    body.classList.remove('unlocked');
    $('unlock').focus({ preventScroll: true });
  }
  $('unlock').addEventListener('click', unlock);
  var lockDragY = null;
  lock.addEventListener('pointerdown', function (e) { lockDragY = e.clientY; });
  lock.addEventListener('pointerup', function (e) {
    if (lockDragY !== null && lockDragY - e.clientY > 36) unlock();
    lockDragY = null;
  });
  lock.addEventListener('pointercancel', function () { lockDragY = null; });

  /* ── Пункт управления ────────────────────────────────────────── */
  var faceDark = { wifi: true, bt: false, airplane: false, dnd: false };
  var TILES = [
    { id: 'wifi', name: 'Wi‑Fi', icon: 'wifi' },
    { id: 'bt', name: 'Bluetooth', icon: 'bluetooth' },
    { id: 'airplane', name: 'Авиарежим', icon: 'plane' },
    { id: 'dnd', name: 'Не беспокоить', icon: 'moon' },
    { id: 'dark', name: 'Тёмное оформление', icon: 'sun' },
    { id: 'lock', name: 'Заблокировать', icon: 'lock' }
  ];
  function buildTiles() {
    $('cc-tiles').innerHTML = TILES.map(function (t) {
      return '<button class="cc-tile" type="button" data-tile="' + t.id + '"' + (t.id === 'lock' ? '' : ' aria-pressed="false"') + '>' +
        '<span class="ic" aria-hidden="true">' + G.icons[t.icon] + '</span>' +
        '<span class="cc-tile-txt"><span class="cc-tile-name">' + t.name + '</span>' +
        '<span class="cc-tile-state" data-state="' + t.id + '"></span></span></button>';
    }).join('');
  }
  function tileOn(id) {
    if (id === 'dark') return isDark();
    return !!S[id];
  }
  function updateCC() {
    TILES.forEach(function (t) {
      var btn = document.querySelector('.cc-tile[data-tile="' + t.id + '"]');
      if (!btn) return;
      var st = btn.querySelector('[data-state]');
      if (t.id === 'lock') { st.textContent = 'Экран блокировки'; return; }
      btn.setAttribute('aria-pressed', tileOn(t.id) ? 'true' : 'false');
      if (t.id === 'dark') st.textContent = isDark() ? 'Включено' : 'Выключено';
      else if (t.id === 'dnd') st.textContent = S.dnd ? 'Включено' : 'Выключено';
      else st.textContent = S[t.id] ? 'Включено' : 'Выключено';
    });
    var br = $('cc-bright'), vo = $('cc-vol');
    if (br) br.value = S.bright;
    if (vo) vo.value = S.vol;
  }
  $('cc-tiles').addEventListener('click', function (e) {
    var btn = e.target.closest('.cc-tile');
    if (!btn) return;
    var id = btn.dataset.tile;
    if (id === 'lock') { lockScreen(); return; }
    if (id === 'dark') {
      S.theme = isDark() ? 'light' : 'dark';
    } else if (id === 'airplane') {
      S.airplane = !S.airplane;
      if (S.airplane) { S.wifi = false; S.bt = false; }
    } else {
      S[id] = !S[id];
    }
    saveS();
    applySettings();
    if (current === 'settings') renderSettings();
    if (id !== 'dark' && id !== 'lock') toast(id === 'airplane' && S.airplane ? 'Авиарежим включён' : id === 'wifi' ? (S.wifi ? 'Wi‑Fi включён' : 'Wi‑Fi выключен') : id === 'bt' ? (S.bt ? 'Bluetooth включён' : 'Bluetooth выключен') : (S.dnd ? 'Режим «Не беспокоить» включён' : 'Режим «Не беспокоить» выключен'));
  });
  $('cc-bright').addEventListener('input', function () { S.bright = +this.value; saveS(); applySettings(); });
  $('cc-vol').addEventListener('input', function () { S.vol = +this.value; saveS(); });
  $('cc-close').addEventListener('click', closeCC);
  $('cc-backdrop').addEventListener('click', closeCC);
  $('cc-lock').addEventListener('click', lockScreen);
  $('cc-settings').addEventListener('click', function () { closeCC(); openApp('settings'); });

  function openCC() {
    if (!body.classList.contains('unlocked') || body.classList.contains('app-open')) return;
    body.classList.add('cc-open');
    $('cc-backdrop').hidden = false;
    $('cc').setAttribute('aria-hidden', 'false');
    updateCC();
  }
  function closeCC() {
    if (!body.classList.contains('cc-open')) return;
    body.classList.remove('cc-open');
    $('cc').setAttribute('aria-hidden', 'true');
    setTimeout(function () { if (!body.classList.contains('cc-open')) $('cc-backdrop').hidden = true; }, 340);
  }
  $('sb-cc').addEventListener('click', function () { if (body.classList.contains('cc-open')) closeCC(); else openCC(); });

  // Потянуть вниз от правого верхнего края — открыть пункт управления
  var pull = null;
  $('home').addEventListener('pointerdown', function (e) {
    if (!body.classList.contains('unlocked')) return;
    if (e.clientY < 64 && e.clientX > window.innerWidth * 0.55) pull = { y: e.clientY };
  });
  $('home').addEventListener('pointermove', function (e) {
    if (pull && e.clientY - pull.y > 34) { pull = null; openCC(); }
  });
  $('home').addEventListener('pointerup', function () { pull = null; });
  $('home').addEventListener('pointercancel', function () { pull = null; });

  /* ── Уведомления-подсказки (тост) ────────────────────────────── */
  var toastTimer = 0;
  function toast(text) {
    var el = $('toast');
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  /* ── Окна приложений ─────────────────────────────────────────── */
  var current = null;
  var appBackHandler = null;
  var appCleanup = null;

  function openApp(id) {
    var app = APPS[id];
    if (!app) return;
    if (body.classList.contains('app-open')) closeApp(true);
    closeCC();
    current = id;
    appBackHandler = app.back ? function () { return app.back(); } : null;
    appCleanup = app.cleanup ? function () { app.cleanup(); } : null;
    $('app-title').textContent = app.title;
    setBackLabel('Рабочий стол');
    var b = $('appbody');
    b.innerHTML = '';
    b.scrollTop = 0;
    app.render(b);
    body.classList.add('app-open');
    $('appview').setAttribute('aria-hidden', 'false');
    $('app-back').focus({ preventScroll: true });
  }

  function closeApp(force) {
    if (!body.classList.contains('app-open')) return;
    if (!force && appBackHandler && appBackHandler()) return;
    if (appCleanup) { try { appCleanup(); } catch (e) { /* приложение уже закрыто */ } }
    var was = current;
    current = null;
    appBackHandler = null;
    appCleanup = null;
    body.classList.remove('app-open');
    $('appview').setAttribute('aria-hidden', 'true');
    $('appbody').innerHTML = '';
    if (was) {
      var icon = document.querySelector('.appicon[data-app="' + was + '"]');
      if (icon) icon.focus({ preventScroll: true });
    }
  }

  function setBackLabel(text) {
    var lbl = $('app-back-lbl');
    if (lbl) lbl.textContent = text;
  }

  $('app-back').addEventListener('click', function () { closeApp(); });

  // Кнопка «Назад» Android (WebView вызывает galaxyMobileBack)
  window.galaxyMobileBack = function () {
    if (body.classList.contains('cc-open')) { closeCC(); return true; }
    if (body.classList.contains('app-open')) {
      if (appBackHandler && appBackHandler()) return true;
      closeApp(true);
      return true;
    }
    return false;
  };

  // Свайп от левого края — назад
  var edgeX = null;
  $('appview').addEventListener('pointerdown', function (e) { if (e.clientX < 22) edgeX = e.clientX; });
  $('appview').addEventListener('pointerup', function (e) { if (edgeX !== null && e.clientX - edgeX > 64) closeApp(); edgeX = null; });
  $('appview').addEventListener('pointercancel', function () { edgeX = null; });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (body.classList.contains('cc-open')) closeCC();
      else if (body.classList.contains('app-open')) closeApp();
    } else if (body.classList.contains('app-open') && current && APPS[current].key) {
      APPS[current].key(e);
    }
  });

  /* ── Приложения ──────────────────────────────────────────────── */
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* Заметки */
  var notes = loadJSON(NOTES_KEY, []);
  if (!Array.isArray(notes)) notes = [];
  var notesView = 'list', noteEdit = null, notesSaveTimer = 0;
  function saveNotes() { saveJSON(NOTES_KEY, notes); }
  function noteTitle(n) { var l = n.text.split('\n').map(function (s) { return s.trim(); }).filter(Boolean)[0]; return l ? l.slice(0, 60) : 'Без названия'; }
  function notePreview(n) { var lines = n.text.split('\n').map(function (s) { return s.trim(); }); lines.shift(); return lines.filter(Boolean).join(' ').slice(0, 80); }
  function noteMeta(d) { return d.getDate() + ' ' + MONTH_S[d.getMonth()] + ', ' + hhmm(d); }
  function renderNotes() {
    if (notesView === 'edit' && noteEdit) { renderNoteEditor(); return; }
    setBackLabel('Рабочий стол');
    var b = $('appbody');
    var html = '<button class="btn-primary" id="note-new" type="button">+ Новая заметка</button>';
    if (!notes.length) html += '<p class="empty">Заметок пока нет.<br>Нажмите «Новая заметка», чтобы записать что-нибудь.</p>';
    else {
      html += '<ul class="notes-list">' + notes.map(function (n) {
        var pv = notePreview(n);
        return '<li><button class="note-item" type="button" data-id="' + n.id + '">' +
          '<span class="note-item-title">' + esc(noteTitle(n)) + '</span>' +
          '<span class="note-item-meta">' + noteMeta(new Date(n.up)) + '</span>' +
          (pv ? '<span class="note-item-prev">' + esc(pv) + '</span>' : '') + '</button></li>';
      }).join('') + '</ul>';
    }
    b.innerHTML = html;
    b.querySelector('#note-new').onclick = function () {
      noteEdit = { id: Date.now() + Math.floor(Math.random() * 1000), text: '', up: Date.now() };
      notes.unshift(noteEdit);
      notesView = 'edit';
      renderNoteEditor();
    };
    b.querySelectorAll('.note-item').forEach(function (el) {
      el.onclick = function () {
        var id = el.dataset.id;
        noteEdit = notes.filter(function (n) { return String(n.id) === id; })[0] || null;
        if (!noteEdit) return;
        notesView = 'edit';
        renderNoteEditor();
      };
    });
  }
  function renderNoteEditor() {
    setBackLabel('Заметки');
    var b = $('appbody');
    b.innerHTML = '<div class="note-edit">' +
      '<div class="note-toolbar"><span class="note-meta" id="note-meta"></span>' +
      '<button class="btn-danger" id="note-del" type="button">Удалить</button></div>' +
      '<textarea class="note-text" id="note-text" placeholder="Текст заметки…" aria-label="Текст заметки"></textarea></div>';
    var ta = b.querySelector('#note-text'), meta = b.querySelector('#note-meta');
    ta.value = noteEdit.text;
    meta.textContent = 'Изменена ' + noteMeta(new Date(noteEdit.up));
    ta.focus();
    ta.oninput = function () {
      noteEdit.text = ta.value;
      noteEdit.up = Date.now();
      meta.textContent = 'Изменена ' + noteMeta(new Date(noteEdit.up));
      clearTimeout(notesSaveTimer);
      notesSaveTimer = setTimeout(saveNotes, 300);
    };
    b.querySelector('#note-del').onclick = function () {
      notes = notes.filter(function (n) { return n !== noteEdit; });
      saveNotes();
      noteEdit = null;
      notesView = 'list';
      renderNotes();
    };
  }
  function noteLeaveEditor() {
    if (!noteEdit) return;
    clearTimeout(notesSaveTimer);
    if (noteEdit.text.trim() === '') notes = notes.filter(function (n) { return n !== noteEdit; });
    else noteEdit.up = Date.now();
    saveNotes();
    noteEdit = null;
  }

  /* Календарь */
  var calNow = new Date();
  var calY = calNow.getFullYear(), calM = calNow.getMonth(), calSel = new Date(calNow.getFullYear(), calNow.getMonth(), calNow.getDate());
  function renderCalendar() {
    var b = $('appbody');
    var today = new Date();
    var first = new Date(calY, calM, 1);
    var lead = (first.getDay() + 6) % 7;
    var daysIn = new Date(calY, calM + 1, 0).getDate();
    var cells = '';
    for (var i = 0; i < 42; i++) {
      var num = i - lead + 1;
      var out = num < 1 || num > daysIn;
      var date = new Date(calY, calM, num);
      var col = i % 7;
      var cls = 'cal-day' + (out ? ' out' : '') + (col >= 5 ? ' weekend' : '') + (sameDay(date, today) ? ' today' : '') + (sameDay(date, calSel) ? ' sel' : '');
      cells += '<button class="' + cls + '" type="button" data-d="' + date.getFullYear() + '-' + date.getMonth() + '-' + date.getDate() + '" aria-label="' + dateFull(date) + '">' + date.getDate() + '</button>';
    }
    b.innerHTML = '<div class="cal-head">' +
      '<button class="cal-nav" id="cal-prev" type="button" aria-label="Предыдущий месяц">‹</button>' +
      '<span class="cal-title" id="cal-title">' + MONTH_N[calM] + ' ' + calY + '</span>' +
      '<button class="cal-nav" id="cal-next" type="button" aria-label="Следующий месяц">›</button></div>' +
      '<div class="cal-dow" aria-hidden="true">' + DOW_MON.map(function (d) { return '<span>' + d + '</span>'; }).join('') + '</div>' +
      '<div class="cal-grid">' + cells + '</div>' +
      '<div class="cal-sel" id="cal-sel"></div>';
    renderCalSel();
    b.querySelector('#cal-prev').onclick = function () { calM--; if (calM < 0) { calM = 11; calY--; } renderCalendar(); };
    b.querySelector('#cal-next').onclick = function () { calM++; if (calM > 11) { calM = 0; calY++; } renderCalendar(); };
    b.querySelectorAll('.cal-day').forEach(function (el) {
      el.onclick = function () {
        var p = el.dataset.d.split('-');
        calSel = new Date(+p[0], +p[1], +p[2]);
        calY = calSel.getFullYear(); calM = calSel.getMonth();
        renderCalendar();
      };
    });
  }
  function renderCalSel() {
    var t = new Date();
    var rel = Math.round((Date.UTC(calSel.getFullYear(), calSel.getMonth(), calSel.getDate()) - Date.UTC(t.getFullYear(), t.getMonth(), t.getDate())) / 86400000);
    var relTxt = rel === 0 ? 'Сегодня' : rel === 1 ? 'Завтра' : rel === -1 ? 'Вчера' : 'Выбранная дата';
    $('cal-sel').innerHTML = dateFull(calSel) + '<small>' + relTxt + '</small>';
  }

  /* Калькулятор */
  var calc = { cur: '0', prev: null, op: null, fresh: true, expr: '' };
  var CALC_KEYS = [
    ['ac', 'AC', 'k-fn'], ['del', '⌫', 'k-fn'], ['pct', '%', 'k-fn'], ['÷', '÷', 'k-op'],
    ['7', '7', ''], ['8', '8', ''], ['9', '9', ''], ['×', '×', 'k-op'],
    ['4', '4', ''], ['5', '5', ''], ['6', '6', ''], ['−', '−', 'k-op'],
    ['1', '1', ''], ['2', '2', ''], ['3', '3', ''], ['+', '+', 'k-op'],
    ['0', '0', 'k-zero'], ['.', '.', ''], ['eq', '=', 'k-eq']
  ];
  function calcFmt(n) {
    if (typeof n !== 'number' || !isFinite(n)) return 'Ошибка';
    var s = Number(n.toPrecision(12));
    if (s === 0) return '0';
    if (Math.abs(s) >= 1e12 || Math.abs(s) < 1e-9) return s.toExponential(6).replace('e+', 'e');
    return String(s);
  }
  function calcApply(a, b, op) {
    a = parseFloat(a); b = parseFloat(b);
    return op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : b === 0 ? NaN : a / b;
  }
  function calcShow() {
    if (current !== 'calculator') return;
    $('calc-expr').textContent = calc.expr;
    $('calc-val').textContent = calc.cur;
    $('appbody').querySelectorAll('.calc-key.k-op').forEach(function (el) {
      el.setAttribute('aria-pressed', calc.op === el.dataset.k && calc.fresh ? 'true' : 'false');
    });
  }
  function calcPress(k) {
    if (k === 'ac') { calc = { cur: '0', prev: null, op: null, fresh: true, expr: '' }; calcShow(); return; }
    if (calc.cur === 'Ошибка' && k !== 'del') { calc = { cur: '0', prev: null, op: null, fresh: true, expr: '' }; }
    if (/^[0-9]$/.test(k)) {
      if (calc.fresh) { calc.cur = k; calc.fresh = false; if (calc.op === null) calc.expr = ''; }
      else if (calc.cur.length < 14) calc.cur = calc.cur === '0' ? k : calc.cur + k;
    } else if (k === '.') {
      if (calc.fresh) { calc.cur = '0.'; calc.fresh = false; }
      else if (calc.cur.indexOf('.') === -1) calc.cur += '.';
    } else if (k === 'del') {
      if (!calc.fresh) { calc.cur = calc.cur.slice(0, -1) || '0'; if (calc.cur === '0') calc.fresh = true; }
    } else if (k === 'pct') {
      calc.cur = calcFmt(parseFloat(calc.cur) / 100); calc.fresh = true;
    } else if (k === '+' || k === '−' || k === '×' || k === '÷') {
      if (calc.op !== null && !calc.fresh) {
        var r = calcApply(calc.prev, calc.cur, calc.op);
        calc.cur = calcFmt(r);
        if (calc.cur === 'Ошибка') { calc.prev = null; calc.op = null; calc.expr = ''; calc.fresh = true; calcShow(); return; }
      }
      calc.prev = calc.cur;
      calc.op = k;
      calc.fresh = true;
      calc.expr = calc.cur + ' ' + k;
    } else if (k === 'eq') {
      if (calc.op !== null) {
        var res = calcApply(calc.prev, calc.cur, calc.op);
        calc.expr = calc.prev + ' ' + calc.op + ' ' + calc.cur + ' =';
        calc.cur = calcFmt(res);
        calc.prev = null; calc.op = null; calc.fresh = true;
      }
    }
    calcShow();
  }
  function renderCalc(b) {
    b.innerHTML = '<div class="calc"><div class="calc-out" aria-live="polite"><div class="calc-expr" id="calc-expr"></div><div class="calc-val" id="calc-val">0</div></div>' +
      '<div class="calc-keys">' + CALC_KEYS.map(function (k) {
        return '<button class="calc-key ' + k[2] + '" type="button" data-k="' + k[0] + '"' + (k[0] === '=' ? ' aria-label="Равно"' : k[0] === 'del' ? ' aria-label="Удалить последнюю цифру"' : '') + '>' + k[1] + '</button>';
      }).join('') + '</div></div>';
    b.querySelector('.calc-keys').onclick = function (e) {
      var el = e.target.closest('.calc-key');
      if (el) calcPress(el.dataset.k);
    };
    calcShow();
  }
  function calcKeyHandler(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var map = { Enter: 'eq', '=': 'eq', Backspace: 'del', Escape: 'ac', Delete: 'ac', '.': '.', ',': '.', '+': '+', '-': '−', '*': '×', '/': '÷', '%': 'pct' };
    if (map[e.key]) { e.preventDefault(); calcPress(map[e.key]); }
    else if (/^[0-9]$/.test(e.key)) calcPress(e.key);
  }

  /* Часы и секундомер */
  var sw = { start: 0, acc: 0, run: false, raf: 0 };
  function swElapsed() { return sw.acc + (sw.run ? performance.now() - sw.start : 0); }
  function swText(ms) {
    var cs = Math.floor(ms / 10) % 100, s = Math.floor(ms / 1000) % 60, m = Math.floor(ms / 60000);
    return p2(m) + ':' + p2(s) + '.' + p2(cs);
  }
  function swRender() {
    var el = $('sw-time');
    if (el) el.textContent = swText(swElapsed());
  }
  function swLoop() {
    swRender();
    if (sw.run) sw.raf = requestAnimationFrame(swLoop);
  }
  function swToggle() {
    var btn = $('sw-toggle');
    if (sw.run) {
      sw.acc = swElapsed();
      sw.run = false;
      cancelAnimationFrame(sw.raf);
      if (btn) { btn.textContent = 'Продолжить'; btn.classList.add('go'); btn.classList.remove('stop'); }
    } else {
      sw.start = performance.now();
      sw.run = true;
      sw.raf = requestAnimationFrame(swLoop);
      if (btn) { btn.textContent = 'Пауза'; btn.classList.remove('go'); btn.classList.add('stop'); }
    }
  }
  function swReset() {
    cancelAnimationFrame(sw.raf);
    sw.acc = 0; sw.run = false;
    swRender();
    var btn = $('sw-toggle');
    if (btn) { btn.textContent = 'Запустить'; btn.classList.add('go'); btn.classList.remove('stop'); }
  }
  function updateClockApp(now) {
    var t = $('clk-time'), d = $('clk-date');
    if (t) t.textContent = hhmm(now);
    if (d) d.textContent = dateFull(now);
  }
  function renderClock(b) {
    b.innerHTML = '<div class="clock"><div><div class="clock-time" id="clk-time"></div><div class="clock-date" id="clk-date"></div></div>' +
      '<div class="sw"><div class="sw-label">Секундомер</div><div class="sw-time" id="sw-time" aria-live="off">00:00.00</div>' +
      '<div class="sw-btns"><button class="sw-btn ' + (sw.run ? 'stop' : 'go') + '" id="sw-toggle" type="button">' + (sw.run ? 'Пауза' : sw.acc ? 'Продолжить' : 'Запустить') + '</button>' +
      '<button class="sw-btn" id="sw-reset" type="button">Сброс</button></div></div></div>';
    updateClockApp(new Date());
    swRender();
    $('sw-toggle').onclick = swToggle;
    $('sw-reset').onclick = swReset;
  }

  /* Настройки */
  function renderSettings() {
    var b = $('appbody');
    var walls = G.wallpapers || [];
    var accents = G.accents || [];
    var themeName = S.theme === 'dark' ? 'тёмное' : S.theme === 'light' ? 'светлое' : 'как в системе';
    b.innerHTML =
      '<section class="set-sec"><h3>Оформление</h3><div class="seg" role="radiogroup" aria-label="Тема оформления">' +
      [['dark', 'Тёмное'], ['light', 'Светлое'], ['auto', 'Авто']].map(function (t) {
        return '<button class="seg-btn" type="button" role="radio" data-theme="' + t[0] + '" aria-checked="' + (S.theme === t[0]) + '">' + t[1] + '</button>';
      }).join('') + '</div>' +
      '<p class="set-note">Сейчас выбрано: ' + themeName + '. «Авто» повторяет тему устройства.</p></section>' +
      '<section class="set-sec"><h3>Акцентный цвет</h3><div class="swatches">' +
      accents.map(function (a) {
        return '<button class="swatch" type="button" data-accent="' + a.color + '" aria-pressed="' + (S.accent === a.color) + '" aria-label="' + esc(a.name) + '" title="' + esc(a.name) + '" style="background:' + a.color + '"></button>';
      }).join('') + '</div></section>' +
      '<section class="set-sec"><h3>Обои</h3><div class="walls">' +
      walls.map(function (w) {
        return '<button class="wall" type="button" data-wall="' + w.id + '" aria-pressed="' + (S.wall === w.id) + '"><img src="' + w.url + '" alt="" loading="lazy"><span>' + esc(w.name) + '</span></button>';
      }).join('') + '</div></section>' +
      '<section class="set-sec"><h3>Данные</h3><button class="btn-danger" id="set-reset" type="button">Сбросить настройки и заметки</button>' +
      '<p class="set-note">Настройки и заметки хранятся только в этом браузере или приложении на устройстве и никуда не отправляются. Сброс удалит их без возможности восстановления.</p></section>';
    b.querySelectorAll('.seg-btn').forEach(function (btn) {
      btn.onclick = function () {
        S.theme = btn.dataset.theme; saveS(); applySettings();
        b.querySelectorAll('.seg-btn').forEach(function (x) { x.setAttribute('aria-checked', x === btn ? 'true' : 'false'); });
        b.querySelector('.set-note').textContent = 'Сейчас выбрано: ' + (S.theme === 'dark' ? 'тёмное' : S.theme === 'light' ? 'светлое' : 'как в системе') + '. «Авто» повторяет тему устройства.';
      };
    });
    b.querySelectorAll('.swatch').forEach(function (btn) {
      btn.onclick = function () {
        S.accent = btn.dataset.accent; saveS(); applySettings();
        b.querySelectorAll('.swatch').forEach(function (x) { x.setAttribute('aria-pressed', x === btn ? 'true' : 'false'); });
      };
    });
    b.querySelectorAll('.wall').forEach(function (btn) {
      btn.onclick = function () {
        S.wall = btn.dataset.wall; saveS(); applySettings();
        b.querySelectorAll('.wall').forEach(function (x) { x.setAttribute('aria-pressed', x === btn ? 'true' : 'false'); });
      };
    });
    b.querySelector('#set-reset').onclick = function () {
      if (!window.confirm('Сбросить настройки и удалить все заметки?')) return;
      S = Object.assign({}, DEFAULTS);
      notes = []; notesView = 'list'; noteEdit = null;
      try { localStorage.removeItem(KEY); localStorage.removeItem(NOTES_KEY); } catch (e) { /* нечего удалять */ }
      saveS(); saveNotes();
      applySettings();
      renderSettings();
      toast('Настройки сброшены');
    };
  }

  /* О системе */
  function renderAbout() {
    var b = $('appbody');
    if (!b) return;
    var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    var rows = [
      ['Версия', '26.12 · сборка 2026.12.0'],
      ['Устройство', navigator.platform || '—'],
      ['Экран', window.innerWidth + ' × ' + window.innerHeight + ' px, плотность ' + (Math.round((window.devicePixelRatio || 1) * 100) / 100) + '×'],
      ['Режим', standalone ? 'Установленное приложение' : 'Вкладка браузера'],
      ['Сеть', navigator.onLine ? 'Онлайн' : 'Офлайн'],
      ['Батарея', Math.round(battLevel * 100) + '%'],
      ['ОЗУ (оценка)', navigator.deviceMemory ? navigator.deviceMemory + ' ГБ' : '—'],
      ['Язык системы', navigator.language || '—']
    ];
    b.innerHTML = '<div class="about-hero"><img src="assets/icon-192.png" alt=""><b>GalaxyOS Mobile</b><span>Версия 26.12 · декабрь 2026</span></div>' +
      '<div class="about-card">' + rows.map(function (r) {
        return '<div class="about-row"><span class="k">' + r[0] + '</span><span class="v">' + esc(r[1]) + '</span></div>';
      }).join('') + '</div>' +
      '<p class="about-note">GalaxyOS Mobile — независимый учебно-демонстрационный проект в стиле Galaxy OS. Он не связан с Apple, Google и Android; названия других продуктов принадлежат их владельцам. Приложение не заменяет операционную систему устройства и не влияет на его модули связи.</p>';
  }

  /* Подсказки */
  function renderTips() {
    var b = $('appbody');
    var tips = [
      ['Экран блокировки', 'Нажмите «Разблокировать», проведите вверх по экрану блокировки или нажмите Enter. Заблокировать снова можно в пункте управления.'],
      ['Пункт управления', 'Нажмите на часы и батарею в правом верхнем углу или потяните вниз от правого верхнего края. Закрыть — «Готово», нажатие мимо панели или Escape.'],
      ['Навигация', '«Рабочий стол» слева вверху, клавиша Escape или свайп от левого края закрывают приложение. На Android та же кнопка работает как системная кнопка «Назад».'],
      ['Установка без магазина', 'Chrome и Edge: меню ⋮ → «Установить приложение» или «На главный экран». Safari на iPhone/iPad: «Поделиться» → «На экран „Домой“». После установки GalaxyOS Mobile откроется на весь экран.'],
      ['Демо-режим', 'Wi‑Fi, Bluetooth и «Не беспокоить» — декоративные переключатели. Яркость и громкость меняют только вид интерфейса. Заметки и настройки хранятся локально на устройстве.'],
      ['Версия для Android', 'Файл GalaxyOS-Mobile-26.12.apk устанавливает GalaxyOS Mobile как обычное приложение-лаунчер рядом с Android. Он не заменяет Android и не требует root или перепрошивки.']
    ];
    b.innerHTML = '<div class="tips">' + tips.map(function (t) { return '<div class="tip"><b>' + t[0] + '</b><p>' + t[1] + '</p></div>'; }).join('') + '</div>';
  }

  var APPS = {
    notes: {
      title: 'Заметки', icon: 'notes',
      render: function () { notesView = 'list'; noteEdit = null; renderNotes(); },
      back: function () {
        if (notesView === 'edit') { noteLeaveEditor(); notesView = 'list'; renderNotes(); return true; }
        return false;
      },
      cleanup: function () { noteLeaveEditor(); notesView = 'list'; }
    },
    calendar: { title: 'Календарь', icon: 'calendar', render: function (b) { renderCalendar(b); } },
    calculator: { title: 'Калькулятор', icon: 'calculator', render: function (b) { renderCalc(b); calcShow(); }, key: calcKeyHandler },
    clock: {
      title: 'Часы', icon: 'clock', render: function (b) { renderClock(b); },
      cleanup: function () { if (sw.run) { sw.acc = swElapsed(); sw.run = false; cancelAnimationFrame(sw.raf); } }
    },
    settings: { title: 'Настройки', icon: 'settings', render: function () { renderSettings(); } },
    about: { title: 'О системе', icon: 'about', render: function () { renderAbout(); } },
    tips: { title: 'Подсказки', icon: 'tips', render: function () { renderTips(); } }
  };
  var DOCK_APPS = ['notes', 'calendar', 'calculator', 'settings'];
  var GRID_APPS = ['clock', 'about', 'tips'];


  /* ── Запуск ──────────────────────────────────────────────────── */
  function renderHome() {
    function icon(id) {
      var a = APPS[id];
      return '<button class="appicon" type="button" data-app="' + id + '" aria-label="' + a.title + '">' +
        '<span class="ic" aria-hidden="true">' + G.icon(a.icon) + '</span>' +
        '<span class="lbl" aria-hidden="true">' + a.title + '</span></button>';
    }
    $('grid').innerHTML = GRID_APPS.map(icon).join('');
    $('dock').innerHTML = DOCK_APPS.map(icon).join('');
  }
  function onIconClick(e) {
    var btn = e.target.closest('.appicon');
    if (btn) openApp(btn.dataset.app);
  }
  $('grid').addEventListener('click', onIconClick);
  $('dock').addEventListener('click', onIconClick);
  $('w-clock').addEventListener('click', function () { openApp('clock'); });
  $('w-cal').addEventListener('click', function () { openApp('calendar'); });

  buildTiles();
  renderHome();
  renderMiniCal();
  applySettings();
  updateNet();
  updateBattery();
  updateTime();
  setInterval(function () { updateTime(); if (new Date().getSeconds() === 0) renderMiniCal(); }, 1000);

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('sw.js').catch(function () { /* офлайн-кэш необязателен */ });
  }
})();
