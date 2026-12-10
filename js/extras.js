/* MAGMA · extras visuals comuns: menú ☰ amb totes les zones, fons animat futurista i animacions d'entrada.
   Es carrega des de totes les pàgines. Respecta «redueix moviment» i s'atura si la pestanya està amagada. */
(function () {
  const me = document.currentScript;
  const root = new URL('../', me.src).href;           // arrel del web
  const lang = (document.documentElement.lang || 'ca').startsWith('es') ? 'es' : 'ca';
  const T = (ca, es) => (lang === 'es' ? es : ca);
  const page = document.body.dataset.page || '';
  let pref = null; try { pref = localStorage.getItem('magma-fx'); } catch (e) {}
  const reduce = pref === 'off';          // els efectes van activats per defecte; es poden apagar des del menú ☰
  document.documentElement.classList.toggle('fx-off', reduce);

  const css = document.createElement('link');
  css.rel = 'stylesheet'; css.href = root + 'css/fx.css?v=4';
  document.head.appendChild(css);

  /* ---------- Menú ☰ amb totes les zones ---------- */
  const pub = f => root + (lang === 'es' ? 'es/' : '') + f;
  const GROUPS = [
    [T('Restaurant', 'Restaurante'), [
      ['🏠', T('Inici', 'Inicio'), pub('index.html'), T('La web del restaurant', 'La web del restaurante')],
      ['🍽️', T('Carta', 'Carta'), pub('carta.html'), T('Plats, al·lèrgens i preus', 'Platos, alérgenos y precios')],
      ['📅', T('Reservar taula', 'Reservar mesa'), pub('index.html') + '#reserves', T('Formulari de reserva', 'Formulario de reserva')],
      ['📱', T('Codi QR', 'Código QR'), pub('qr.html'), T('Suport de taula', 'Soporte de mesa')],
      ['📘', T('Memòria', 'Memoria'), pub('memoria.html'), T('Respostes del projecte', 'Respuestas del proyecto')]]],
    [T('Experiència', 'Experiencia'), [
      ['🎬', T('Presentació', 'Presentación'), root + 'presentacio.html', T('Tot el restaurant, en diapositives', 'Todo el restaurante, en diapositivas')],
      ['🏛️', T('Visita 3D', 'Visita 3D'), root + 'restaurant3d.html', T('Recorre el local tipus Street View', 'Recorre el local tipo Street View')]]],
    [T('Màrqueting', 'Marketing') + ' · ' + T('NOU', 'NUEVO'), [
      ['📣', T('Estratègia', 'Estrategia'), root + 'marketing.html#est', T('Objectius i embut', 'Objetivos y embudo')],
      ['🔎', T('Competència', 'Competencia'), root + 'marketing.html#comp', T('3 restaurants reals', '3 restaurantes reales')],
      ['🎯', T('Client objectiu', 'Cliente objetivo'), root + 'marketing.html#cli', T('Perfils de client', 'Perfiles de cliente')],
      ['🎨', T('Publicacions', 'Publicaciones'), root + 'marketing.html#post', T('6 dissenys descarregables', '6 diseños descargables')],
      ['🗓️', T('Calendari', 'Calendario'), root + 'marketing.html#cal', T('2 setmanes de contingut', '2 semanas de contenido')],
      ['⭐', T('Reputació', 'Reputación'), root + 'marketing.html#rep', T('Respostes a ressenyes', 'Respuestas a reseñas')],
      ['💶', T('Campanya 150 €', 'Campaña 150 €'), root + 'marketing.html#camp', T('Pressupost i resultats', 'Presupuesto y resultados')],
      ['🌐', T('Integració web', 'Integración web'), root + 'marketing.html#web', T('Banner, novetats i xarxes', 'Banner, novedades y redes')]]],
    [T('Gestió interna', 'Gestión interna'), [
      ['🧾', 'TPV', root + 'tpv.html', T('Sala, cuina i cobrament', 'Sala, cocina y cobro')],
      ['🗓️', T('Reserves', 'Reservas'), root + 'gestio-reserves.html', T('Gestor de reserves', 'Gestor de reservas')],
      ['👥', T('Personal', 'Personal'), root + 'personal.html', T('Quadrant i fitxatge', 'Cuadrante y fichaje')],
      ['📦', T('Magatzem', 'Almacén'), root + 'almacen.html', T('Estoc, lots i proveïdors', 'Stock, lotes y proveedores')],
      ['🛒', T('Compres (Makro)', 'Compras (Makro)'), root + 'almacen.html#buy', T('Comanda a proveïdors simulada', 'Pedido a proveedores simulado')],
      ['📚', T('Documentació', 'Documentación'), root + 'documentacio.html', T('Respostes i evidències', 'Respuestas y evidencias')]]]
  ];
  const cur = location.pathname.split('/').pop() || 'index.html';
  const ov = document.createElement('div');
  ov.className = 'zmenu'; ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', T('Totes les zones', 'Todas las zonas'));
  ov.innerHTML = `<div class="zbox"><button class="zclose" aria-label="${T('Tanca', 'Cierra')}">✕</button>
    <div class="zhead"><span class="brand-mark">M</span><b>MAGMA</b><span>${T('Totes les zones', 'Todas las zonas')}</span><button class="zfx" id="zfx" aria-pressed="${!reduce}">✨ ${T('Efectes', 'Efectos')}: <b>${reduce ? 'OFF' : 'ON'}</b></button></div>
    ${GROUPS.map(([g, items]) => `<h3>${g}</h3><div class="zgrid">${items.map(([ic, n, h, d]) => `<a href="${h}" ${(h.split('#')[0].endsWith('/' + cur) && (h.split('#')[1] || '') === location.hash.slice(1)) ? 'class="here"' : ''}><span class="zi">${ic}</span><b>${n}</b><small>${d}</small></a>`).join('')}</div>`).join('')}
  </div>`;
  document.body.appendChild(ov);

  const btn = document.createElement('button');
  btn.className = 'zburger'; btn.setAttribute('aria-label', T('Obre el menú de zones', 'Abre el menú de zonas')); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<i></i><i></i><i></i>';
  const host = document.querySelector('.appbar .in') || document.querySelector('.nav .container');
  if (host) host.insertBefore(btn, host.firstChild); else { btn.classList.add('float'); document.body.appendChild(btn); }
  const open = v => { ov.hidden = !v; btn.setAttribute('aria-expanded', v); document.body.classList.toggle('zopen', v); if (v) ov.querySelector('.zclose').focus(); else btn.focus(); };
  btn.addEventListener('click', () => open(ov.hidden));
  ov.addEventListener('click', e => { if (e.target.closest('#zfx')) { try { localStorage.setItem('magma-fx', reduce ? 'on' : 'off'); } catch (x) {} location.reload(); return; } if (e.target === ov || e.target.closest('.zclose')) open(false); else if (e.target.closest('a')) open(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.hidden) open(false); });

  /* ---------- Animacions d'entrada ---------- */
  const SEL = '.panel, .kpi, .staff-cards > *, .card, .dish, .step, main h2, .container > h2, .hero .container > *, section > .container > *';
  function reveal() {
    if (reduce || !('IntersectionObserver' in window)) return;
    const els = [...document.querySelectorAll(SEL)].filter(el => !el.closest('.zmenu, .modal, .slide, #buyGrid, #buyOrders'));
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('fx-in'); io.unobserve(e.target); } }), { threshold: 0.08 });
    els.forEach((el, i) => { el.classList.add('fx-r'); el.style.setProperty('--d', (i % 6) * 60 + 'ms'); io.observe(el); });
    setTimeout(() => els.forEach(el => el.classList.add('fx-in')), 3500);   // xarxa de seguretat
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reveal); else reveal();

  /* ---------- Fons animat futurista ---------- */
  if (reduce || page === 'deck' || page === '3d') return;
  const cv = document.createElement('canvas');
  cv.className = 'fxbg'; cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const g = cv.getContext('2d');
  let W, H, dpr, mx = 0.5, my = 0.5, run = true, N = 64, t0 = 0, slow = 0;
  const P = [];
  const col = () => { const c = getComputedStyle(document.documentElement).getPropertyValue('--ember').trim(); return /^#[0-9a-f]{6}$/i.test(c) ? c : '#ff5a1f'; };
  let C = col(); const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(',');
  let R = rgb(C);
  const light = () => document.documentElement.dataset.theme === 'light';
  function size() { dpr = Math.min(devicePixelRatio || 1, 1.5); W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px'; }
  const mk = () => ({ x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 1.6 + .5) * dpr, vx: (Math.random() - .5) * .15 * dpr, vy: -(Math.random() * .35 + .08) * dpr, h: Math.random() });
  function init() { size(); P.length = 0; for (let i = 0; i < N; i++) P.push(mk()); C = col(); R = rgb(C); }
  addEventListener('resize', init);
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth; my = e.clientY / innerHeight; }, { passive: true });
  document.addEventListener('visibilitychange', () => { run = !document.hidden; if (run) { last = performance.now(); requestAnimationFrame(frame); } });
  new MutationObserver(() => { C = col(); R = rgb(C); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  function grid(t) {                       // terra de graella neó en perspectiva
    const hz = H * .62, a = light() ? .16 : .30;
    g.save(); g.lineWidth = dpr; g.strokeStyle = `rgba(${R},${a})`;
    const vx = W * (.5 + (mx - .5) * .12);
    for (let i = -14; i <= 14; i++) { g.beginPath(); g.moveTo(vx + i * 14 * dpr, hz); g.lineTo(vx + i * W * .11, H); g.stroke(); }
    const off = (t * .00035) % 1;
    for (let k = 0; k < 14; k++) { const p = ((k + off) / 14), y = hz + (H - hz) * p * p; g.globalAlpha = Math.min(1, p * 1.6); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.restore();
    const gr = g.createLinearGradient(0, hz - 60 * dpr, 0, hz + 40 * dpr);
    gr.addColorStop(0, `rgba(${R},0)`); gr.addColorStop(.5, `rgba(${R},${light() ? .08 : .16})`); gr.addColorStop(1, `rgba(${R},0)`);
    g.fillStyle = gr; g.fillRect(0, hz - 60 * dpr, W, 100 * dpr);
  }
  function orbs(t) {                       // boires de llum lentes
    [[.2, .25, 340], [.8, .7, 420], [.55, .1, 280]].forEach(([x, y, r], i) => {
      const cx = W * (x + Math.sin(t * .00012 + i * 2) * .06 + (mx - .5) * .03), cy = H * (y + Math.cos(t * .0001 + i) * .05), rr = r * dpr;
      const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rr); gr.addColorStop(0, `rgba(${R},${light() ? .07 : .15})`); gr.addColorStop(1, `rgba(${R},0)`);
      g.fillStyle = gr; g.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
    });
  }
  let last = 0;
  function frame(now) {
    if (!run) return;
    const dt = now - last; last = now;
    if (dt > 34) slow++; else if (slow > 0) slow -= .5;
    if (slow > 40 && N > 22) { N = Math.max(22, N - 12); P.length = Math.min(P.length, N); slow = 0; }
    g.clearRect(0, 0, W, H);
    orbs(now); grid(now);
    const lk = 120 * dpr, al = light() ? .35 : .8;
    for (let i = 0; i < P.length; i++) {
      const p = P[i]; p.x += p.vx + (mx - .5) * .12 * dpr; p.y += p.vy;
      if (p.y < -10 || p.x < -10 || p.x > W + 10) Object.assign(p, mk(), { y: H + 8 });
      const tw = .5 + .5 * Math.sin(now * .002 + p.h * 9);
      g.fillStyle = `rgba(${R},${al * (.35 + tw * .65)})`;
      g.shadowColor = C; g.shadowBlur = 8 * dpr;
      g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.283); g.fill();
      g.shadowBlur = 0;
      for (let j = i + 1; j < P.length; j++) {
        const q = P[j], dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy;
        if (d < lk * lk) { g.strokeStyle = `rgba(${R},${(1 - Math.sqrt(d) / lk) * (light() ? .12 : .28)})`; g.lineWidth = dpr * .8; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke(); }
      }
    }
    requestAnimationFrame(frame);
  }
  init(); last = performance.now(); requestAnimationFrame(frame);
})();
