/* Galaxy OS 26.12 — сайт: языки. Список языков, загрузка словарей i18n/<код>.js и перевод страницы */
(function () {
  'use strict';
  var doc = document.documentElement;
  var STORE = 'galaxy-lang';
  // [код, самоназвание, English name, локаль для дат, справа налево]
  var LANGS = [
    ['af', "Afrikaans", "Afrikaans", 'af-ZA', false],
    ['sq', "Shqip", "Albanian", 'sq-AL', false],
    ['am', "አማርኛ", "Amharic", 'am-ET', false],
    ['ar', "العربية", "Arabic", 'ar', true],
    ['hy', "Հայերեն", "Armenian", 'hy-AM', false],
    ['as', "অসমীয়া", "Assamese", 'as-IN', false],
    ['ay', "Aymar aru", "Aymara", 'ay-BO', false],
    ['az', "Azərbaycanca", "Azerbaijani", 'az-AZ', false],
    ['bm', "Bambara", "Bambara", 'bm-ML', false],
    ['eu', "Euskara", "Basque", 'eu-ES', false],
    ['be', "Беларуская", "Belarusian", 'be-BY', false],
    ['bn', "বাংলা", "Bengali", 'bn-BD', false],
    ['bho', "भोजपुरी", "Bhojpuri", 'bho-IN', false],
    ['bs', "Bosanski", "Bosnian", 'bs-BA', false],
    ['bg', "Български", "Bulgarian", 'bg-BG', false],
    ['ca', "Català", "Catalan", 'ca-ES', false],
    ['ceb', "Cebuano", "Cebuano", 'ceb-PH', false],
    ['ny', "Chichewa", "Nyanja", 'ny-MW', false],
    ['zh-CN', "简体中文", "Chinese (Simplified)", 'zh-CN', false],
    ['zh-TW', "繁體中文", "Chinese (Traditional)", 'zh-TW', false],
    ['co', "Corsu", "Corsican", 'co-FR', false],
    ['hr', "Hrvatski", "Croatian", 'hr-HR', false],
    ['cs', "Čeština", "Czech", 'cs-CZ', false],
    ['da', "Dansk", "Danish", 'da-DK', false],
    ['dv', "ދިވެހި", "Divehi", 'dv-MV', true],
    ['doi', "डोगरी", "Dogri", 'doi-IN', false],
    ['nl', "Nederlands", "Dutch", 'nl-NL', false],
    ['en', "English", "English", 'en-US', false],
    ['eo', "Esperanto", "Esperanto", 'eo', false],
    ['et', "Eesti", "Estonian", 'et-EE', false],
    ['ee', "Eʋegbe", "Ewe", 'ee-GH', false],
    ['tl', "Filipino", "Filipino", 'fil-PH', false],
    ['fi', "Suomi", "Finnish", 'fi-FI', false],
    ['fr', "Français", "French", 'fr-FR', false],
    ['fy', "Frysk", "Frisian", 'fy-NL', false],
    ['gl', "Galego", "Galician", 'gl-ES', false],
    ['ka', "ქართული", "Georgian", 'ka-GE', false],
    ['de', "Deutsch", "German", 'de-DE', false],
    ['el', "Ελληνικά", "Greek", 'el-GR', false],
    ['gn', "Avañe'ẽ", "Guarani", 'gn-PY', false],
    ['gu', "ગુજરાતી", "Gujarati", 'gu-IN', false],
    ['ht', "Kreyòl ayisyen", "Haitian Creole", 'ht-HT', false],
    ['ha', "Hausa", "Hausa", 'ha-NG', false],
    ['haw', "ʻŌlelo Hawaiʻi", "Hawaiian", 'haw-US', false],
    ['he', "עברית", "Hebrew", 'he-IL', true],
    ['hi', "हिन्दी", "Hindi", 'hi-IN', false],
    ['hmn', "Hmoob", "Hmong", 'hmn-CN', false],
    ['hu', "Magyar", "Hungarian", 'hu-HU', false],
    ['is', "Íslenska", "Icelandic", 'is-IS', false],
    ['ig', "Igbo", "Igbo", 'ig-NG', false],
    ['ilo', "Ilokano", "Ilocano", 'ilo-PH', false],
    ['id', "Bahasa Indonesia", "Indonesian", 'id-ID', false],
    ['ga', "Gaeilge", "Irish", 'ga-IE', false],
    ['it', "Italiano", "Italian", 'it-IT', false],
    ['ja', "日本語", "Japanese", 'ja-JP', false],
    ['jv', "Basa Jawa", "Javanese", 'jv-ID', false],
    ['kn', "ಕನ್ನಡ", "Kannada", 'kn-IN', false],
    ['kk', "Қазақша", "Kazakh", 'kk-KZ', false],
    ['km', "ខ្មែរ", "Khmer", 'km-KH', false],
    ['rw', "Kinyarwanda", "Kinyarwanda", 'rw-RW', false],
    ['gom', "कोंकणी", "Konkani", 'gom-IN', false],
    ['ko', "한국어", "Korean", 'ko-KR', false],
    ['kri', "Krio", "Krio", 'kri-SL', false],
    ['ku', "Kurdî", "Kurdish (Kurmanji)", 'ku-TR', false],
    ['ckb', "کوردیی ناوەندی", "Kurdish (Sorani)", 'ckb-IQ', true],
    ['ky', "Кыргызча", "Kyrgyz", 'ky-KG', false],
    ['lo', "ລາວ", "Lao", 'lo-LA', false],
    ['la', "Latina", "Latin", 'la', false],
    ['lv', "Latviešu", "Latvian", 'lv-LV', false],
    ['ln', "Lingála", "Lingala", 'ln-CD', false],
    ['lt', "Lietuvių", "Lithuanian", 'lt-LT', false],
    ['lg', "Luganda", "Luganda", 'lg-UG', false],
    ['lb', "Lëtzebuergesch", "Luxembourgish", 'lb-LU', false],
    ['mk', "Македонски", "Macedonian", 'mk-MK', false],
    ['mai', "मैथिली", "Maithili", 'mai-IN', false],
    ['mg', "Malagasy", "Malagasy", 'mg-MG', false],
    ['ms', "Bahasa Melayu", "Malay", 'ms-MY', false],
    ['ml', "മലയാളം", "Malayalam", 'ml-IN', false],
    ['mt', "Malti", "Maltese", 'mt-MT', false],
    ['mi', "Māori", "Maori", 'mi-NZ', false],
    ['mr', "मराठी", "Marathi", 'mr-IN', false],
    ['lus', "Mizo ṭawng", "Mizo", 'lus-IN', false],
    ['mn', "Монгол", "Mongolian", 'mn-MN', false],
    ['my', "မြန်မာ", "Myanmar (Burmese)", 'my-MM', false],
    ['ne', "नेपाली", "Nepali", 'ne-NP', false],
    ['no', "Norsk", "Norwegian", 'nb-NO', false],
    ['or', "ଓଡ଼ିଆ", "Odia", 'or-IN', false],
    ['om', "Oromoo", "Oromo", 'om-ET', false],
    ['ps', "پښتو", "Pashto", 'ps-AF', true],
    ['fa', "فارسی", "Persian", 'fa-IR', true],
    ['pl', "Polski", "Polish", 'pl-PL', false],
    ['pt', "Português", "Portuguese", 'pt-BR', false],
    ['pa', "ਪੰਜਾਬੀ", "Punjabi", 'pa-IN', false],
    ['qu', "Runasimi", "Quechua", 'qu-PE', false],
    ['ro', "Română", "Romanian", 'ro-RO', false],
    ['ru', "Русский", "Russian", 'ru-RU', false],
    ['nso', "Sepedi", "Sepedi", 'nso-ZA', false],
    ['sm', "Samoa", "Samoan", 'sm-WS', false],
    ['sa', "संस्कृतम्", "Sanskrit", 'sa-IN', false],
    ['gd', "Gàidhlig", "Scots Gaelic", 'gd-GB', false],
    ['sr', "Српски", "Serbian", 'sr-RS', false],
    ['st', "Sesotho", "Sesotho", 'st-ZA', false],
    ['sn', "Shona", "Shona", 'sn-ZW', false],
    ['sd', "سنڌي", "Sindhi", 'sd-PK', true],
    ['si', "සිංහල", "Sinhala", 'si-LK', false],
    ['sk', "Slovenčina", "Slovak", 'sk-SK', false],
    ['sl', "Slovenščina", "Slovenian", 'sl-SI', false],
    ['so', "Soomaali", "Somali", 'so-SO', false],
    ['es', "Español", "Spanish", 'es-ES', false],
    ['su', "Basa Sunda", "Sundanese", 'su-ID', false],
    ['sw', "Kiswahili", "Swahili", 'sw-KE', false],
    ['sv', "Svenska", "Swedish", 'sv-SE', false],
    ['tg', "Тоҷикӣ", "Tajik", 'tg-TJ', false],
    ['ta', "தமிழ்", "Tamil", 'ta-IN', false],
    ['tt', "Татарча", "Tatar", 'tt-RU', false],
    ['te', "తెలుగు", "Telugu", 'te-IN', false],
    ['th', "ไทย", "Thai", 'th-TH', false],
    ['ti', "ትግርኛ", "Tigrinya", 'ti-ER', false],
    ['ts', "Xitsonga", "Tsonga", 'ts-ZA', false],
    ['tr', "Türkçe", "Turkish", 'tr-TR', false],
    ['tk', "Türkmen", "Turkmen", 'tk-TM', false],
    ['ak', "Twi", "Twi", 'ak-GH', false],
    ['uk', "Українська", "Ukrainian", 'uk-UA', false],
    ['ur', "اردو", "Urdu", 'ur-PK', true],
    ['ug', "ئۇيغۇرچە", "Uyghur", 'ug-CN', true],
    ['uz', "Oʻzbekcha", "Uzbek", 'uz-UZ', false],
    ['vi', "Tiếng Việt", "Vietnamese", 'vi-VN', false],
    ['cy', "Cymraeg", "Welsh", 'cy-GB', false],
    ['xh', "isiXhosa", "Xhosa", 'xh-ZA', false],
    ['yi', "ייִדיש", "Yiddish", 'yi', true],
    ['yo', "Yorùbá", "Yoruba", 'yo-NG', false],
    ['zu', "isiZulu", "Zulu", 'zu-ZA', false]
  ];
  // страна (или регион) языка -> файл флага img/flags/<код>.svg; пустая строка — значок-глобус
  var FLAGS = {
    af:'za', sq:'al', am:'et', ar:'sa', hy:'am', as:'in', ay:'bo', az:'az', bm:'ml', eu:'es-pv', be:'by',
    bn:'bd', bho:'in', bs:'ba', bg:'bg', ca:'es-ct', ceb:'ph', ny:'mw', 'zh-CN':'cn', 'zh-TW':'tw', co:'fr',
    hr:'hr', cs:'cz', da:'dk', dv:'mv', doi:'in', nl:'nl', en:'gb', eo:'', et:'ee', ee:'gh', tl:'ph', fi:'fi',
    fr:'fr', fy:'nl', gl:'es-ga', ka:'ge', de:'de', el:'gr', gn:'py', gu:'in', ht:'ht', ha:'ng', haw:'us',
    he:'il', hi:'in', hmn:'', hu:'hu', is:'is', ig:'ng', ilo:'ph', id:'id', ga:'ie', it:'it', ja:'jp', jv:'id',
    kn:'in', kk:'kz', km:'kh', rw:'rw', gom:'in', ko:'kr', kri:'sl', ku:'tr', ckb:'iq', ky:'kg', lo:'la',
    la:'', lv:'lv', ln:'cd', lt:'lt', lg:'ug', lb:'lu', mk:'mk', mai:'in', mg:'mg', ms:'my', ml:'in', mt:'mt',
    mi:'nz', mr:'in', lus:'in', mn:'mn', my:'mm', ne:'np', no:'no', or:'in', om:'et', ps:'af', fa:'ir',
    pl:'pl', pt:'br', pa:'in', qu:'pe', ro:'ro', ru:'ru', nso:'za', sm:'ws', sa:'in', gd:'gb-sct', sr:'rs',
    st:'za', sn:'zw', sd:'pk', si:'lk', sk:'sk', sl:'si', so:'so', es:'es', su:'id', sw:'ke', sv:'se', tg:'tj',
    ta:'in', tt:'ru', te:'in', th:'th', ti:'er', ts:'za', tr:'tr', tk:'tm', ak:'gh', uk:'ua', ur:'pk', ug:'cn',
    uz:'uz', vi:'vn', cy:'gb-wls', xh:'za', yi:'il', yo:'ng', zu:'za'
  };
  var byCode = {};
  LANGS.forEach(function (l) { byCode[l[0]] = l; });

  var dicts = {};
  var waiters = {};
  var current = 'ru';
  var listeners = [];
  var started = false; // до загрузки словаря разметку не трогаем
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  function load(code) {
    if (dicts[code] || code === 'ru') return Promise.resolve(dicts[code] || null);
    if (waiters[code]) return waiters[code].promise;
    var w = {};
    w.promise = new Promise(function (res, rej) { w.resolve = res; w.reject = rej; });
    waiters[code] = w;
    var s = document.createElement('script');
    s.src = 'js/i18n/' + code + '.js?v=2612.3';
    s.async = true;
    s.onerror = function () { delete waiters[code]; w.reject(new Error('i18n: ' + code)); };
    document.head.appendChild(s);
    return w.promise;
  }

  var I18n = window.GalaxyI18n = {
    langs: LANGS,
    lang: current,
    add: function (code, d) {
      dicts[code] = d;
      var w = waiters[code];
      if (w) { delete waiters[code]; w.resolve(d); }
      if (started && code === current) I18n.apply();
    },
    t: function (key, fallback) {
      var d = dicts[current];
      if (d && d[key] != null && d[key] !== '') return d[key];
      var r = dicts.ru;
      if (r && r[key] != null) return r[key];
      return fallback != null ? fallback : '';
    },
    dict: function (code) { return dicts[code || current] || null; },
    locale: function (code) { var l = byCode[code || current]; return l ? l[3] : 'ru-RU'; },
    onChange: function (fn) { listeners.push(fn); },
    apply: function () {
      if (!dicts[current] && !dicts.ru) return;
      var l = byCode[current] || byCode.ru;
      doc.setAttribute('lang', l[0]);
      doc.setAttribute('dir', l[4] ? 'rtl' : 'ltr');
      $$('[data-i18n]').forEach(function (el) {
        var v = I18n.t(el.getAttribute('data-i18n'));
        if (el.textContent !== v) el.textContent = v;
      });
      $$('[data-i18n-aria-label],[data-i18n-title],[data-i18n-content],[data-i18n-alt],[data-i18n-placeholder]').forEach(function (el) {
        for (var i = 0; i < el.attributes.length; i++) {
          var a = el.attributes[i];
          if (a.name.indexOf('data-i18n-') === 0) el.setAttribute(a.name.slice(10), I18n.t(a.value));
        }
      });
      var c = $('#lang-code');
      if (c) c.textContent = l[0].split('-')[0].toUpperCase();
      listeners.forEach(function (fn) { try { fn(current); } catch (e) {} });
    },
    setLang: function (code) {
      if (!byCode[code]) code = 'ru';
      return load(code).then(function () {
        current = code;
        I18n.lang = current;
        try { localStorage.setItem(STORE, code); } catch (e) {}
        I18n.apply();
        if (!modal.hidden) { buildList(search.value); markCurrent(); }
      }, function () {});
    }
  };

  /* ---------- Окно выбора языка ---------- */
  var btn = $('#lang-btn');
  var modal = document.createElement('div');
  modal.className = 'lang-modal';
  modal.id = 'lang-modal';
  modal.hidden = true;
  modal.innerHTML =
    '<div class="lang-backdrop" data-lang-close></div>' +
    '<div class="lang-panel" role="dialog" aria-modal="true" aria-labelledby="lang-title">' +
      '<div class="lang-head">' +
        '<h2 class="lang-title" id="lang-title" data-i18n="yazyk-sayta">Язык сайта</h2>' +
        '<button type="button" class="lang-close" data-lang-close aria-label="Закрыть" data-i18n-aria-label="zakryt"><span aria-hidden="true">×</span></button>' +
      '</div>' +
      '<input class="lang-search" type="search" autocomplete="off" spellcheck="false" placeholder="Поиск языка…" data-i18n-placeholder="poisk-yazyka" aria-label="Поиск языка" data-i18n-aria-label="poisk-yazyka-aria">' +
      '<ul class="lang-list" role="listbox" aria-labelledby="lang-title"></ul>' +
      '<p class="lang-note" data-i18n="perevody-avtomaticheskie">Переводы автоматические: возможны неточности. Английские названия продуктов и приложений оставлены как есть.</p>' +
    '</div>';
  document.body.appendChild(modal);
  var list = $('.lang-list', modal), search = $('.lang-search', modal), lastFocus = null;

  var GLOBE_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false">' +
    '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/>' +
    '<path d="M3 12h18M12 3c2.7 2.6 4 5.6 4 9s-1.3 6.4-4 9c-2.7-2.6-4-5.6-4-9s1.3-6.4 4-9z" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
  function buildList(q) {
    q = (q || '').trim().toLowerCase();
    var items = LANGS.filter(function (l) {
      return !q || l[1].toLowerCase().indexOf(q) >= 0 || l[2].toLowerCase().indexOf(q) >= 0 || l[0].toLowerCase().indexOf(q) === 0;
    });
    list.innerHTML = items.length ? items.map(function (l) {
      var f = FLAGS[l[0]];
      var flag = f
        ? '<img class="lang-flag" src="img/flags/' + f + '.svg" alt="" width="24" height="18">'
        : '<span class="lang-flag lang-flag-none" aria-hidden="true">' + GLOBE_SVG + '</span>';
      return '<li role="presentation"><button type="button" class="lang-item' + (l[0] === current ? ' is-on' : '') +
        '" role="option" aria-selected="' + (l[0] === current) + '" data-code="' + l[0] + '" lang="' + l[0] + '">' +
        flag + '<span class="lang-item-name">' + l[1] + '</span><span class="lang-item-en">' + l[2] + '</span></button></li>';
    }).join('') : '<li class="lang-empty" aria-live="polite">' + I18n.t('nichego-ne-naydeno') + '</li>';
  }
  function markCurrent() {
    $$('.lang-item', list).forEach(function (b) {
      var on = b.getAttribute('data-code') === current;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }
  function open() {
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('lang-open');
    if (btn) btn.setAttribute('aria-expanded', 'true');
    search.value = '';
    buildList('');
    var on = $('.lang-item.is-on', list);
    if (on && on.scrollIntoView) on.scrollIntoView({ block: 'center' });
    setTimeout(function () { search.focus(); }, 30);
  }
  function close() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('lang-open');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (btn) btn.addEventListener('click', function () { if (modal.hidden) open(); else close(); });
  modal.addEventListener('click', function (e) {
    var t = e.target;
    var cl = t.closest ? t.closest('[data-lang-close]') : null;
    if (cl) { close(); return; }
    var it = t.closest ? t.closest('.lang-item') : null;
    if (it) I18n.setLang(it.getAttribute('data-code')).then(close);
  });
  search.addEventListener('input', function () { buildList(search.value); });
  document.addEventListener('keydown', function (e) {
    if (!modal.hidden && (e.key === 'Escape' || e.key === 'Esc')) { e.preventDefault(); close(); }
  });

  started = true;
  I18n.apply();
  var saved = null;
  try { saved = localStorage.getItem(STORE); } catch (e) {}
  if (saved && saved !== 'ru' && byCode[saved]) I18n.setLang(saved);
})();
