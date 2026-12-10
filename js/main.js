/* Comportament comú a totes les pàgines de MAGMA */
(function () {
  const root = document.documentElement;

  // Tema clar/fosc (es recorda la preferència)
  try {
    const saved = localStorage.getItem('magma-theme');
    if (saved) root.dataset.theme = saved;
  } catch (e) {}
  const themeBtn = document.getElementById('themeBtn');
  if (themeBtn) {
    const paint = () => { themeBtn.textContent = root.dataset.theme === 'light' ? '🌙' : '☀️'; };
    paint();
    themeBtn.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
      try { localStorage.setItem('magma-theme', root.dataset.theme); } catch (e) {}
      paint();
    });
  }

  // Menú mòbil
  const toggle = document.getElementById('menuToggle');
  const links = document.getElementById('navLinks');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
    });
    links.addEventListener('click', e => { if (e.target.tagName === 'A') links.classList.remove('open'); });
  }

  // Horaris: 0 = diumenge ... 6 = dissabte; franges en minuts
  const h = (a, b) => [a * 60, b * 60];
  const HOURS = {
    0: [h(13, 17)],
    1: [],
    2: [h(13, 16), h(20, 23)],
    3: [h(13, 16), h(20, 23)],
    4: [h(13, 16), h(20, 23)],
    5: [h(13, 16), h(20, 23.5)],
    6: [h(13, 16), h(20, 23.5)]
  };
  window.MAGMA_HOURS = HOURS;

  const badge = document.getElementById('openBadge');
  if (badge) {
    const now = new Date();
    const m = now.getHours() * 60 + now.getMinutes();
    const slots = HOURS[now.getDay()];
    const open = slots.some(([a, b]) => m >= a && m < b);
    const dot = badge.querySelector('.dot');
    const txt = badge.querySelector('.dot + span');
    dot.classList.add(open ? 'on' : 'off');
    const es = root.lang === 'es';
    txt.textContent = open ? (es ? 'Abierto ahora mismo' : 'Obert ara mateix') : (es ? 'Cerrado en este momento' : 'Tancat en aquest moment');
  }
  const today = document.querySelector('.hours tr[data-day="' + new Date().getDay() + '"]');
  if (today) today.classList.add('today');

  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
