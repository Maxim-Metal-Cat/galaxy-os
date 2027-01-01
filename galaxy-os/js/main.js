/* Ядро Galaxy OS 27.1: рабочий стол, менеджер окон, док, строка меню,
   Launchpad, Пункт управления, загрузка, блокировка и выключение. */
(function () {
  const G = window.Galaxy;
  const icon = G.icon;
  const esc = G.esc;
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const PREF_KEY = 'galaxy-os-prefs-v1';
  const DEFAULT_PREFS = { theme: 'dark', accent: 'blue', wallpaper: 'galaxy', wifi: true, bluetooth: true, dnd: false, volume: 70, brightness: 100 };

  /* ---------- Настройки пользователя ---------- */
  function loadPrefs() {
    const raw = G.loadJSON(PREF_KEY, {}) || {};
    const p = Object.assign({}, DEFAULT_PREFS);
    if (raw.theme === 'dark' || raw.theme === 'light' || raw.theme === 'auto') p.theme = raw.theme;
    if (G.accents.some((a) => a.id === raw.accent)) p.accent = raw.accent;
    if (G.wallpapers.some((w) => w.id === raw.wallpaper)) p.wallpaper = raw.wallpaper;
    ['wifi', 'bluetooth', 'dnd'].forEach((k) => { if (typeof raw[k] === 'boolean') p[k] = raw[k]; });
    if (typeof raw.volume === 'number' && isFinite(raw.volume)) p.volume = clamp(Math.round(raw.volume), 0, 100);
    if (typeof raw.brightness === 'number' && isFinite(raw.brightness)) p.brightness = clamp(Math.round(raw.brightness), 20, 100);
    return p;
  }
  const prefs = loadPrefs();
  G.state = {
    theme: prefs.theme, accent: prefs.accent, wallpaper: prefs.wallpaper,
    wifi: prefs.wifi, bluetooth: prefs.bluetooth, dnd: prefs.dnd, volume: prefs.volume, brightness: prefs.brightness
  };
  function savePrefs() {
    G.saveJSON(PREF_KEY, {
      theme: G.state.theme, accent: G.state.accent, wallpaper: G.state.wallpaper, wifi: G.state.wifi,
      bluetooth: G.state.bluetooth, dnd: G.state.dnd, volume: G.state.volume, brightness: G.state.brightness
    });
  }

  /* Профиль из мастера настройки; до настройки — демо-пользователь «Галактика». */
  const sys = { fullName: 'Галактика', username: 'galaxy', hostname: 'galaxy-os', locale: 'ru-RU', password: '', hint: '', language: 'ru' };
  function syncProfile() {
    const u = G.setup ? G.setup.user() : null;
    if (u) Object.assign(sys, u);
    G.user = Object.assign({}, sys);
  }

  /* ---------- Элементы ---------- */
  const el = {
    boot: $('boot'), bootFill: $('boot-fill'), bootHint: $('boot-hint'), bootLogo: $('boot-logo'),
    lock: $('lock'), lockDate: $('lock-date'), lockTime: $('lock-time'), lockForm: $('lock-form'), lockPass: $('lock-pass'),
    lockName: $('lock-name'), lockAvatar: $('lock-avatar'), lockMsg: $('lock-msg'), lockHint: $('lock-hint'), setup: $('setup'),
    powerOff: $('power-off'), powerOffLogo: $('power-off-logo'), powerOn: $('power-on'),
    desktop: $('desktop'), wallpaper: $('wallpaper'),
    menubar: $('menubar'), galaxyBtn: $('galaxy-btn'), mbLogo: $('mb-logo'), appMenus: $('app-menus'),
    ccBtn: $('cc-btn'), wifiInd: $('wifi-indicator'), batteryIcon: $('battery-icon'),
    clockBtn: $('clock-btn'), mbDate: $('mb-date'), mbTime: $('mb-time'),
    workspace: $('workspace'), dock: $('dock'),
    launchpad: $('launchpad'), lpInput: $('lp-input'), lpGrid: $('lp-grid'), lpSearchIcon: $('lp-search-icon'),
    cc: $('control-center'), dropdown: $('dropdown'), ctxMenu: $('context-menu'), notifications: $('notifications')
  };

  /* ---------- Тема, акцент, обои, яркость ---------- */
  const darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function isDark() {
    return G.state.theme === 'dark' || (G.state.theme === 'auto' && !!(darkQuery && darkQuery.matches));
  }
  function applyTheme() {
    const dark = isDark();
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0b0a23' : '#e9e9f2');
  }
  function applyAccent() {
    const a = G.accents.find((x) => x.id === G.state.accent) || G.accents[0];
    document.documentElement.style.setProperty('--accent', a.color);
  }
  function applyWallpaper() {
    const w = G.wallpapers.find((x) => x.id === G.state.wallpaper) || G.wallpapers[0];
    el.wallpaper.style.backgroundImage = 'url("' + w.url + '")';
    // url() в CSS-переменной разрешается относительно style.css, поэтому даём абсолютный адрес
    document.documentElement.style.setProperty('--lock-wall', 'url("' + new URL(w.url, window.location.href).href + '")');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta && isDark()) meta.setAttribute('content', '#0b0a23');
  }
  function applyBrightness() {
    el.desktop.style.setProperty('--dim', String(Math.round((100 - G.state.brightness) / 100 * 65) / 100));
  }
  function updateChrome() {
    el.wifiInd.innerHTML = icon(G.state.wifi ? 'wifi' : 'wifiOff');
    el.wifiInd.setAttribute('title', G.state.wifi ? 'Wi-Fi включён' : 'Wi-Fi выключен');
    el.ccBtn.setAttribute('aria-label', 'Пункт управления' + (G.state.dnd ? ' (Не беспокоить)' : ''));
  }
  G.setPref = function (key, value) {
    if (!(key in DEFAULT_PREFS)) return;
    G.state[key] = value;
    if (key === 'theme') applyTheme();
    else if (key === 'accent') applyAccent();
    else if (key === 'wallpaper') applyWallpaper();
    else if (key === 'brightness') applyBrightness();
    else if (key === 'wifi' || key === 'dnd') updateChrome();
    savePrefs();
    // Слайдер в открытом Пункте управления не пересобираем, пока его тянут.
    if (!el.cc.classList.contains('hidden') && !el.cc.contains(document.activeElement)) renderCC();
  };
  if (darkQuery) {
    const onScheme = () => { if (G.state.theme === 'auto') { applyTheme(); renderMenus(); } };
    if (darkQuery.addEventListener) darkQuery.addEventListener('change', onScheme);
    else if (darkQuery.addListener) darkQuery.addListener(onScheme);
  }

  /* ---------- Уведомления ---------- */
  G.notify = function (title, text, iconId) {
    if (G.state.dnd) return;
    while (el.notifications.children.length >= 3) el.notifications.removeChild(el.notifications.firstChild);
    const t = document.createElement('div');
    t.className = 'toast';
    t.setAttribute('role', 'status');
    t.innerHTML = '<span class="toast-ico" aria-hidden="true">' + icon(iconId || 'galaxy') + '</span>' +
      '<div><div class="toast-title">' + esc(title) + '</div><div class="toast-text">' + esc(text) + '</div></div>';
    el.notifications.appendChild(t);
    setTimeout(() => {
      t.classList.add('leaving');
      setTimeout(() => { if (t.parentNode) t.parentNode.removeChild(t); }, 260);
    }, 4200);
  };

  /* ---------- Часы ---------- */
  function fmtTime(d) {
    try { return d.toLocaleTimeString(sys.locale, { hour: '2-digit', minute: '2-digit' }); }
    catch (e) { return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  }
  function fmtDate(d) {
    try { return d.toLocaleDateString(sys.locale, { weekday: 'short', day: 'numeric', month: 'short' }).replace('.', ''); }
    catch (e) { return d.getDate() + '.' + (d.getMonth() + 1); }
  }
  function fmtLongDate(d) {
    try { return d.toLocaleDateString(sys.locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
    catch (e) { return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  }
  function updateClock() {
    const d = new Date();
    el.mbTime.textContent = fmtTime(d);
    el.mbDate.textContent = fmtDate(d);
    el.mbDate.className = 'mb-date';
    el.lockTime.textContent = fmtTime(d);
    el.lockDate.textContent = fmtLongDate(d);
  }

  /* ---------- Загрузка, блокировка, выключение ---------- */
  let clockTimer = null;
  function startClock() {
    if (clockTimer) return;
    updateClock();
    clockTimer = setInterval(updateClock, 1000);
  }
  function setupOpen() { return !!(el.setup && !el.setup.classList.contains('hidden')); }
  function fillLock() {
    const s = G.setup ? G.setup.lock() : null;
    el.lockName.textContent = sys.fullName;
    el.lockAvatar.textContent = (sys.fullName.trim().charAt(0) || 'G').toUpperCase();
    el.lockPass.placeholder = s ? s.placeholder : 'Введите пароль';
    el.lockHint.textContent = !s ? '' : sys.password ? (sys.hint ? s.hintPrefix + sys.hint : s.prompt) : s.demo;
    el.lockMsg.textContent = '';
    el.lockForm.classList.remove('shake');
  }
  function showLock() {
    closeAllOverlays();
    fillLock();
    el.lock.classList.remove('hidden', 'leaving');
    el.lock.setAttribute('aria-hidden', 'false');
    el.lockPass.value = '';
    updateClock();
    setTimeout(() => { try { el.lockPass.focus({ preventScroll: true }); } catch (e) { el.lockPass.focus(); } }, 60);
  }
  function lockScreen() {
    if (!el.lock.classList.contains('hidden') || setupOpen()) return;
    showLock();
  }
  function unlockScreen() {
    if (el.lock.classList.contains('hidden')) return;
    el.lock.classList.add('leaving');
    el.lock.setAttribute('aria-hidden', 'true');
    const s = G.setup.lock();
    setTimeout(() => { el.lock.classList.add('hidden'); el.lock.classList.remove('leaving'); }, 460);
    setTimeout(() => { G.notify('Galaxy OS 27.1', s.welcome, 'galaxy'); }, 700);
    // Проверка обновлений после входа: окно «Обновление ПО» появляется само.
    setTimeout(() => { if (G.updater) G.updater.autoCheck(); }, 1800);
  }
  el.lockForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (sys.password && el.lockPass.value !== sys.password) {
      el.lockMsg.textContent = G.setup.lock().wrong;
      el.lockForm.classList.remove('shake');
      void el.lockForm.offsetWidth; // перезапуск анимации «дрожания» при повторной ошибке
      el.lockForm.classList.add('shake');
      el.lockPass.value = '';
      el.lockPass.focus();
      return;
    }
    el.lockPass.value = '';
    el.lockMsg.textContent = '';
    unlockScreen();
  });

  /* ---------- Мастер первоначальной настройки ---------- */
  function applySetupProfile(p) {
    syncProfile();
    if (!p) return;
    // setPref всегда, даже если значение совпало: во время мастера оформление менялось только как предпросмотр
    G.setPref('theme', p.appearance);
    G.setPref('accent', p.accent);
    G.setPref('wallpaper', p.wallpaper);
    updateClock();
  }
  function launchSetup(lockAfter) {
    if (!G.setup) return;
    closeAllOverlays();
    el.lock.classList.add('hidden');
    el.lock.classList.remove('leaving');
    G.setup.run({
      seed: lockAfter ? null : { appearance: G.state.theme, accent: G.state.accent, wallpaper: G.state.wallpaper },
      onDone: (p) => {
        applySetupProfile(p);
        if (lockAfter) showLock();
        else {
          G.notify('Galaxy OS 27.1', G.setup.lock().done, 'galaxy');
          setTimeout(() => { if (G.updater) G.updater.autoCheck(); }, 1800);
        }
      }
    });
  }
  G.openSetup = function () { launchSetup(false); };
  /* Живой предпросмотр оформления из мастера: меняет G.state без сохранения в prefs. */
  G.preview = function (p) {
    if (!p) return;
    if ((p.appearance === 'dark' || p.appearance === 'light' || p.appearance === 'auto') && G.state.theme !== p.appearance) {
      G.state.theme = p.appearance; applyTheme(); renderMenus();
    }
    if (p.accent && p.accent !== G.state.accent && G.accents.some((a) => a.id === p.accent)) { G.state.accent = p.accent; applyAccent(); }
    if (p.wallpaper && p.wallpaper !== G.state.wallpaper && G.wallpapers.some((w) => w.id === p.wallpaper)) { G.state.wallpaper = p.wallpaper; applyWallpaper(); }
  };
  function powerOff() {
    closeAllOverlays();
    windows.slice().forEach((w) => closeWindow(w));
    el.lock.classList.add('hidden');
    el.lock.classList.remove('leaving');
    el.powerOff.classList.remove('hidden');
    el.powerOff.setAttribute('aria-hidden', 'false');
    try { el.powerOn.focus(); } catch (e) {}
  }
  el.powerOn.addEventListener('click', () => { window.location.reload(); });

  function finishBoot() {
    el.boot.classList.add('leaving');
    el.desktop.classList.remove('hidden');
    setTimeout(() => {
      el.boot.classList.add('hidden');
      // Первое включение (профиль ещё не создан) — мастер настройки, иначе экран входа
      if (G.setup && !G.setup.isDone()) launchSetup(true);
      else showLock();
    }, 520);
  }
  function runBoot() {
    startClock();
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) { el.bootFill.style.width = '100%'; setTimeout(finishBoot, 150); return; }
    const hints = ['Загрузка…', 'Подготовка рабочего стола…', 'Почти готово…'];
    let p = 0, hintIdx = 0;
    const tick = setInterval(() => {
      p = Math.min(100, p + 5 + Math.random() * 9);
      el.bootFill.style.width = p + '%';
      const nextHint = Math.min(hints.length - 1, Math.floor(p / 34));
      if (nextHint !== hintIdx) { hintIdx = nextHint; el.bootHint.textContent = hints[hintIdx]; }
      if (p >= 100) { clearInterval(tick); el.bootHint.textContent = 'Готово'; setTimeout(finishBoot, 220); }
    }, 55);
  }

  /* ---------- Менеджер окон ---------- */
  const GLYPH = {
    close: '<svg viewBox="0 0 8 8" aria-hidden="true"><path d="M1.6 1.6l4.8 4.8M6.4 1.6L1.6 6.4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
    min: '<svg viewBox="0 0 8 8" aria-hidden="true"><path d="M1.5 4h5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
    max: '<svg viewBox="0 0 8 8" aria-hidden="true"><path d="M1.4 3.2h5.2L4 .9zM1.4 4.8h5.2L4 7.1z" fill="currentColor"/></svg>'
  };
  const windows = [];
  let activeWin = null, zTop = 20, winSeq = 0;

  function topmostVisible() {
    let best = null, bz = -1;
    windows.forEach((w) => {
      if (w.minimized) return;
      const z = parseInt(w.el.style.zIndex, 10) || 0;
      if (z > bz) { bz = z; best = w; }
    });
    return best;
  }
  function updateDocTitle() {
    document.title = activeWin ? activeWin.app.name + ' — Galaxy OS 27.1' : 'Galaxy OS 27.1';
  }
  function updateDock() {
    el.dock.querySelectorAll('[data-app]').forEach((b) => {
      const id = b.getAttribute('data-app');
      b.classList.toggle('running', windows.some((w) => w.appId === id));
    });
  }
  function focusWindow(win) {
    if (!win || win.minimized) return;
    if (activeWin !== win) {
      activeWin = win;
      windows.forEach((w) => w.el.classList.toggle('active', w === win));
      renderMenus();
      updateDocTitle();
    }
    win.el.style.zIndex = String(++zTop);
  }

  function closeWindow(win) {
    const idx = windows.indexOf(win);
    if (idx < 0) return;
    cancelWindowAnim(win);
    win.closeHandlers.forEach((fn) => { try { fn(); } catch (err) { console.error(err); } });
    win.el.remove();
    windows.splice(idx, 1);
    if (activeWin === win) {
      activeWin = null;
      const next = topmostVisible();
      if (next) focusWindow(next);
      else { renderMenus(); updateDocTitle(); }
    }
    updateDock();
  }
  /* ---------- Анимации окон в духе macOS: «джинн» в иконку дока и обратно ---------- */
  const reducedMotion = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const GENIE_FRAMES = 20, GENIE_SIDE_POINTS = 9;
  const GENIE_MS = 430, UNGENIE_MS = 400;

  function dockIconEl(win) {
    return win.appId ? el.dock.querySelector('.dock-item[data-app="' + win.appId + '"] .dock-icon') : null;
  }
  /* Куда «стекает» окно: иконка приложения в доке, а для окон без иконки — правый край дока. */
  function dockTargetRect(win) {
    const ws = el.workspace.getBoundingClientRect();
    const ic = dockIconEl(win);
    const r = ic ? ic.getBoundingClientRect() : el.dock.getBoundingClientRect();
    const size = Math.max(18, Math.min(r.width, r.height) * 0.38);
    const cx = ic ? r.left + r.width / 2 : r.right - r.height / 2;
    return { cx: cx - ws.left, cy: r.top + r.height / 2 - ws.top, w: size, h: size * 0.8 };
  }

  /* Кадр «джинна» в локальных координатах окна: u = 0 — окно как есть, u = 1 — сжато в точку у иконки.
     transform растягивает прямоугольник окна в рамку воронки, clip-path вырезает саму воронку. */
  function genieFrame(geo, target, u) {
    const centerX = geo.x + geo.w / 2, centerY = geo.y + geo.h / 2;
    const pullDown = Math.pow(u, 2.1), pullIn = Math.pow(u, 2.35), early = 1 - Math.pow(1 - u, 2);
    const topY = geo.y + (target.cy - target.h / 2 - geo.y) * pullDown;
    const botY = geo.y + geo.h + (target.cy + target.h / 2 - (geo.y + geo.h)) * early;
    const topHalf = geo.w / 2 + (target.w / 2 - geo.w / 2) * pullIn;
    const botHalf = geo.w / 2 + (target.w / 2 - geo.w / 2) * early;
    const cx = centerX + (target.cx - centerX) * Math.pow(u, 1.7);
    const cy = (topY + botY) / 2;
    const sx = Math.max(.002, (topHalf * 2) / geo.w), sy = Math.max(.002, (botY - topY) / geo.h);
    const tx = cx - centerX, ty = cy - centerY;
    const toLocal = (px, py) => (geo.w / 2 + (px - cx) / sx).toFixed(2) + 'px ' + (geo.h / 2 + (py - cy) / sy).toFixed(2) + 'px';
    const right = [], left = [];
    for (let i = 0; i < GENIE_SIDE_POINTS; i++) {
      const s = i / (GENIE_SIDE_POINTS - 1);
      const hw = botHalf + (topHalf - botHalf) * Math.pow(1 - s, 1.6);
      const y = topY + (botY - topY) * s;
      right.push(toLocal(cx + hw, y));
      left.push(toLocal(cx - hw, y));
    }
    return {
      transform: 'translate(' + tx.toFixed(2) + 'px, ' + ty.toFixed(2) + 'px) scale(' + sx.toFixed(4) + ', ' + sy.toFixed(4) + ')',
      clipPath: 'polygon(' + right.concat(left.reverse()).join(', ') + ')'
    };
  }

  function cancelWindowAnim(win) {
    if (!win.anim) return;
    try { win.anim.cancel(); } catch (e) { /* анимация уже завершена */ }
    win.anim = null;
    win.el.style.transformOrigin = '';
  }
  function bounceDockIcon(win) {
    const ic = dockIconEl(win);
    if (!ic || typeof ic.animate !== 'function') return;
    ic.animate([
      { transform: 'translateY(0)' },
      { transform: 'translateY(-16px) scale(1.12)', offset: .3 },
      { transform: 'translateY(0)', offset: .58 },
      { transform: 'translateY(-7px)', offset: .78 },
      { transform: 'translateY(0)' }
    ], { duration: 620, easing: 'ease-out' });
  }

  function minimizeWindow(win) {
    if (!win || win.minimized) return;
    cancelWindowAnim(win);
    win.minimized = true;
    win.el.classList.remove('active', 'opening');
    if (activeWin === win) {
      activeWin = null;
      const next = topmostVisible();
      if (next) focusWindow(next);
      else { renderMenus(); updateDocTitle(); }
    }
    const settle = () => {
      if (!win.minimized) return; // окно успели вернуть из дока
      win.anim = null;
      win.el.classList.remove('minimizing');
      win.el.classList.add('minimized');
    };
    if (reducedMotion() || typeof win.el.animate !== 'function') { settle(); return; }
    const ws = el.workspace.getBoundingClientRect(), r = win.el.getBoundingClientRect();
    const geo = { x: r.left - ws.left, y: r.top - ws.top, w: r.width, h: r.height };
    const target = dockTargetRect(win);
    const frames = [];
    for (let i = 0; i <= GENIE_FRAMES; i++) {
      const t = i / GENIE_FRAMES, f = genieFrame(geo, target, t);
      frames.push({ offset: t, transform: f.transform, clipPath: f.clipPath, opacity: t > .88 ? 1 - (t - .88) / .12 : 1 });
    }
    win.el.classList.add('minimizing');
    const anim = win.el.animate(frames, { duration: GENIE_MS, easing: 'linear', fill: 'forwards' });
    win.anim = anim;
    anim.onfinish = () => {
      if (win.anim !== anim) return;
      try { anim.cancel(); } catch (e) { /* уже снята */ }
      settle();
    };
  }
  function restoreWindow(win) {
    if (!win) return;
    const wasMinimized = win.minimized;
    cancelWindowAnim(win);
    win.minimized = false;
    win.el.classList.remove('minimized', 'minimizing', 'opening');
    focusWindow(win);
    if (!wasMinimized || reducedMotion() || typeof win.el.animate !== 'function') return;
    bounceDockIcon(win);
    const ws = el.workspace.getBoundingClientRect(), r = win.el.getBoundingClientRect();
    const geo = { x: r.left - ws.left, y: r.top - ws.top, w: r.width, h: r.height };
    const target = dockTargetRect(win);
    const frames = [];
    for (let i = 0; i <= GENIE_FRAMES; i++) {
      const a = i / GENIE_FRAMES;             // ход разворачивания
      const u = Math.pow(1 - a, 2.2);         // вылетает из дока быстро, оседает мягко
      const f = genieFrame(geo, target, u);
      frames.push({ offset: a, transform: f.transform, clipPath: f.clipPath, opacity: Math.min(1, a * 5) });
    }
    const anim = win.el.animate(frames, { duration: UNGENIE_MS, easing: 'linear' });
    win.anim = anim;
    anim.onfinish = () => { if (win.anim === anim) win.anim = null; };
  }
  /* Максимизация/возврат размера — FLIP: окно плавно перетекает из старого прямоугольника в новый. */
  function toggleMaximize(win) {
    if (!win || win.minimized) return;
    cancelWindowAnim(win);
    const before = win.el.getBoundingClientRect();
    const radiusBefore = getComputedStyle(win.el).borderRadius;
    win.el.classList.toggle('maximized');
    if (reducedMotion() || typeof win.el.animate !== 'function') return;
    const after = win.el.getBoundingClientRect();
    const radiusAfter = getComputedStyle(win.el).borderRadius;
    const dx = before.left - after.left, dy = before.top - after.top;
    const sx = before.width / after.width, sy = before.height / after.height;
    win.el.style.transformOrigin = '0 0';
    const anim = win.el.animate([
      {
        transform: 'translate(' + dx.toFixed(2) + 'px, ' + dy.toFixed(2) + 'px) scale(' + sx.toFixed(4) + ', ' + sy.toFixed(4) + ')',
        borderRadius: radiusBefore
      },
      { transform: 'translate(0px, 0px) scale(1, 1)', borderRadius: radiusAfter }
    ], { duration: 340, easing: 'cubic-bezier(.22, .61, .36, 1)' });
    win.anim = anim;
    anim.onfinish = () => { if (win.anim !== anim) return; win.anim = null; win.el.style.transformOrigin = ''; };
  }

  function createWindow(app, params) {
    const W = el.workspace.clientWidth || window.innerWidth;
    const H = el.workspace.clientHeight || (window.innerHeight - 30);
    const compact = W <= 760;
    const winEl = document.createElement('section');
    winEl.className = 'window opening';
    winEl.setAttribute('role', 'dialog');
    winEl.setAttribute('aria-label', app.name);
    winEl.innerHTML =
      '<div class="titlebar">' +
        '<div class="traffic">' +
          '<button class="tl close" type="button" aria-label="Закрыть" title="Закрыть">' + GLYPH.close + '</button>' +
          '<button class="tl min" type="button" aria-label="Свернуть" title="Свернуть">' + GLYPH.min + '</button>' +
          '<button class="tl max" type="button" aria-label="Развернуть" title="Развернуть">' + GLYPH.max + '</button>' +
        '</div>' +
        '<div class="window-title"></div>' +
      '</div>' +
      '<div class="window-body"></div>';
    const body = winEl.querySelector('.window-body');
    const titleEl = winEl.querySelector('.window-title');
    const titlebar = winEl.querySelector('.titlebar');
    titleEl.textContent = app.name;
    const root = document.createElement('div');
    body.appendChild(root);

    const w = Math.max(240, Math.min(app.w || 560, W - 12));
    const h = Math.max(200, Math.min(app.h || 440, H - 70));
    const c = windows.length % 6;
    const x = clamp(Math.round((W - w) / 2 + (c - 2) * 26), 6, Math.max(6, W - w - 6));
    const y = clamp(Math.round(Math.max(6, (H - h - 56) / 2) + c * 20), 6, Math.max(6, H - h - 66));
    winEl.style.left = x + 'px';
    winEl.style.top = y + 'px';
    winEl.style.width = w + 'px';
    winEl.style.height = h + 'px';

    const win = {
      id: 'win-' + (++winSeq), appId: app.id, app, el: winEl, root, titleEl,
      minimized: false, api: null, closeHandlers: [],
      isActive() { return activeWin === win && !win.minimized; },
      close() { closeWindow(win); },
      focus() { if (win.minimized) restoreWindow(win); else focusWindow(win); }
    };
    const ctx = {
      root, win, params: params || {},
      setTitle(t) {
        titleEl.textContent = t || app.name;
        winEl.setAttribute('aria-label', app.name + (t && t !== app.name ? ' — ' + t : ''));
      },
      onClose(fn) { if (typeof fn === 'function') win.closeHandlers.push(fn); }
    };

    el.workspace.appendChild(winEl);
    windows.push(win);
    if (compact) winEl.classList.add('maximized');
    try { app.mount(ctx); }
    catch (err) {
      console.error('Galaxy OS: ошибка запуска приложения ' + app.id, err);
      root.classList.add('app');
      root.textContent = 'Не удалось запустить приложение «' + app.name + '».';
    }
    setTimeout(() => winEl.classList.remove('opening'), 220);

    winEl.querySelector('.tl.close').addEventListener('click', (e) => { e.stopPropagation(); closeWindow(win); });
    winEl.querySelector('.tl.min').addEventListener('click', (e) => { e.stopPropagation(); minimizeWindow(win); });
    winEl.querySelector('.tl.max').addEventListener('click', (e) => { e.stopPropagation(); toggleMaximize(win); });
    winEl.addEventListener('pointerdown', () => focusWindow(win), true);

    let drag = null;
    titlebar.addEventListener('pointerdown', (e) => {
      if (e.button && e.button !== 0) return;
      if (e.target.closest('.tl')) return;
      if (winEl.classList.contains('maximized')) return;
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: parseFloat(winEl.style.left) || 0, oy: parseFloat(winEl.style.top) || 0, moved: false };
      try { titlebar.setPointerCapture(e.pointerId); } catch (err) { /* синтетические события */ }
    });
    titlebar.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 4) return;
      drag.moved = true;
      const WW = el.workspace.clientWidth, HH = el.workspace.clientHeight, ow = winEl.offsetWidth;
      winEl.style.left = clamp(drag.ox + dx, 72 - ow, Math.max(0, WW - 72)) + 'px';
      winEl.style.top = clamp(drag.oy + dy, 0, Math.max(0, HH - 38)) + 'px';
    });
    const endDrag = (e) => { if (drag && (e.pointerId === undefined || e.pointerId === drag.id)) drag = null; };
    titlebar.addEventListener('pointerup', endDrag);
    titlebar.addEventListener('pointercancel', endDrag);
    titlebar.addEventListener('dblclick', (e) => { if (!e.target.closest('.tl')) toggleMaximize(win); });

    focusWindow(win);
    updateDock();
    return win;
  }

  function openApp(id, params) {
    const app = G.apps[id];
    if (!app) return null;
    if (app.single) {
      const existing = windows.find((w) => w.appId === id);
      if (existing) {
        if (existing.minimized) restoreWindow(existing);
        else focusWindow(existing);
        return existing;
      }
    }
    return createWindow(app, params);
  }
  G.openApp = openApp;
  G.closeApp = function (id) {
    const w = windows.find((x) => x.appId === id);
    if (w) closeWindow(w);
  };

  /* ---------- Док ---------- */
  const DOCK_ORDER = ['finder', 'calendar', 'notes', 'calculator', 'terminal', 'textedit', 'settings', 'about'];
  function buildDock() {
    el.dock.innerHTML = '';
    const addItem = (opts) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'dock-item';
      if (opts.app) b.setAttribute('data-app', opts.app);
      b.setAttribute('aria-label', opts.label);
      b.title = opts.label;
      b.innerHTML = '<span class="dock-icon" aria-hidden="true">' + icon(opts.icon) + '</span>' +
        '<span class="dock-dot" aria-hidden="true"></span><span class="dock-tip" aria-hidden="true">' + esc(opts.label) + '</span>';
      b.addEventListener('click', opts.onClick);
      el.dock.appendChild(b);
    };
    const sep = () => { const s = document.createElement('span'); s.className = 'dock-sep'; s.setAttribute('aria-hidden', 'true'); el.dock.appendChild(s); };

    addItem({ icon: 'launchpad', label: 'Launchpad', onClick: () => toggleLaunchpad() });
    DOCK_ORDER.forEach((id) => {
      const app = G.apps[id];
      if (!app || !app.dock) return;
      addItem({
        app: id, icon: app.icon, label: app.name,
        onClick: () => {
          const w = windows.find((x) => x.appId === id);
          if (w) { if (w.minimized) restoreWindow(w); else focusWindow(w); }
          else openApp(id);
        }
      });
    });
    sep();
    addItem({ icon: 'trash', label: 'Корзина', onClick: () => G.notify('Корзина', 'Корзина пуста.', 'trash') });
  }

  /* ---------- Launchpad ---------- */
  const LP_ORDER = ['finder', 'calendar', 'notes', 'calculator', 'terminal', 'textedit', 'settings', 'about'];
  function lpApps() {
    return LP_ORDER.map((id) => G.apps[id]).filter((a) => a && a.launchpad !== false);
  }
  function renderLaunchpad(filter) {
    const q = (filter || '').trim().toLocaleLowerCase('ru-RU');
    const list = lpApps().filter((a) => !q || a.name.toLocaleLowerCase('ru-RU').indexOf(q) !== -1);
    el.lpGrid.innerHTML = '';
    if (!list.length) {
      const d = document.createElement('div');
      d.className = 'lp-empty';
      d.textContent = 'Ничего не найдено';
      el.lpGrid.appendChild(d);
      return;
    }
    list.forEach((app) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'lp-app';
      b.setAttribute('aria-label', app.name);
      b.innerHTML = '<span class="lp-icon" aria-hidden="true">' + icon(app.icon) + '</span><span class="lp-name">' + esc(app.name) + '</span>';
      b.addEventListener('click', () => { closeLaunchpad(); openApp(app.id); });
      el.lpGrid.appendChild(b);
    });
  }
  function openLaunchpad() {
    closeDropdown(); closeCC(); closeContextMenu();
    el.launchpad.classList.remove('hidden');
    el.lpInput.value = '';
    renderLaunchpad('');
    setTimeout(() => { try { el.lpInput.focus({ preventScroll: true }); } catch (e) { el.lpInput.focus(); } }, 40);
  }
  function closeLaunchpad() { el.launchpad.classList.add('hidden'); }
  function toggleLaunchpad() {
    if (el.launchpad.classList.contains('hidden')) openLaunchpad(); else closeLaunchpad();
  }
  el.launchpad.addEventListener('click', (e) => { if (e.target === el.launchpad) closeLaunchpad(); });
  el.lpInput.addEventListener('input', () => renderLaunchpad(el.lpInput.value));
  el.lpInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const first = el.lpGrid.querySelector('.lp-app');
      if (first) first.click();
    }
  });

  /* ---------- Пункт управления ---------- */
  function renderCC() {
    const dark = isDark();
    const tiles = [
      { key: 'wifi', on: G.state.wifi, icon: G.state.wifi ? 'wifi' : 'wifiOff', label: 'Wi-Fi', sub: G.state.wifi ? 'Включён' : 'Выключен' },
      { key: 'bluetooth', on: G.state.bluetooth, icon: 'bluetooth', label: 'Bluetooth', sub: G.state.bluetooth ? 'Включён' : 'Выключен' },
      { key: 'dnd', on: G.state.dnd, icon: 'moon', label: 'Не беспокоить', sub: G.state.dnd ? 'Включён' : 'Выключен' },
      { key: 'theme', on: dark, icon: dark ? 'moon' : 'sun', label: 'Тема', sub: dark ? 'Тёмная' : 'Светлая' }
    ];
    let html = '<div class="cc-grid">';
    tiles.forEach((t) => {
      html += '<button type="button" class="cc-tile' + (t.on ? ' on' : '') + '" data-tile="' + t.key + '" aria-pressed="' + (t.on ? 'true' : 'false') + '">' +
        '<span class="cc-ico" aria-hidden="true">' + icon(t.icon) + '</span>' +
        '<span class="cc-text"><span class="cc-label">' + esc(t.label) + '</span><span class="cc-sub">' + esc(t.sub) + '</span></span></button>';
    });
    html += '</div>';
    html += '<div class="cc-row">' + icon('brightness') + '<input type="range" min="20" max="100" step="1" value="' + G.state.brightness + '" data-slider="brightness" aria-label="Яркость"></div>';
    html += '<div class="cc-row">' + icon('volume') + '<input type="range" min="0" max="100" step="1" value="' + G.state.volume + '" data-slider="volume" aria-label="Громкость"></div>';
    html += '<div class="cc-section-title">Акцентный цвет</div><div class="cc-swatches">';
    G.accents.forEach((a) => {
      const sel = G.state.accent === a.id;
      html += '<button type="button" class="cc-swatch' + (sel ? ' selected' : '') + '" data-accent="' + a.id + '" style="--sw:' + a.color + '" aria-label="Акцент: ' + esc(a.name) + '" aria-pressed="' + (sel ? 'true' : 'false') + '"></button>';
    });
    html += '</div><div class="cc-section-title">Обои</div><div class="cc-walls">';
    G.wallpapers.forEach((w) => {
      const sel = G.state.wallpaper === w.id;
      html += '<button type="button" class="cc-wall' + (sel ? ' selected' : '') + '" data-wallpaper="' + w.id + '" style="background-image:url(&quot;' + w.url + '&quot;)" aria-label="Обои: ' + esc(w.name) + '" aria-pressed="' + (sel ? 'true' : 'false') + '"><span>' + esc(w.name) + '</span></button>';
    });
    html += '</div>';
    el.cc.innerHTML = html;

    el.cc.querySelectorAll('[data-tile]').forEach((b) => b.addEventListener('click', () => {
      const k = b.getAttribute('data-tile');
      if (k === 'theme') G.setPref('theme', isDark() ? 'light' : 'dark');
      else if (k === 'wifi') G.setPref('wifi', !G.state.wifi);
      else if (k === 'bluetooth') G.setPref('bluetooth', !G.state.bluetooth);
      else if (k === 'dnd') G.setPref('dnd', !G.state.dnd);
      renderCC();
    }));
    el.cc.querySelectorAll('[data-slider]').forEach((r) => {
      r.addEventListener('input', () => G.setPref(r.getAttribute('data-slider'), Number(r.value)));
    });
    el.cc.querySelectorAll('[data-accent]').forEach((b) => b.addEventListener('click', () => {
      G.setPref('accent', b.getAttribute('data-accent'));
      renderCC();
    }));
    el.cc.querySelectorAll('[data-wallpaper]').forEach((b) => b.addEventListener('click', () => {
      G.setPref('wallpaper', b.getAttribute('data-wallpaper'));
      renderCC();
    }));
  }
  function openCC() {
    closeDropdown(); closeContextMenu();
    renderCC();
    el.cc.classList.remove('hidden');
    el.ccBtn.setAttribute('aria-expanded', 'true');
    el.ccBtn.classList.add('open');
  }
  function closeCC() {
    if (el.cc.classList.contains('hidden')) return;
    el.cc.classList.add('hidden');
    el.ccBtn.setAttribute('aria-expanded', 'false');
    el.ccBtn.classList.remove('open');
  }
  function toggleCC() {
    if (el.cc.classList.contains('hidden')) openCC(); else closeCC();
  }

  /* ---------- Меню строки состояния ---------- */
  let openBtn = null;
  function closeDropdown() {
    if (el.dropdown.classList.contains('hidden') && !openBtn) return;
    el.dropdown.classList.add('hidden');
    el.dropdown.innerHTML = '';
    if (openBtn) {
      openBtn.classList.remove('open');
      openBtn.setAttribute('aria-expanded', 'false');
    }
    openBtn = null;
  }
  function runAction(run, win) {
    if (typeof run === 'function') return run({ win: win || null });
    if (run === 'close' && win) closeWindow(win);
    else if (run === 'minimize' && win) minimizeWindow(win);
    else if (run === 'maximize' && win) toggleMaximize(win);
    else if (run === 'new-window') openApp('finder');
  }
  function fillMenu(container, items, win, afterClick) {
    container.innerHTML = '';
    items.forEach((it) => {
      if (!it) return;
      if (it.sep) {
        const s = document.createElement('div');
        s.className = 'menu-sep';
        s.setAttribute('role', 'separator');
        container.appendChild(s);
        return;
      }
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'menu-item' + (it.accent ? ' menu-item-accent' : '');
      b.setAttribute('role', 'menuitem');
      if (it.disabled) b.disabled = true;
      const lab = document.createElement('span');
      lab.textContent = it.label;
      b.appendChild(lab);
      if (it.key) {
        const k = document.createElement('span');
        k.className = 'menu-key';
        k.textContent = it.key;
        b.appendChild(k);
      }
      b.addEventListener('click', () => {
        afterClick();
        if (it.disabled) return;
        try { runAction(it.run, win); } catch (err) { console.error('Galaxy OS: ошибка команды меню', err); }
      });
      container.appendChild(b);
    });
  }
  function toggleDropdown(btn, items, win) {
    if (openBtn === btn) { closeDropdown(); return; }
    closeDropdown();
    closeContextMenu();
    if (!el.cc.classList.contains('hidden')) closeCC();
    if (!el.launchpad.classList.contains('hidden')) closeLaunchpad();
    fillMenu(el.dropdown, items, win, closeDropdown);
    el.dropdown.classList.remove('hidden');
    const dw = el.dropdown.offsetWidth, dh = el.dropdown.offsetHeight;
    const r = btn.getBoundingClientRect();
    let left = (btn === el.clockBtn) ? r.right - dw : r.left;
    left = clamp(left, 6, Math.max(6, window.innerWidth - dw - 6));
    let top = r.bottom + 4;
    if (top + dh > window.innerHeight - 6) top = Math.max(6, r.top - dh - 4);
    el.dropdown.style.left = left + 'px';
    el.dropdown.style.top = top + 'px';
    openBtn = btn;
    btn.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
  }
  const UPDATE_VERSION = '27.1';
  function updateMenuItem() {
    const cur = G.version ? G.version() : UPDATE_VERSION;
    const available = cur !== UPDATE_VERSION;
    return {
      label: available ? 'Обновить до ' + UPDATE_VERSION + '…' : 'Обновление ПО…',
      accent: available,
      run: () => openApp('update')
    };
  }
  function galaxyMenu() {
    return [
      { label: 'Об этом Galaxy', run: () => openApp('about') },
      { sep: true },
      { label: 'Системные настройки…', run: () => openApp('settings') },
      { label: 'Launchpad', run: () => openLaunchpad() },
      { sep: true },
      { label: 'Заблокировать экран', key: '⌃⌥L', run: () => lockScreen() },
      { label: 'Выключить…', run: () => powerOff() },
      updateMenuItem(),
      { label: 'Перезагрузить…', run: () => window.location.reload() }
    ];
  }
  function renderMenus() {
    closeDropdown();
    el.appMenus.innerHTML = '';
    const app = activeWin ? activeWin.app : null;
    const addBtn = (label, items, appName) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mb-btn mb-menu' + (appName ? ' mb-appname' : '');
      b.setAttribute('aria-haspopup', 'true');
      b.setAttribute('aria-expanded', 'false');
      b.textContent = label;
      b.addEventListener('click', () => toggleDropdown(b, items, activeWin));
      el.appMenus.appendChild(b);
    };
    if (!app) {
      addBtn('Finder', [{ label: 'Новое окно Finder', run: () => openApp('finder') }], true);
      return;
    }
    const win = activeWin;
    addBtn(app.name, [
      { label: 'Закрыть окно', key: '⌘W', run: (m) => { if (m.win) closeWindow(m.win); } },
      { label: 'Свернуть', key: '⌘M', run: (m) => { if (m.win) minimizeWindow(m.win); } },
      { label: 'Развернуть', run: (m) => { if (m.win) toggleMaximize(m.win); } }
    ], true);
    let menus = [];
    try { menus = app.menus ? app.menus() : []; } catch (err) { console.error(err); }
    menus.forEach((m) => {
      if (!m || !m.label) return;
      addBtn(m.label, m.items || []);
    });
    void win;
  }

  /* ---------- Контекстное меню рабочего стола ---------- */
  function closeContextMenu() {
    if (el.ctxMenu.classList.contains('hidden')) return;
    el.ctxMenu.classList.add('hidden');
    el.ctxMenu.innerHTML = '';
  }
  function showContextMenu(x, y, items) {
    closeDropdown(); closeCC();
    fillMenu(el.ctxMenu, items, activeWin, closeContextMenu);
    el.ctxMenu.classList.remove('hidden');
    const w = el.ctxMenu.offsetWidth, h = el.ctxMenu.offsetHeight;
    el.ctxMenu.style.left = clamp(x, 4, Math.max(4, window.innerWidth - w - 4)) + 'px';
    el.ctxMenu.style.top = clamp(y, 4, Math.max(4, window.innerHeight - h - 4)) + 'px';
  }
  el.workspace.addEventListener('contextmenu', (e) => {
    if (e.target.closest('input, textarea, [contenteditable="true"], .te-area, .window, .dock, .menubar, .control-center, .dropdown')) return;
    e.preventDefault();
    showContextMenu(e.clientX, e.clientY, [
      { label: 'Новое окно Finder', run: () => openApp('finder') },
      { label: 'Launchpad', run: () => openLaunchpad() },
      { sep: true },
      { label: 'Изменить фон рабочего стола…', run: () => openApp('settings', { pane: 'appearance' }) },
      { label: 'Об этом Galaxy', run: () => openApp('about') }
    ]);
  });

  function closeAllOverlays() {
    closeDropdown();
    closeCC();
    closeContextMenu();
    closeLaunchpad();
  }

  /* ---------- Глобальные обработчики ---------- */
  document.addEventListener('pointerdown', (e) => {
    const t = e.target;
    if (!el.dropdown.classList.contains('hidden') && !el.dropdown.contains(t) && !(openBtn && openBtn.contains(t))) closeDropdown();
    if (!el.cc.classList.contains('hidden') && !el.cc.contains(t) && !el.ccBtn.contains(t)) closeCC();
    if (!el.ctxMenu.classList.contains('hidden') && !el.ctxMenu.contains(t)) closeContextMenu();
  }, true);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!el.ctxMenu.classList.contains('hidden')) { closeContextMenu(); return; }
      if (!el.dropdown.classList.contains('hidden')) { closeDropdown(); return; }
      if (!el.cc.classList.contains('hidden')) { closeCC(); return; }
      if (!el.launchpad.classList.contains('hidden')) { closeLaunchpad(); return; }
    }
    if (e.ctrlKey && e.altKey && !e.metaKey && (e.code === 'KeyL' || String(e.key).toLowerCase() === 'l')) {
      e.preventDefault();
      if (el.lock.classList.contains('hidden') && el.powerOff.classList.contains('hidden')) lockScreen();
    }
  });

  window.addEventListener('resize', () => {
    const W = el.workspace.clientWidth, H = el.workspace.clientHeight;
    windows.forEach((w) => {
      if (w.el.classList.contains('maximized')) return;
      const ow = w.el.offsetWidth;
      w.el.style.left = clamp(parseFloat(w.el.style.left) || 0, 72 - ow, Math.max(0, W - 72)) + 'px';
      w.el.style.top = clamp(parseFloat(w.el.style.top) || 0, 0, Math.max(0, H - 38)) + 'px';
    });
  });

  /* ---------- Запуск ---------- */
  function init() {
    syncProfile();
    el.bootLogo.innerHTML = icon('galaxy');
    el.mbLogo.innerHTML = icon('galaxy');
    el.ccBtn.innerHTML = icon('controlCenter');
    el.batteryIcon.innerHTML = icon('battery');
    el.lpSearchIcon.innerHTML = icon('search');
    el.powerOffLogo.innerHTML = icon('galaxy');
    applyTheme();
    applyAccent();
    applyWallpaper();
    applyBrightness();
    updateChrome();
    buildDock();
    renderMenus();
    updateDocTitle();
    updateClock();

    el.galaxyBtn.addEventListener('click', () => toggleDropdown(el.galaxyBtn, galaxyMenu(), null));
    el.ccBtn.addEventListener('click', toggleCC);
    el.clockBtn.addEventListener('click', () => {
      const d = new Date();
      toggleDropdown(el.clockBtn, [
        { label: fmtLongDate(d), disabled: true },
        { sep: true },
        { label: 'Открыть Календарь', run: () => openApp('calendar') },
        { label: 'Об этом Galaxy', run: () => openApp('about') },
        { sep: true },
        { label: 'Пункт управления', run: () => toggleCC() }
      ], null);
    });

    runBoot();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
