/* Compres a proveïdors (simulació): portal de comandes, carret, estat de la comanda, albarà amb control de temperatura,
   recepció al magatzem (lots FEFO) i factura. Condicions, mínims i terminis = simulació del grup (no són dades reals dels proveïdors). */
(function () {
  const $ = id => document.getElementById(id);
  const I = MS.inv, fmt = MS.money, pn = I.pname;
  const num = n => (+n).toLocaleString(window.locale, { maximumFractionDigits: 2 });
  if (!I.SUPPLIERS.some(s => s.id === 'mk')) I.SUPPLIERS.unshift({ id: 'mk', name: 'Makro España (catàleg simulat)', city: 'Cash & carry', supplies: { ca: "Tot l'assortiment d'hostaleria: carn, peix, fruita, begudes, economat, neteja…", es: 'Todo el surtido de hostelería: carne, pescado, fruta, bebidas, economato, limpieza…' }, freq: { ca: 'Dilluns a dissabte', es: 'Lunes a sábado' }, cond: { ca: 'Catàleg i preus simulats', es: 'Catálogo y precios simulados' }, src: 'https://www.makro.es' });
  const prodOf = id => id >= 1000 ? MAKRO.byId(id) : I.prod(id);
  const sup = id => I.SUPPLIERS.find(s => s.id === id);
  const wd = d => new Date(d + 'T12:00:00').getDay();
  const DOW = LANG === 'es' ? ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'] : ['dg', 'dl', 'dt', 'dc', 'dj', 'dv', 'ds'];
  const ICON = { mk: '🛍️', s1: '🐂', s2: '🥩', s3: '🇯🇵', s4: '🐙', s5: '🛒' };

  /* Condicions simulades del "portal" de cada proveïdor */
  const PROF = {
    s1: { days: [1], lead: 1, min: 150, ship: 25, free: 400, cut: '14:00', cold: true },
    s2: { days: [2], lead: 1, min: 150, ship: 20, free: 350, cut: '14:00', cold: true },
    s3: { days: [1, 2, 3, 4, 5], lead: 4, min: 300, ship: 30, free: 600, cut: '12:00', cold: true },
    s4: { days: [2, 5], lead: 1, min: 60, ship: 0, free: 0, cut: '20:00', cold: true },
    s5: { days: [1, 2, 3, 4, 5], lead: 1, min: 80, ship: 12, free: 150, cut: '16:00', cold: false },
    mk: { days: [1, 2, 3, 4, 5, 6], lead: 1, min: 50, ship: 15, free: 250, cut: '18:00', cold: true }
  };
  const SLOTS = ['07:00–10:00', '10:00–13:00', '13:00–16:00'];
  const STEPS = [
    ['sent', 'Enviada', 'Enviada', '📨'], ['confirmed', 'Confirmada', 'Confirmada', '✅'], ['prepared', 'Preparada', 'Preparada', '📦'],
    ['transit', 'En camí', 'En camino', '🚚'], ['delivered', 'Lliurada', 'Entregada', '🏁']
  ];
  const stepIdx = s => STEPS.findIndex(x => x[0] === s);
  const stepName = s => { const x = STEPS.find(y => y[0] === s); return x ? (LANG === 'es' ? x[2] : x[1]) : (s === 'received' ? t('Rebuda al magatzem', 'Recibida en almacén') : s); };
  const iva = p => p.vat != null ? p.vat : (p.fam === 'net' || p.id === 32) ? 21 : 10;
  const step = p => (p.unit === 'kg' || p.unit === 'l') ? 0.5 : p.unit === 'g' ? 50 : 1;
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const ui = { sup: 'mk', q: '', cat: '', lim: 48 };
  const coldMax = { mad: 4, ref: 5, cong: -15 };

  const db = () => { const d = I.inv(); d.cart = d.cart || {}; d.orders = d.orders || []; return d; };
  (db().customMk || []).forEach(it => { if (!MAKRO.byId(it.id)) MAKRO.add(it); });
  const cartOf = sid => (db().cart[sid] = db().cart[sid] || {});
  const lines = sid => Object.entries(cartOf(sid)).filter(([, q]) => q > 0).map(([pid, qty]) => { const p = prodOf(+pid); return { pid: +pid, qty, price: p.price, p }; });
  function totals(sid, ls) {
    const pr = PROF[sid], sub = ls.reduce((a, l) => a + l.qty * l.price, 0);
    const ship = !ls.length || (pr.free && sub >= pr.free) ? 0 : pr.ship;
    const ivaTot = {}; ls.forEach(l => { const r = iva(l.p); ivaTot[r] = (ivaTot[r] || 0) + l.qty * l.price * r / 100; });
    const ivaSum = Object.values(ivaTot).reduce((a, b) => a + b, 0) + ship * 0.21;
    return { sub, ship, iva: ivaSum, total: sub + ship + ivaSum };
  }
  const imgBox = (p, cls) => p.mk ? `<div class="pimg ${cls || ''}"><img src="${p.img}" alt="" loading="lazy" onerror="this.remove()"><span class="pe">${p.emoji}</span></div>` : `<div class="pimg ${cls || ''}"><img src="assets/products/${p.id}.jpg" alt="${esc(pn(p))}" loading="lazy" onerror="this.parentNode.innerHTML='<span>${I.ZONES.find(z => z.id === p.zone).icon}</span>'"></div>`;

  /* ---------- Render principal ---------- */
  function render() {
    const d = db(), open = d.orders.filter(o => o.status !== 'received').length;
    const pend = d.orders.filter(o => o.invoice && !o.invoice.paid).reduce((a, o) => a + o.invoice.total, 0);
    const spent = d.orders.filter(o => o.invoice).reduce((a, o) => a + o.invoice.total, 0);
    $('buyKpis').innerHTML = `
      <div class="kpi"><b>${d.orders.length}</b><span>${t('Comandes fetes', 'Pedidos realizados')}</span></div>
      <div class="kpi"><b style="color:${open ? 'var(--warn)' : 'var(--ok)'}">${open}</b><span>${t('En curs', 'En curso')}</span></div>
      <div class="kpi"><b>${fmt(spent)}</b><span>${t('Facturat (IVA incl.)', 'Facturado (IVA incl.)')}</span></div>
      <div class="kpi"><b style="color:${pend ? 'var(--bad)' : 'var(--ok)'}">${fmt(pend)}</b><span>${t('Pendent de pagar', 'Pendiente de pago')}</span></div>`;
    renderShop(); renderOrders();
  }

  function renderShop() {
    const s = sup(ui.sup), pr = PROF[ui.sup], ro = I.reorder()[ui.sup] || [];
    $('buySups').innerHTML = I.SUPPLIERS.map(x => {
      const n = lines(x.id).length;
      return `<button class="supbtn ${x.id === ui.sup ? 'on' : ''}" data-s="${x.id}"><span class="si">${ICON[x.id]}</span><span><b>${esc(x.name)}</b><br><small>${x.supplies[LANG]}</small></span>${n ? `<em>${n}</em>` : ''}</button>`;
    }).join('');
    const q = ui.q.toLowerCase().trim();
    const cart = cartOf(ui.sup);
    const search = ui.sup === 'mk' ? `<input id="bq" type="search" value="${esc(ui.q)}" style="max-width:300px;margin-left:auto" placeholder="${t('Cerca: xirivies, wagyu…', 'Busca: chirivías, wagyu…')}">` : `<input id="bq" type="search" value="${esc(ui.q)}" style="max-width:220px;margin-left:auto" placeholder="${t('Cerca al catàleg', 'Busca en el catálogo')}">`;
    const cond = `<p class="muted small" style="margin:6px 0 10px">📅 ${t('Lliurament', 'Entrega')}: ${pr.days.map(x => DOW[x]).join(', ')} · ⏱ ${t('Comanda abans de', 'Pedido antes de las')} ${pr.cut} · 💶 ${t('Mínim', 'Mínimo')} ${fmt(pr.min)} · 🚚 ${pr.ship ? `${fmt(pr.ship)} (${t('gratis a partir de', 'gratis desde')} ${fmt(pr.free)})` : t('sense cost', 'sin coste')} · ${pr.cold ? '❄️ ' + t('transport refrigerat', 'transporte refrigerado') : t('transport sec', 'transporte seco')}</p>`;
    const card = p => {
      const c = cart[p.id] || 0;
      const ctl = `<div class="stepper"><button class="b sm" data-m="${p.id}" aria-label="−">−</button><input data-q="${p.id}" type="number" min="0" step="${step(p)}" value="${c || ''}" placeholder="0"><button class="b sm" data-p="${p.id}" aria-label="+">+</button><span class="small muted">${p.unit}</span></div>`;
      if (p.mk) return `<div class="pcard mk ${c ? 'inc' : ''}">${imgBox(p)}<div class="pbody"><b>${esc(pn(p))}</b><div class="small muted">${fmt(p.price)} / ${p.unit}${c ? ' · <b style="color:var(--gold)">' + fmt(c * p.price) + '</b>' : ''}</div>${ctl}</div></div>`;
      const st = I.stock(p.id), status = I.status(p);
      return `<div class="pcard ${c ? 'inc' : ''}">${imgBox(p)}<div class="pbody"><b>${esc(pn(p))}</b>
        <div class="small muted">${fmt(p.price)} / ${p.unit} · IVA ${iva(p)} %</div>
        <div class="small">${t('Estoc', 'Stock')}: <b>${num(st)}</b> / ${t('mín.', 'mín.')} ${num(p.min)} ${status !== 'ok' ? `<span class="tag ${status === 'out' ? 'bad' : 'warn'}">${status === 'out' ? t('Esgotat', 'Agotado') : t('Reposar', 'Reponer')}</span>` : ''}</div>${ctl}</div></div>`;
    };
    if (ui.sup !== 'mk') {
      const prods = I.inv().products.filter(p => p.sup === ui.sup && (!q || pn(p).toLowerCase().includes(q)));
      $('buyHead').innerHTML = `<div class="row"><h2 style="margin:0">${ICON[s.id]} ${esc(s.name)} <span class="muted small">· ${esc(s.city)}</span></h2>${search}</div>${cond}
        ${ro.length ? `<button class="b pri sm" id="bSug">✨ ${t('Carrega el suggeriment de reposició', 'Cargar la sugerencia de reposición')} (${ro.length})</button>` : `<span class="tag ok">${t('Tot per sobre del mínim', 'Todo por encima del mínimo')}</span>`}`;
      $('buyGrid').className = 'pgrid';
      $('buyGrid').innerHTML = prods.map(card).join('') || `<p class="muted">${t('Cap producte.', 'Ningún producto.')}</p>`;
    } else {
      const cat = MAKRO.cats.find(x => x.id === ui.cat);
      $('buyHead').innerHTML = `<div class="mkbanner"><div><div class="mkname">🛍️ Makro <small>${t('catàleg simulat', 'catálogo simulado')}</small></div><div class="muted small">${MAKRO.items.length} ${t('articles', 'artículos')} · ${MAKRO.cats.length} ${t('categories', 'categorías')} · ${t('Pensat per a hostaleria (cash & carry)', 'Pensado para hostelería (cash & carry)')}</div></div>${search}</div>${cond}
        <div class="small muted"><button class="b sm" id="bCustom2">＋ ${t('Article lliure', 'Artículo libre')}</button> ${(ui.cat || q) ? `<button class="b sm" id="bHome">← ${t('Totes les categories', 'Todas las categorías')}</button> ` : ''}${cat && !q ? `<b>${cat.icon} ${cat[LANG]}</b>` : ''}${q ? `${t('Resultats per', 'Resultados para')} «${esc(ui.q)}»` : ''}</div>`;
      if (!ui.cat && !q) {
        $('buyGrid').className = 'cgrid';
        $('buyGrid').innerHTML = MAKRO.cats.map(x => { const k = MAKRO.items.filter(i => i.cat === x.id).length; return `<button class="ctile" data-cat="${x.id}"><img src="assets/makro/${x.id}.jpg" alt="" loading="lazy" onerror="this.remove()"><span class="ct-i">${x.icon}</span><span class="ct-n"><b>${x[LANG]}</b><small>${k} ${t('articles', 'artículos')}</small></span></button>`; }).join('');
      } else {
        const words = norm(q).split(/\s+/).filter(Boolean);
        const catName = x => { const k = MAKRO.cats.find(z => z.id === x.cat); return k ? norm(k.ca + ' ' + k.es) : ''; };
        const all = MAKRO.items.filter(p => (!ui.cat || p.cat === ui.cat) && words.every(w => { const h = norm(p.ca + ' ' + p.es), s = w.length > 3 ? w.replace(/(e?s)$/, '') : w; return h.includes(w) || h.includes(s) || catName(p).includes(s); }));
        if (q && !all.length) {
          $('buyGrid').className = 'pgrid';
          $('buyGrid').innerHTML = `<div class="panel" style="grid-column:1/-1"><h3 style="margin-top:0">${t('No hem trobat «', 'No hemos encontrado «')}${esc(ui.q)}»</h3><p class="muted small">${t('Aquest catàleg és una simulació i no inclou tots els articles reals. Pots demanar-lo igualment com a article lliure (nom, format i preu estimat) o consultar el catàleg real de Makro.', 'Este catálogo es una simulación y no incluye todos los artículos reales. Puedes pedirlo igualmente como artículo libre (nombre, formato y precio estimado) o consultar el catálogo real de Makro.')}</p><div class="row"><button class="b pri" id="bCustom">＋ ${t('Afegeix «' + ui.q + '» com a article lliure', 'Añadir «' + ui.q + '» como artículo libre')}</button><a class="b" href="https://www.makro.es/" target="_blank" rel="noopener">↗ ${t('Obre makro.es', 'Abrir makro.es')}</a></div></div>`;
          renderCart(); return;
        }
        $('buyGrid').className = 'pgrid mkgrid';
        $('buyGrid').innerHTML = all.slice(0, ui.lim).map(card).join('') + (all.length > ui.lim ? `<button class="b" id="bMore" style="grid-column:1/-1">${t('Mostra més', 'Mostrar más')} (${all.length - ui.lim})</button>` : '') || `<p class="muted">${t('Cap article.', 'Ningún artículo.')}</p>`;
      }
    }
    renderCart();
  }

  function renderCart() {
    const ls = lines(ui.sup), pr = PROF[ui.sup], tt = totals(ui.sup, ls), ok = ls.length && tt.sub >= pr.min;
    $('buyCart').innerHTML = `<h2>🛒 ${t('Carret', 'Carrito')} · ${esc(sup(ui.sup).name)}</h2>` + (ls.length ? `<table class="t">${ls.map(l => `<tr><td>${esc(pn(l.p))}<br><span class="muted small">${num(l.qty)} ${l.p.unit} × ${fmt(l.price)}</span></td><td class="r">${fmt(l.qty * l.price)}</td><td><button class="b sm" data-x="${l.pid}">✕</button></td></tr>`).join('')}</table>
      <table class="t" style="margin-top:8px"><tr><td>${t('Subtotal', 'Subtotal')}</td><td class="r">${fmt(tt.sub)}</td></tr><tr><td>${t('Transport', 'Transporte')}</td><td class="r">${tt.ship ? fmt(tt.ship) : t('Gratis', 'Gratis')}</td></tr><tr><td>IVA (${t('orientatiu', 'orientativo')})</td><td class="r">${fmt(tt.iva)}</td></tr><tr><td><b>Total</b></td><td class="r"><b>${fmt(tt.total)}</b></td></tr></table>
      ${ok ? '' : `<p class="small" style="color:var(--warn)">⚠ ${t('Falten', 'Faltan')} ${fmt(pr.min - tt.sub)} ${t('per arribar a la comanda mínima', 'para alcanzar el pedido mínimo')} (${fmt(pr.min)}).</p>`}
      <div class="row" style="margin-top:10px"><button class="b pri grow" id="bCheckout" ${ok ? '' : 'disabled'}>${t('Revisa i envia la comanda', 'Revisa y envía el pedido')}</button><button class="b" id="bClear">${t('Buida', 'Vacía')}</button></div>` : `<p class="muted">${t('El carret és buit. Afegeix productes del catàleg o carrega el suggeriment de reposició.', 'El carrito está vacío. Añade productos del catálogo o carga la sugerencia de reposición.')}</p>`);
  }

  /* ---------- Comandes ---------- */
  function renderOrders() {
    const os = db().orders;
    $('buyOrders').innerHTML = os.length ? os.map(o => {
      const s = sup(o.sup), i = stepIdx(o.status), done = o.status === 'received';
      const tl = STEPS.map((x, k) => `<span class="tl ${k <= (done ? 4 : i) ? 'on' : ''}">${x[3]}<small>${LANG === 'es' ? x[2] : x[1]}</small></span>`).join('<i></i>');
      return `<div class="panel" style="margin-bottom:12px"><div class="row"><b>${o.no}</b><span>${ICON[o.sup]} ${esc(s.name)}</span><span class="tag ${done ? 'ok' : 'info'}">${stepName(o.status)}</span>${o.invoice ? `<span class="tag ${o.invoice.paid ? 'ok' : 'warn'}">${o.invoice.paid ? t('Pagada', 'Pagada') : t('Pendent de pagament', 'Pendiente de pago')}</span>` : ''}<span class="muted small" style="margin-left:auto">${t('Lliurament', 'Entrega')}: ${o.date} · ${o.slot}</span></div>
        <div class="timeline">${tl}</div>
        <p class="small muted" style="margin:6px 0">${o.lines.map(l => `${esc(pn(prodOf(l.pid)))} ${num(l.qty)} ${prodOf(l.pid).unit}`).join(' · ')}</p>
        <div class="row"><b>${fmt(o.total)}</b><span class="muted small">(${t('IVA incl.', 'IVA incl.')})</span><span style="margin-left:auto" class="row">
          ${!done && o.status !== 'delivered' ? `<button class="b sm" data-adv="${o.id}">⏭ ${t('Simula el proveïdor: següent estat', 'Simula al proveedor: siguiente estado')}</button>` : ''}
          ${o.status === 'delivered' ? `<button class="b pri sm" data-rec="${o.id}">📋 ${t('Rep la mercaderia (albarà)', 'Recibe la mercancía (albarán)')}</button>` : ''}
          ${o.delivery ? `<button class="b sm" data-dn="${o.id}">📄 ${t('Albarà', 'Albarán')}</button>` : ''}
          ${o.invoice ? `<button class="b sm" data-inv="${o.id}">🧾 ${t('Factura', 'Factura')}</button>` : ''}
          ${o.invoice && !o.invoice.paid ? `<button class="b good sm" data-pay="${o.id}">💳 ${t('Paga (simulat)', 'Paga (simulado)')}</button>` : ''}</span></div></div>`;
    }).join('') : `<p class="muted">${t('Encara no hi ha comandes. Fes la primera des del catàleg.', 'Todavía no hay pedidos. Haz el primero desde el catálogo.')}</p>`;
  }

  /* ---------- Accions ---------- */
  function deliveryDates(sid) {
    const pr = PROF[sid], out = []; let n = pr.lead;
    while (out.length < 4 && n < 30) { const d = MS.addDays(MS.today(), n++); if (pr.days.includes(wd(d))) out.push(d); }
    return out;
  }
  function checkout() {
    const sid = ui.sup, ls = lines(sid), tt = totals(sid, ls);
    const m = showModal(`<h2>${t('Confirma la comanda', 'Confirma el pedido')} · ${esc(sup(sid).name)}</h2>
      <table class="t">${ls.map(l => `<tr><td>${esc(pn(l.p))}</td><td>${num(l.qty)} ${l.p.unit}</td><td class="r">${fmt(l.qty * l.price)}</td></tr>`).join('')}</table>
      <p class="small">${t('Subtotal', 'Subtotal')} ${fmt(tt.sub)} · ${t('Transport', 'Transporte')} ${fmt(tt.ship)} · IVA ${fmt(tt.iva)} → <b>${fmt(tt.total)}</b></p>
      <div class="f"><label>${t('Data de lliurament', 'Fecha de entrega')}</label><select id="bDate">${deliveryDates(sid).map(d => `<option value="${d}">${DOW[wd(d)]} ${d}</option>`).join('')}</select></div>
      <div class="f"><label>${t('Franja horària', 'Franja horaria')}</label><select id="bSlot">${SLOTS.map(x => `<option>${x}</option>`).join('')}</select></div>
      <div class="f"><label>${t('Nota per al proveïdor', 'Nota para el proveedor')}</label><input id="bNote" placeholder="${t('Ex.: tall net, sense gel, trucar abans', 'Ej.: corte limpio, sin hielo, llamar antes')}"></div>
      <p class="muted small">${t('Simulació: no s\'envia res a cap empresa real.', 'Simulación: no se envía nada a ninguna empresa real.')}</p>
      <div class="actions"><button class="b" onclick="closeModal()">${t('Cancel·la', 'Cancela')}</button><button class="b pri" id="bSend">📨 ${t('Envia la comanda', 'Envía el pedido')}</button></div>`);
    m.querySelector('#bSend').onclick = () => {
      const d = db(), n = d.orders.length + 1;
      d.orders.unshift({ id: 'o' + d.seq++, no: `PC-${MS.today().slice(0, 4)}-${String(n).padStart(4, '0')}`, sup: sid, lines: ls.map(l => ({ pid: l.pid, qty: l.qty, price: l.price })), date: m.querySelector('#bDate').value, slot: m.querySelector('#bSlot').value, note: m.querySelector('#bNote').value, status: 'sent', hist: [{ st: 'sent', at: Date.now() }], sub: tt.sub, ship: tt.ship, iva: tt.iva, total: tt.total, at: Date.now() });
      d.cart[sid] = {}; MS.save(); closeModal(); toast(t('Comanda enviada', 'Pedido enviado')); render();
    };
  }
  const find = id => db().orders.find(o => o.id === id);
  function advance(o) { const i = stepIdx(o.status); if (i < 4) { o.status = STEPS[i + 1][0]; o.hist.push({ st: o.status, at: Date.now() }); MS.save(); } }

  function receiveModal(o) {
    const s = sup(o.sup);
    const rows = o.lines.map((l, k) => { const p = prodOf(l.pid), cold = !!coldMax[p.zone]; return `<tr><td>${esc(pn(p))}<br><span class="muted small">${t('Comanda', 'Pedido')}: ${num(l.qty)} ${p.unit}${p.shelf ? ` · ${t('vida útil', 'vida útil')} ${p.shelf} ${t('dies', 'días')}` : ''}</span></td><td><input data-rq="${k}" type="number" min="0" step="any" value="${l.qty}" style="width:90px"></td><td class="small">${cold ? `<input data-rt="${k}" type="number" step="0.1" value="${p.zone === 'cong' ? -18 : p.zone === 'mad' ? 2 : 3}" style="width:70px"> °C <span class="muted">(≤ ${coldMax[p.zone]})</span>` : '—'}</td></tr>`; }).join('');
    const m = showModal(`<h2>📋 ${t('Albarà de lliurament', 'Albarán de entrega')} ${o.no}</h2><p class="small muted">${esc(s.name)} · ${t('Revisa quantitats i temperatura abans de signar.', 'Revisa cantidades y temperatura antes de firmar.')}</p>
      <table class="t"><tr><th>${t('Producte', 'Producto')}</th><th>${t('Rebut', 'Recibido')}</th><th>${t('Temperatura', 'Temperatura')}</th></tr>${rows}</table>
      <p class="small muted">${t('Si la temperatura supera el límit, la línia es rebutja i no entra al magatzem. Els productes frescos entren com a lot nou amb caducitat (FEFO).', 'Si la temperatura supera el límite, la línea se rechaza y no entra al almacén. Los productos frescos entran como lote nuevo con caducidad (FEFO).')}</p>
      <div class="actions"><button class="b" onclick="closeModal()">${t('Cancel·la', 'Cancela')}</button><button class="b pri" id="bOk">✔ ${t('Accepta i dóna d\'alta al magatzem', 'Acepta y da de alta en el almacén')}</button></div>`);
    m.querySelector('#bOk').onclick = () => {
      const got = [], notes = [];
      o.lines.forEach((l, k) => {
        const p = prodOf(l.pid), q = +m.querySelector(`[data-rq="${k}"]`).value || 0, te = m.querySelector(`[data-rt="${k}"]`), temp = te ? +te.value : null;
        const bad = temp != null && temp > coldMax[p.zone];
        if (bad) notes.push(`${pn(p)}: ${t('rebutjat per temperatura', 'rechazado por temperatura')} (${temp} °C)`);
        else if (Math.abs(q - l.qty) > 0.0001) notes.push(`${pn(p)}: ${t('diferència', 'diferencia')} ${num(q - l.qty)} ${p.unit}`);
        got.push({ pid: l.pid, ordered: l.qty, qty: bad ? 0 : q, price: l.price, temp, rejected: bad });
      });
      got.forEach(g => { const p = prodOf(g.pid); if (p.mk && !I.inv().products.some(x => x.id === p.id)) I.inv().products.push({ id: p.id, ca: p.ca, es: p.es, fam: p.fam, unit: p.unit, price: p.price, qty0: 0, min: 0, zone: p.zone, sup: 'mk', shelf: p.shelf }); });
      I.receive(o.sup, got.filter(g => g.qty > 0).map(g => ({ pid: g.pid, qty: g.qty, price: g.price })), `${t('Albarà', 'Albarán')} ${o.no}`);
      const sub = got.reduce((a, g) => a + g.qty * g.price, 0), ivaT = got.reduce((a, g) => a + g.qty * g.price * iva(prodOf(g.pid)) / 100, 0);
      const ship = o.ship, total = sub + ship + ivaT + ship * 0.21;
      o.delivery = { at: Date.now(), lines: got, notes }; o.status = 'received'; o.hist.push({ st: 'received', at: Date.now() });
      o.invoice = { no: `F-${o.no.slice(3)}`, date: MS.today(), due: MS.addDays(MS.today(), 30), sub, ship, iva: ivaT + ship * 0.21, total, paid: false };
      MS.save(); closeModal(); toast(t('Mercaderia rebuda i factura generada', 'Mercancía recibida y factura generada')); render();
    };
  }
  function deliveryNote(o) {
    showModal(`<h2>📄 ${t('Albarà', 'Albarán')} ${o.no}</h2><table class="t"><tr><th>${t('Producte', 'Producto')}</th><th class="r">${t('Comanda', 'Pedido')}</th><th class="r">${t('Rebut', 'Recibido')}</th><th>°C</th></tr>${o.delivery.lines.map(g => `<tr><td>${esc(pn(prodOf(g.pid)))}</td><td class="r">${num(g.ordered)}</td><td class="r">${g.rejected ? '<span class="tag bad">' + t('Rebutjat', 'Rechazado') + '</span>' : num(g.qty)}</td><td>${g.temp != null ? g.temp : '—'}</td></tr>`).join('')}</table>
      ${o.delivery.notes.length ? `<h3 style="font-size:1rem">${t('Incidències', 'Incidencias')}</h3><ul class="small">${o.delivery.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : `<p class="tag ok">${t('Sense incidències', 'Sin incidencias')}</p>`}
      <div class="actions"><button class="b" onclick="print()">🖨️</button><button class="b pri" onclick="closeModal()">OK</button></div>`);
  }
  function invoice(o) {
    const v = o.invoice, s = sup(o.sup);
    showModal(`<h2>🧾 ${t('Factura', 'Factura')} ${v.no}</h2><p class="small">${esc(s.name)} → MAGMA · ${v.date} · ${t('Venciment', 'Vencimiento')} ${v.due}</p>
      <table class="t">${o.delivery.lines.filter(g => g.qty > 0).map(g => `<tr><td>${esc(pn(prodOf(g.pid)))}</td><td>${num(g.qty)} × ${fmt(g.price)}</td><td class="r">${fmt(g.qty * g.price)}</td></tr>`).join('')}
      <tr><td colspan="2">${t('Base', 'Base')}</td><td class="r">${fmt(v.sub)}</td></tr><tr><td colspan="2">${t('Transport', 'Transporte')}</td><td class="r">${fmt(v.ship)}</td></tr><tr><td colspan="2">IVA</td><td class="r">${fmt(v.iva)}</td></tr><tr><td colspan="2"><b>Total</b></td><td class="r"><b>${fmt(v.total)}</b></td></tr></table>
      <p class="muted small">${t('Document simulat amb finalitats docents; tipus d\'IVA orientatius.', 'Documento simulado con fines docentes; tipos de IVA orientativos.')}</p>
      <div class="actions"><button class="b" onclick="print()">🖨️ ${t('Imprimeix', 'Imprime')}</button><button class="b pri" onclick="closeModal()">OK</button></div>`);
  }

  function customItem(name) {
    const m = showModal(`<h2>＋ ${t('Article lliure', 'Artículo libre')}</h2><p class="muted small">${t('Per a qualsevol producte que no surti al catàleg simulat. El preu és una estimació teva.', 'Para cualquier producto que no salga en el catálogo simulado. El precio es una estimación tuya.')}</p>
      <div class="f"><label>${t('Nom', 'Nombre')}</label><input id="cName" value="${esc(name || '')}"></div>
      <div class="f"><label>${t('Categoria', 'Categoría')}</label><select id="cCat">${MAKRO.cats.map(x => `<option value="${x.id}">${x.icon} ${x[LANG]}</option>`).join('')}</select></div>
      <div class="f"><label>${t('Unitat', 'Unidad')}</label><select id="cUnit">${['kg', 'ud', 'l', 'caixa', 'pack', 'botella', 'sac', 'manat'].map(u => `<option>${u}</option>`).join('')}</select></div>
      <div class="f"><label>${t('Preu estimat (€ per unitat, sense IVA)', 'Precio estimado (€ por unidad, sin IVA)')}</label><input id="cPrice" type="number" min="0" step="0.01" value="5"></div>
      <div class="actions"><button class="b" onclick="closeModal()">${t('Cancel·la', 'Cancela')}</button><button class="b pri" id="cOk">${t('Afegeix al catàleg i al carret', 'Añade al catálogo y al carrito')}</button></div>`);
    m.querySelector('#cOk').onclick = () => {
      const nm = m.querySelector('#cName').value.trim(); if (!nm) return;
      const k = MAKRO.cats.find(x => x.id === m.querySelector('#cCat').value), d = db(); d.customMk = d.customMk || [];
      const it = { id: 5000 + d.customMk.length, ca: nm, es: nm, unit: m.querySelector('#cUnit').value, price: +m.querySelector('#cPrice').value || 1, cat: k.id, zone: k.zone, fam: k.fam, vat: k.vat, shelf: k.shelf, sup: 'mk', img: 'assets/makro/' + k.id + '.jpg', emoji: k.icon, mk: true, custom: true };
      d.customMk.push(it); MAKRO.add(it); ui.q = ''; ui.cat = k.id; setQty(it.id, step(it)); closeModal(); toast(t('Article afegit', 'Artículo añadido'));
    };
  }

  /* ---------- Esdeveniments ---------- */
  function setQty(pid, q) { const c = cartOf(ui.sup); q = Math.max(0, +q || 0); if (q) c[pid] = q; else delete c[pid]; MS.save(); renderShop(); }
  document.addEventListener('click', e => {
    if (!$('v-buy') || $('v-buy').hidden) return;
    const g = sel => e.target.closest(sel);
    let b;
    if ((b = g('[data-s]'))) { ui.sup = b.dataset.s; ui.q = ''; ui.cat = ''; ui.lim = 48; renderShop(); }
    else if ((b = g('[data-cat]'))) { ui.cat = b.dataset.cat; ui.lim = 48; renderShop(); }
    else if (g('#bCustom')) customItem(ui.q)
    else if (g('#bCustom2')) customItem('')
    else if (g('#bHome')) { ui.cat = ''; ui.q = ''; ui.lim = 48; renderShop(); }
    else if (g('#bMore')) { ui.lim += 48; renderShop(); }
    else if ((b = g('[data-p]'))) { const p = prodOf(+b.dataset.p); setQty(p.id, (cartOf(ui.sup)[p.id] || 0) + step(p)); }
    else if ((b = g('[data-m]'))) { const p = prodOf(+b.dataset.m); setQty(p.id, (cartOf(ui.sup)[p.id] || 0) - step(p)); }
    else if ((b = g('[data-x]'))) setQty(+b.dataset.x, 0);
    else if (g('#bSug')) { (I.reorder()[ui.sup] || []).forEach(x => { const st = step(x.p); setQty(x.p.id, Math.max(st, Math.ceil(x.need / st) * st)); }); toast(t('Suggeriment carregat', 'Sugerencia cargada')); }
    else if (g('#bClear')) { db().cart[ui.sup] = {}; MS.save(); renderShop(); }
    else if (g('#bCheckout')) checkout();
    else if ((b = g('[data-adv]'))) { advance(find(b.dataset.adv)); renderOrders(); }
    else if ((b = g('[data-rec]'))) receiveModal(find(b.dataset.rec));
    else if ((b = g('[data-dn]'))) deliveryNote(find(b.dataset.dn));
    else if ((b = g('[data-inv]'))) invoice(find(b.dataset.inv));
    else if ((b = g('[data-pay]'))) { find(b.dataset.pay).invoice.paid = true; MS.save(); toast(t('Pagament simulat registrat', 'Pago simulado registrado')); render(); }
  });
  document.addEventListener('change', e => { const i = e.target.closest('[data-q]'); if (i) setQty(+i.dataset.q, i.value); });
  document.addEventListener('input', e => { if (e.target.id === 'bq') { ui.q = e.target.value; ui.lim = 48; const pos = e.target.selectionStart; renderShop(); const n = $('bq'); n.focus(); n.setSelectionRange(pos, pos); } });

  /* Crèdits de les imatges (llicència CC0 / domini públic, via Openverse) */
  Promise.all(['assets/products/credits.json', 'assets/makro/credits.json'].map(u => fetch(u).then(r => r.json()).catch(() => ({})))).then(([a, b]) => {
    $('buyCredits').innerHTML = t('Fotos de producte i de categoria: llicència CC0 / domini públic (Openverse). Fonts: ', 'Fotos de producto y de categoría: licencia CC0 / dominio público (Openverse). Fuentes: ') +
      [...Object.values(a), ...Object.values(b)].filter(x => x.url).map(x => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc((x.title || 'foto').slice(0, 28))}${x.creator ? ' · ' + esc(x.creator) : ''}</a>`).join(' · ') + t('. Makro és una marca de tercers: el catàleg, formats i preus d\'aquesta pantalla són una simulació del grup, no dades oficials.', '. Makro es una marca de terceros: el catálogo, formatos y precios de esta pantalla son una simulación del grupo, no datos oficiales.');
  });

  window.MagmaBuy = { render };
})();
