/* Мастер первоначальной настройки Galaxy OS 26.12.1 — «первое включение» в духе macOS:
   язык и регион, клавиатура, сеть, Galaxy ID, условия, учётная запись, оформление.
   Ответы хранятся в localStorage (ключ galaxy-os-setup-v1) и используются экраном
   блокировки, терминалом и часами. */
(function () {
  const G = window.Galaxy;
  const esc = G.esc;
  const KEY = 'galaxy-os-setup-v1';

  const DEFAULTS = {
    done: false, language: 'ru', country: '', locale: 'ru-RU', keyboard: 'ru', galaxyId: '',
    fullName: '', username: '', hostname: '', password: '', hint: '',
    appearance: 'dark', accent: 'blue', wallpaper: 'galaxy', completedAt: 0
  };
  const USER_RE = /^[a-z][a-z0-9._-]{1,19}$/;

  function load() {
    const raw = G.loadJSON(KEY, {}) || {};
    const p = Object.assign({}, DEFAULTS);
    Object.keys(DEFAULTS).forEach((k) => {
      if (raw[k] !== undefined && typeof raw[k] === typeof DEFAULTS[k]) p[k] = raw[k];
    });
    return p;
  }
  function sanitize(p) {
    const out = Object.assign({}, DEFAULTS);
    out.done = !!p.done;
    out.language = p.language === 'en' ? 'en' : 'ru';
    out.country = /^[A-Z]{2}$/.test(p.country || '') ? p.country : '';
    out.locale = /^[a-z]{2}-[A-Z]{2}$/.test(p.locale || '') ? p.locale : 'ru-RU';
    out.keyboard = /^[a-z]{2}$/.test(p.keyboard || '') ? p.keyboard : 'ru';
    out.galaxyId = String(p.galaxyId || '').slice(0, 120);
    out.fullName = String(p.fullName || '').trim().slice(0, 60);
    out.username = USER_RE.test(p.username || '') ? p.username : '';
    out.hostname = out.username ? out.username + '-galaxy' : 'galaxy-os';
    out.password = String(p.password || '').slice(0, 128);
    out.hint = String(p.hint || '').trim().slice(0, 80);
    out.appearance = ['dark', 'light', 'auto'].indexOf(p.appearance) >= 0 ? p.appearance : 'dark';
    out.accent = G.accents.some((a) => a.id === p.accent) ? p.accent : 'blue';
    out.wallpaper = G.wallpapers.some((w) => w.id === p.wallpaper) ? p.wallpaper : 'galaxy';
    out.completedAt = typeof p.completedAt === 'number' && isFinite(p.completedAt) ? p.completedAt : 0;
    return out;
  }
  function profile() { return sanitize(load()); }
  /* Данные для входа и приглашения: до настройки — демо-пользователь «Галактика». */
  function user() {
    const p = profile();
    return {
      fullName: p.fullName || 'Галактика', username: p.username || 'galaxy', hostname: p.hostname || 'galaxy-os',
      password: p.password, hint: p.hint, language: p.language, locale: p.locale
    };
  }
  /* Строки экрана блокировки и уведомлений на языке профиля. */
  function lockStrings() {
    const en = load().language === 'en';
    return {
      wrong: en ? 'Incorrect password. Try again.' : 'Неверный пароль. Попробуйте ещё раз.',
      placeholder: en ? 'Enter password' : 'Введите пароль',
      prompt: en ? 'Enter your account password' : 'Введите пароль учётной записи',
      hintPrefix: en ? 'Hint: ' : 'Подсказка: ',
      demo: en ? 'Demo: no password is required — click “Log In” or press Enter' : 'Демо-режим: пароль не требуется — нажмите «Войти» или Enter',
      welcome: en ? 'Welcome! Click the Galaxy icon at the top left to open the menu.' : 'Добро пожаловать! Нажмите на значок Galaxy слева сверху, чтобы открыть меню.',
      done: en ? 'Setup is complete. Your changes are applied.' : 'Настройка завершена. Изменения применены.'
    };
  }
  G.setup = {
    KEY, DEFAULTS, profile, user, lock: lockStrings,
    isDone() { return load().done === true; },
    save(p) { const clean = sanitize(p); G.saveJSON(KEY, clean); return clean; },
    reset() { try { localStorage.removeItem(KEY); } catch (e) {} },
    run: null
  };

  /* ---------- Строки мастера ---------- */
  const COUNTRIES = [
    { code: 'RU', locale: 'ru-RU', ru: 'Россия', en: 'Russia' },
    { code: 'BY', locale: 'be-BY', ru: 'Беларусь', en: 'Belarus' },
    { code: 'KZ', locale: 'ru-KZ', ru: 'Казахстан', en: 'Kazakhstan' },
    { code: 'UA', locale: 'uk-UA', ru: 'Украина', en: 'Ukraine' },
    { code: 'US', locale: 'en-US', ru: 'США', en: 'United States' },
    { code: 'GB', locale: 'en-GB', ru: 'Великобритания', en: 'United Kingdom' },
    { code: 'DE', locale: 'de-DE', ru: 'Германия', en: 'Germany' },
    { code: 'FR', locale: 'fr-FR', ru: 'Франция', en: 'France' },
    { code: 'ES', locale: 'es-ES', ru: 'Испания', en: 'Spain' },
    { code: 'TR', locale: 'tr-TR', ru: 'Турция', en: 'Turkey' },
    { code: 'JP', locale: 'ja-JP', ru: 'Япония', en: 'Japan' },
    { code: 'CN', locale: 'zh-CN', ru: 'Китай', en: 'China' }
  ];
  const LANGUAGES = [{ id: 'ru', name: 'Русский' }, { id: 'en', name: 'English' }];
  const KEYBOARDS = ['ru', 'en', 'de', 'fr', 'es'];

  const TERMS_RU = [
    'Условия использования Galaxy OS 26.12.1 (демонстрационный текст)',
    '',
    '1. Galaxy OS 26.12.1 — интерактивная демонстрация рабочего стола в духе macOS, собранная как веб-приложение и загрузочный образ.',
    '2. Образ не записывает данные на диск: все настройки, файлы и заметки существуют только до перезагрузки.',
    '3. Программа предоставляется «как есть», без каких-либо гарантий.',
    '4. Пароль из мастера настройки хранится в браузере в открытом виде и нужен только для демонстрации экрана блокировки — не используйте настоящий пароль.',
    '5. Galaxy OS не связана с Apple и не использует её код; macOS — товарный знак Apple Inc.',
    '6. Продолжая, вы соглашаетесь с этими условиями.'
  ].join('\n');
  const TERMS_EN = [
    'Galaxy OS 26.12.1 Terms of Use (demo text)',
    '',
    '1. Galaxy OS 26.12.1 is an interactive macOS-style desktop demo, built as a web app and a bootable image.',
    '2. The image writes nothing to disk: all settings, files and notes last only until reboot.',
    '3. The software is provided "as is", without warranty of any kind.',
    '4. The password from the setup assistant is stored in the browser as plain text and only demonstrates the lock screen — do not use a real password.',
    '5. Galaxy OS is not affiliated with Apple and uses none of its code; macOS is a trademark of Apple Inc.',
    '6. By continuing you agree to these terms.'
  ].join('\n');

  const T = {
    ru: {
      back: 'Назад', next: 'Продолжить', start: 'Начать',
      welcomeTitle: 'Добро пожаловать в Galaxy OS',
      welcomeSub: 'Версия 26.12.1 · 26 год, 12 месяц',
      welcomeText: 'Давайте всё настроим: язык, регион, учётную запись и внешний вид. Это займёт пару минут.',
      demoNote: 'Демо-образ: настройки сохраняются до перезагрузки компьютера.',
      langTitle: 'Выберите язык', langSub: 'На этом языке будет работать мастер настройки и системные часы.',
      countryTitle: 'Страна или регион', countrySub: 'Нужно для формата даты и времени.',
      kbTitle: 'Раскладка клавиатуры', kbSub: 'Основная раскладка вашей клавиатуры.',
      kbNames: { ru: 'Русская — английская', en: 'Английская', de: 'Немецкая', fr: 'Французская', es: 'Испанская' },
      wifiTitle: 'Подключение к сети Wi-Fi',
      wifiNone: 'Сети не найдены',
      wifiNote: 'Wi-Fi в этом образе недоступен. Проводное подключение (Ethernet) в VMware/VirtualBox включается автоматически по DHCP — добавьте сетевой адаптер в настройках виртуальной машины. Можно продолжить настройку без сети.',
      wifiNext: 'Продолжить без сети',
      privTitle: 'Конфиденциальность и данные',
      privItems: [
        'Galaxy OS 26.12.1 — демонстрационный образ: он работает полностью локально и ничего не отправляет в интернет.',
        'Всё, что вы вводите в мастере настройки (имя, пароль, подсказка), сохраняется только в памяти браузера на этом компьютере и исчезает после перезагрузки.',
        'Диагностика и аналитика не собираются и никуда не передаются.',
        'Пароль нужен только для демонстрации экрана блокировки и не защищает реальные данные.'
      ],
      idTitle: 'Вход в Galaxy ID', idSub: 'Galaxy ID — единая учётная запись для сервисов Galaxy.',
      idEmail: 'Galaxy ID (эл. почта)', idPass: 'Пароль', idEmailPh: 'name@example.com',
      idNote: 'Демо: в образе нет сети, поэтому Galaxy ID не проверяется и не создаётся — он сохранится только в профиле этой сессии.',
      idSkip: 'Настроить позже', idErrEmail: 'Проверьте адрес: нужен вид name@example.com.',
      termsTitle: 'Условия использования', termsText: TERMS_RU,
      termsCheck: 'Я принимаю условия использования', termsAccept: 'Принять',
      accTitle: 'Создание учётной записи', accSub: 'Это имя будет отображаться на экране входа.',
      fName: 'Имя и фамилия', fUser: 'Имя учётной записи', fPass: 'Пароль', fPass2: 'Подтвердите пароль',
      fHint: 'Подсказка для пароля (необязательно)', fHintPh: 'например: кличка питомца',
      userHint: 'Латинские буквы, цифры, точка и дефис; от 2 до 20 символов, первый — буква.',
      errName: 'Введите имя.', errUser: 'Нужно от 2 до 20 символов: латинские буквы, цифры, точка или дефис, первый — буква.',
      errPass: 'Пароль должен быть не короче 4 символов.', errPass2: 'Пароли не совпадают.',
      lookTitle: 'Выберите оформление', lookSub: 'Это можно изменить позже в Настройках.',
      lookLight: 'Светлое', lookDark: 'Тёмное', lookAuto: 'Авто', accentLabel: 'Акцентный цвет', wallLabel: 'Обои',
      finTitle: 'Начинаем работу', finSub: 'Настраиваем Galaxy OS под вас…',
      finTasks: ['Создаём учётную запись {name}', 'Применяем оформление', 'Готовим рабочий стол']
    },
    en: {
      back: 'Back', next: 'Continue', start: 'Get Started',
      welcomeTitle: 'Welcome to Galaxy OS',
      welcomeSub: 'Version 26.12.1 · year 26, month 12',
      welcomeText: 'Let’s set everything up: language, region, your account and the look. It takes a couple of minutes.',
      demoNote: 'Demo image: settings last until the computer is rebooted.',
      langTitle: 'Choose your language', langSub: 'The setup assistant and the system clock will use it.',
      countryTitle: 'Country or region', countrySub: 'Used for date and time formats.',
      kbTitle: 'Keyboard layout', kbSub: 'The primary layout of your keyboard.',
      kbNames: { ru: 'Russian — English', en: 'English', de: 'German', fr: 'French', es: 'Spanish' },
      wifiTitle: 'Wi-Fi network',
      wifiNone: 'No networks found',
      wifiNote: 'Wi-Fi is not available in this image. Wired Ethernet (VMware/VirtualBox NAT) connects automatically via DHCP — add a network adapter in the virtual machine settings. You can continue setup without a network.',
      wifiNext: 'Continue Without Network',
      privTitle: 'Privacy & Data',
      privItems: [
        'Galaxy OS 26.12.1 is a demo image: it runs fully locally and sends nothing to the internet.',
        'Everything you enter in the setup assistant (name, password, hint) is kept only in this computer’s browser memory and is gone after reboot.',
        'No diagnostics or analytics are collected or shared.',
        'The password only demonstrates the lock screen and does not protect any real data.'
      ],
      idTitle: 'Sign in with Galaxy ID', idSub: 'Galaxy ID is one account for Galaxy services.',
      idEmail: 'Galaxy ID (email)', idPass: 'Password', idEmailPh: 'name@example.com',
      idNote: 'Demo: the image has no network, so Galaxy ID is not verified or created — the value is kept only in this session’s profile.',
      idSkip: 'Set Up Later', idErrEmail: 'Check the address: it should look like name@example.com.',
      termsTitle: 'Terms and Conditions', termsText: TERMS_EN,
      termsCheck: 'I accept the Terms of Use', termsAccept: 'Agree',
      accTitle: 'Create a Computer Account', accSub: 'This name appears on the login screen.',
      fName: 'Full name', fUser: 'Account name', fPass: 'Password', fPass2: 'Verify password',
      fHint: 'Password hint (optional)', fHintPh: 'e.g. your pet’s name',
      userHint: 'Latin letters, digits, dots and hyphens; 2 to 20 characters, starting with a letter.',
      errName: 'Enter a name.', errUser: 'Use 2 to 20 characters: Latin letters, digits, dots or hyphens, starting with a letter.',
      errPass: 'The password must be at least 4 characters.', errPass2: 'The passwords do not match.',
      lookTitle: 'Choose Your Look', lookSub: 'You can change this later in Settings.',
      lookLight: 'Light', lookDark: 'Dark', lookAuto: 'Auto', accentLabel: 'Accent colour', wallLabel: 'Wallpaper',
      finTitle: 'Setting Up', finSub: 'Getting Galaxy OS ready for you…',
      finTasks: ['Creating the account {name}', 'Applying the look', 'Preparing the desktop']
    }
  };

  /* ---------- Каркас мастера ---------- */
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const ACCENT_EN = { blue: 'Blue', purple: 'Purple', pink: 'Pink', orange: 'Orange', green: 'Green', graphite: 'Graphite' };
  const WALL_EN = { galaxy: 'Galaxy', aurora: 'Aurora', sunset: 'Sunset', midnight: 'Midnight', graphite: 'Graphite' };
  let root = null, d = null, steps = [], idx = 0, lang = 'ru', busy = false, onFinish = null, runToken = 0;

  const t = (k) => (T[lang][k] !== undefined ? T[lang][k] : T.ru[k]);
  const cl = (it) => (lang === 'en' ? it.en : it.ru);
  const accentName = (a) => (lang === 'en' ? ACCENT_EN[a.id] || a.name : a.name);
  const wallName = (w) => (lang === 'en' ? WALL_EN[w.id] || w.name : w.name);

  function foot(o) {
    o = o || {};
    let h = '';
    if (o.back) h += '<button type="button" class="su-btn su-back" data-act="back">' + esc(t('back')) + '</button>';
    if (o.ghost) h += '<button type="button" class="su-btn su-ghost" data-act="ghost">' + esc(o.ghost) + '</button>';
    h += '<span class="su-grow"></span>';
    if (o.next) h += '<button type="button" class="su-btn su-primary" data-act="next"' + (o.disabled ? ' disabled' : '') + '>' + esc(o.next) + '</button>';
    return h;
  }
  function head(title, sub) {
    return '<div class="su-title">' + esc(title) + '</div>' + (sub ? '<div class="su-sub">' + esc(sub) + '</div>' : '');
  }
  function opts(items, selected) {
    return '<div class="su-list" role="radiogroup">' + items.map((it) =>
      '<button type="button" class="su-opt' + (it.id === selected ? ' selected' : '') + '" role="radio" aria-checked="' + (it.id === selected) + '" data-choice="' + esc(it.id) + '">' +
      '<span class="su-radio" aria-hidden="true"></span><span>' + esc(it.label) + '</span></button>').join('') + '</div>';
  }
  /* Выбор в списке: переключает .selected на месте (без перерисовки и сброса прокрутки). */
  function pick(onPick) {
    const list = Array.prototype.slice.call(root.querySelectorAll('[data-choice]'));
    list.forEach((b) => b.addEventListener('click', (ev) => {
      list.forEach((x) => {
        const on = x === b;
        x.classList.toggle('selected', on);
        x.setAttribute('aria-checked', String(on));
      });
      onPick(b.dataset.choice);
      // выбор с клавиатуры (Enter/Пробел, detail === 0) — переводим фокус на «Продолжить»
      if (ev.detail === 0) {
        const nx = root.querySelector('[data-act="next"]');
        if (nx && !nx.disabled) nx.focus({ preventScroll: true });
      }
    }));
  }
  const val = (sel) => { const el = root.querySelector(sel); return el ? el.value : ''; };
  function enableNext(on) { const nx = root.querySelector('[data-act="next"]'); if (nx) nx.disabled = !on; }
  function preview() { if (G.preview) G.preview({ appearance: d.appearance, accent: d.accent, wallpaper: d.wallpaper }); }
  function fieldErr(sel, msg) {
    const el = root.querySelector(sel);
    if (el) { el.setAttribute('aria-invalid', 'true'); el.focus({ preventScroll: true }); }
    const err = root.querySelector('.su-err');
    if (err) err.textContent = msg;
  }

  function paint() {
    const st = steps[idx];
    root.innerHTML = '<div class="setup-card">' +
      '<div class="setup-progress"><span style="width:' + Math.round((idx + 1) / steps.length * 100) + '%"></span></div>' +
      '<div class="setup-body">' + st.render() + '</div>' +
      '<div class="setup-foot">' + (st.foot ? st.foot() : '') + '</div></div>';
    const body = root.querySelector('.setup-body');
    if (body) body.scrollTop = 0;
    if (st.bind) st.bind();
    // Клавиатура без мыши: после смены шага Enter должен нажимать «Продолжить»
    const f = root.querySelector('[data-autofocus]') || root.querySelector('.su-primary:not(:disabled)');
    if (f) f.focus({ preventScroll: true });
    if (st.enter) st.enter();
  }
  function go(delta) {
    if (busy) return;
    const n = clamp(idx + delta, 0, steps.length - 1);
    if (n === idx) return;
    idx = n;
    paint();
  }
  function advance() {
    const st = steps[idx];
    if (!st.next || st.next() !== false) go(1);
  }
  function wire() {
    root.addEventListener('click', (e) => {
      const b = e.target.closest ? e.target.closest('[data-act]') : null;
      if (!b || b.disabled || busy) return;
      const st = steps[idx], act = b.dataset.act;
      if (act === 'back') go(-1);
      else if (act === 'next') advance();
      else if (act === 'ghost' && st.ghost) st.ghost();
    });
    root.addEventListener('keydown', (e) => {
      const el = e.target;
      if (e.key === 'Enter' && el && el.tagName === 'INPUT' && el.type !== 'checkbox') { e.preventDefault(); advance(); }
      else if (e.key === 'Enter' && el && !el.closest('button, input, select, textarea, a')) {
        const nx = root.querySelector('[data-act="next"]');
        if (nx && !nx.disabled) { e.preventDefault(); advance(); }
      }
    });
    // Tab не должен уходить из мастера на рабочий стол под ним (у kiosk-окна нет мыши — навигация только с клавиатуры)
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab' || root.classList.contains('hidden') || root.classList.contains('leaving')) return;
      const f = Array.prototype.slice.call(root.querySelectorAll('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])'))
        .filter((x) => x.getClientRects().length > 0);
      if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (i < 0) { e.preventDefault(); (e.shiftKey ? f[f.length - 1] : f[0]).focus(); }
      else if (e.shiftKey && i === 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    });
    root.addEventListener('input', (e) => {
      const el = e.target;
      if (el && el.getAttribute && el.getAttribute('aria-invalid') === 'true') {
        el.removeAttribute('aria-invalid');
        const err = root.querySelector('.su-err');
        if (err) err.textContent = '';
      }
    });
  }

  /* ---------- Шаги ---------- */
  const stWelcome = {
    id: 'welcome',
    render() {
      return '<div class="su-center">' +
        '<div class="su-logo" aria-hidden="true">' + G.icon('galaxy') + '</div>' +
        '<div class="su-hello">' + esc(t('welcomeTitle')) + '</div>' +
        '<div class="su-hello-sub">' + esc(t('welcomeSub')) + '</div>' +
        '<p class="su-text">' + esc(t('welcomeText')) + '</p>' +
        '<p class="su-note">' + esc(t('demoNote')) + '</p></div>';
    },
    foot() { return foot({ next: t('start') }); }
  };

  const stLanguage = {
    id: 'language',
    render() { return head(t('langTitle'), t('langSub')) + opts(LANGUAGES.map((l) => ({ id: l.id, label: l.name })), lang); },
    foot() { return foot({ back: true, next: t('next') }); },
    bind() {
      pick((v) => { d.language = v; lang = v; paint(); });
    }
  };

  const stCountry = {
    id: 'country',
    render() { return head(t('countryTitle'), t('countrySub')) + opts(COUNTRIES.map((c) => ({ id: c.code, label: cl(c) })), d.country); },
    foot() { return foot({ back: true, next: t('next'), disabled: !d.country }); },
    bind() {
      pick((v) => {
        d.country = v;
        const c = COUNTRIES.find((x) => x.code === v);
        if (c) d.locale = c.locale;
        enableNext(true);
      });
    },
    next() { return !!d.country; }
  };

  const stKeyboard = {
    id: 'keyboard',
    render() { return head(t('kbTitle'), t('kbSub')) + opts(KEYBOARDS.map((k) => ({ id: k, label: t('kbNames')[k] })), d.keyboard); },
    foot() { return foot({ back: true, next: t('next') }); },
    bind() { pick((v) => { d.keyboard = v; }); }
  };

  const stWifi = {
    id: 'wifi',
    render() {
      return head(t('wifiTitle')) +
        '<div class="su-empty">' + G.icon('wifi') + '<strong>' + esc(t('wifiNone')) + '</strong></div>' +
        '<p class="su-note">' + esc(t('wifiNote')) + '</p>';
    },
    foot() { return foot({ back: true, next: t('wifiNext') }); }
  };

  const stPrivacy = {
    id: 'privacy',
    render() {
      return head(t('privTitle')) + t('privItems').map((p) => '<p class="su-p">' + esc(p) + '</p>').join('');
    },
    foot() { return foot({ back: true, next: t('next') }); }
  };

  const stGalaxyId = {
    id: 'galaxyid',
    render() {
      return head(t('idTitle'), t('idSub')) +
        '<label class="su-field"><span class="su-label">' + esc(t('idEmail')) + '</span>' +
        '<input class="su-input" id="su-id-email" type="email" inputmode="email" autocomplete="off" spellcheck="false" data-autofocus placeholder="' + esc(t('idEmailPh')) + '" value="' + esc(d.galaxyId) + '"></label>' +
        '<label class="su-field"><span class="su-label">' + esc(t('idPass')) + '</span>' +
        '<input class="su-input" id="su-id-pass" type="password" autocomplete="off"></label>' +
        '<div class="su-err" role="alert"></div>' +
        '<p class="su-note">' + esc(t('idNote')) + '</p>';
    },
    foot() { return foot({ back: true, ghost: t('idSkip'), next: t('next') }); },
    next() {
      const email = val('#su-id-email').trim();
      if (!email) { d.galaxyId = ''; return true; }
      if (!EMAIL_RE.test(email) || email.length > 120) { fieldErr('#su-id-email', t('idErrEmail')); return false; }
      d.galaxyId = email;
      return true;
    },
    ghost() { d.galaxyId = ''; go(1); }
  };

  const stTerms = {
    id: 'terms',
    render() {
      return head(t('termsTitle')) +
        '<div class="su-terms" tabindex="0">' + esc(t('termsText')) + '</div>' +
        '<label class="su-check"><input type="checkbox" id="su-terms-ok"><span>' + esc(t('termsCheck')) + '</span></label>';
    },
    foot() { return foot({ back: true, next: t('termsAccept'), disabled: true }); },
    bind() {
      const cb = root.querySelector('#su-terms-ok');
      if (cb) cb.addEventListener('change', () => enableNext(cb.checked));
    },
    next() {
      const cb = root.querySelector('#su-terms-ok');
      return !!(cb && cb.checked);
    }
  };

  const stAccount = {
    id: 'account',
    render() {
      const inp = (id, label, type, extra, hint) =>
        '<label class="su-field"><span class="su-label">' + esc(label) + '</span>' +
        '<input class="su-input" id="' + id + '" type="' + type + '" autocomplete="off" spellcheck="false" ' + extra + '>' +
        (hint ? '<span class="su-hint">' + esc(hint) + '</span>' : '') + '</label>';
      return head(t('accTitle'), t('accSub')) +
        inp('su-acc-name', t('fName'), 'text', 'data-autofocus maxlength="60" value="' + esc(d.fullName) + '"') +
        inp('su-acc-user', t('fUser'), 'text', 'maxlength="20" autocapitalize="none" value="' + esc(d.username) + '"', t('userHint')) +
        inp('su-acc-pass', t('fPass'), 'password', 'maxlength="128"') +
        inp('su-acc-pass2', t('fPass2'), 'password', 'maxlength="128"') +
        inp('su-acc-hint', t('fHint'), 'text', 'maxlength="80" placeholder="' + esc(t('fHintPh')) + '" value="' + esc(d.hint) + '"') +
        '<div class="su-err" role="alert"></div>';
    },
    foot() { return foot({ back: true, next: t('next') }); },
    next() {
      const name = val('#su-acc-name').trim().replace(/\s+/g, ' ');
      const user = val('#su-acc-user').trim().toLowerCase();
      const p1 = val('#su-acc-pass'), p2 = val('#su-acc-pass2');
      const err = root.querySelector('.su-err');
      if (err) err.textContent = '';
      const bad = (sel, msg) => { fieldErr(sel, msg); return false; };
      if (!name) return bad('#su-acc-name', t('errName'));
      if (!USER_RE.test(user)) return bad('#su-acc-user', t('errUser'));
      if (p1.length < 4) return bad('#su-acc-pass', t('errPass'));
      if (p1 !== p2) return bad('#su-acc-pass2', t('errPass2'));
      d.fullName = name.slice(0, 60);
      d.username = user;
      d.password = p1.slice(0, 128);
      d.hint = val('#su-acc-hint').trim().slice(0, 80);
      return true;
    }
  };

  const stAppearance = {
    id: 'appearance',
    render() {
      const looks = [['light', t('lookLight')], ['dark', t('lookDark')], ['auto', t('lookAuto')]];
      return head(t('lookTitle'), t('lookSub')) +
        '<div class="su-looks" role="radiogroup">' + looks.map((l) =>
          '<button type="button" class="su-look' + (d.appearance === l[0] ? ' selected' : '') + '" role="radio" aria-checked="' + (d.appearance === l[0]) + '" data-look="' + l[0] + '">' +
          '<span class="su-look-screen"><span class="su-look-bar"></span><span class="su-look-win"></span><span class="su-look-dock"></span></span>' +
          '<span>' + esc(l[1]) + '</span></button>').join('') + '</div>' +
        '<p class="su-group">' + esc(t('accentLabel')) + '</p>' +
        '<div class="su-swatches" role="radiogroup">' + G.accents.map((a) =>
          '<button type="button" class="su-swatch' + (d.accent === a.id ? ' selected' : '') + '" role="radio" aria-checked="' + (d.accent === a.id) + '" data-accent="' + a.id + '" style="--sw:' + a.color + '" aria-label="' + esc(accentName(a)) + '" title="' + esc(accentName(a)) + '"></button>').join('') + '</div>' +
        '<p class="su-group">' + esc(t('wallLabel')) + '</p>' +
        '<div class="su-walls" role="radiogroup">' + G.wallpapers.map((w) =>
          '<button type="button" class="su-wall' + (d.wallpaper === w.id ? ' selected' : '') + '" role="radio" aria-checked="' + (d.wallpaper === w.id) + '" data-wall="' + w.id + '" aria-label="' + esc(wallName(w)) + '" title="' + esc(wallName(w)) + '">' +
          '<img src="' + w.url + '" alt="" draggable="false"></button>').join('') + '</div>';
    },
    foot() { return foot({ back: true, next: t('next') }); },
    bind() {
      const sel = (attr, key) => {
        const list = Array.prototype.slice.call(root.querySelectorAll('[' + attr + ']'));
        list.forEach((b) => b.addEventListener('click', () => {
          list.forEach((x) => {
            const on = x === b;
            x.classList.toggle('selected', on);
            x.setAttribute('aria-checked', String(on));
          });
          d[key] = b.getAttribute(attr);
          preview();
        }));
      };
      sel('data-look', 'appearance');
      sel('data-accent', 'accent');
      sel('data-wall', 'wallpaper');
    },
    enter() { preview(); }
  };

  const stFinish = {
    id: 'finish',
    render() {
      const tasks = t('finTasks').map((s) => s.replace('{name}', d.fullName || d.username || 'galaxy'));
      return head(t('finTitle'), t('finSub')) +
        '<div class="su-finish"><div class="su-fin-bar"><span></span></div><div class="su-fin-list">' +
        tasks.map((s, i) => '<div class="su-fin-item" data-i="' + i + '"><span class="su-fin-mark" aria-hidden="true"></span><span>' + esc(s) + '</span></div>').join('') +
        '</div></div>';
    },
    foot() { return ''; },
    enter() { finish(); }
  };

  /* Финал: «создаём учётную запись» → применяем → отдаём управление рабочему столу. */
  function finish() {
    busy = true;
    const token = runToken;
    const items = Array.prototype.slice.call(root.querySelectorAll('.su-fin-item'));
    const bar = root.querySelector('.su-fin-bar span');
    let i = 0;
    const stepDelay = 420;
    const tick = () => {
      if (token !== runToken) return;
      if (i < items.length) {
        items[i].classList.add('done');
        const mark = items[i].querySelector('.su-fin-mark');
        if (mark) mark.textContent = '✓';
        i++;
        if (bar) bar.style.width = Math.round((i / items.length) * 100) + '%';
        setTimeout(tick, stepDelay);
        return;
      }
      setTimeout(() => {
        if (token !== runToken) return;
        const saved = G.setup.save(Object.assign({}, d, { done: true, completedAt: Date.now() }));
        busy = false;
        root.classList.add('leaving');
        setTimeout(() => {
          if (token !== runToken) return;
          root.classList.add('hidden');
          root.innerHTML = '';
          if (onFinish) onFinish(saved);
        }, 480);
      }, 420);
    };
    setTimeout(tick, 420);
  }

  /* ---------- Запуск ---------- */
  function run(o) {
    o = o || {};
    root = document.getElementById('setup');
    if (!root) return;
    runToken++;
    onFinish = typeof o.onDone === 'function' ? o.onDone : null;
    d = load();
    // Повторный запуск из Настроек: показываем текущее оформление, а не то, что было при первом запуске мастера
    if (o.seed && typeof o.seed === 'object') {
      ['appearance', 'accent', 'wallpaper'].forEach((k) => { if (typeof o.seed[k] === 'string') d[k] = o.seed[k]; });
    }
    lang = d.language === 'en' ? 'en' : 'ru';
    idx = 0;
    busy = false;
    steps = [stWelcome, stLanguage, stCountry, stKeyboard, stWifi, stPrivacy, stGalaxyId, stTerms, stAccount, stAppearance, stFinish];
    if (!root.dataset.wired) { wire(); root.dataset.wired = '1'; }
    root.classList.remove('hidden', 'leaving');
    paint();
    const f = root.querySelector('[data-autofocus]') || root.querySelector('.su-primary');
    if (f) f.focus({ preventScroll: true });
  }
  G.setup.run = run;
  G.setup.hide = function () { runToken++; busy = false; if (root) { root.classList.add('hidden'); root.innerHTML = ''; } };

})();
