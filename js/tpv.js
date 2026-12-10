/* TPV de MAGMA: sala, cuina (KDS) i caixa. Dades fictícies, pagaments simulats. */
(function () {
  const $ = id => document.getElementById(id);
  const db = () => MS.db;
  const fmt = MS.money;
  const state = { tab: 'sala', sel: null, cat: 'all', q: '' };
  const STATES = ['pendent', 'preparant', 'llest', 'servit'];
  const stateLabel = s => ({ nou: t('Nou', 'Nuevo'), pendent: t('Pendent', 'Pendiente'), preparant: t('En preparació', 'En preparación'), llest: t('Llest', 'Listo'), servit: t('Servit', 'Servido') }[s]);

  const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  const lineTotal = l => { const d = MS.dishById(l.dish); return d ? d.price * l.qty : 0; };
  const orderTotal = o => o.lines.reduce((s, l) => s + lineTotal(l), 0);

  function tableStatus(tb) {
    const o = db().orders[tb.id];
    if (o) return o.billRequested ? 'bill' : 'busy';
    const n = nowMin();
    const res = db().reservations.find(r => r.table === tb.id && r.date === MS.today() && ['pendent', 'confirmada'].includes(r.status) &&
      MS.toMin(r.time) - 60 <= n && MS.toMin(r.time) + 30 >= n);
    return res ? 'reserved' : 'free';
  }
  const nextRes = tb => db().reservations.filter(r => r.table === tb.id && r.date === MS.today() && ['pendent', 'confirmada'].includes(r.status))
    .sort((a, b) => a.time.localeCompare(b.time))[0];

  /* ---------- SALA ---------- */
  function renderRoom() {
    $('room').innerHTML = MS.TABLES.map(tb => {
      const st = tableStatus(tb);
      const o = db().orders[tb.id];
      const nr = nextRes(tb);
      const w = 9 + tb.seats * 1.1;
      const sub = o ? `${o.guests}👤 · ${fmt(orderTotal(o))}` : (nr ? `${nr.time} · ${nr.name.split(' ')[0]}` : `${tb.seats} ${t('pl.', 'pl.')}`);
      return `<button class="tbl ${st}${state.sel === tb.id ? ' sel' : ''}" data-t="${tb.id}" style="left:${tb.x}%;top:${tb.y}%;width:${w}%;height:${tb.seats > 4 ? 17 : 15}%" aria-label="${t('Taula', 'Mesa')} ${tb.id}">T${tb.id}<small>${sub}</small></button>`;
    }).join('');
    const orders = Object.values(db().orders);
    const pend = orders.reduce((s, o) => s + o.lines.filter(l => l.state === 'nou').length, 0);
    const open = orders.length;
    const sales = db().sales.filter(s => s.date === MS.today());
    const total = sales.reduce((s, x) => s + x.total + x.tip, 0);
    $('salaKpis').innerHTML = `
      <div class="kpi"><b>${open}</b><span>${t('Taules ocupades', 'Mesas ocupadas')} / ${MS.TABLES.length}</span></div>
      <div class="kpi"><b>${orders.reduce((s, o) => s + o.guests, 0)}</b><span>${t('Comensals a taula', 'Comensales en mesa')}</span></div>
      <div class="kpi"><b>${fmt(orders.reduce((s, o) => s + orderTotal(o), 0))}</b><span>${t('Comandes obertes', 'Comandas abiertas')}</span></div>
      <div class="kpi"><b>${fmt(total)}</b><span>${t('Venda tancada avui', 'Venta cerrada hoy')} (${sales.length})</span></div>`;
  }

  function renderPanel() {
    const p = $('orderPanel');
    if (!state.sel) { p.innerHTML = `<h2>${t('Comanda', 'Comanda')}</h2><p class="muted">${t('Selecciona una taula del plànol per obrir-la, afegir plats i cobrar.', 'Selecciona una mesa del plano para abrirla, añadir platos y cobrar.')}</p>`; return; }
    const tb = MS.TABLES.find(x => x.id === state.sel);
    const o = db().orders[tb.id];
    if (!o) {
      const nr = nextRes(tb);
      p.innerHTML = `<h2>${t('Taula', 'Mesa')} ${tb.id} · ${tb.seats} ${t('places', 'plazas')}</h2>
        <p class="muted">${t('Taula lliure.', 'Mesa libre.')}</p>
        ${nr ? `<div class="panel" style="background:var(--bg)"><b>${esc(nr.name)}</b> · ${nr.time} · ${nr.guests} ${t('pers.', 'pers.')}<br><span class="muted small">${esc(nr.notes || '')}</span><div class="row" style="margin-top:8px"><button class="b pri" id="seatRes">${t('Seure la reserva', 'Sentar la reserva')}</button></div></div>` : ''}
        <div class="row" style="margin-top:12px"><label for="gN">${t('Comensals', 'Comensales')}</label><input id="gN" type="number" min="1" max="${tb.seats + 2}" value="${Math.min(2, tb.seats)}" style="width:80px"><button class="b pri" id="openTable">${t('Obrir taula', 'Abrir mesa')}</button></div>`;
      return;
    }
    const dishes = DISHES.filter(d => d.available !== false && (state.cat === 'all' || d.cat === state.cat) && (!state.q || (d.name + d.ingredients).toLowerCase().includes(state.q)));
    const unsent = o.lines.filter(l => l.state === 'nou').length;
    const total = orderTotal(o);
    const base = total / (1 + MS.IVA);
    const alg = o.allergies.map(a => `<span class="tag bad">${ALLERGENS[a].icon} ${ALLERGENS[a].name}</span>`).join(' ');
    p.innerHTML = `
      <div class="row"><h2 style="margin:0">${t('Taula', 'Mesa')} ${tb.id}</h2><span class="tag info">${o.guests} ${t('comensals', 'comensales')}</span>${o.billRequested ? `<span class="tag warn">${t('Compte demanat', 'Cuenta pedida')}</span>` : ''}${o.note ? `<span class="tag">${esc(o.note)}</span>` : ''}</div>
      <details style="margin:8px 0"><summary class="small">🚫 ${t('Al·lèrgies de la taula', 'Alergias de la mesa')} ${alg}</summary>
        <div class="allergy-grid">${Object.entries(ALLERGENS).map(([k, a]) => `<label><input type="checkbox" data-alg="${k}" ${o.allergies.includes(k) ? 'checked' : ''}> ${a.icon} ${a.name}</label>`).join('')}</div></details>
      <div class="tabs" style="margin-top:6px">${[{ id: 'all', name: t('Tot', 'Todo') }, ...CATEGORIES].map(c => `<button class="tab" data-cat="${c.id}" aria-pressed="${state.cat === c.id}">${c.name}</button>`).join('')}</div>
      <div class="menu-grid">${dishes.map(d => { const w = d.allergens.some(a => o.allergies.includes(a)); return `<button class="dish-b${w ? ' warn' : ''}" data-add="${d.id}"><b>${w ? '⚠️ ' : ''}${d.emoji} ${esc(d.name)}</b><span>${fmt(d.price)}</span></button>`; }).join('') || `<p class="muted">—</p>`}</div>
      <ul class="lines">${o.lines.map(l => { const d = MS.dishById(l.dish); const ed = l.state === 'nou'; return `<li>
        <div><div class="nm">${esc(d.name)} <span class="tag ${l.state === 'nou' ? 'warn' : l.state === 'llest' ? 'ok' : 'info'}">${stateLabel(l.state)}</span></div>${l.note ? `<div class="nt">📝 ${esc(l.note)}</div>` : ''}<button class="b sm" data-note="${l.uid}" style="margin-top:4px">${t('Nota', 'Nota')}</button></div>
        <div class="qty"><button data-dec="${l.uid}" ${ed ? '' : 'disabled'}>−</button><b>${l.qty}</b><button data-inc="${l.uid}">+</button></div>
        <div>${fmt(lineTotal(l))}</div></li>`; }).join('') || `<li><span class="muted">${t('Cap plat afegit.', 'Ningún plato añadido.')}</span></li>`}</ul>
      <div class="totals"><div class="muted small"><span>${t('Base imposable', 'Base imponible')}</span><span>${fmt(base)}</span></div><div class="muted small"><span>${t('IVA 10 %', 'IVA 10 %')}</span><span>${fmt(total - base)}</span></div><div class="big"><span>Total</span><span>${fmt(total)}</span></div></div>
      <div class="row" style="margin-top:12px">
        <button class="b pri" id="sendKit" ${unsent ? '' : 'disabled'}>🔥 ${t('Envia a cuina', 'Enviar a cocina')} (${unsent})</button>
        <button class="b" id="askBill" ${o.lines.length ? '' : 'disabled'}>${o.billRequested ? t('Treu compte', 'Quitar cuenta') : t('Demana compte', 'Pedir cuenta')}</button>
        <button class="b good" id="pay" ${o.lines.length ? '' : 'disabled'}>💶 ${t('Cobrar', 'Cobrar')}</button>
        <button class="b danger" id="voidT" ${o.lines.some(l => l.state !== 'nou') ? 'disabled' : ''}>${t('Anul·la taula', 'Anular mesa')}</button>
      </div>`;
  }

  /* Accions sala */
  $('room').addEventListener('click', e => { const b = e.target.closest('.tbl'); if (!b) return; state.sel = +b.dataset.t; state.cat = 'all'; renderAll(); });
  $('orderPanel').addEventListener('click', e => {
    const tb = state.sel; const o = tb && db().orders[tb];
    const el = e.target.closest('button'); if (!el) return;
    if (el.id === 'openTable') { const g = +$('gN').value || 2; db().orders[tb] = { id: MS.newId('o'), tableId: tb, guests: g, openedAt: Date.now(), allergies: [], note: '', resId: null, lines: [], billRequested: false }; MS.save(); return; }
    if (el.id === 'seatRes') { const r = nextRes(MS.TABLES.find(x => x.id === tb)); if (r && MS.seat(r.id)) toast(t('Reserva asseguda', 'Reserva sentada')); return; }
    if (!o) return;
    if (el.dataset.cat) { state.cat = el.dataset.cat; renderPanel(); return; }
    if (el.dataset.add) {
      const d = MS.dishById(+el.dataset.add);
      const hit = d.allergens.filter(a => o.allergies.includes(a));
      if (hit.length && !confirm(t('⚠️ Aquest plat conté: ', '⚠️ Este plato contiene: ') + hit.map(a => ALLERGENS[a].name).join(', ') + '\n' + t('Afegir igualment?', '¿Añadir igualmente?'))) return;
      const ex = o.lines.find(l => l.dish === d.id && l.state === 'nou' && !l.note);
      if (ex) ex.qty++; else o.lines.push({ uid: MS.newId('l'), dish: d.id, qty: 1, note: '', state: 'nou', sentAt: null });
      MS.save(); return;
    }
    if (el.dataset.inc) { const l = o.lines.find(x => x.uid === el.dataset.inc); if (l.state === 'nou') l.qty++; else o.lines.push({ uid: MS.newId('l'), dish: l.dish, qty: 1, note: l.note, state: 'nou', sentAt: null }); MS.save(); return; }
    if (el.dataset.dec) { const i = o.lines.findIndex(x => x.uid === el.dataset.dec); const l = o.lines[i]; if (l.qty > 1) l.qty--; else o.lines.splice(i, 1); MS.save(); return; }
    if (el.dataset.note) { const l = o.lines.find(x => x.uid === el.dataset.note); const n = prompt(t('Nota per a cuina (punt de la carn, sense…)', 'Nota para cocina (punto de la carne, sin…)'), l.note); if (n !== null) { l.note = n.trim(); MS.save(); } return; }
    if (el.id === 'sendKit') { const n = Date.now(); o.lines.forEach(l => { if (l.state === 'nou') { l.state = 'pendent'; l.sentAt = n; } }); MS.save(); toast(t('Comanda enviada a cuina', 'Comanda enviada a cocina')); return; }
    if (el.id === 'askBill') { o.billRequested = !o.billRequested; MS.save(); return; }
    if (el.id === 'voidT') { const r = db().reservations.find(x => x.id === o.resId); if (r) r.status = 'confirmada'; delete db().orders[tb]; MS.save(); return; }
    if (el.id === 'pay') { payModal(o); }
  });
  $('orderPanel').addEventListener('change', e => {
    const o = db().orders[state.sel]; if (!o || !e.target.dataset.alg) return;
    const k = e.target.dataset.alg; o.allergies = e.target.checked ? [...new Set([...o.allergies, k])] : o.allergies.filter(a => a !== k); MS.save();
  });

  /* ---------- COBRAMENT ---------- */
  function payModal(o) {
    const sub = orderTotal(o);
    const m = showModal(`<h2>💶 ${t('Cobrar taula', 'Cobrar mesa')} ${o.tableId}</h2>
      <table class="t">${o.lines.map(l => `<tr><td>${l.qty} × ${esc(MS.dishById(l.dish).name)}</td><td class="r">${fmt(lineTotal(l))}</td></tr>`).join('')}</table>
      <div class="f2" style="margin-top:12px">
        <div class="f"><label for="pDisc">${t('Descompte (%)', 'Descuento (%)')}</label><input id="pDisc" type="number" min="0" max="100" value="0"></div>
        <div class="f"><label for="pTip">${t('Propina (€)', 'Propina (€)')}</label><input id="pTip" type="number" min="0" step="0.5" value="0"></div>
        <div class="f"><label for="pSplit">${t('Dividir entre', 'Dividir entre')}</label><input id="pSplit" type="number" min="1" max="12" value="1"></div>
        <div class="f"><label>${t('Forma de pagament', 'Forma de pago')}</label><div class="seg" id="pMethod"><button data-m="targeta" aria-pressed="true">💳 ${t('Targeta', 'Tarjeta')}</button><button data-m="efectiu" aria-pressed="false">💶 ${t('Efectiu', 'Efectivo')}</button></div></div>
      </div>
      <div class="f" id="cashRow" hidden><label for="pCash">${t('Rebut (€)', 'Recibido (€)')}</label><input id="pCash" type="number" min="0" step="0.5"></div>
      <div class="totals"><div class="big"><span>Total</span><span id="pTotal"></span></div><div class="muted small"><span>${t('Per persona', 'Por persona')}</span><span id="pPer"></span></div><div class="muted small" id="pChange"></div></div>
      <div class="actions"><button class="b" id="pCancel">${t('Cancel·la', 'Cancelar')}</button><button class="b good" id="pOk">✔ ${t('Confirma pagament (simulat)', 'Confirmar pago (simulado)')}</button></div>`);
    let method = 'targeta';
    const calc = () => {
      const disc = Math.min(100, Math.max(0, +m.querySelector('#pDisc').value || 0));
      const tip = Math.max(0, +m.querySelector('#pTip').value || 0);
      const n = Math.max(1, +m.querySelector('#pSplit').value || 1);
      const total = +(sub * (1 - disc / 100)).toFixed(2);
      const pay = total + tip;
      m.querySelector('#pTotal').textContent = fmt(pay);
      m.querySelector('#pPer').textContent = fmt(pay / n);
      const cash = +m.querySelector('#pCash').value || 0;
      m.querySelector('#pChange').textContent = method === 'efectiu' && cash ? `${t('Canvi', 'Cambio')}: ${fmt(Math.max(0, cash - pay))}` : '';
      return { disc, tip, total };
    };
    m.addEventListener('input', calc);
    m.querySelector('#pMethod').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; method = b.dataset.m;
      m.querySelectorAll('#pMethod button').forEach(x => x.setAttribute('aria-pressed', x === b));
      m.querySelector('#cashRow').hidden = method !== 'efectiu'; calc();
    });
    calc();
    m.querySelector('#pCancel').onclick = closeModal;
    m.querySelector('#pOk').onclick = () => {
      const { disc, tip, total } = calc();
      const d = new Date();
      const sale = { id: 's' + (db().seq++), date: MS.today(), time: `${MS.pad(d.getHours())}:${MS.pad(d.getMinutes())}`, table: o.tableId, guests: o.guests, items: o.lines.map(l => ({ dish: l.dish, qty: l.qty, price: MS.dishById(l.dish).price })), discount: disc, tip, total, method };
      db().sales.push(sale);
      if (MS.inv) MS.inv.consumeForSale(sale.items); // connexió amb el magatzem: descompta ingredients (FEFO)
      const r = db().reservations.find(x => x.id === o.resId); if (r) r.status = 'finalitzada';
      delete db().orders[o.tableId]; state.sel = null; MS.save();
      receipt(sale);
    };
  }

  function receipt(s) {
    const base = s.total / (1 + MS.IVA);
    const m = showModal(`<div class="receipt" id="rcpt">
      <div style="text-align:center"><b>MAGMA</b><br>Carrer del Foc, 26 · Barcelona<br>NIF B-00000000 (${t('fictici', 'ficticio')})</div><hr>
      <div>${s.date} ${s.time} · ${t('Taula', 'Mesa')} ${s.table} · ${s.guests} ${t('pers.', 'pers.')}</div><hr>
      ${s.items.map(i => `<div class="rr"><span>${i.qty} ${esc(MS.dishById(i.dish).name)}</span><span>${fmt(i.qty * i.price)}</span></div>`).join('')}<hr>
      ${s.discount ? `<div class="rr"><span>${t('Descompte', 'Descuento')} ${s.discount}%</span><span></span></div>` : ''}
      <div class="rr"><span>${t('Base imposable', 'Base imponible')}</span><span>${fmt(base)}</span></div>
      <div class="rr"><span>IVA 10%</span><span>${fmt(s.total - base)}</span></div>
      ${s.tip ? `<div class="rr"><span>${t('Propina', 'Propina')}</span><span>${fmt(s.tip)}</span></div>` : ''}
      <div class="rr"><b>TOTAL</b><b>${fmt(s.total + s.tip)}</b></div><hr>
      <div style="text-align:center">${s.method === 'targeta' ? t('Pagat amb targeta', 'Pagado con tarjeta') : t('Pagat en efectiu', 'Pagado en efectivo')}<br>${t('Gràcies per la seva visita!', '¡Gracias por su visita!')}<br><small>${t('Tiquet de demostració · sense validesa fiscal', 'Tique de demostración · sin validez fiscal')}</small></div></div>
      <div class="actions no-print"><button class="b" onclick="print()">🖨️ ${t('Imprimeix', 'Imprimir')}</button><button class="b pri" onclick="closeModal()">${t('Tanca', 'Cerrar')}</button></div>`);
    return m;
  }

  /* ---------- CUINA (KDS) ---------- */
  function renderKds() {
    const cols = { pendent: [], preparant: [], llest: [] };
    Object.values(db().orders).forEach(o => {
      ['pendent', 'preparant', 'llest'].forEach(st => {
        const ls = o.lines.filter(l => l.state === st);
        if (ls.length) cols[st].push({ o, ls, since: Math.min(...ls.map(l => l.sentAt || Date.now())) });
      });
    });
    let total = 0;
    $('kds').innerHTML = ['pendent', 'preparant', 'llest'].map(st => {
      cols[st].sort((a, b) => a.since - b.since); total += st !== 'llest' ? cols[st].length : 0;
      return `<div class="kds-col"><h3><span>${stateLabel(st)}</span><span class="tag">${cols[st].length}</span></h3>${cols[st].map(c => {
        const min = Math.floor((Date.now() - c.since) / 60000);
        const cls = st === 'llest' ? 'ready' : st === 'preparant' ? 'prep' : min > 15 ? 'late' : '';
        const alg = c.o.allergies.length ? `<div class="al">⚠️ ${c.o.allergies.map(a => ALLERGENS[a].name).join(', ')}</div>` : '';
        return `<div class="kt ${cls}"><h4><span>${t('Taula', 'Mesa')} ${c.o.tableId}</span><span class="muted">${min} min</span></h4>${alg}
          <ul>${c.ls.map(l => `<li>${l.qty}× ${esc(MS.dishById(l.dish).name)}${l.note ? ` <em>(${esc(l.note)})</em>` : ''}</li>`).join('')}</ul>
          <button class="b sm pri" data-adv="${c.o.tableId}|${st}">${st === 'pendent' ? '▶ ' + t('Comença', 'Empezar') : st === 'preparant' ? '✔ ' + t('Llest', 'Listo') : '🍽️ ' + t('Servit', 'Servido')}</button></div>`;
      }).join('') || `<p class="muted small">—</p>`}</div>`;
    }).join('');
    $('kdsCount').textContent = total;
  }
  $('kds').addEventListener('click', e => {
    const b = e.target.closest('[data-adv]'); if (!b) return;
    const [tid, st] = b.dataset.adv.split('|'); const o = db().orders[tid]; if (!o) return;
    const next = STATES[STATES.indexOf(st) + 1];
    o.lines.forEach(l => { if (l.state === st) l.state = next; });
    MS.save();
  });

  /* ---------- CAIXA ---------- */
  function dayReport(date) {
    const sales = db().sales.filter(s => s.date === date);
    const sum = f => sales.reduce((a, s) => a + f(s), 0);
    const total = sum(s => s.total), tips = sum(s => s.tip), guests = sum(s => s.guests);
    const byCat = {}, byDish = {}, byHour = {}, byMethod = { targeta: 0, efectiu: 0 };
    sales.forEach(s => {
      byMethod[s.method] += s.total + s.tip;
      const h = s.time.slice(0, 2); byHour[h] = (byHour[h] || 0) + s.total;
      s.items.forEach(i => { const d = MS.dishById(i.dish); if (!d) return; byCat[d.cat] = (byCat[d.cat] || 0) + i.qty * i.price; byDish[i.dish] = (byDish[i.dish] || 0) + i.qty; });
    });
    return { sales, total, tips, guests, byCat, byDish, byHour, byMethod, base: total / (1 + MS.IVA) };
  }
  function renderCash() {
    const date = $('cashDate').value || MS.today();
    const r = dayReport(date);
    $('cashKpis').innerHTML = `
      <div class="kpi"><b>${fmt(r.total)}</b><span>${t('Vendes (IVA incl.)', 'Ventas (IVA incl.)')}</span></div>
      <div class="kpi"><b>${r.sales.length}</b><span>${t('Tiquets', 'Tiques')}</span></div>
      <div class="kpi"><b>${r.sales.length ? fmt(r.total / r.sales.length) : '—'}</b><span>${t('Tiquet mitjà', 'Tique medio')}</span></div>
      <div class="kpi"><b>${r.guests ? fmt(r.total / r.guests) : '—'}</b><span>${t('Per comensal', 'Por comensal')}</span></div>
      <div class="kpi"><b>${fmt(r.total - r.base)}</b><span>IVA 10 %</span></div>
      <div class="kpi"><b>${fmt(r.tips)}</b><span>${t('Propines', 'Propinas')}</span></div>`;
    const days = Array.from({ length: 7 }, (_, i) => MS.addDays(date, i - 6));
    const dt = days.map(d => ({ d, v: dayReport(d).total })); const mx = Math.max(1, ...dt.map(x => x.v));
    $('weekChart').innerHTML = dt.map(x => `<div class="col"><i style="height:${(x.v / mx) * 100}%" title="${fmt(x.v)}"></i><span>${new Date(x.d + 'T12:00:00').toLocaleDateString(window.locale, { weekday: 'short' })}<br>${x.v ? Math.round(x.v) + '€' : '—'}</span></div>`).join('');
    const hrs = Object.keys(r.byHour).sort(); const hm = Math.max(1, ...Object.values(r.byHour));
    $('hourChart').innerHTML = hrs.length ? hrs.map(h => `<div class="col"><i style="height:${(r.byHour[h] / hm) * 100}%"></i><span>${h}h</span></div>`).join('') : `<p class="muted">${t('Sense vendes aquest dia.', 'Sin ventas este día.')}</p>`;
    const top = Object.entries(r.byDish).sort((a, b) => b[1] - a[1]).slice(0, 5); const tm = Math.max(1, ...top.map(x => x[1]));
    $('topDishes').innerHTML = top.map(([id, q]) => `<div class="occ"><div><span>${esc(MS.dishById(+id).name)}</span><span class="bar"><i style="width:${(q / tm) * 100}%"></i></span><b>${q}</b></div></div>`).join('') || '—';
    const cm = Math.max(1, ...Object.values(r.byCat));
    $('byCat').innerHTML = Object.entries(r.byCat).map(([c, v]) => `<div class="occ"><div><span>${MS.catName(c)}</span><span class="bar"><i style="width:${(v / cm) * 100}%"></i></span><b>${Math.round(v)}€</b></div></div>`).join('') +
      `<p class="small muted" style="margin-top:10px">💳 ${t('Targeta', 'Tarjeta')}: <b>${fmt(r.byMethod.targeta)}</b> · 💶 ${t('Efectiu', 'Efectivo')}: <b>${fmt(r.byMethod.efectiu)}</b></p>`;
    $('salesTable').innerHTML = `<tr><th>${t('Hora', 'Hora')}</th><th>${t('Taula', 'Mesa')}</th><th>${t('Comensals', 'Comensales')}</th><th>${t('Pagament', 'Pago')}</th><th class="r">Total</th></tr>` +
      r.sales.slice().sort((a, b) => b.time.localeCompare(a.time)).map(s => `<tr><td>${s.time}</td><td>T${s.table}</td><td>${s.guests}</td><td>${s.method === 'targeta' ? '💳' : '💶'}</td><td class="r">${fmt(s.total + s.tip)}</td></tr>`).join('');
  }
  $('cashDate').value = MS.today();
  $('cashDate').addEventListener('change', renderCash);
  $('closeDay').addEventListener('click', () => {
    const date = $('cashDate').value || MS.today(); const r = dayReport(date);
    const open = Object.keys(db().orders).length;
    const rep = { date, total: r.total, tickets: r.sales.length, at: Date.now() };
    db().closures = db().closures.filter(c => c.date !== date).concat(rep); MS.save();
    showModal(`<div class="receipt"><div style="text-align:center"><b>${t('TANCAMENT DE CAIXA (Z)', 'CIERRE DE CAJA (Z)')}</b><br>MAGMA · ${date}</div><hr>
      <div class="rr"><span>${t('Tiquets', 'Tiques')}</span><span>${r.sales.length}</span></div>
      <div class="rr"><span>${t('Comensals', 'Comensales')}</span><span>${r.guests}</span></div>
      <div class="rr"><span>${t('Base imposable', 'Base imponible')}</span><span>${fmt(r.base)}</span></div>
      <div class="rr"><span>IVA 10%</span><span>${fmt(r.total - r.base)}</span></div>
      <div class="rr"><span>${t('Targeta', 'Tarjeta')}</span><span>${fmt(r.byMethod.targeta)}</span></div>
      <div class="rr"><span>${t('Efectiu', 'Efectivo')}</span><span>${fmt(r.byMethod.efectiu)}</span></div><hr>
      <div class="rr"><b>TOTAL</b><b>${fmt(r.total + r.tips)}</b></div>
      ${open ? `<hr><div>⚠️ ${open} ${t('taules encara obertes', 'mesas aún abiertas')}</div>` : ''}</div>
      <div class="actions no-print"><button class="b" onclick="print()">🖨️ ${t('Imprimeix', 'Imprimir')}</button><button class="b pri" onclick="closeModal()">${t('Tanca', 'Cerrar')}</button></div>`);
  });

  /* ---------- Pestanyes i render ---------- */
  $('tabs').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    state.tab = b.dataset.tab;
    document.querySelectorAll('#tabs button').forEach(x => x.setAttribute('aria-pressed', x === b));
    ['sala', 'cuina', 'caixa'].forEach(v => { $('v-' + v).hidden = v !== state.tab; });
    renderAll();
  });
  function renderAll() {
    renderRoom(); renderPanel(); renderKds();
    if (state.tab === 'caixa') renderCash();
  }
  window.addEventListener('ms:change', renderAll);
  setInterval(renderAll, 30000);
  renderAll();
})();
