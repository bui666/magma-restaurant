/* Magatzem digital de MAGMA (Activitat 7): zones, productes, proveïdors, lots amb caducitat (FEFO), moviments i receptes.
   S'enganxa a MS (js/store.js) i es crea sota demanda. Preus i quantitats = estimacions del grup, dades fictícies. */
(function () {
  const L = window.LANG === 'es' ? 'es' : 'ca';
  const day = n => MS.addDays(MS.today(), n);

  const ZONES = [
    { id: 'mad', ca: 'Vitrina de maduració de carn (0–3 °C)', es: 'Vitrina de maduración de carne (0–3 °C)', icon: '🥩' },
    { id: 'ref', ca: 'Cambra de refrigeració', es: 'Cámara de refrigeración', icon: '❄️' },
    { id: 'cong', ca: 'Cambra de congelació', es: 'Cámara de congelación', icon: '🧊' },
    { id: 'fv', ca: 'Magatzem de fruites i hortalisses', es: 'Almacén de frutas y hortalizas', icon: '🥬' },
    { id: 'sec', ca: 'Magatzem de productes secs', es: 'Almacén de productos secos', icon: '📦' },
    { id: 'net', ca: 'Magatzem de neteja', es: 'Almacén de limpieza', icon: '🧽' }
  ];
  const FAMILIES = { carn: ['Carns', 'Carnes'], peix: ['Peix i marisc', 'Pescado y marisco'], fv: ['Fruita i verdura', 'Fruta y verdura'], lact: ['Làctics i ous', 'Lácteos y huevos'], eco: ['Economat', 'Economato'], cond: ['Condiments i gourmet', 'Condimentos y gourmet'], net: ['Neteja', 'Limpieza'] };

  const SUPPLIERS = [
    { id: 's1', name: 'Grup Miguel Vergara', city: 'Valladolid', supplies: { ca: 'Vedella de raça Angus', es: 'Ternera de raza Angus' }, freq: { ca: 'Setmanal (dilluns)', es: 'Semanal (lunes)' }, cond: { ca: 'Transport refrigerat; comanda mínima a negociar', es: 'Transporte refrigerado; pedido mínimo a negociar' }, src: 'https://www.alimarket.es/alimentacion/noticia_amp/244908/miguel-vergara-invierte-para-entrar-en-restauracion' },
    { id: 's2', name: 'Discarlux', city: 'Espanya', supplies: { ca: 'Carns roges d\'alta qualitat (rubia gallega, wagyu)', es: 'Carnes rojas de alta calidad (rubia gallega, wagyu)' }, freq: { ca: 'Setmanal (dimarts)', es: 'Semanal (martes)' }, cond: { ca: 'Entrega refrigerada al restaurant; condicions a negociar', es: 'Entrega refrigerada en el restaurante; condiciones a negociar' }, src: 'https://www.libertaddigital.com/chic/viajar-comer/2023-02-11/discarlux-la-empresa-espanola-especialista-en-carnes-rojas-de-alta-calidad-0e-6983279/' },
    { id: 's3', name: 'Meermeat', city: 'Betanzos (A Coruña)', supplies: { ca: 'Wagyu Kagoshima, rubia gallega, Angus', es: 'Wagyu Kagoshima, rubia gallega, Angus' }, freq: { ca: 'Quinzenal (peça limitada)', es: 'Quincenal (pieza limitada)' }, cond: { ca: 'Comanda anticipada; transport refrigerat', es: 'Pedido anticipado; transporte refrigerado' }, src: 'https://www.gourmets.net/salon-gourmets/2026/exhibitors-catalogue/meermeat' },
    { id: 's4', name: 'Mercabarna', city: 'Barcelona', supplies: { ca: 'Peix, pop, fruita i verdura a l\'engròs', es: 'Pescado, pulpo, fruta y verdura al por mayor' }, freq: { ca: '2 cops per setmana (dimarts i divendres)', es: '2 veces por semana (martes y viernes)' }, cond: { ca: 'Compra directa a l\'engròs; peix dt–ds 22:00–8:00, fruita i verdura dl–dv 9:00–17:00', es: 'Compra directa al por mayor; pescado ma–sá 22:00–8:00, fruta y verdura lu–vi 9:00–17:00' }, src: 'https://www.mercabarna.es' },
    { id: 's5', name: 'GM Cash', city: 'Catalunya', supplies: { ca: 'Economat, làctics, ous i gourmet per a hostaleria (cash & carry)', es: 'Economato, lácteos, huevos y gourmet para hostelería (cash & carry)' }, freq: { ca: 'Quinzenal', es: 'Quincenal' }, cond: { ca: 'Recollida o entrega; catàleg per a hostaleria', es: 'Recogida o entrega; catálogo para hostelería' }, src: 'https://www.gmcash.es' }
  ];

  /* id, ca, es, família, unitat, preu €/ud, estoc inicial, mínim, zona, proveïdor, vida útil (dies) */
  const P = [
    [1, 'Entrecot d\'Angus holandès', 'Entrecot de Angus holandés', 'carn', 'kg', 28, 12, 6, 'mad', 's1', 21],
    [2, 'Xuletó de rubia gallega', 'Chuletón de rubia gallega', 'carn', 'kg', 38, 14, 7, 'mad', 's2', 45],
    [3, 'Wagyu japonès A5', 'Wagyu japonés A5', 'carn', 'kg', 160, 3, 1.5, 'mad', 's3', 30],
    [4, 'Presa ibèrica de gla', 'Presa ibérica de bellota', 'carn', 'kg', 26, 6, 3, 'ref', 's5', 14],
    [5, 'Pop', 'Pulpo', 'peix', 'kg', 14, 8, 4, 'ref', 's4', 4],
    [6, 'Llobarro salvatge', 'Lubina salvaje', 'peix', 'kg', 24, 8, 4, 'ref', 's4', 3],
    [7, 'Patata', 'Patata', 'fv', 'kg', 1.2, 25, 10, 'fv', 's4', 20],
    [8, 'Coliflor', 'Coliflor', 'fv', 'kg', 2.5, 6, 3, 'fv', 's4', 7],
    [9, 'Cirera àcida', 'Cereza ácida', 'fv', 'kg', 8, 2, 1, 'fv', 's4', 5],
    [10, 'Figues', 'Higos', 'fv', 'kg', 7, 2, 1, 'fv', 's4', 4],
    [11, 'Herbes aromàtiques (farigola, romaní)', 'Hierbas aromáticas (tomillo, romero)', 'fv', 'manat', 1.5, 10, 5, 'fv', 's4', 6],
    [12, 'Mantega', 'Mantequilla', 'lact', 'kg', 9, 6, 3, 'ref', 's5', 40],
    [13, 'Nata per cuinar', 'Nata para cocinar', 'lact', 'l', 3.5, 8, 4, 'ref', 's5', 15],
    [14, 'Formatge crema', 'Queso crema', 'lact', 'kg', 6, 5, 2.5, 'ref', 's5', 25],
    [15, 'Mascarpone', 'Mascarpone', 'lact', 'kg', 7, 4, 2, 'ref', 's5', 20],
    [16, 'Llet', 'Leche', 'lact', 'l', 0.9, 20, 8, 'ref', 's5', 10],
    [17, 'Ous', 'Huevos', 'lact', 'dotzena', 2.6, 15, 6, 'ref', 's5', 25],
    [18, 'Gelat de dolç de llet', 'Helado de dulce de leche', 'lact', 'l', 9, 6, 3, 'cong', 's5', 120],
    [19, 'Xocolata negra 70 %', 'Chocolate negro 70 %', 'eco', 'kg', 12, 6, 3, 'sec', 's5', null],
    [20, 'Farina de blat', 'Harina de trigo', 'eco', 'kg', 0.9, 20, 8, 'sec', 's5', null],
    [21, 'Sucre', 'Azúcar', 'eco', 'kg', 1.1, 20, 8, 'sec', 's5', null],
    [22, 'Cafè', 'Café', 'eco', 'kg', 18, 4, 2, 'sec', 's5', null],
    [23, 'Galeta de pa de pessic (savoiardi)', 'Bizcocho de soletilla (savoiardi)', 'eco', 'paquet', 2.5, 10, 4, 'sec', 's5', null],
    [24, 'Dolç de llet', 'Dulce de leche', 'eco', 'kg', 6, 3, 1.5, 'sec', 's5', null],
    [25, 'Oli d\'oliva verge extra', 'Aceite de oliva virgen extra', 'cond', 'l', 7.5, 20, 8, 'sec', 's5', null],
    [26, 'Sal en escates', 'Sal en escamas', 'cond', 'kg', 14, 3, 1, 'sec', 's5', null],
    [27, 'Pebre de Sichuan', 'Pimienta de Sichuan', 'cond', 'kg', 60, 0.4, 0.2, 'sec', 's5', null],
    [28, 'Safrà', 'Azafrán', 'cond', 'g', 6, 20, 10, 'sec', 's5', null],
    [29, 'Mel', 'Miel', 'cond', 'kg', 8, 4, 2, 'sec', 's5', null],
    [30, 'Tòfona negra', 'Trufa negra', 'cond', 'g', 2.5, 150, 60, 'ref', 's5', 12],
    [31, 'Wasabi fresc', 'Wasabi fresco', 'cond', 'g', 0.6, 200, 80, 'ref', 's5', 10],
    [32, 'Carbó d\'alzina (sac 15 kg)', 'Carbón de encina (saco 15 kg)', 'eco', 'sac', 15, 12, 5, 'sec', 's5', null],
    [33, 'Desengreixant', 'Desengrasante', 'net', 'l', 4, 10, 4, 'net', 's5', null],
    [34, 'Guants de nitril', 'Guantes de nitrilo', 'net', 'caixa', 7, 8, 3, 'net', 's5', null]
  ];

  /* Receptes: quantitat de cada ingredient per ració (id plat → [[id producte, quantitat]]) */
  const RECIPES = {
    1: [[5, 0.25], [7, 0.15], [12, 0.02], [16, 0.05], [25, 0.02], [26, 0.003]],
    2: [[1, 0.30], [12, 0.03], [11, 0.2], [26, 0.003]],
    3: [[2, 0.70], [26, 0.005], [27, 0.002], [25, 0.01]],
    4: [[3, 0.15], [31, 5], [26, 0.002]],
    5: [[4, 0.25], [29, 0.03], [30, 3], [25, 0.01]],
    6: [[6, 0.22], [8, 0.15], [16, 0.05], [28, 0.1], [25, 0.02]],
    7: [[19, 0.08], [12, 0.04], [17, 0.25], [20, 0.04], [21, 0.05], [9, 0.04]],
    8: [[14, 0.15], [13, 0.08], [17, 0.25], [21, 0.06], [10, 0.05]],
    9: [[19, 0.07], [12, 0.04], [17, 0.17], [21, 0.04], [20, 0.02], [24, 0.04], [18, 0.08], [27, 0.001]],
    10: [[15, 0.10], [17, 0.17], [21, 0.04], [22, 0.01], [23, 0.15]]
  };

  function seed() {
    const lots = []; let n = 1;
    P.forEach(r => {
      const [id, , , , , , qty, , , , shelf] = r;
      if (shelf) {
        const a = +(qty * 0.6).toFixed(3), b = +(qty - a).toFixed(3);
        lots.push({ id: 'l' + (n++), pid: id, lot: `L${id}-A`, qty: a, exp: day(Math.max(2, Math.round(shelf * 0.35))), received: day(-3) });
        lots.push({ id: 'l' + (n++), pid: id, lot: `L${id}-B`, qty: b, exp: day(Math.max(4, Math.round(shelf * 0.8))), received: day(-1) });
      } else lots.push({ id: 'l' + (n++), pid: id, lot: `L${id}-A`, qty, exp: null, received: day(-10) });
    });
    return {
      products: P.map(r => ({ id: r[0], ca: r[1], es: r[2], fam: r[3], unit: r[4], price: r[5], qty0: r[6], min: r[7], zone: r[8], sup: r[9], shelf: r[10] })),
      lots, moves: [], sim: [], seq: n + 1
    };
  }

  function ensure() { const d = MS.db; if (!d.inv) { d.inv = seed(); MS.save(true); } return d.inv; }
  const inv = () => ensure();
  const pname = p => p[L];
  const prod = id => inv().products.find(p => p.id === id);
  const lotsOf = id => inv().lots.filter(l => l.pid === id && l.qty > 0.0001).sort((a, b) => (a.exp || '9999') .localeCompare(b.exp || '9999'));
  const stock = id => +inv().lots.filter(l => l.pid === id).reduce((s, l) => s + l.qty, 0).toFixed(3);
  const status = p => { const s = stock(p.id); return s <= 0 ? 'out' : s <= p.min ? 'low' : 'ok'; };
  const value = () => inv().products.reduce((s, p) => s + stock(p.id) * p.price, 0);
  const move = m => { const d = MS.db.inv; d.moves.unshift({ id: 'm' + (d.seq++), ts: Date.now(), date: MS.today(), ...m }); };

  function receive(supId, lines, note) {
    const d = inv();
    lines.forEach(ln => {
      const p = prod(ln.pid); if (!p || !(ln.qty > 0)) return;
      if (ln.price) p.price = ln.price;
      const exp = p.shelf ? day(ln.expDays != null ? ln.expDays : p.shelf) : null;
      const code = `L${p.id}-${MS.today().slice(2).replace(/-/g, '')}`;
      const ex = d.lots.find(l => l.pid === p.id && l.lot === code);
      if (ex) ex.qty = +(ex.qty + ln.qty).toFixed(3); else d.lots.push({ id: 'l' + (d.seq++), pid: p.id, lot: code, qty: ln.qty, exp, received: MS.today() });
      move({ pid: p.id, type: 'entrada', qty: ln.qty, lot: code, sup: supId, reason: note || 'recepció', cost: +(ln.qty * p.price).toFixed(2) });
    });
    MS.save();
  }

  /* Sortida FEFO: gasta primer el lot que caduca abans. Retorna la quantitat que no s'ha pogut servir. */
  function consume(pid, qty, reason, type) {
    const p = prod(pid); let left = qty;
    for (const l of lotsOf(pid)) {
      if (left <= 0) break;
      const take = Math.min(l.qty, left); l.qty = +(l.qty - take).toFixed(4); left = +(left - take).toFixed(4);
      move({ pid, type: type || 'sortida', qty: -take, lot: l.lot, reason: reason || 'servei', cost: +(take * p.price).toFixed(2) });
    }
    return left;
  }
  const waste = (pid, qty, reason) => { const r = consume(pid, qty, reason, 'baixa'); MS.save(); return r; };

  function consumeForSale(items) {
    ensure();
    items.forEach(it => (RECIPES[it.dish] || []).forEach(([pid, q]) => consume(pid, q * it.qty, 'servei')));
  }
  function expiring(days) { return inv().lots.filter(l => l.qty > 0.0001 && l.exp && l.exp <= day(days)).sort((a, b) => a.exp.localeCompare(b.exp)); }
  function reorder() {
    const out = {};
    inv().products.forEach(p => {
      if (status(p) === 'ok') return;
      const need = +Math.max(p.min * 2 - stock(p.id), 0).toFixed(2);
      (out[p.sup] = out[p.sup] || []).push({ p, need, cost: need * p.price });
    });
    return out;
  }
  const wasteCost = () => inv().moves.filter(m => m.type === 'baixa').reduce((s, m) => s + m.cost, 0);

  MS.inv = { ZONES, FAMILIES, SUPPLIERS, RECIPES, ensure, inv, pname, prod, lotsOf, stock, status, value, receive, consume, waste, consumeForSale, expiring, reorder, wasteCost, day, reset: () => { delete MS.db.inv; ensure(); MS.save(); } };
})();
