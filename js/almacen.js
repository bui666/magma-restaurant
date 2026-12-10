/* Pàgina del magatzem digital de MAGMA (equivalent a l'app Inventari d'un ERP). */
(function () {
  const $ = id => document.getElementById(id);
  const I = MS.inv, fmt = MS.money, pn = I.pname;
  const state = { tab: 'res' };
  const zName = id => I.ZONES.find(z => z.id === id)[LANG];
  const fName = id => I.FAMILIES[id][LANG === 'es' ? 1 : 0];
  const sup = id => I.SUPPLIERS.find(s => s.id === id);
  const num = n => (+n).toLocaleString(window.locale, { maximumFractionDigits: 2 });
  const badge = s => ({ ok: `<span class="tag ok">OK</span>`, low: `<span class="tag warn">${t('Reposar', 'Reponer')}</span>`, out: `<span class="tag bad">${t('Esgotat', 'Agotado')}</span>` }[s]);
  const daysTo = d => Math.round((new Date(d + 'T12:00:00') - new Date(MS.today() + 'T12:00:00')) / 86400000);

  /* ---------- Resum ---------- */
  function renderRes() {
    const low = I.inv().products.filter(p => I.status(p) !== 'ok');
    const exp = I.expiring(5);
    $('resKpis').innerHTML = `
      <div class="kpi"><b>${I.inv().products.length}</b><span>${t('Productes', 'Productos')}</span></div>
      <div class="kpi"><b>${fmt(I.value())}</b><span>${t('Valor de les existències', 'Valor de las existencias')}</span></div>
      <div class="kpi"><b style="color:${low.length ? 'var(--bad)' : 'var(--ok)'}">${low.length}</b><span>${t('Sota el mínim', 'Bajo el mínimo')}</span></div>
      <div class="kpi"><b style="color:${exp.length ? 'var(--warn)' : 'var(--ok)'}">${exp.length}</b><span>${t('Lots que caduquen ≤ 5 dies', 'Lotes que caducan ≤ 5 días')}</span></div>
      <div class="kpi"><b>${fmt(I.wasteCost())}</b><span>${t('Cost de pèrdues', 'Coste de pérdidas')}</span></div>`;
    const ro = I.reorder();
    $('lowList').innerHTML = Object.keys(ro).map(sid => `<h3 style="font-size:1rem;margin:10px 0 4px">${sup(sid).name} <span class="muted small">· ${fmt(ro[sid].reduce((a, x) => a + x.cost, 0))}</span></h3>` +
      `<table class="t">${ro[sid].map(x => `<tr><td>${pn(x.p)}</td><td>${num(I.stock(x.p.id))} / ${num(x.p.min)} ${x.p.unit}</td><td class="r"><b>+${num(x.need)} ${x.p.unit}</b></td></tr>`).join('')}</table>`).join('') ||
      `<p class="muted">${t('Tot per sobre del mínim. ✔', 'Todo por encima del mínimo. ✔')}</p>`;
    $('expList').innerHTML = exp.length ? `<table class="t"><tr><th>${t('Producte', 'Producto')}</th><th>${t('Lot', 'Lote')}</th><th>${t('Caduca', 'Caduca')}</th><th class="r">${t('Qt.', 'Cant.')}</th></tr>${exp.map(l => { const p = I.prod(l.pid), d = daysTo(l.exp); return `<tr><td>${pn(p)}</td><td>${l.lot}</td><td><span class="tag ${d <= 2 ? 'bad' : 'warn'}">${d <= 0 ? t('Avui', 'Hoy') : d + ' ' + t('dies', 'días')}</span></td><td class="r">${num(l.qty)} ${p.unit}</td></tr>`; }).join('')}</table>` : `<p class="muted">${t('Cap lot proper a caducar.', 'Ningún lote próximo a caducar.')}</p>`;
  }

  /* ---------- Productes ---------- */
  function fillFilters() {
    $('fZone').innerHTML = `<option value="">${t('Totes les zones', 'Todas las zonas')}</option>` + I.ZONES.map(z => `<option value="${z.id}">${z[LANG]}</option>`).join('');
    $('fFam').innerHTML = `<option value="">${t('Totes les famílies', 'Todas las familias')}</option>` + Object.keys(I.FAMILIES).map(f => `<option value="${f}">${fName(f)}</option>`).join('');
  }
  function renderProd() {
    const q = $('q').value.toLowerCase(), z = $('fZone').value, f = $('fFam').value;
    const rows = I.inv().products.filter(p => (!q || pn(p).toLowerCase().includes(q)) && (!z || p.zone === z) && (!f || p.fam === f));
    $('prodT').innerHTML = `<tr><th>#</th><th>${t('Producte', 'Producto')}</th><th>${t('Família', 'Familia')}</th><th>${t('Zona', 'Zona')}</th><th>${t('Ud.', 'Ud.')}</th><th class="r">${t('Preu compra', 'Precio compra')}</th><th class="r">${t('Estoc', 'Stock')}</th><th class="r">${t('Mínim', 'Mínimo')}</th><th>${t('Estat', 'Estado')}</th><th>${t('Proveïdor', 'Proveedor')}</th><th>${t('Lots (FEFO)', 'Lotes (FEFO)')}</th><th></th></tr>` +
      rows.map(p => { const ls = I.lotsOf(p.id); return `<tr><td>${p.id}</td><td><b>${pn(p)}</b></td><td>${fName(p.fam)}</td><td class="small">${zName(p.zone)}</td><td>${p.unit}</td><td class="r">${fmt(p.price)}</td><td class="r"><b>${num(I.stock(p.id))}</b></td><td class="r">${num(p.min)}</td><td>${badge(I.status(p))}</td><td class="small">${sup(p.sup).name}</td>
        <td class="small">${ls.map((l, i) => `${i === 0 && l.exp ? '▶ ' : ''}${l.lot}: ${num(l.qty)}${l.exp ? ` (${l.exp.slice(5)})` : ''}`).join('<br>') || '—'}</td><td><button class="b sm" data-e="${p.id}">✎</button></td></tr>`; }).join('');
  }
  ['q', 'fZone', 'fFam'].forEach(id => $(id).addEventListener('input', renderProd));
  function prodModal(p) {
    const isNew = !p; p = p || { ca: '', es: '', fam: 'eco', unit: 'kg', price: 1, min: 1, zone: 'sec', sup: 's5', shelf: null };
    const m = showModal(`<h2>${isNew ? t('Nou producte', 'Nuevo producto') : t('Edita producte', 'Editar producto')}</h2>
      <div class="f2"><div class="f"><label>${t('Nom (català)', 'Nombre (catalán)')}</label><input id="pC" value="${esc(p.ca)}"></div><div class="f"><label>${t('Nom (castellà)', 'Nombre (castellano)')}</label><input id="pE" value="${esc(p.es)}"></div></div>
      <div class="f2"><div class="f"><label>${t('Família', 'Familia')}</label><select id="pF">${Object.keys(I.FAMILIES).map(k => `<option value="${k}" ${k === p.fam ? 'selected' : ''}>${fName(k)}</option>`).join('')}</select></div><div class="f"><label>${t('Unitat de mesura', 'Unidad de medida')}</label><input id="pU" value="${esc(p.unit)}"></div></div>
      <div class="f2"><div class="f"><label>${t('Preu de compra (€)', 'Precio de compra (€)')}</label><input id="pP" type="number" step="0.05" value="${p.price}"></div><div class="f"><label>${t('Estoc mínim', 'Stock mínimo')}</label><input id="pM" type="number" step="0.1" value="${p.min}"></div></div>
      <div class="f2"><div class="f"><label>${t('Zona', 'Zona')}</label><select id="pZ">${I.ZONES.map(z => `<option value="${z.id}" ${z.id === p.zone ? 'selected' : ''}>${z[LANG]}</option>`).join('')}</select></div><div class="f"><label>${t('Proveïdor', 'Proveedor')}</label><select id="pS">${I.SUPPLIERS.map(s => `<option value="${s.id}" ${s.id === p.sup ? 'selected' : ''}>${s.name}</option>`).join('')}</select></div></div>
      <div class="f"><label>${t('Vida útil (dies, buit si no caduca)', 'Vida útil (días, vacío si no caduca)')}</label><input id="pSh" type="number" value="${p.shelf || ''}"></div>
      ${isNew ? `<div class="f"><label>${t('Quantitat inicial', 'Cantidad inicial')}</label><input id="pQ" type="number" step="0.1" value="0"></div>` : ''}
      <div class="actions"><button class="b" id="pX">${t('Cancel·la', 'Cancelar')}</button><button class="b pri" id="pOk">${t('Desa', 'Guardar')}</button></div>`);
    m.querySelector('#pX').onclick = closeModal;
    m.querySelector('#pOk').onclick = () => {
      const v = i => m.querySelector(i).value; const ca = v('#pC').trim(); if (!ca) return;
      const data = { ca, es: v('#pE').trim() || ca, fam: v('#pF'), unit: v('#pU') || 'ud', price: +v('#pP') || 0, min: +v('#pM') || 0, zone: v('#pZ'), sup: v('#pS'), shelf: v('#pSh') ? +v('#pSh') : null };
      if (isNew) { const d = I.inv(); const id = Math.max(...d.products.map(x => x.id)) + 1; d.products.push({ id, ...data }); const q = +v('#pQ'); if (q > 0) I.receive(data.sup, [{ pid: id, qty: q }], 'estoc inicial'); } else Object.assign(p, data);
      closeModal(); MS.save();
    };
  }
  $('addP').onclick = () => prodModal(null);
  $('prodT').addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (b) prodModal(I.prod(+b.dataset.e)); });

  /* ---------- Zones i proveïdors ---------- */
  function renderZon() {
    $('zonCards').innerHTML = I.ZONES.map(z => { const ps = I.inv().products.filter(p => p.zone === z.id); const v = ps.reduce((a, p) => a + I.stock(p.id) * p.price, 0);
      return `<div class="sc"><div class="row" style="flex-wrap:nowrap"><div class="avatar" style="font-size:1.3rem">${z.icon}</div><div><b>${z[LANG]}</b><br><span class="muted small">${ps.length} ${t('productes', 'productos')} · ${fmt(v)}</span></div></div><p class="small muted" style="margin:10px 0 0">${ps.map(pn).join(' · ')}</p></div>`; }).join('');
  }
  function renderSup() {
    $('supCards').innerHTML = I.SUPPLIERS.map(s => { const ps = I.inv().products.filter(p => p.sup === s.id);
      return `<div class="sc"><div class="row" style="flex-wrap:nowrap"><div class="avatar">${s.name[0]}</div><div><b>${s.name}</b><br><span class="muted small">${s.city}</span></div></div>
      <p class="small" style="margin:10px 0 4px"><b>${t('Subministra', 'Suministra')}:</b> ${s.supplies[LANG]}</p><p class="small" style="margin:0 0 4px"><b>${t('Freqüència', 'Frecuencia')}:</b> ${s.freq[LANG]}</p><p class="small" style="margin:0 0 4px"><b>${t('Entrega', 'Entrega')}:</b> ${s.cond[LANG]}</p>
      <p class="small muted" style="margin:0 0 4px"><b>${t('Productes', 'Productos')} (${ps.length}):</b> ${ps.map(pn).join(', ')}</p><a class="small" target="_blank" rel="noopener" href="${s.src}">${t('Font consultada', 'Fuente consultada')} ↗</a></div>`; }).join('');
  }

  /* ---------- Moviments ---------- */
  const TYPE = { entrada: ['➕', t('Entrada', 'Entrada')], sortida: ['➖', t('Sortida', 'Salida')], baixa: ['🗑', t('Baixa', 'Baja')] };
  function renderMov() {
    const ms = I.inv().moves.slice(0, 80);
    $('movT').innerHTML = `<tr><th>${t('Data', 'Fecha')}</th><th>${t('Tipus', 'Tipo')}</th><th>${t('Producte', 'Producto')}</th><th>${t('Lot', 'Lote')}</th><th class="r">${t('Quantitat', 'Cantidad')}</th><th>${t('Motiu', 'Motivo')}</th><th class="r">${t('Cost', 'Coste')}</th></tr>` +
      (ms.map(m => { const p = I.prod(m.pid); return `<tr><td>${m.date}</td><td>${TYPE[m.type][0]} ${TYPE[m.type][1]}</td><td>${pn(p)}</td><td>${m.lot || ''}</td><td class="r">${m.qty > 0 ? '+' : ''}${num(m.qty)} ${p.unit}</td><td class="small">${esc(m.reason || '')}</td><td class="r">${fmt(m.cost || 0)}</td></tr>`; }).join('') || `<tr><td colspan="7" class="muted">${t('Encara no hi ha moviments. Fes una recepció o executa les simulacions.', 'Todavía no hay movimientos. Haz una recepción o ejecuta las simulaciones.')}</td></tr>`);
  }
  function opModal(kind) {
    const opts = I.inv().products.map(p => `<option value="${p.id}">${pn(p)} (${num(I.stock(p.id))} ${p.unit})</option>`).join('');
    const title = { in: t('Recepció de mercaderia', 'Recepción de mercancía'), out: t('Sortida de producte', 'Salida de producto'), waste: t('Baixa per pèrdua', 'Baja por pérdida') }[kind];
    const m = showModal(`<h2>${title}</h2><div class="f"><label>${t('Producte', 'Producto')}</label><select id="oP">${opts}</select></div>
      <div class="f2"><div class="f"><label>${t('Quantitat', 'Cantidad')}</label><input id="oQ" type="number" step="0.1" min="0" value="1"></div>${kind === 'waste' ? `<div class="f"><label>${t('Motiu', 'Motivo')}</label><select id="oR"><option value="caducitat">${t('Caducitat', 'Caducidad')}</option><option value="deteriorament">${t('Deteriorament', 'Deterioro')}</option><option value="trencament">${t('Trencament / pèrdua', 'Rotura / pérdida')}</option></select></div>` : ''}</div>
      <div class="actions"><button class="b" id="oX">${t('Cancel·la', 'Cancelar')}</button><button class="b pri" id="oOk">${t('Registra', 'Registrar')}</button></div>`);
    m.querySelector('#oX').onclick = closeModal;
    m.querySelector('#oOk').onclick = () => {
      const pid = +m.querySelector('#oP').value, q = +m.querySelector('#oQ').value; if (!(q > 0)) return;
      if (kind === 'in') I.receive(I.prod(pid).sup, [{ pid, qty: q }], t('recepció manual', 'recepción manual'));
      else if (kind === 'out') { const left = I.consume(pid, q, t('sortida manual', 'salida manual')); MS.save(); if (left > 0) toast(t('Estoc insuficient: faltaven ', 'Stock insuficiente: faltaban ') + num(left)); }
      else I.waste(pid, q, m.querySelector('#oR').value);
      closeModal();
    };
  }
  $('opIn').onclick = () => opModal('in'); $('opOut').onclick = () => opModal('out'); $('opWaste').onclick = () => opModal('waste');

  /* ---------- Simulacions (les cinc de l'activitat 7) ---------- */
  const SIMS = [
    { n: 1, t: [t('Recepció de mercaderies', 'Recepción de mercancías')] },
    { n: 2, t: [t('Servei de restaurant', 'Servicio de restaurante')] },
    { n: 3, t: [t('Reposició', 'Reposición')] },
    { n: 4, t: [t('Desperdici alimentari', 'Desperdicio alimentario')] },
    { n: 5, t: [t('Inventari final', 'Inventario final')] }
  ];
  function log(n, title, lines) {
    const d = I.inv(); d.sim = d.sim.filter(s => s.n !== n); d.sim.push({ n, title, at: Date.now(), lines }); d.sim.sort((a, b) => a.n - b.n); MS.save();
  }
  const line = (p, before, after) => `${pn(p)}: ${num(before)} → ${num(after)} ${p.unit}`;

  function sim1() {
    const order = [[12, 5], [13, 6], [17, 10], [14, 3], [15, 3], [20, 10]];
    const before = order.map(([id]) => I.stock(id));
    I.receive('s5', order.map(([pid, qty]) => ({ pid, qty })), t('Simulació 1: comanda a GM Cash', 'Simulación 1: pedido a GM Cash'));
    log(1, SIMS[0].t[0], [t('Pedido a GM Cash amb 6 productes:', 'Pedido a GM Cash con 6 productos:'), ...order.map(([id, q], i) => `${line(I.prod(id), before[i], I.stock(id))} (+${q})`), t('Les existències s\'han actualitzat correctament.', 'Las existencias se han actualizado correctamente.')]);
  }
  function sim2() {
    const service = { 2: 6, 3: 2, 4: 1, 5: 4, 1: 5, 6: 4, 7: 3, 8: 3, 9: 4, 10: 4 }; // plat → racions
    const used = {};
    Object.entries(service).forEach(([dish, q]) => (I.RECIPES[dish] || []).forEach(([pid, r]) => { used[pid] = (used[pid] || 0) + r * q; }));
    const before = {}; Object.keys(used).forEach(pid => { before[pid] = I.stock(+pid); });
    I.consumeForSale(Object.entries(service).map(([dish, qty]) => ({ dish: +dish, qty })));
    MS.save();
    const tot = Object.values(service).reduce((a, b) => a + b, 0);
    log(2, SIMS[1].t[0], [t(`Servei amb ${tot} racions de 10 plats. Sortida de ${Object.keys(used).length} productes (FEFO):`, `Servicio con ${tot} raciones de 10 platos. Salida de ${Object.keys(used).length} productos (FEFO):`),
      ...Object.keys(used).map(pid => `${line(I.prod(+pid), before[pid], I.stock(+pid))} (−${num(used[pid])})`)]);
  }
  function sim3() {
    const targets = [3, 10, 22, 13]; const out = [];
    targets.forEach(pid => { const p = I.prod(pid), b = I.stock(pid), goal = p.min * 0.4, take = Math.max(0, b - goal); I.consume(pid, take, t('Simulació 3: esdeveniment privat', 'Simulación 3: evento privado')); out.push(`${line(p, b, I.stock(pid))} · ${t('mínim', 'mínimo')} ${num(p.min)}`); });
    MS.save();
    const ro = I.reorder();
    const order = Object.keys(ro).map(sid => `${sup(sid).name}: ` + ro[sid].map(x => `${pn(x.p)} +${num(x.need)} ${x.p.unit}`).join(', ') + ` (${fmt(ro[sid].reduce((a, x) => a + x.cost, 0))})`);
    log(3, SIMS[2].t[0], [t('Productes que queden per sota del mínim:', 'Productos que quedan por debajo del mínimo:'), ...out, t('Comanda de reposició proposada (fins a 2× el mínim):', 'Pedido de reposición propuesto (hasta 2× el mínimo):'), ...order,
      t('Gestió: s\'envia la comanda a cada proveïdor segons la freqüència d\'entrega i, en rebre-la, es registra la recepció.', 'Gestión: se envía el pedido a cada proveedor según la frecuencia de entrega y, al recibirlo, se registra la recepción.')]);
  }
  function sim4() {
    const cases = [[6, 1.5, 'caducitat'], [8, 1, 'deteriorament'], [17, 2, 'trencament']];
    const out = []; let total = 0;
    cases.forEach(([pid, q, why]) => { const p = I.prod(pid), b = I.stock(pid); I.waste(pid, q, why); const c = q * p.price; total += c; out.push(`${t('Baixa per ', 'Baja por ')}${({ caducitat: t('caducitat', 'caducidad'), deteriorament: t('deteriorament', 'deterioro'), trencament: t('trencament', 'rotura') })[why]}:${line(p, b, I.stock(pid))} → ${fmt(c)}`); });
    log(4, SIMS[3].t[0], [...out, `${t('Cost econòmic total de les pèrdues', 'Coste económico total de las pérdidas')}: ${fmt(total)}`]);
  }
  function sim5() {
    const ps = I.inv().products;
    const low = ps.filter(p => I.status(p) !== 'ok'), exp = I.expiring(5);
    log(5, SIMS[4].t[0], [`${t('Valor econòmic total de les existències', 'Valor económico total de las existencias')}: ${fmt(I.value())}`,
      `${t('Productes que necessiten reposició', 'Productos que necesitan reposición')} (${low.length}): ${low.map(pn).join(', ') || '—'}`,
      `${t('Productes propers a caducar (≤ 5 dies)', 'Productos próximos a caducar (≤ 5 días)')}: ${[...new Set(exp.map(l => pn(I.prod(l.pid))))].join(', ') || '—'}`,
      `${t('Cost acumulat de pèrdues', 'Coste acumulado de pérdidas')}: ${fmt(I.wasteCost())}`,
      t('Quantitats disponibles (primers 12 productes):', 'Cantidades disponibles (primeros 12 productos):'), ...ps.slice(0, 12).map(p => `${pn(p)}: ${num(I.stock(p.id))} ${p.unit}`)]);
  }
  const SIMFN = { 1: sim1, 2: sim2, 3: sim3, 4: sim4, 5: sim5 };
  function renderSim() {
    $('simBtns').innerHTML = SIMS.map(s => `<button class="b ${I.inv().sim.some(x => x.n === s.n) ? 'good' : 'pri'}" data-sim="${s.n}">${I.inv().sim.some(x => x.n === s.n) ? '✔' : '▶'} ${s.n}. ${s.t[0]}</button>`).join('');
    $('simOut').innerHTML = I.inv().sim.map(s => `<div class="panel" style="margin-bottom:10px"><h2>${t('Simulació', 'Simulación')} ${s.n} · ${s.title}</h2><ul class="small" style="margin:0;padding-left:18px">${s.lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul><p class="muted small" style="margin:8px 0 0">${new Date(s.at).toLocaleString(window.locale)}</p></div>`).join('') || `<p class="muted">${t('Cap simulació executada encara.', 'Ninguna simulación ejecutada todavía.')}</p>`;
  }
  $('simBtns').addEventListener('click', e => { const b = e.target.closest('[data-sim]'); if (b) SIMFN[+b.dataset.sim](); });
  $('invReset').onclick = () => { if (confirm(t('Restablir el magatzem a l\'estat inicial?', '¿Restablecer el almacén al estado inicial?'))) I.reset(); };

  /* ---------- Pestanyes ---------- */
  $('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; state.tab = b.dataset.tab; document.querySelectorAll('#tabs button').forEach(x => x.setAttribute('aria-pressed', x === b)); ['res', 'prod', 'zon', 'sup', 'buy', 'mov', 'sim'].forEach(v => { $('v-' + v).hidden = v !== state.tab; }); render(); });
  function render() { ({ res: renderRes, prod: renderProd, zon: renderZon, sup: renderSup, buy: () => MagmaBuy.render(), mov: renderMov, sim: renderSim })[state.tab](); }
  window.addEventListener('ms:change', render);
  fillFilters(); render();
  { const h = location.hash.slice(1), b = document.querySelector(`#tabs [data-tab="${h}"]`); if (b) b.click(); }
})();
