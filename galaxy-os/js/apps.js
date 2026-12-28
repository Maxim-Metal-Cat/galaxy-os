/* Приложения Galaxy OS 26.12.1: Finder, Заметки, Калькулятор, Терминал, Настройки,
   Об этом Galaxy, Календарь, TextEdit. Каждое приложение — объект в Galaxy.apps. */
(function () {
  const G = window.Galaxy;
  const icon = G.icon;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  G.esc = esc;
  G.loadJSON = function (key, fallback) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch (e) { return fallback; }
  };
  G.saveJSON = function (key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  };

  /* ---------- Виртуальная файловая система ---------- */
  const DOCS = {
    welcome: {
      title: 'Добро пожаловать.txt',
      text: 'Добро пожаловать в Galaxy OS 26.12.1!\n\nЭто интерактивный рабочий стол в духе macOS: строка меню сверху, док снизу, окна с «светофором», Launchpad, Пункт управления, тёмная и светлая темы.\n\nПопробуйте:\n• нажать на значок Galaxy в строке меню (слева сверху);\n• открыть Launchpad из дока;\n• подёргать окна за заголовок и развернуть их зелёной кнопкой;\n• открыть Терминал и ввести help;\n• сменить обои и акцентный цвет в Пункте управления.\n\nВсё работает прямо в браузере и не требует интернета.'
    },
    guide: {
      title: 'Инструкция.txt',
      text: 'Краткая инструкция по Galaxy OS 26.12.1\n\nОКНА\n• Красная кнопка — закрыть, жёлтая — свернуть в док, зелёная — развернуть на весь экран.\n• Окно перетаскивается мышью или пальцем за строку заголовка.\n• Клик по окну делает его активным.\n\nДОК\n• Клик по значку открывает приложение или поднимает уже открытое окно.\n• Точка под значком означает, что приложение открыто.\n\nСТРОКА МЕНЮ\n• Меню Galaxy — настройки, блокировка и выключение.\n• Меню активного приложения меняется при переключении окон.\n\nКЛАВИАТУРА\n• Esc — закрыть меню и Launchpad.\n• Ctrl+Alt+L — заблокировать экран.\n\nПункт управления (справа сверху) — Wi-Fi, Bluetooth, тема, яркость, громкость, акцент и обои.'
    },
    shortcuts: {
      title: 'Сочетания клавиш.txt',
      text: 'Сочетания клавиш Galaxy OS 26.12.1\n\nEsc ............... закрыть меню, Launchpad, Пункт управления\nCtrl+Alt+L ........ заблокировать экран\nEnter ............. войти на экране блокировки\n\nВ Калькуляторе (когда окно активно):\n0–9, «,» или «.» .... ввод числа\n+ − * / ............. операции\nEnter или = ........ результат\nBackspace ........... удалить цифру\nEsc ................. сброс (AC)\n\nВ Терминале: ↑ и ↓ — история команд.'
    },
    whatsnew: {
      title: 'Что нового.txt',
      text: 'Galaxy OS 26.12.1 — что нового\n\n• Новая версия: 26.12.1 (26-й год, 12-й месяц).\n• Тёмная и светлая темы, шесть акцентных цветов и пять обоев.\n• Пункт управления: Wi-Fi, Bluetooth, «Не беспокоить», тема, яркость, громкость, обои.\n• Launchpad с поиском по приложениям.\n• Обновлённый Калькулятор с поддержкой клавиатуры.\n• Терминал с командами help, neofetch, open, theme, ls, cat.\n• Календарь, Заметки с автосохранением и TextEdit.\n\nНастройки сохраняются в браузере и переживают перезагрузку страницы.'
    }
  };
  const TREE = {
    home: { name: 'Домой', children: [{ type: 'dir', id: 'desktop' }, { type: 'dir', id: 'docs' }, { type: 'dir', id: 'downloads' }, { type: 'dir', id: 'pics' }] },
    desktop: { name: 'Рабочий стол', children: [{ type: 'file', name: 'Добро пожаловать.txt', doc: 'welcome' }] },
    docs: { name: 'Документы', children: [{ type: 'file', name: 'Инструкция.txt', doc: 'guide' }, { type: 'file', name: 'Сочетания клавиш.txt', doc: 'shortcuts' }] },
    downloads: { name: 'Загрузки', children: [{ type: 'file', name: 'Что нового в Galaxy OS 26.12.1.txt', doc: 'whatsnew' }] },
    pics: { name: 'Изображения', children: [] }
  };
  const SIDE = [
    { id: 'home', name: 'Домой' }, { id: 'desktop', name: 'Рабочий стол' }, { id: 'docs', name: 'Документы' },
    { id: 'downloads', name: 'Загрузки' }, { id: 'pics', name: 'Изображения' }
  ];
  G.FS = { DOCS, TREE, SIDE };

  G.apps = {};

  /* ---------- Finder ---------- */
  G.apps.finder = {
    id: 'finder', name: 'Finder', icon: 'finder', w: 780, h: 480, dock: true, launchpad: true,
    menus: () => [
      { label: 'Файл', items: [
        { label: 'Новое окно Finder', key: '⌘N', run: 'new-window' },
        { label: 'Закрыть окно', key: '⌘W', run: 'close' }
      ] },
      { label: 'Переход', items: SIDE.map((s) => ({ label: s.name, run: (m) => m.win.api && m.win.api.go(s.id) })) }
    ],
    mount(ctx) {
      const root = ctx.root;
      root.classList.add('app', 'finder');
      root.innerHTML = '<aside class="finder-side" aria-label="Избранное"><div class="finder-side-title">Избранное</div></aside>' +
        '<section class="finder-main"><div class="finder-path"></div><div class="finder-grid"></div><div class="finder-status"></div></section>';
      const side = root.querySelector('.finder-side');
      const pathEl = root.querySelector('.finder-path');
      const grid = root.querySelector('.finder-grid');
      const status = root.querySelector('.finder-status');
      let current = ctx.params && TREE[ctx.params.path] ? ctx.params.path : 'home';

      SIDE.forEach((s) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'finder-side-btn'; b.dataset.go = s.id;
        b.innerHTML = icon('folder') + '<span>' + esc(s.name) + '</span>';
        b.addEventListener('click', () => go(s.id));
        side.appendChild(b);
      });

      function pathOf(id) { return id === 'home' ? TREE[id].name : 'Домой › ' + TREE[id].name; }
      function go(id) {
        if (!TREE[id]) return;
        current = id;
        ctx.setTitle(TREE[id].name);
        render();
      }
      function openItem(item) {
        if (item.type === 'dir') { go(item.id); return; }
        const doc = DOCS[item.doc];
        if (doc) G.openApp('textedit', { name: doc.title, text: doc.text });
      }
      function render() {
        side.querySelectorAll('.finder-side-btn').forEach((b) => b.classList.toggle('active', b.dataset.go === current));
        const folder = TREE[current];
        pathEl.innerHTML = '<span>Galaxy OS</span>' + icon('chevronRight') + '<span>' + esc(pathOf(current)) + '</span>';
        grid.innerHTML = '';
        if (!folder.children.length) {
          const empty = document.createElement('div');
          empty.className = 'finder-empty';
          empty.textContent = 'Папка пуста';
          grid.appendChild(empty);
        }
        folder.children.forEach((item) => {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'f-item';
          const dir = item.type === 'dir';
          const name = dir ? TREE[item.id].name : item.name;
          b.innerHTML = '<span class="f-icon">' + icon(dir ? 'folder' : 'file') + '</span><span class="f-name">' + esc(name) + '</span>';
          b.setAttribute('aria-label', (dir ? 'Открыть папку ' : 'Открыть файл ') + name);
          b.addEventListener('click', () => openItem(item));
          grid.appendChild(b);
        });
        const n = folder.children.length;
        const word = n % 10 === 1 && n % 100 !== 11 ? 'объект' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'объекта' : 'объектов');
        status.textContent = n + ' ' + word;
      }
      ctx.win.api = { go };
      ctx.setTitle(TREE[current].name);
      render();
    }
  };

  /* ---------- Заметки ---------- */
  const NOTES_KEY = 'galaxy-os-notes-v1';
  const seedNotes = [
    { id: 'n1', text: 'Добро пожаловать в Заметки\n\nТекст сохраняется автоматически — прямо в этом браузере. Закройте окно и откройте снова: заметка на месте.\n\nКнопка «+» создаёт новую заметку.', updated: Date.now() }
  ];
  function loadNotes() {
    const list = G.loadJSON(NOTES_KEY, null);
    return Array.isArray(list) ? list.filter((n) => n && typeof n.text === 'string') : seedNotes.slice();
  }
  function noteTitle(text) {
    const first = text.split('\n').map((l) => l.trim()).find(Boolean);
    return first ? first.slice(0, 60) : 'Новая заметка';
  }
  function noteDate(ts) {
    const d = new Date(ts); const now = new Date();
    try {
      return d.toDateString() === now.toDateString()
        ? d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
        : d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
    } catch (e) { return ''; }
  }
  G.apps.notes = {
    id: 'notes', name: 'Заметки', icon: 'notes', w: 720, h: 470, dock: true, launchpad: true,
    menus: () => [
      { label: 'Файл', items: [
        { label: 'Новая заметка', key: '⌘N', run: (m) => m.win.api && m.win.api.add() },
        { label: 'Удалить заметку', run: (m) => m.win.api && m.win.api.remove() },
        { label: 'Закрыть окно', key: '⌘W', run: 'close' }
      ] }
    ],
    mount(ctx) {
      const root = ctx.root;
      root.classList.add('app', 'notes');
      root.innerHTML = '<div class="notes-list"><div class="notes-list-head"><span>Все заметки</span>' +
        '<button class="icon-btn" type="button" data-act="add" aria-label="Новая заметка" title="Новая заметка">' + icon('plus') + '</button></div>' +
        '<div class="notes-items"></div></div>' +
        '<div class="notes-editor"><textarea class="notes-text" aria-label="Текст заметки" spellcheck="false" placeholder="Начните печатать…"></textarea>' +
        '<div class="notes-foot"></div></div>';
      const itemsEl = root.querySelector('.notes-items');
      const area = root.querySelector('.notes-text');
      const foot = root.querySelector('.notes-foot');
      let notes = loadNotes();
      let activeId = notes.length ? notes[0].id : null;
      let saveTimer = null;

      function persist() { G.saveJSON(NOTES_KEY, notes); }
      function current() { return notes.find((n) => n.id === activeId) || null; }
      function renderList() {
        itemsEl.innerHTML = '';
        if (!notes.length) {
          const e = document.createElement('div');
          e.className = 'notes-empty'; e.textContent = 'Нет заметок';
          itemsEl.appendChild(e); return;
        }
        notes.slice().sort((a, b) => b.updated - a.updated).forEach((n) => {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'note-item' + (n.id === activeId ? ' active' : '');
          const lines = n.text.split('\n').map((l) => l.trim()).filter(Boolean);
          const snip = lines.slice(1).join(' ').slice(0, 80) || 'Нет дополнительного текста';
          b.innerHTML = '<div class="note-item-title">' + esc(noteTitle(n.text)) + '</div><div class="note-item-snip">' + esc(snip) + '</div><div class="note-item-date">' + esc(noteDate(n.updated)) + '</div>';
          b.addEventListener('click', () => { activeId = n.id; renderAll(); area.focus(); });
          itemsEl.appendChild(b);
        });
      }
      function renderAll() {
        renderList();
        const n = current();
        area.disabled = !n;
        area.value = n ? n.text : '';
        ctx.setTitle(n ? noteTitle(n.text) : 'Заметки');
        foot.textContent = n ? 'Сохранено · ' + noteDate(n.updated) : 'Нет заметки';
      }
      function add() {
        const n = { id: 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), text: '', updated: Date.now() };
        notes.push(n); activeId = n.id; persist(); renderAll(); area.focus();
      }
      function remove() {
        if (!activeId) return;
        const i = notes.findIndex((n) => n.id === activeId);
        if (i < 0) return;
        const text = notes[i].text;
        notes.splice(i, 1);
        const rest = notes.slice().sort((a, b) => b.updated - a.updated);
        activeId = rest.length ? rest[0].id : null;
        persist(); renderAll();
        if (G.notify) G.notify('Заметки', 'Заметка удалена: ' + noteTitle(text).slice(0, 30), 'notes');
      }
      area.addEventListener('input', () => {
        const n = current();
        if (!n) return;
        n.text = area.value;
        const now = Date.now();
        foot.textContent = 'Сохранение…';
        clearTimeout(saveTimer);
        saveTimer = setTimeout(() => {
          n.updated = now; persist(); renderList();
          ctx.setTitle(noteTitle(n.text));
          foot.textContent = 'Сохранено · ' + noteDate(n.updated);
        }, 350);
      });
      root.querySelector('[data-act="add"]').addEventListener('click', add);
      ctx.onClose(() => { clearTimeout(saveTimer); persist(); });
      ctx.win.api = { add, remove };
      renderAll();
    }
  };

  /* ---------- Калькулятор ---------- */
  G.apps.calculator = {
    id: 'calculator', name: 'Калькулятор', icon: 'calculator', w: 300, h: 440, dock: true, launchpad: true, single: true,
    menus: () => [
      { label: 'Правка', items: [
        { label: 'Очистить (AC)', key: 'Esc', run: (m) => m.win.api && m.win.api.clear() }
      ] }
    ],
    mount(ctx) {
      const root = ctx.root;
      root.classList.add('app', 'calc');
      const keys = [
        ['AC', 'fn', 'clear'], ['±', 'fn', 'sign'], ['%', 'fn', 'percent'], ['÷', 'op', '÷'],
        ['7', '', '7'], ['8', '', '8'], ['9', '', '9'], ['×', 'op', '×'],
        ['4', '', '4'], ['5', '', '5'], ['6', '', '6'], ['−', 'op', '−'],
        ['1', '', '1'], ['2', '', '2'], ['3', '', '3'], ['+', 'op', '+'],
        ['0', 'zero', '0'], [',', '', '.'], ['=', 'op', '=']
      ];
      root.innerHTML = '<div class="calc-display" aria-live="polite">0</div><div class="calc-grid"></div>';
      const display = root.querySelector('.calc-display');
      const grid = root.querySelector('.calc-grid');
      keys.forEach(([label, cls, act]) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'calc-btn' + (cls ? ' ' + cls : ''); b.textContent = label;
        b.dataset.act = act;
        if (cls === 'op') b.setAttribute('aria-label', act === '=' ? 'Равно' : ({ '÷': 'Разделить', '×': 'Умножить', '−': 'Вычесть', '+': 'Прибавить' }[act]));
        b.addEventListener('click', () => press(act));
        grid.appendChild(b);
      });

      // Как у карманного калькулятора: введённое число (entry), накопленный результат (acc) и отложенная операция (op).
      let entry = '0', acc = null, op = null, fresh = true, error = false, lastOp = null, lastArg = null;
      const ops = { '÷': (a, b) => a / b, '×': (a, b) => a * b, '−': (a, b) => a - b, '+': (a, b) => a + b };

      function groupEntry(s) {
        const [int, frac] = s.split('.');
        const sign = int.startsWith('-') ? '-' : '';
        const grouped = int.replace('-', '').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
        return sign + grouped + (frac !== undefined ? ',' + frac : (s.endsWith('.') ? ',' : ''));
      }
      function show() {
        if (error) { display.textContent = 'Ошибка'; display.classList.remove('small'); return; }
        display.textContent = groupEntry(entry);
        display.classList.toggle('small', display.textContent.length > 9);
        grid.querySelectorAll('.calc-btn.op').forEach((b) => b.classList.toggle('selected', !!op && b.dataset.act === op && fresh));
      }
      function reset() { entry = '0'; acc = null; op = null; fresh = true; error = false; lastOp = null; lastArg = null; }
      function clear() { reset(); show(); }
      function fail() { error = true; op = null; fresh = true; lastOp = null; show(); }
      function digit(d) {
        if (fresh) { entry = d; fresh = false; lastOp = null; }
        else if (d === '.') { if (!entry.includes('.')) entry += '.'; }
        else if (entry.replace(/[-.]/g, '').length < 12) entry = entry === '0' ? d : entry + d;
        show();
      }
      function compute(a, o, b) { return ops[o](a, b); }
      function setOp(next) {
        const v = parseFloat(entry) || 0;
        if (op && !fresh) {
          const r = compute(acc, op, v);
          if (!isFinite(r)) return fail();
          acc = r; entry = String(Number(r.toPrecision(12)));
        } else if (acc === null || !op) acc = v;
        op = next; fresh = true; lastOp = null;
        show();
      }
      function equals() {
        if (!op) return;
        const v = parseFloat(entry) || 0;
        const b = fresh && lastOp ? lastArg : v;
        const r = compute(acc, op, b);
        if (!isFinite(r)) return fail();
        lastOp = op; lastArg = b; acc = r; entry = String(Number(r.toPrecision(12))); op = null; fresh = true;
        show();
      }
      function press(act) {
        if (act === 'clear') return clear();
        if (error) return;
        if (/^[0-9.]$/.test(act)) return digit(act);
        if (act === 'sign') { if (entry !== '0') entry = entry.startsWith('-') ? entry.slice(1) : '-' + entry; return show(); }
        if (act === 'percent') {
          const v = parseFloat(entry) || 0;
          const rel = acc !== null && (op === '+' || op === '−') ? acc * v / 100 : v / 100;
          entry = String(Number(rel.toPrecision(12))); fresh = false; return show();
        }
        if (act === '=') return equals();
        if (ops[act]) return setOp(act);
      }
      function backspace() {
        if (error || fresh) return;
        entry = entry.slice(0, -1);
        if (entry === '' || entry === '-') entry = '0';
        show();
      }
      function onKey(e) {
        if (!ctx.win.isActive()) return;
        const t = e.target;
        if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
        const map = { '+': '+', '-': '−', '*': '×', '/': '÷', 'x': '×', 'х': '×', '.': '.', ',': '.', 'Enter': '=', '=': '=', 'Escape': 'clear' };
        if (/^[0-9]$/.test(e.key)) { e.preventDefault(); press(e.key); }
        else if (map[e.key] !== undefined) { e.preventDefault(); press(map[e.key]); }
        else if (e.key === 'Backspace') { e.preventDefault(); backspace(); }
      }
      document.addEventListener('keydown', onKey);
      ctx.onClose(() => document.removeEventListener('keydown', onKey));
      ctx.win.api = { clear };
      show();
    }
  };

  /* ---------- Терминал ---------- */
  G.apps.terminal = {
    id: 'terminal', name: 'Терминал', icon: 'terminal', w: 680, h: 420, dock: true, launchpad: true,
    menus: () => [
      { label: 'Правка', items: [
        { label: 'Очистить экран', key: '⌘K', run: (m) => m.win.api && m.win.api.clear() }
      ] }
    ],
    mount(ctx) {
      const root = ctx.root;
      root.classList.add('app', 'term');
      const u = G.setup ? G.setup.user() : { username: 'galaxy', hostname: 'galaxy-os', fullName: 'Галактика', locale: 'ru-RU' };
      const prompt = u.username + '@' + u.hostname + ' ~ %';
      root.innerHTML = '<div class="term-out" aria-live="polite"></div>' +
        '<div class="term-input-row"><span class="term-prompt">' + esc(prompt) + '</span>' +
        '<input class="term-input" type="text" aria-label="Команда" autocomplete="off" autocapitalize="off" spellcheck="false"></div>';
      const out = root.querySelector('.term-out');
      const input = root.querySelector('.term-input');
      const history = [];
      let histPos = 0;

      function print(text, cls) {
        const line = document.createElement('div');
        line.className = 'term-line' + (cls ? ' ' + cls : '');
        if (cls === 'cmd') line.innerHTML = '<span class="term-user">' + esc(prompt) + '</span> ' + esc(text);
        else line.textContent = text;
        out.appendChild(line);
        out.scrollTop = out.scrollHeight;
      }
      function clear() { out.innerHTML = ''; }
      const commands = {
        help() {
          print('Доступные команды:');
          print('  help              — этот список');
          print('  neofetch          — сведения о системе');
          print('  ls / cat <файл>   — файловая система (welcome, guide, shortcuts, whatsnew)');
          print('  open <приложение> — открыть приложение (' + Object.keys(G.apps).join(', ') + ')');
          print('  theme dark|light  — сменить тему');
          print('  wall <обои>       — сменить обои (' + G.wallpapers.map((w) => w.id).join(', ') + ')');
          print('  date, whoami, hostname, pwd, echo <текст>, uname');
          print('  clear             — очистить экран');
          print('  exit              — закрыть Терминал');
        },
        neofetch() {
          print('        .-:::.         ' + u.username + '@' + u.hostname);
          print('     .::::::::.       ' + '-'.repeat((u.username + '@' + u.hostname).length));
          print('    ::::::::::::      OS: Galaxy OS 26.12.1');
          print('   ::::::::::::::     Ядро: Galaxy Web');
          print('    ::::::::::::      Оболочка: gsh 26.12.1');
          print('     `::::::::\'       Версия: 26.12.1 (26 год, 12 месяц)');
          print('        `\'`\'`\'        Тема: ' + G.state.theme + ', акцент: ' + G.state.accent);
          print('                      Обои: ' + G.state.wallpaper);
        },
        ls() { print('welcome  guide  shortcuts  whatsnew'); },
        pwd() { print('/home/' + u.username); },
        whoami() { print(u.username); },
        hostname() { print(u.hostname); },
        uname() { print('Galaxy OS 26.12.1 ' + u.hostname + ' x86_64'); },
        date() { print(new Date().toLocaleString(u.locale || 'ru-RU', { dateStyle: 'full', timeStyle: 'medium' })); },
        echo(args, rest) { print(rest); },
        theme(args) {
          if (args[0] === 'dark' || args[0] === 'light') { G.setPref('theme', args[0]); print('Тема: ' + args[0]); }
          else print('Использование: theme dark|light', 'err');
        },
        wall(args) {
          const w = G.wallpapers.find((x) => x.id === args[0]);
          if (w) { G.setPref('wallpaper', w.id); print('Обои: ' + w.name); }
          else print('Нет таких обоев. Доступно: ' + G.wallpapers.map((x) => x.id).join(', '), 'err');
        },
        cat(args) {
          const doc = G.FS.DOCS[args[0]];
          if (doc) doc.text.split('\n').forEach((l) => print(l));
          else print('cat: ' + (args[0] || '') + ': нет такого файла', 'err');
        },
        open(args) {
          if (G.apps[args[0]]) { G.openApp(args[0]); print('Открываю: ' + G.apps[args[0]].name); }
          else print('open: нет приложения «' + (args[0] || '') + '». Доступно: ' + Object.keys(G.apps).join(', '), 'err');
        },
        exit() { ctx.win.close(); },
        clear() { clear(); }
      };
      function run(raw) {
        const text = raw.trim();
        print(text, 'cmd');
        if (!text) return;
        history.push(text);
        if (history.length > 100) history.shift();
        histPos = history.length;
        const parts = text.split(/\s+/);
        const name = parts[0].toLowerCase();
        const args = parts.slice(1);
        const fn = commands[name];
        if (!fn) { print('gsh: команда не найдена: ' + name + '. Введите help.', 'err'); return; }
        try { fn(args, text.slice(parts[0].length).trim()); } catch (e) { print('gsh: ошибка: ' + e.message, 'err'); }
      }
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); const v = input.value; input.value = ''; run(v); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); if (histPos > 0) { histPos--; input.value = history[histPos] || ''; } }
        else if (e.key === 'ArrowDown') { e.preventDefault(); if (histPos < history.length - 1) { histPos++; input.value = history[histPos] || ''; } else { histPos = history.length; input.value = ''; } }
        else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); clear(); }
      });
      print('Galaxy OS 26.12.1 (gsh) — введите help, чтобы увидеть список команд.');
      print('');
      ctx.win.api = { clear };
      setTimeout(() => input.focus(), 60);
    }
  };

  /* ---------- Системные настройки ---------- */
  G.apps.settings = {
    id: 'settings', name: 'Настройки', icon: 'settings', w: 760, h: 500, dock: true, launchpad: true, single: true,
    menus: () => [
      { label: 'Файл', items: [{ label: 'Закрыть окно', key: '⌘W', run: 'close' }] }
    ],
    mount(ctx) {
      const root = ctx.root;
      root.classList.add('app', 'settings');
      const panes = [
        { id: 'appearance', name: 'Внешний вид', ico: 'display' },
        { id: 'sound', name: 'Звук и экран', ico: 'sound' },
        { id: 'account', name: 'Учётная запись', ico: 'lock' },
        { id: 'about', name: 'Об устройстве', ico: 'info' }
      ];
      root.innerHTML = '<nav class="set-side" aria-label="Разделы настроек"></nav><section class="set-pane" aria-live="polite"></section>';
      const side = root.querySelector('.set-side');
      const pane = root.querySelector('.set-pane');
      let active = ctx.params && panes.some((p) => p.id === ctx.params.pane) ? ctx.params.pane : 'appearance';

      panes.forEach((p) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'set-nav'; b.dataset.pane = p.id;
        b.innerHTML = icon(p.ico) + '<span>' + esc(p.name) + '</span>';
        b.addEventListener('click', () => { active = p.id; render(); });
        side.appendChild(b);
      });

      function seg(options, current, onPick) {
        const wrap = document.createElement('div');
        wrap.className = 'seg'; wrap.setAttribute('role', 'group');
        options.forEach((o) => {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'seg-btn' + (o.value === current ? ' active' : '');
          b.textContent = o.label; b.setAttribute('aria-pressed', String(o.value === current));
          b.addEventListener('click', () => onPick(o.value));
          wrap.appendChild(b);
        });
        return wrap;
      }
      function render() {
        side.querySelectorAll('.set-nav').forEach((b) => b.classList.toggle('active', b.dataset.pane === active));
        const st = G.state;
        pane.innerHTML = '';
        const title = document.createElement('h2');
        pane.appendChild(title);
        if (active === 'appearance') {
          title.textContent = 'Внешний вид';
          const c1 = document.createElement('div'); c1.className = 'set-card';
          const h1 = document.createElement('h3'); h1.textContent = 'Оформление'; c1.appendChild(h1);
          c1.appendChild(seg([{ value: 'dark', label: 'Тёмное' }, { value: 'light', label: 'Светлое' }, { value: 'auto', label: 'Авто' }], st.theme, (v) => { G.setPref('theme', v); render(); }));
          const n1 = document.createElement('div'); n1.className = 'set-note'; n1.textContent = '«Авто» переключает тему по системной настройке браузера.'; c1.appendChild(n1);
          pane.appendChild(c1);
          const c2 = document.createElement('div'); c2.className = 'set-card';
          const h2 = document.createElement('h3'); h2.textContent = 'Акцентный цвет'; c2.appendChild(h2);
          const sw = document.createElement('div'); sw.className = 'set-swatches';
          G.accents.forEach((a) => {
            const b = document.createElement('button');
            b.type = 'button'; b.className = 'set-swatch' + (st.accent === a.id ? ' selected' : '');
            b.style.setProperty('--sw', a.color); b.title = a.name; b.setAttribute('aria-label', 'Акцент: ' + a.name);
            b.innerHTML = '<span></span>';
            b.addEventListener('click', () => { G.setPref('accent', a.id); render(); });
            sw.appendChild(b);
          });
          c2.appendChild(sw); pane.appendChild(c2);
          const c3 = document.createElement('div'); c3.className = 'set-card';
          const h3 = document.createElement('h3'); h3.textContent = 'Обои'; c3.appendChild(h3);
          const walls = document.createElement('div'); walls.className = 'set-walls';
          G.wallpapers.forEach((w) => {
            const b = document.createElement('button');
            b.type = 'button'; b.className = 'set-wall' + (st.wallpaper === w.id ? ' selected' : '');
            b.innerHTML = '<img src="' + esc(w.url) + '" alt="' + esc(w.name) + '" loading="lazy"><span>' + esc(w.name) + '</span>';
            b.addEventListener('click', () => { G.setPref('wallpaper', w.id); render(); });
            walls.appendChild(b);
          });
          c3.appendChild(walls); pane.appendChild(c3);
        } else if (active === 'sound') {
          title.textContent = 'Звук и экран';
          pane.appendChild(title);
          const card = document.createElement('div'); card.className = 'set-card';
          const row = (label, icoId, key, min, max, fmt) => {
            const r = document.createElement('label'); r.className = 'cc-row';
            r.innerHTML = icon(icoId) + '<span>' + esc(label) + '</span>';
            const inp = document.createElement('input');
            inp.type = 'range'; inp.min = String(min); inp.max = String(max); inp.value = String(st[key]);
            inp.setAttribute('aria-label', label);
            const val = document.createElement('span'); val.className = 'set-note'; val.textContent = fmt(st[key]);
            inp.addEventListener('input', () => { G.setPref(key, Number(inp.value)); val.textContent = fmt(Number(inp.value)); });
            r.appendChild(inp); r.appendChild(val);
            return r;
          };
          card.appendChild(row('Громкость', 'volume', 'volume', 0, 100, (v) => v + ' %'));
          card.appendChild(row('Яркость', 'brightness', 'brightness', 20, 100, (v) => v + ' %'));
          pane.appendChild(card);
          const n = document.createElement('div'); n.className = 'set-note';
          n.textContent = 'Яркость затемняет рабочий стол полупрозрачным слоем.';
          pane.appendChild(n);
        } else if (active === 'account') {
          title.textContent = 'Учётная запись';
          const u = G.setup ? G.setup.user() : {};
          const card = document.createElement('div'); card.className = 'set-card';
          const dl = document.createElement('dl'); dl.className = 'about-specs';
          [['Полное имя', u.fullName], ['Имя пользователя', u.username], ['Имя компьютера', u.hostname],
            ['Язык системы', u.language === 'en' ? 'English (US)' : 'Русский'], ['Пароль', u.password ? 'задан' : 'не задан']].forEach(([k, v]) => {
            const r = document.createElement('div'); r.className = 'about-row';
            r.innerHTML = '<dt>' + esc(k) + '</dt><dd>' + esc(v || '—') + '</dd>';
            dl.appendChild(r);
          });
          card.appendChild(dl); pane.appendChild(card);
          const btn = document.createElement('button');
          btn.type = 'button'; btn.className = 'btn'; btn.textContent = 'Запустить мастер настройки заново';
          btn.addEventListener('click', () => { if (G.openSetup) G.openSetup(); });
          const wrap = document.createElement('div'); wrap.className = 'about-actions'; wrap.appendChild(btn); pane.appendChild(wrap);
          const note = document.createElement('div'); note.className = 'set-note';
          note.textContent = 'Мастер снова проведёт по шагам: язык и регион, сеть, учётная запись, оформление.';
          pane.appendChild(note);
        } else {
          title.textContent = 'Об устройстве';
          pane.appendChild(title);
          const card = document.createElement('div'); card.className = 'set-card';
          const dl = document.createElement('dl'); dl.className = 'about-specs';
          [['Название', 'Galaxy OS'], ['Модель', 'Galaxy Web 26'], ['Версия', G.version ? G.version() : '26.12.1'], ['Процессор', 'JavaScript-движок браузера'], ['Память', 'localStorage браузера'], ['Экран', window.screen.width + ' × ' + window.screen.height + ' px']].forEach(([k, v]) => {
            const r = document.createElement('div'); r.className = 'about-row';
            r.innerHTML = '<dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd>';
            dl.appendChild(r);
          });
          card.appendChild(dl); pane.appendChild(card);
          const btn = document.createElement('button');
          btn.type = 'button'; btn.className = 'btn'; btn.textContent = 'Подробнее — Об этом Galaxy';
          btn.addEventListener('click', () => G.openApp('about'));
          const wrap = document.createElement('div'); wrap.className = 'about-actions'; wrap.appendChild(btn); pane.appendChild(wrap);
        }
        ctx.setTitle('Настройки — ' + panes.find((p) => p.id === active).name);
      }
      ctx.win.api = { go: (p) => { active = p; render(); } };
      render();
    }
  };

  /* ---------- Об этом Galaxy ---------- */
  G.apps.about = {
    id: 'about', name: 'Об этом Galaxy', icon: 'about', w: 460, h: 520, dock: false, single: true, launchpad: true,
    menus: () => [
      { label: 'Окно', items: [{ label: 'Закрыть окно', key: '⌘W', run: 'close' }] }
    ],
    mount(ctx) {
      const root = ctx.root;
      root.classList.add('app', 'about');
      root.innerHTML = '<div class="about-head"><div class="about-logo" aria-hidden="true">' + icon('galaxy') + '</div>' +
        '<div class="about-name">Galaxy OS</div><div class="about-sub">Версия ' + esc(G.version ? G.version() : '26.12.1') + ' · 26 год, 12 месяц</div></div>' +
        '<dl class="about-specs">' +
        '<div class="about-row"><dt>Название</dt><dd>Galaxy OS ' + esc(G.version ? G.version() : '26.12.1') + '</dd></div>' +
        (G.user ? '<div class="about-row"><dt>Пользователь</dt><dd>' + esc(G.user.fullName + ' (' + G.user.username + ')') + '</dd></div>' : '') +
        '<div class="about-row"><dt>Основа</dt><dd>Веб-рабочий стол в духе macOS</dd></div>' +
        '<div class="about-row"><dt>Ядро</dt><dd>Galaxy Web</dd></div>' +
        '<div class="about-row"><dt>Оболочка</dt><dd>Galaxy Desktop Environment</dd></div>' +
        '<div class="about-row"><dt>Процессор</dt><dd>' + esc(navigator.hardwareConcurrency ? navigator.hardwareConcurrency + ' ядер' : 'JavaScript-движок браузера') + '</dd></div>' +
        '<div class="about-row"><dt>Окно</dt><dd>' + window.innerWidth + ' × ' + window.innerHeight + ' px</dd></div>' +
        '<div class="about-row"><dt>Язык</dt><dd>' + esc(navigator.language || 'ru') + '</dd></div>' +
        '</dl>' +
        '<div class="about-actions"><button class="btn" type="button" data-act="update">Проверить обновления</button>' +
        '<button class="btn secondary" type="button" data-act="guide">Открыть справку</button></div>';
      root.querySelector('[data-act="update"]').addEventListener('click', () => {
        if (G.updater) { G.updater.open(); G.updater.check(false); }
      });
      root.querySelector('[data-act="guide"]').addEventListener('click', () => {
        const doc = G.FS.DOCS.guide;
        G.openApp('textedit', { name: doc.title, text: doc.text });
      });
    }
  };

  /* ---------- Календарь ---------- */
  const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  function sameDay(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
  function longDate(d) {
    try { return d.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
    catch (e) { return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  }
  G.apps.calendar = {
    id: 'calendar', name: 'Календарь', icon: 'calendar', w: 420, h: 480, dock: true, launchpad: true, single: true,
    menus: () => [
      { label: 'Вид', items: [
        { label: 'Предыдущий месяц', run: (m) => m.win.api && m.win.api.shift(-1) },
        { label: 'Следующий месяц', run: (m) => m.win.api && m.win.api.shift(1) },
        { label: 'Сегодня', run: (m) => m.win.api && m.win.api.today() }
      ] }
    ],
    mount(ctx) {
      const root = ctx.root;
      root.classList.add('app', 'cal');
      root.innerHTML = '<div class="cal-head"><div class="cal-title" aria-live="polite"></div>' +
        '<button class="cal-nav" type="button" data-act="prev" aria-label="Предыдущий месяц">' + icon('chevronLeft') + '</button>' +
        '<button class="cal-nav" type="button" data-act="next" aria-label="Следующий месяц">' + icon('chevronRight') + '</button>' +
        '<button class="cal-today-btn" type="button" data-act="today">Сегодня</button></div>' +
        '<div class="cal-weekdays" aria-hidden="true">' + WEEKDAYS.map((w) => '<span>' + w + '</span>').join('') + '</div>' +
        '<div class="cal-days"></div><div class="cal-foot"></div>';
      const titleEl = root.querySelector('.cal-title');
      const daysEl = root.querySelector('.cal-days');
      const foot = root.querySelector('.cal-foot');
      const today = new Date();
      let view = new Date(today.getFullYear(), today.getMonth(), 1);
      let selected = new Date(today.getFullYear(), today.getMonth(), today.getDate());

      function shift(n) { view = new Date(view.getFullYear(), view.getMonth() + n, 1); render(); }
      function todayFn() { const n = new Date(); view = new Date(n.getFullYear(), n.getMonth(), 1); selected = n; render(); }
      function render() {
        titleEl.innerHTML = esc(MONTHS[view.getMonth()]) + '<small>' + view.getFullYear() + '</small>';
        const first = new Date(view.getFullYear(), view.getMonth(), 1);
        const offset = (first.getDay() + 6) % 7; // неделя начинается с понедельника
        const start = new Date(view.getFullYear(), view.getMonth(), 1 - offset);
        daysEl.innerHTML = '';
        for (let i = 0; i < 42; i++) {
          const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'cal-day' + (d.getMonth() !== view.getMonth() ? ' other' : '') + (sameDay(d, today) ? ' today' : '');
          const num = document.createElement('span'); num.className = 'cal-day-num'; num.textContent = String(d.getDate());
          b.appendChild(num);
          b.setAttribute('aria-label', longDate(d) + (sameDay(d, today) ? ', сегодня' : ''));
          b.setAttribute('aria-pressed', String(sameDay(d, selected)));
          if (sameDay(d, selected)) b.style.background = 'var(--hover-strong)';
          b.addEventListener('click', () => { selected = d; view = new Date(d.getFullYear(), d.getMonth(), 1); render(); });
          daysEl.appendChild(b);
        }
        foot.textContent = (sameDay(selected, today) ? 'Сегодня · ' : '') + longDate(selected);
        ctx.setTitle('Календарь — ' + MONTHS[view.getMonth()] + ' ' + view.getFullYear());
      }
      root.querySelector('[data-act="prev"]').addEventListener('click', () => shift(-1));
      root.querySelector('[data-act="next"]').addEventListener('click', () => shift(1));
      root.querySelector('[data-act="today"]').addEventListener('click', todayFn);
      ctx.win.api = { shift, today: todayFn };
      render();
    }
  };

  /* ---------- TextEdit ---------- */
  G.apps.textedit = {
    id: 'textedit', name: 'TextEdit', icon: 'textedit', w: 560, h: 460, dock: false, single: false, launchpad: true,
    menus: () => [
      { label: 'Файл', items: [
        { label: 'Копировать всё в буфер', run: (m) => m.win.api && m.win.api.copy() },
        { label: 'Закрыть окно', key: '⌘W', run: 'close' }
      ] }
    ],
    mount(ctx) {
      const root = ctx.root;
      root.classList.add('app', 'textedit');
      const doc = ctx.params && typeof ctx.params.text === 'string' ? ctx.params : null;
      const area = document.createElement('div');
      area.className = 'te-area';
      area.setAttribute('contenteditable', 'true');
      area.setAttribute('role', 'textbox');
      area.setAttribute('aria-multiline', 'true');
      area.setAttribute('aria-label', 'Текст документа');
      area.setAttribute('spellcheck', 'false');
      area.spellcheck = false;
      if (doc) area.textContent = doc.text;
      else { area.textContent = ''; area.dataset.placeholder = 'Начните печатать…'; }
      root.appendChild(area);
      ctx.setTitle(doc && doc.name ? doc.name : 'Без имени.txt');
      const copy = () => {
        const text = area.innerText;
        const done = () => { if (G.notify) G.notify('TextEdit', 'Текст скопирован в буфер обмена.', 'textedit'); };
        const fail = () => { if (G.notify) G.notify('TextEdit', 'Не удалось скопировать текст.', 'textedit'); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fail);
        else {
          try {
            const r = document.createRange(); r.selectNodeContents(area);
            const s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
            if (document.execCommand('copy')) done(); else fail();
          } catch (e) { fail(); }
        }
      };
      ctx.win.api = { copy };
    }
  };
})();
