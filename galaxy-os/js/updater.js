/* Обновление ПО Galaxy OS: манифест update.json, окно «Обновление ПО»,
   загрузка пакета обновления с прогрессом, установка и перезагрузка. */
(function () {
  const G = window.Galaxy;
  const esc = G.esc;
  const icon = G.icon;
  const VER_KEY = 'galaxy-os-version-v1';
  const BASE_VERSION = '27.1';

  /* Запасной манифест: окно показывается, даже если update.json недоступен.
     Пакета на сервере нет (url пустой) — обновление 27.1 встроенное, ставится сразу. */
  const FALLBACK = {
    version: '27.1',
    released: '1 января 2027',
    size: 0,
    url: '',
    notes: [
      'Сворачивание окна «джинном» в иконку дока — как в macOS.',
      'Разворачивание из дока: обратная анимация и подпрыгивание иконки приложения.',
      'Плавная максимизация и возврат размера зелёной кнопкой.',
      'Версия системы — 27.1 (27-й год, 1-й месяц).',
      'Исправления интерфейса и локализации.'
    ]
  };

  function version() {
    try { return localStorage.getItem(VER_KEY) || BASE_VERSION; } catch (e) { return BASE_VERSION; }
  }
  function setVersion(v) {
    try { localStorage.setItem(VER_KEY, v); } catch (e) { /* приватный режим */ }
  }
  /* Сравнение версий вида «27.1»: >0 — a новее b. */
  function cmpVersion(a, b) {
    const pa = String(a || '').split('.').map((x) => parseInt(x, 10) || 0);
    const pb = String(b || '').split('.').map((x) => parseInt(x, 10) || 0);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
      const d = (pa[i] || 0) - (pb[i] || 0);
      if (d) return d;
    }
    return 0;
  }
  function fmtBytes(n) {
    if (n >= 1073741824) return (n / 1073741824).toFixed(1).replace('.', ',') + ' ГБ';
    if (n >= 1048576) return Math.round(n / 1048576) + ' МБ';
    return Math.max(0, Math.round(n / 1024)) + ' КБ';
  }
  function fmtSeconds(sec) {
    if (!isFinite(sec) || sec < 0) return '';
    if (sec < 60) return Math.max(1, Math.round(sec)) + ' с';
    const m = Math.floor(sec / 60), s = Math.round(sec % 60);
    return m + ' мин ' + (s < 10 ? '0' : '') + s + ' с';
  }

  const state = {
    status: 'idle', // idle | checking | available | downloading | ready | installing | uptodate | error
    manifest: null,
    got: 0,
    speed: 0,
    error: '',
    abort: null
  };
  let onState = null;

  function emit() { if (onState) onState(); }

  function normalize(m) {
    if (!m || typeof m !== 'object' || !m.version) return null;
    return {
      version: String(m.version),
      released: m.released || '',
      size: Math.max(0, Number(m.size) || 0),
      url: String(m.url || ''),
      notes: Array.isArray(m.notes) ? m.notes.map(String) : []
    };
  }

  /* Запрос манифеста: сначала update.json рядом с системой, иначе встроенный. */
  async function fetchManifest() {
    try {
      const res = await fetch('update.json?ts=' + Date.now(), { cache: 'no-store' });
      if (res.ok) {
        const m = normalize(await res.json());
        if (m) return m;
      }
    } catch (e) { /* нет сети — берём встроенный манифест */ }
    return normalize(FALLBACK);
  }

  function check(silent) {
    if (state.status === 'downloading' || state.status === 'ready' || state.status === 'installing') return Promise.resolve(state.manifest);
    if (!silent) { state.status = 'checking'; state.error = ''; emit(); }
    return fetchManifest().then((m) => {
      state.manifest = m;
      if (m && cmpVersion(m.version, version()) > 0) state.status = 'available';
      else state.status = 'uptodate';
      emit();
      return m;
    });
  }

  function autoCheck() {
    // Окно обновления само появляется на рабочем столе, если есть новая версия.
    fetchManifest().then((m) => {
      if (!m || cmpVersion(m.version, version()) <= 0) return;
      state.manifest = m;
      if (state.status !== 'downloading' && state.status !== 'ready' && state.status !== 'installing') state.status = 'available';
      G.openApp('update');
    });
  }

  function open() {
    G.openApp('update');
  }

  async function download() {
    const m = state.manifest;
    if (!m) return;
    if (state.status === 'downloading') return;
    state.error = '';
    if (!m.url) {
      // Пакета на сервере нет — обновление встроенное, сразу готово к установке.
      state.status = 'ready'; state.got = 0; state.speed = 0;
      emit();
      return;
    }
    state.status = 'downloading'; state.got = 0; state.speed = 0;
    state.abort = new AbortController();
    emit();
    let lastT = performance.now(), lastBytes = 0;
    try {
      const res = await fetch(m.url, { signal: state.abort.signal, cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const total = Number(res.headers.get('content-length')) || m.size;
      m.size = total || m.size;
      const reader = res.body.getReader();
      let first = true;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (first) {
          first = false;
          // Пакет начинается с сигнатуры GALUPD1; чужой файл не принимаем.
          const head = new TextDecoder().decode(value.slice(0, 7));
          if (head !== 'GALUPD1') throw new Error('bad package');
        }
        state.got += value.length;
        const now = performance.now();
        if (now - lastT >= 500) {
          const inst = (state.got - lastBytes) / 1048576 / ((now - lastT) / 1000);
          state.speed = state.speed ? state.speed * 0.6 + inst * 0.4 : inst;
          lastT = now; lastBytes = state.got;
          emit();
        }
      }
      if (state.got < 1) throw new Error('empty');
      state.status = 'ready';
      emit();
    } catch (err) {
      if (state.status === 'downloading') {
        state.status = 'error';
        state.error = err && err.message === 'bad package'
          ? 'Сервер вернул файл неизвестного формата.'
          : 'Не удалось скачать обновление. Проверьте подключение к интернету.';
        emit();
      }
    }
  }

  function cancel() {
    if (state.abort) { try { state.abort.abort(); } catch (e) {} }
    state.status = state.manifest && cmpVersion(state.manifest.version, version()) > 0 ? 'available' : 'idle';
    state.got = 0; state.speed = 0;
    emit();
  }

  function rebootNow() {
    const m = state.manifest;
    if (m) setVersion(m.version);
    state.status = 'installing';
    emit();
    // «Установка» и перезагрузка: перезагружаем страницу, загрузчик покажет новую версию.
    setTimeout(() => { window.location.reload(); }, 2600);
  }

  G.version = version;
  G.updater = {
    state,
    check,
    autoCheck,
    open,
    download,
    cancel,
    rebootNow,
    subscribe(fn) { onState = fn; return () => { if (onState === fn) onState = null; }; },
    total: function () { return (state.manifest && state.manifest.size) || 0; }
  };

  /* ---------- Приложение «Обновление ПО» ---------- */
  G.apps.update = {
    id: 'update', name: 'Обновление ПО', icon: 'about', w: 520, h: 560, dock: false, launchpad: false, single: true,
    menus: () => [
      { label: 'Окно', items: [{ label: 'Закрыть окно', key: '⌘W', run: 'close' }] }
    ],
    mount(ctx) {
      const root = ctx.root;
      root.classList.add('app', 'updater');
      let timer = null;

      function render() {
        const m = state.manifest;
        const cur = version();
        let html = '';

        if (state.status === 'idle' || state.status === 'checking') {
          html = '<div class="upd-head"><div class="upd-logo" aria-hidden="true">' + icon('galaxy') + '</div>' +
            '<div><div class="upd-title">Проверка обновлений…</div>' +
            '<div class="upd-sub">Galaxy OS связывается с сервером обновлений</div></div></div>' +
            '<div class="upd-bar indeterminate"><span></span></div>';
        } else if (state.status === 'available' && m) {
          html = '<div class="upd-head"><div class="upd-logo" aria-hidden="true">' + icon('galaxy') + '</div>' +
            '<div><div class="upd-kicker">Доступно обновление</div>' +
            '<div class="upd-title">Galaxy OS ' + esc(m.version) + '</div>' +
            '<div class="upd-sub">' + esc(m.size ? 'Вес: ' + fmtBytes(m.size) : 'Встроенное обновление') + (m.released ? ' · ' + esc(m.released) : '') + '</div></div></div>' +
            '<div class="upd-notes"><div class="upd-notes-h">Что нового</div><ul>' +
            (m.notes.length ? m.notes.map((n) => '<li>' + esc(n) + '</li>').join('') : '<li>Обновление системы.</li>') +
            '</ul></div>' +
            '<div class="upd-foot"><div class="upd-cur">Установлена версия ' + esc(cur) + '</div>' +
            '<div class="upd-btns"><button class="btn secondary" type="button" data-act="later">Позже</button>' +
            '<button class="btn" type="button" data-act="download">Обновить ОС</button></div></div>';
        } else if (state.status === 'downloading' && m) {
          const total = m.size || 1;
          const pct = Math.min(100, Math.floor((state.got / total) * 100));
          const left = state.speed > 0 ? (total - state.got) / 1048576 / state.speed : -1;
          html = '<div class="upd-head"><div class="upd-logo" aria-hidden="true">' + icon('galaxy') + '</div>' +
            '<div><div class="upd-title">Загрузка обновления Galaxy OS ' + esc(m.version) + '…</div>' +
            '<div class="upd-sub">' + esc(fmtBytes(state.got)) + ' из ' + esc(fmtBytes(total)) +
            (state.speed > 0 ? ' · ' + state.speed.toFixed(1).replace('.', ',') + ' МБ/с' : '') + '</div></div></div>' +
            '<div class="upd-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><span style="width:' + pct + '%"></span></div>' +
            '<div class="upd-pct">' + pct + ' %' + (left > 0 ? ' · осталось ' + esc(fmtSeconds(left)) : '') + '</div>' +
            '<div class="upd-foot"><div class="upd-cur">Не выключайте компьютер</div>' +
            '<div class="upd-btns"><button class="btn secondary" type="button" data-act="cancel">Отмена</button></div></div>';
        } else if (state.status === 'ready' && m) {
          html = '<div class="upd-head"><div class="upd-logo ok" aria-hidden="true">' + icon('galaxy') + '</div>' +
            '<div><div class="upd-title">Обновление загружено</div>' +
            '<div class="upd-sub">Galaxy OS ' + esc(m.version) + (m.size ? ' · ' + esc(fmtBytes(m.size)) : '') + '</div></div></div>' +
            '<div class="upd-notes"><div class="upd-notes-h">Готово к установке</div>' +
            '<p class="upd-p">Система установит обновление и автоматически перезагрузится. Сохранённые заметки и настройки останутся на месте.</p></div>' +
            '<div class="upd-foot"><div class="upd-cur">Установлена версия ' + esc(cur) + '</div>' +
            '<div class="upd-btns"><button class="btn secondary" type="button" data-act="later">Позже</button>' +
            '<button class="btn" type="button" data-act="install">Перезагрузить и установить</button></div></div>';
        } else if (state.status === 'installing') {
          html = '<div class="upd-head"><div class="upd-logo" aria-hidden="true">' + icon('galaxy') + '</div>' +
            '<div><div class="upd-title">Установка обновления…</div>' +
            '<div class="upd-sub">Не выключайте компьютер — система перезагрузится сама</div></div></div>' +
            '<div class="upd-bar indeterminate"><span></span></div>';
        } else if (state.status === 'uptodate') {
          html = '<div class="upd-head"><div class="upd-logo ok" aria-hidden="true">' + icon('galaxy') + '</div>' +
            '<div><div class="upd-title">Обновлений нет</div>' +
            '<div class="upd-sub">Установлена последняя версия Galaxy OS ' + esc(cur) + '.</div></div></div>' +
            '<div class="upd-foot"><div class="upd-cur"></div>' +
            '<div class="upd-btns"><button class="btn secondary" type="button" data-act="later">Закрыть</button>' +
            '<button class="btn" type="button" data-act="recheck">Проверить ещё раз</button></div></div>';
        } else if (state.status === 'error') {
          html = '<div class="upd-head"><div class="upd-logo err" aria-hidden="true">' + icon('galaxy') + '</div>' +
            '<div><div class="upd-title">Ошибка обновления</div>' +
            '<div class="upd-sub">' + esc(state.error || 'Не удалось загрузить обновление.') + '</div></div></div>' +
            '<div class="upd-foot"><div class="upd-cur"></div>' +
            '<div class="upd-btns"><button class="btn secondary" type="button" data-act="later">Закрыть</button>' +
            '<button class="btn" type="button" data-act="download">Повторить</button></div></div>';
        }
        root.innerHTML = html;
        root.querySelectorAll('[data-act]').forEach((b) => {
          b.addEventListener('click', () => {
            const act = b.getAttribute('data-act');
            if (act === 'later') ctx.win.close();
            else if (act === 'recheck') check(false);
            else if (act === 'download') download();
            else if (act === 'cancel') cancel();
            else if (act === 'install') rebootNow();
          });
        });
      }

      const off = G.updater.subscribe(render);
      ctx.onClose(() => { off(); if (timer) clearInterval(timer); });
      render();
      if (state.status === 'idle' || state.status === 'checking') check(false);
    }
  };
})();
