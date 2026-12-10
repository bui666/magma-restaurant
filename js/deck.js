/* Motor de la presentació de l'Entrega 6 + parts interactives (decisió, pressupost, indicadors en directe) */
(function () {
  const slides = [...document.querySelectorAll('.slide')];
  const stage = document.getElementById('stage');
  const vp = document.getElementById('vp');
  let cur = 0;

  /* ---------- Escalat ---------- */
  function fit() {
    const s = Math.min(vp.clientWidth / 1280, vp.clientHeight / 720);
    stage.style.transform = `scale(${s})`;
  }
  window.addEventListener('resize', fit); fit();

  /* ---------- Navegació ---------- */
  function go(n, silent) {
    n = Math.max(0, Math.min(slides.length - 1, n));
    slides.forEach((s, i) => { s.classList.toggle('active', i === n); s.classList.toggle('prev', i < n); });
    cur = n;
    document.getElementById('count').textContent = `${n + 1} / ${slides.length}`;
    document.getElementById('prog').style.width = ((n + 1) / slides.length * 100) + '%';
    [slides[n], slides[n + 1]].forEach(s => { if (s) s.querySelectorAll('iframe[data-src]').forEach(f => { if (!f.src) f.src = f.dataset.src; }); });
    if (!silent) history.replaceState(null, '', '#' + (n + 1));
    if (slides[n].querySelector('#live')) renderLive();
    if (slides[n].querySelector('#dkInv')) renderInv();
  }
  const next = () => go(cur + 1), prev = () => go(cur - 1);
  document.addEventListener('keydown', e => {
    if (e.target.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); prev(); }
    else if (e.key === 'Home') go(0); else if (e.key === 'End') go(slides.length - 1);
    else if (e.key.toLowerCase() === 'f') toggleFs();
    else if (e.key.toLowerCase() === 'o' || e.key === 'Escape') toggleOv();
  });
  let tx = null;
  vp.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  vp.addEventListener('touchend', e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 60) (dx < 0 ? next : prev)(); tx = null; });
  vp.addEventListener('click', e => { if (e.target.closest('a,button,input,iframe,[contenteditable],table,.demo')) return; const r = vp.getBoundingClientRect(); (e.clientX - r.left > r.width / 2 ? next : prev)(); });

  function toggleFs() { if (!document.fullscreenElement) document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); else document.exitFullscreen(); }
  document.getElementById('fs').onclick = toggleFs;
  document.addEventListener('fullscreenchange', () => setTimeout(fit, 80));

  /* Índex */
  const ov = document.getElementById('ovp');
  document.getElementById('ovGrid').innerHTML = slides.map((s, i) => `<button data-n="${i}"><b>${i + 1}</b>${s.dataset['t' + (LANG === 'es' ? 'Es' : 'Ca')] || ''}</button>`).join('');
  function toggleOv() { ov.classList.toggle('open'); }
  document.getElementById('ov').onclick = toggleOv;
  ov.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { go(+b.dataset.n); ov.classList.remove('open'); } else if (e.target === ov) ov.classList.remove('open'); });

  setTimeout(() => { const h = document.getElementById('hint'); if (h) h.style.opacity = 0; }, 5000);

  /* ---------- Carta amb fotos (surt de js/menu-data.js) ---------- */
  const eurC = n => n.toLocaleString(window.locale, { style: 'currency', currency: 'EUR' });
  const mg = document.getElementById('menuGrid');
  if (mg) mg.innerHTML = DISHES.map(d => `<div class="ph"><img src="${d.image}" alt="${d.name}"><div class="cap"><b>${d.name}</b><span>${eurC(d.price)}</span></div></div>`).join('');
  document.querySelectorAll('[data-dish]').forEach(el => {
    const d = MS.dishById(+el.dataset.dish);
    el.querySelector('.dn').textContent = d.name; el.querySelector('.dp').textContent = eurC(d.price);
    el.querySelector('img').src = d.image; el.querySelector('img').alt = d.name;
  });

  /* ---------- Matriu de decisió ---------- */
  const CRIT = [
    [t('Facilitat d\'ús', 'Facilidad de uso'), 20, 5, 4, 5],
    [t('Funcions de restauració (KDS, QR, comandes)', 'Funciones de restauración (KDS, QR, comandas)'), 25, 5, 5, 4],
    [t('Transparència de preu', 'Transparencia de precio'), 20, 3, 2, 4],
    [t('Adaptació a un local petit', 'Adaptación a un local pequeño'), 20, 5, 3, 4],
    [t('Suport en espanyol/català', 'Soporte en español/catalán'), 15, 5, 5, 4]
  ];
  const tot = [0, 0, 0];
  CRIT.forEach(c => { for (let i = 0; i < 3; i++) tot[i] += c[1] * c[2 + i] / 100; });
  const best = tot.indexOf(Math.max(...tot));
  document.getElementById('decTbl').innerHTML = CRIT.map(c => `<tr><td>${c[0]}</td><td>${c[1]}</td><td>${c[2]}</td><td>${c[3]}</td><td>${c[4]}</td></tr>`).join('') +
    `<tr><th colspan="2">${t('Total ponderat', 'Total ponderado')}</th>${tot.map((v, i) => `<th style="${i === best ? 'color:#3ddc84' : ''}">${v.toFixed(2)}${i === best ? ' ✔' : ''}</th>`).join('')}</tr>`;

  /* ---------- Pressupost ---------- */
  const LINES = [
    [t('Tauleta de sala', 'Tableta de sala'), 2, 250, 'init'], [t('Pantalla / tauleta de cuina', 'Pantalla / tableta de cocina'), 1, 250, 'init'],
    [t('Impressora de tiquets', 'Impresora de tiques'), 2, 150, 'init'], [t('Calaix de caixa', 'Cajón de caja'), 1, 60, 'init'],
    [t('Router Wi-Fi + 4G de reserva', 'Router Wi-Fi + 4G de reserva'), 1, 120, 'init'], [t('Instal·lació i configuració', 'Instalación y configuración'), 1, 300, 'init'],
    [t('Formació (hores)', 'Formación (horas)'), 6, 40, 'init'],
    [t('Programari TPV (al mes)', 'Software TPV (al mes)'), 1, 35, 'month'], [t('Programari de reserves resOS (al mes, a confirmar)', 'Software de reservas resOS (al mes, a confirmar)'), 1, 47, 'month'],
    [t('Magatzem: programari ERP (pla gratuït)', 'Almacén: software ERP (plan gratuito)'), 1, 0, 'month']
  ];
  const body = document.getElementById('budBody');
  const eur = n => n.toLocaleString(window.locale, { style: 'currency', currency: 'EUR' });
  body.innerHTML = LINES.map((l, i) => `<tr data-i="${i}"><td>${l[0]}</td><td class="r"><input type="number" min="0" step="1" value="${l[1]}" data-f="u"></td><td class="r"><input type="number" min="0" step="0.05" value="${l[2]}" data-f="p"></td><td class="r"><span class="pill ${l[3] === 'init' ? '' : 'ok'}" style="font-size:13px">${l[3] === 'init' ? t('únic', 'único') : t('mensual', 'mensual')}</span></td><td class="r tt"></td></tr>`).join('');
  function budget() {
    let init = 0, month = 0;
    body.querySelectorAll('tr').forEach((tr, i) => {
      const u = +tr.querySelector('[data-f=u]').value || 0, p = +tr.querySelector('[data-f=p]').value || 0, v = u * p;
      tr.querySelector('.tt').textContent = eur(v); if (LINES[i][3] === 'init') init += v; else month += v;
    });
    document.getElementById('bInit').textContent = eur(init);
    document.getElementById('bMonth').textContent = eur(month);
    document.getElementById('bYear').textContent = eur(init + month * 12);
  }
  body.addEventListener('input', budget); body.addEventListener('keydown', e => e.stopPropagation()); budget();

  /* ---------- Comandes d'exemple (plats reals de la carta) ---------- */
  const ORDERS = [
    { t: 2, g: 2, items: [[1, 1], [2, 2], [10, 2]] },
    { t: 10, g: 6, items: [[1, 2], [3, 1], [5, 2], [6, 1], [9, 2]] },
    { t: 5, g: 4, items: [[4, 1], [2, 2], [6, 1], [7, 2], [8, 1]] }
  ];
  document.getElementById('dkOrders').innerHTML = ORDERS.map((o, i) => {
    const total = o.items.reduce((a, [id, q]) => a + q * MS.dishById(id).price, 0);
    return `<div class="sc2"><h3 style="font-size:19px">${t('Comanda', 'Comanda')} ${i + 1} · ${t('Taula', 'Mesa')} ${o.t} · ${o.g} p.</h3>
      <table style="font-size:13px"><tr><th>${t('Plat', 'Plato')}</th><th>Q</th><th>€</th></tr>${o.items.map(([id, q]) => { const d = MS.dishById(id); return `<tr><td>${d.name}</td><td>${q}</td><td>${eur(q * d.price)}</td></tr>`; }).join('')}</table>
      <div style="margin-top:8px;font-size:17px"><b>Total: ${eur(total)}</b> <span class="xs muted">(IVA 10 % ${t('inclòs', 'incluido')})</span></div></div>`;
  }).join('');

  /* ---------- Magatzem: indicadors en directe ---------- */
  function renderInv() {
    const I = MS.inv, el = document.getElementById('dkInv'); if (!el) return;
    const low = I.inv().products.filter(p => I.status(p) !== 'ok').length;
    const ran = I.inv().sim.length;
    el.innerHTML = `
      <div class="sc2"><b>${I.inv().products.length}</b><span class="sm muted">${t('Productes', 'Productos')}</span></div>
      <div class="sc2"><b>${eur(I.value())}</b><span class="sm muted">${t('Valor de les existències', 'Valor de las existencias')}</span></div>
      <div class="sc2"><b>${low}</b><span class="sm muted">${t('Productes a reposar', 'Productos a reponer')}</span></div>
      <div class="sc2"><b>${eur(I.wasteCost())}</b><span class="sm muted">${t('Cost de pèrdues', 'Coste de pérdidas')} · ${ran}/5 ${t('simulacions fetes', 'simulaciones hechas')}</span></div>`;
  }

  /* ---------- Indicadors en directe ---------- */
  function renderLive() {
    const db = MS.db, d0 = MS.today();
    const days = Array.from({ length: 7 }, (_, i) => MS.addDays(d0, i - 6));
    const sales = db.sales.filter(s => days.includes(s.date));
    const total = sales.reduce((a, s) => a + s.total, 0), g = sales.reduce((a, s) => a + s.guests, 0);
    const resToday = db.reservations.filter(r => r.date === d0 && !['cancellada', 'noshow'].includes(r.status));
    const pend = db.reservations.filter(r => r.status === 'pendent').length;
    document.getElementById('live').innerHTML = `
      <div class="sc2"><b>${eur(sales.length ? total / sales.length : 0)}</b><span class="sm muted">${t('Tiquet mitjà (7 dies)', 'Tique medio (7 días)')}</span></div>
      <div class="sc2"><b>${eur(g ? total / g : 0)}</b><span class="sm muted">${t('Venda per comensal', 'Venta por comensal')}</span></div>
      <div class="sc2"><b>${resToday.length}</b><span class="sm muted">${t('Reserves actives avui', 'Reservas activas hoy')} (${resToday.reduce((a, r) => a + r.guests, 0)} ${t('comensals', 'comensales')})</span></div>
      <div class="sc2"><b>${pend}</b><span class="sm muted">${t('Reserves per confirmar', 'Reservas por confirmar')}</span></div>`;
  }

  const start = parseInt(location.hash.slice(1), 10);
  go(Number.isFinite(start) ? start - 1 : 0, true);
})();
