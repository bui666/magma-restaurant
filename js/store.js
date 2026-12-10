/* Base de dades local de l'Entrega 6 (TPV, reserves i personal).
   Tot es desa al navegador (localStorage): és una DEMOSTRACIÓ sense servidor.
   Totes les dades són fictícies. */
window.MS = (function () {
  const KEY = 'magma-app-v1';
  const VERSION = 1;
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => iso(new Date());
  const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); };
  const mondayOf = s => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d); };
  const toMin = hm => { const [h, m] = hm.split(':').map(Number); return h * 60 + m; };
  const fromMin = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
  const money = n => n.toLocaleString(window.locale || 'ca-ES', { style: 'currency', currency: 'EUR' });
  const IVA = 0.10; // IVA de restauració (preus amb IVA inclòs)

  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* 12 taules = 48 places. x,y en % de la sala */
  const TABLES = [
    { id: 1, seats: 2, x: 8, y: 10 }, { id: 2, seats: 2, x: 8, y: 32 },
    { id: 3, seats: 2, x: 8, y: 54 }, { id: 4, seats: 2, x: 8, y: 76 },
    { id: 5, seats: 4, x: 31, y: 12 }, { id: 6, seats: 4, x: 31, y: 38 },
    { id: 7, seats: 4, x: 31, y: 64 }, { id: 8, seats: 4, x: 54, y: 12 },
    { id: 9, seats: 4, x: 54, y: 38 }, { id: 10, seats: 6, x: 77, y: 12 },
    { id: 11, seats: 6, x: 77, y: 42 }, { id: 12, seats: 8, x: 60, y: 70 }
  ];

  const duration = g => (g <= 2 ? 90 : g <= 4 ? 120 : 150); // minuts d'ocupació de taula
  const ACTIVE = ['pendent', 'confirmada', 'arribada', 'finalitzada'];

  let db = null;

  function overlap(a0, a1, b0, b1) { return a0 < b1 && b0 < a1; }

  function tableBusy(tableId, date, startMin, endMin, ignoreId) {
    return db.reservations.some(r => r.id !== ignoreId && r.table === tableId && r.date === date &&
      ACTIVE.includes(r.status) && overlap(startMin, endMin, toMin(r.time), toMin(r.time) + duration(r.guests)));
  }

  function suggestTable(date, time, guests, ignoreId) {
    const s = toMin(time), e = s + duration(guests);
    const cands = TABLES.filter(t => t.seats >= guests && !tableBusy(t.id, date, s, e, ignoreId))
      .sort((a, b) => a.seats - b.seats || a.id - b.id);
    return cands.length ? cands[0].id : null;
  }

  const SURN = ['Soler', 'Puig', 'Vila', 'Ferrer', 'Roca', 'Serra', 'Mas', 'Pons', 'Casals', 'Font', 'Ribas', 'Vidal'];
  const NAMES = ['Anna', 'Jordi', 'Marta', 'Pau', 'Laia', 'Marc', 'Núria', 'Oriol', 'Clara', 'Biel', 'Júlia', 'Arnau'];

  function newId(p) { return p + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }

  function makeLines(r, count, state) {
    const mains = DISHES.filter(d => d.cat === 'carns' || d.cat === 'peixos');
    const lines = [];
    for (let i = 0; i < count; i++) {
      const d = mains[Math.floor(r() * mains.length)];
      const ex = lines.find(l => l.dish === d.id);
      if (ex) ex.qty++; else lines.push({ uid: newId('l'), dish: d.id, qty: 1, note: '', state, sentAt: Date.now() - 600000 });
    }
    return lines;
  }

  function seed() {
    const r = rng(2026);
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const d0 = today();
    db = { v: VERSION, tables: TABLES, reservations: [], waitlist: [], orders: {}, sales: [], closures: [], staff: [], shifts: {}, clock: [], settings: { socialPct: 30 }, seq: 100 };

    /* Reserves d'avui i dels propers dies */
    const tpl = [
      ['13:00', 2, 'telefon', ''], ['13:30', 4, 'web', ''], ['13:30', 2, 'telefon', 'Aniversari'],
      ['14:00', 6, 'web', 'Al·lèrgia: fruits secs'], ['14:30', 3, 'whatsapp', ''],
      ['20:00', 2, 'web', ''], ['20:30', 4, 'telefon', 'Celíac (sense gluten)'], ['21:00', 2, 'web', ''],
      ['21:00', 6, 'telefon', 'Sopar d\'empresa'], ['21:30', 4, 'whatsapp', ''], ['22:00', 2, 'web', '']
    ];
    for (let off = 0; off < 5; off++) {
      const date = addDays(d0, off);
      if (new Date(date + 'T12:00:00').getDay() === 1) continue; // dilluns tancat
      const sub = off === 0 ? tpl : tpl.filter(() => r() > 0.35);
      sub.forEach((t, i) => {
        if (new Date(date + 'T12:00:00').getDay() === 0 && toMin(t[0]) > 16 * 60) return; // diumenge només dinar
        const m = toMin(t[0]);
        let status = 'confirmada';
        if (off === 0) {
          if (m + duration(t[1]) < nowMin) status = 'finalitzada';
          else if (m <= nowMin) status = 'arribada';
          else if (r() < 0.2) status = 'pendent';
        } else if (r() < 0.2) status = 'pendent';
        const id = 'r' + (db.seq++);
        const name = `${NAMES[Math.floor(r() * 12)]} ${SURN[Math.floor(r() * 12)]}`;
        const table = suggestTable(date, t[0], t[1]);
        db.reservations.push({ id, name, phone: `600 ${10 + Math.floor(r() * 89)} ${10 + Math.floor(r() * 89)} ${10 + Math.floor(r() * 89)}`, date, time: t[0], guests: t[1], table, status, notes: t[3], source: t[2], created: Date.now() - Math.floor(r() * 5e8) });
        if (status === 'arribada' && table) {
          db.orders[table] = { id: newId('o'), tableId: table, guests: t[1], openedAt: Date.now() - 30 * 60000, allergies: /fruits secs/.test(t[3]) ? ['fruitsec'] : /Cel/.test(t[3]) ? ['gluten'] : [], note: t[3], resId: id, lines: makeLines(r, Math.max(2, Math.ceil(t[1] / 2)), 'servit'), billRequested: false };
        }
      });
    }

    /* Vendes dels últims 7 dies (per als informes) */
    const mains = DISHES.filter(d => d.cat === 'carns' || d.cat === 'peixos');
    const starters = DISHES.filter(d => d.cat === 'entrants');
    const desserts = DISHES.filter(d => d.cat === 'postres');
    for (let off = -7; off <= 0; off++) {
      const date = addDays(d0, off);
      const wd = new Date(date + 'T12:00:00').getDay();
      if (wd === 1) continue;
      const services = wd === 0 ? [[13, 16]] : [[13, 15.5], [20, 22.5]];
      services.forEach(([a, b]) => {
        const n = 7 + Math.floor(r() * 7) + (wd === 5 || wd === 6 ? 3 : 0);
        for (let k = 0; k < n; k++) {
          const hm = a * 60 + Math.floor(r() * (b - a) * 60);
          if (off === 0 && hm + 60 > nowMin) continue;
          const g = [2, 2, 2, 3, 4, 4, 5, 6][Math.floor(r() * 8)];
          const items = [];
          const add = (d, q) => { const ex = items.find(i => i.dish === d.id); if (ex) ex.qty += q; else items.push({ dish: d.id, qty: q, price: d.price }); };
          for (let p = 0; p < g; p++) add(mains[Math.floor(r() * mains.length)], 1);
          add(starters[0], Math.ceil(g / 2));
          if (r() < 0.65) for (let p = 0; p < Math.ceil(g / 2); p++) add(desserts[Math.floor(r() * desserts.length)], 1);
          const total = +items.reduce((s, i) => s + i.qty * i.price, 0).toFixed(2);
          db.sales.push({ id: 's' + (db.seq++), date, time: fromMin(hm), table: 1 + Math.floor(r() * 12), guests: g, items, discount: 0, tip: 0, total, method: r() < 0.7 ? 'targeta' : 'efectiu' });
        }
      });
    }

    /* Equip (noms fictícis) */
    db.staff = [
      { id: 'p1', name: 'Marc', role: 'gerent', rate: 18, contract: 40, phone: '600 000 001' },
      { id: 'p2', name: 'Laia', role: 'capcuina', rate: 16, contract: 40, phone: '600 000 002' },
      { id: 'p3', name: 'Oriol', role: 'cuiner', rate: 13, contract: 40, phone: '600 000 003' },
      { id: 'p4', name: 'Pau', role: 'ajudant', rate: 10.5, contract: 40, phone: '600 000 004' },
      { id: 'p5', name: 'Núria', role: 'capsala', rate: 13, contract: 40, phone: '600 000 005' },
      { id: 'p6', name: 'Biel', role: 'cambrer', rate: 10.5, contract: 40, phone: '600 000 006' },
      { id: 'p7', name: 'Clara', role: 'cambrer', rate: 10.5, contract: 40, phone: '600 000 007' },
      { id: 'p8', name: 'Arnau', role: 'cambrer', rate: 10.5, contract: 30, phone: '600 000 008' },
      { id: 'p9', name: 'Júlia', role: 'cambrer', rate: 10.5, contract: 30, phone: '600 000 009' }
    ];
    save(true);
  }

  function load() {
    try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
    if (!db || db.v !== VERSION) seed();
  }
  function save(silent) {
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {}
    if (!silent) window.dispatchEvent(new Event('ms:change'));
  }
  function reset() { try { localStorage.removeItem(KEY); } catch (e) {} seed(); window.dispatchEvent(new Event('ms:change')); }
  window.addEventListener('storage', e => {
    if (e.key === KEY) { try { db = JSON.parse(e.newValue); } catch (x) {} window.dispatchEvent(new Event('ms:change')); }
  });

  load();

  const dishById = id => DISHES.find(d => d.id === id);
  const catName = id => (CATEGORIES.find(c => c.id === id) || {}).name || id;

  /* Seure una reserva: obre la comanda de la taula (connexió Reserves → TPV) */
  function seat(resId) {
    const res = db.reservations.find(r => r.id === resId);
    if (!res) return false;
    if (!res.table) res.table = suggestTable(res.date, res.time, res.guests, res.id);
    if (!res.table) return false;
    if (db.orders[res.table]) return false;
    res.status = 'arribada';
    db.orders[res.table] = { id: newId('o'), tableId: res.table, guests: res.guests, openedAt: Date.now(), allergies: [], note: res.notes || '', resId: res.id, lines: [], billRequested: false };
    save();
    return true;
  }

  return {
    get db() { return db; }, save, reset, TABLES, ACTIVE, IVA,
    pad, iso, today, addDays, mondayOf, toMin, fromMin, money, duration, rng, newId,
    suggestTable, tableBusy, seat, dishById, catName, overlap
  };
})();
