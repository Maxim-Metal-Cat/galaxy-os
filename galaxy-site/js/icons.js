/* Иконки, обои и акцентные цвета Galaxy OS 26.12 (все — инлайн-SVG, без внешних ресурсов) */
window.Galaxy = window.Galaxy || {};
(function () {
  const gearTeeth = [0, 45, 90, 135, 180, 225, 270, 315]
    .map(a => `<rect x="28.5" y="3" width="7" height="13" rx="2.5" fill="#fff" transform="rotate(${a} 32 32)"/>`)
    .join('');
  const star = (x, y, s, o) => `<circle cx="${x}" cy="${y}" r="${s}" fill="#fff" opacity="${o}"/>`;

  Galaxy.icons = {
    galaxy: `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="ic-gal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5c9dff"/><stop offset=".5" stop-color="#8a5cff"/><stop offset="1" stop-color="#ff5c9d"/></linearGradient></defs><g transform="rotate(-24 32 32)"><ellipse cx="32" cy="32" rx="25" ry="10" fill="none" stroke="url(#ic-gal)" stroke-width="5"/><ellipse cx="32" cy="32" rx="15" ry="5.5" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2.5"/></g><circle cx="32" cy="32" r="6" fill="#fff"/></svg>`,

    finder: `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="ic-fin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd4ff"/><stop offset="1" stop-color="#1c7dff"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="14" fill="url(#ic-fin)"/><path d="M32 2 H18 A14 14 0 0 0 4 16 V48 A14 14 0 0 0 18 62 H32 Z" fill="#fff" opacity=".22"/><path d="M22 22 v10 M42 22 v10" stroke="#0f3f7a" stroke-width="4" stroke-linecap="round"/><path d="M20 44 c7 6 17 6 24 0" fill="none" stroke="#0f3f7a" stroke-width="4" stroke-linecap="round"/></svg>`,

    launchpad: `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="ic-lp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f5f9"/><stop offset="1" stop-color="#c9ccd8"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="14" fill="url(#ic-lp)"/><g><rect x="12" y="12" width="11" height="11" rx="3" fill="#ff6b6b"/><rect x="26.5" y="12" width="11" height="11" rx="3" fill="#ffb84d"/><rect x="41" y="12" width="11" height="11" rx="3" fill="#4dd07a"/><rect x="12" y="26.5" width="11" height="11" rx="3" fill="#4da3ff"/><rect x="26.5" y="26.5" width="11" height="11" rx="3" fill="#b47dff"/><rect x="41" y="26.5" width="11" height="11" rx="3" fill="#ff7dbb"/><rect x="12" y="41" width="11" height="11" rx="3" fill="#39c6c6"/><rect x="26.5" y="41" width="11" height="11" rx="3" fill="#f4f4f8"/><rect x="41" y="41" width="11" height="11" rx="3" fill="#5c6b8a"/></g></svg>`,

    calendar: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="14" fill="#fff"/><path d="M16 2 H48 A14 14 0 0 1 62 16 V20 H2 V16 A14 14 0 0 1 16 2 Z" fill="#ff453a"/><text x="32" y="15.5" text-anchor="middle" font-family="system-ui, sans-serif" font-size="9" font-weight="700" fill="#fff">26.12</text><text x="32" y="51" text-anchor="middle" font-family="system-ui, sans-serif" font-size="30" font-weight="700" fill="#1c1c1e">26</text></svg>`,

    notes: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="14" fill="#fff"/><path d="M16 2 H48 A14 14 0 0 1 62 16 V19 H2 V16 A14 14 0 0 1 16 2 Z" fill="#ffd43b"/><rect x="12" y="27" width="40" height="3.5" rx="1.75" fill="#d7d7de"/><rect x="12" y="36" width="40" height="3.5" rx="1.75" fill="#d7d7de"/><rect x="12" y="45" width="26" height="3.5" rx="1.75" fill="#d7d7de"/></svg>`,

    calculator: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="14" fill="#2b2b30"/><rect x="10" y="9" width="44" height="12" rx="3" fill="#17171a"/><rect x="10" y="26" width="12" height="9" rx="2.5" fill="#8e8e93"/><rect x="26" y="26" width="12" height="9" rx="2.5" fill="#8e8e93"/><rect x="42" y="26" width="12" height="9" rx="2.5" fill="#ff9f0a"/><rect x="10" y="38" width="12" height="9" rx="2.5" fill="#8e8e93"/><rect x="26" y="38" width="12" height="9" rx="2.5" fill="#8e8e93"/><rect x="42" y="38" width="12" height="9" rx="2.5" fill="#ff9f0a"/><rect x="10" y="50" width="28" height="6" rx="2" fill="#8e8e93"/><rect x="42" y="50" width="12" height="6" rx="2" fill="#ff9f0a"/></svg>`,

    terminal: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="14" fill="#1c1c1e"/><rect x="2" y="2" width="60" height="12" rx="14" fill="#3a3a3f"/><rect x="2" y="8" width="60" height="6" fill="#3a3a3f"/><circle cx="11" cy="8" r="2" fill="#ff5f57"/><circle cx="18" cy="8" r="2" fill="#febc2e"/><circle cx="25" cy="8" r="2" fill="#28c840"/><path d="M13 27 l10 8 -10 8" fill="none" stroke="#4ade80" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="28" y="42" width="20" height="4.5" rx="2.25" fill="#e5e5ea"/></svg>`,

    settings: `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="ic-set" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a7abb8"/><stop offset="1" stop-color="#63687a"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="14" fill="url(#ic-set)"/>${gearTeeth}<circle cx="32" cy="32" r="19" fill="#fff"/><circle cx="32" cy="32" r="12.5" fill="#7c8194"/><circle cx="32" cy="32" r="5" fill="#fff"/></svg>`,

    about: `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="ic-abt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#160f38"/><stop offset=".6" stop-color="#3b1e7a"/><stop offset="1" stop-color="#0f1c4d"/></linearGradient><linearGradient id="ic-abt2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5c9dff"/><stop offset=".5" stop-color="#c86bff"/><stop offset="1" stop-color="#ff5c9d"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="14" fill="url(#ic-abt)"/>${star(14, 16, 1.2, '.8')}${star(50, 12, 1.4, '.7')}${star(48, 48, 1.2, '.7')}${star(12, 46, 1, '.6')}<g transform="rotate(-24 32 32)"><ellipse cx="32" cy="32" rx="23" ry="9" fill="none" stroke="url(#ic-abt2)" stroke-width="4"/><ellipse cx="32" cy="32" rx="13" ry="5" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2"/></g><circle cx="32" cy="32" r="5.5" fill="#fff"/></svg>`,

    trash: `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="ic-tr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2f3f7"/><stop offset="1" stop-color="#b9bdcc"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="14" fill="url(#ic-tr)"/><rect x="17" y="20" width="30" height="5" rx="2.5" fill="#6b7082"/><rect x="26" y="14" width="12" height="5" rx="2.5" fill="#6b7082"/><path d="M20 28 H44 L41.5 51 A4 4 0 0 1 37.5 54.5 H26.5 A4 4 0 0 1 22.5 51 Z" fill="#8a90a3"/><path d="M27 34 V48 M32 34 V48 M37 34 V48" stroke="#e9ebf2" stroke-width="2.5" stroke-linecap="round"/></svg>`,

    textedit: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 6 H40 L52 18 V56 A4 4 0 0 1 48 60 H12 A4 4 0 0 1 8 56 V10 A4 4 0 0 1 12 6 Z" fill="#fff" stroke="#c9ccd8" stroke-width="1.5"/><path d="M40 6 L52 18 H44 A4 4 0 0 1 40 14 Z" fill="#dfe2ec"/><rect x="16" y="26" width="28" height="3" rx="1.5" fill="#9aa0b5"/><rect x="16" y="34" width="28" height="3" rx="1.5" fill="#9aa0b5"/><rect x="16" y="42" width="20" height="3" rx="1.5" fill="#9aa0b5"/><rect x="16" y="50" width="24" height="3" rx="1.5" fill="#9aa0b5"/></svg>`,

    folder: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M6 14 A5 5 0 0 1 11 9 H25 L31 16 H53 A5 5 0 0 1 58 21 V26 H6 Z" fill="#4f9dff"/><path d="M6 24 H58 V51 A5 5 0 0 1 53 56 H11 A5 5 0 0 1 6 51 Z" fill="#7db8ff"/></svg>`,

    file: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 6 H38 L50 18 V56 A4 4 0 0 1 46 60 H14 A4 4 0 0 1 10 56 V10 A4 4 0 0 1 14 6 Z" fill="#f7f8fc" stroke="#c9ccd8" stroke-width="1.5"/><path d="M38 6 L50 18 H42 A4 4 0 0 1 38 14 Z" fill="#dfe2ec"/><rect x="18" y="28" width="24" height="3" rx="1.5" fill="#9aa0b5"/><rect x="18" y="36" width="24" height="3" rx="1.5" fill="#9aa0b5"/><rect x="18" y="44" width="16" height="3" rx="1.5" fill="#9aa0b5"/></svg>`,

    app: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="14" fill="#e5e7f0"/><rect x="14" y="14" width="14" height="14" rx="4" fill="#7db8ff"/><rect x="36" y="14" width="14" height="14" rx="4" fill="#ff9f9f"/><rect x="14" y="36" width="14" height="14" rx="4" fill="#9fe3a8"/><rect x="36" y="36" width="14" height="14" rx="4" fill="#d0b3ff"/></svg>`,

    /* Иконки строки меню (24×24, наследуют цвет) */
    github: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>`,
    globe: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.6 2.5 4 5.6 4 9s-1.4 6.5-4 9c-2.6-2.5-4-5.6-4-9s1.4-6.5 4-9z"/></svg>`,
    wifi: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 9.5a14 14 0 0 1 18 0"/><path d="M6.5 13a9 9 0 0 1 11 0"/><path d="M10 16.5a4 4 0 0 1 4 0"/><circle cx="12" cy="19.4" r="1.2" fill="currentColor" stroke="none"/></svg>`,
    wifiOff: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 9.5a14 14 0 0 1 18 0" opacity=".35"/><path d="M6.5 13a9 9 0 0 1 11 0" opacity=".35"/><path d="M4 4 L20 20"/></svg>`,
    bluetooth: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7.5 L17 16.5 L12 21 V3 L17 7.5 L7 16.5"/></svg>`,
    battery: `<svg viewBox="0 0 30 16" aria-hidden="true"><rect x="1" y="2" width="24" height="12" rx="3.5" fill="none" stroke="currentColor" stroke-width="1.6" opacity=".55"/><rect x="3" y="4" width="20" height="8" rx="2" fill="currentColor"/><rect x="26.5" y="5.5" width="2.2" height="5" rx="1.1" fill="currentColor" opacity=".55"/></svg>`,
    controlCenter: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3.5" y="3.5" width="17" height="17" rx="5" opacity=".5"/><path d="M12 3.5 V20.5 M3.5 12 H20.5"/></svg>`,
    volume: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5 H8 L13 5.5 V18.5 L8 14.5 H4 Z" fill="currentColor" stroke="none"/><path d="M16.5 9 a4.5 4.5 0 0 1 0 6"/><path d="M19 6.5 a8 8 0 0 1 0 11"/></svg>`,
    brightness: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5 V5 M12 19 V21.5 M2.5 12 H5 M19 12 H21.5 M5.3 5.3 L7 7 M17 17 L18.7 18.7 M18.7 5.3 L17 7 M7 17 L5.3 18.7"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5 A8.5 8.5 0 0 1 9.5 4 A8.5 8.5 0 1 0 20 14.5 Z"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5 V5 M12 19 V21.5 M2.5 12 H5 M19 12 H21.5 M5.3 5.3 L7 7 M17 17 L18.7 18.7 M18.7 5.3 L17 7 M7 17 L5.3 18.7"/></svg>`,
    chevronLeft: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5 L8 12 L15 19"/></svg>`,
    chevronRight: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5 L16 12 L9 19"/></svg>`,
    plus: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5 V19 M5 12 H19"/></svg>`,
    search: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6"/><path d="M15.5 15.5 L20.5 20.5"/></svg>`,
    lock: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="10.5" width="14" height="10" rx="3"/><path d="M8 10.5 V8 a4 4 0 0 1 8 0 V10.5"/></svg>`,
    power: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 3 V11"/><path d="M6.5 6.5 a8 8 0 1 0 11 0"/></svg>`,
    sound: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9.5 H8 L13 5.5 V18.5 L8 14.5 H4 Z" fill="currentColor" stroke="none"/><path d="M16.5 9.5 a3.5 3.5 0 0 1 0 5"/></svg>`,
    display: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="12" rx="2.5"/><path d="M8.5 20 H15.5 M12 16.5 V20"/></svg>`,
    wallpaper: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.6" fill="currentColor" stroke="none"/><path d="M4 17 L9.5 12 L13 15 L16 12.5 L20 16.5"/></svg>`,
    info: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11 V16.5"/><circle cx="12" cy="7.8" r="1.1" fill="currentColor" stroke="none"/></svg>`
  };

  Galaxy.wallpapers = [
    { id: 'galaxy',    name: 'Галактика',   url: 'assets/wallpapers/galaxy.svg' },
    { id: 'aurora',    name: 'Сияние',      url: 'assets/wallpapers/aurora.svg' },
    { id: 'sunset',    name: 'Закат',       url: 'assets/wallpapers/sunset.svg' },
    { id: 'midnight',  name: 'Полночь',     url: 'assets/wallpapers/midnight.svg' },
    { id: 'graphite',  name: 'Графит',      url: 'assets/wallpapers/graphite.svg' }
  ];

  Galaxy.accents = [
    { id: 'blue',    name: 'Синий',      color: '#0a84ff' },
    { id: 'purple',  name: 'Фиолетовый', color: '#bf5af2' },
    { id: 'pink',    name: 'Розовый',    color: '#ff375f' },
    { id: 'orange',  name: 'Оранжевый',  color: '#ff9f0a' },
    { id: 'green',   name: 'Зелёный',    color: '#30d158' },
    { id: 'graphite',name: 'Графит',     color: '#8e8e93' }
  ];

  Galaxy.icon = function (id) { return Galaxy.icons[id] || Galaxy.icons.app; };
})();
