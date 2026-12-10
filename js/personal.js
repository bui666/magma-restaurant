/* Gestió de personal de MAGMA: quadrant setmanal amb control de cobertura, fitxatge i costos. Dades fictícies. */
(function () {
  const $ = id => document.getElementById(id);
  const db = () => MS.db;
  const fmt = MS.money;
  const state = { tab: 'plan', week: MS.mondayOf(MS.today()) };
  const HOURS = { D: 4, S: 4.5, P: 8.5, L: 0, T: 0 };
  const START = { D: '12:30', S: '19:30', P: '12:30' };
  const ROLES = () => ({ gerent: t('Gerent', 'Gerente'), capcuina: t('Cap de cuina', 'Jefe de cocina'), cuiner: t('Cuiner/a', 'Cocinero/a'), ajudant: t('Ajudant de cuina', 'Ayudante de cocina'), capsala: t('Cap de sala', 'Jefe de sala'), cambrer: t('Cambrer/a', 'Camarero/a') });
  const group = r => (['capcuina', 'cuiner', 'ajudant'].includes(r) ? 'cuina' : ['capsala', 'cambrer'].includes(r) ? 'sala' : 'gerent');
  const NEED = { cuina: 2, sala: 3 };
  const dayNames = () => [t('Dl', 'Lu'), t('Dt', 'Ma'), t('Dc', 'Mi'), t('Dj', 'Ju'), t('Dv', 'Vi'), t('Ds', 'Sá'), t('Dg', 'Do')];

  /* ---------- Planificació automàtica ---------- */
  function autoPlan(week) {
    const st = db().staff.map(s => ({ s, hours: 0, days: new Set(), plan: Array(7).fill('L') }));
    st.forEach(x => { x.plan[0] = 'T'; });
    const per = Array.from({ length: 7 }, () => ({})); // per[dia][staffId] = {D,S}
    const mark = (x, d, sv) => { (per[d][x.s.id] = per[d][x.s.id] || {})[sv] = true; x.days.add(d); x.hours += sv === 'D' ? 4 : 4.5; };
    st.filter(x => group(x.s.role) === 'gerent').forEach(x => { [1, 2, 3].forEach(d => mark(x, d, 'D')); [4, 5].forEach(d => { mark(x, d, 'D'); mark(x, d, 'S'); }); });
    for (const d of [6, 1, 2, 3, 4, 5]) { // el diumenge primer: és el dia més difícil de cobrir
      const svcs = d === 6 ? ['D'] : ['D', 'S'];
      svcs.forEach(sv => {
        ['cuina', 'sala'].forEach(g => {
          const pool = st.filter(x => group(x.s.role) === g);
          const have = pool.filter(x => per[d][x.s.id] && per[d][x.s.id][sv]).length;
          const add = sv === 'D' ? 4 : 4.5;
          const cands = pool.filter(x => !(per[d][x.s.id] && per[d][x.s.id][sv]) && (x.days.has(d) || x.days.size < 5) && x.hours + add <= x.s.contract)
            .sort((a, b) => (b.days.has(d) - a.days.has(d)) || a.hours - b.hours || a.days.size - b.days.size);
          for (let i = have; i < NEED[g] && cands.length; i++) mark(cands.shift(), d, sv);
        });
      });
    }
    const out = {};
    st.forEach(x => {
      for (let d = 1; d <= 6; d++) { const m = per[d][x.s.id]; if (m) x.plan[d] = m.D && m.S ? 'P' : m.D ? 'D' : 'S'; }
      out[x.s.id] = x.plan;
    });
    return out;
  }

  function ensureWeek(week) {
    if (db().shifts[week]) return;
    db().shifts[week] = autoPlan(week);
    // Fitxatges simulats dels dies passats de la setmana actual
    if (week === MS.mondayOf(MS.today())) {
      const r = MS.rng(77);
      db().staff.forEach(s => {
        for (let d = 0; d < 7; d++) {
          const date = MS.addDays(week, d); if (date >= MS.today()) continue;
          const c = db().shifts[week][s.id][d];
          const jit = () => Math.floor(r() * 10) - 3;
          const seg = (a, b) => db().clock.push({ id: MS.newId('c'), staffId: s.id, date, in: MS.fromMin(MS.toMin(a) + jit()), out: b === '00:00' ? '00:00' : MS.fromMin(MS.toMin(b) + jit() ) });
          if (c === 'D' || c === 'P') seg('12:30', '16:30');
          if (c === 'S' || c === 'P') seg('19:30', '00:00');
        }
      });
    }
    MS.save(true);
  }

  const shiftOf = (sid, d) => (db().shifts[state.week] && db().shifts[state.week][sid] ? db().shifts[state.week][sid][d] : 'L');
  const weekHours = sid => { let h = 0; for (let d = 0; d < 7; d++) h += HOURS[shiftOf(sid, d)] || 0; return h; };
  const freeDays = sid => { let n = 0; for (let d = 0; d < 7; d++) if (['L', 'T'].includes(shiftOf(sid, d))) n++; return n; };
  const covered = (d, sv, g) => db().staff.filter(s => group(s.role) === g && (() => { const c = shiftOf(s.id, d); return sv === 'D' ? c === 'D' || c === 'P' : c === 'S' || c === 'P'; })()).length;

  /* ---------- Render planificació ---------- */
  function renderPlan() {
    ensureWeek(state.week);
    const days = Array.from({ length: 7 }, (_, i) => MS.addDays(state.week, i));
    $('weekLbl').textContent = `${new Date(days[0] + 'T12:00:00').toLocaleDateString(window.locale, { day: 'numeric', month: 'short' })} – ${new Date(days[6] + 'T12:00:00').toLocaleDateString(window.locale, { day: 'numeric', month: 'short', year: 'numeric' })}`;
    const dn = dayNames();
    let h = `<tr><th></th>${days.map((d, i) => `<th>${dn[i]}<br><span class="muted">${d.slice(8)}</span></th>`).join('')}<th>${t('Hores', 'Horas')}</th></tr>`;
    db().staff.forEach(s => {
      const hrs = weekHours(s.id), over = hrs > s.contract, rest = freeDays(s.id) < 2;
      h += `<tr><td class="nm">${esc(s.name)}<small>${ROLES()[s.role]} · ${s.contract}h</small></td>${days.map((d, i) => {
        const c = i === 0 ? 'T' : shiftOf(s.id, i);
        return `<td class="cell"><button class="sh ${c}" data-s="${s.id}" data-d="${i}" ${c === 'T' ? 'disabled' : ''}>${c === 'T' ? '—' : c}</button></td>`;
      }).join('')}<td class="cell"><b>${hrs}h</b>${over ? ` <span class="tag bad" title="${t('Supera el contracte', 'Supera el contrato')}">⚠</span>` : ''}${rest ? ` <span class="tag bad" title="${t('Menys de 2 dies lliures', 'Menos de 2 días libres')}">⚠</span>` : ''}</td></tr>`;
    });
    const rows = [['cuina', 'D', t('Cuina · dinar', 'Cocina · comida')], ['cuina', 'S', t('Cuina · sopar', 'Cocina · cena')], ['sala', 'D', t('Sala · dinar', 'Sala · comida')], ['sala', 'S', t('Sala · sopar', 'Sala · cena')]];
    let bad = 0;
    rows.forEach(([g, sv, label]) => {
      h += `<tr><td class="nm" style="color:var(--muted)">${label}</td>${days.map((d, i) => {
        const open = i !== 0 && !(i === 6 && sv === 'S');
        if (!open) return `<td><div class="cov" style="color:var(--muted)">—</div></td>`;
        const n = covered(i, sv, g), ok = n >= NEED[g]; if (!ok) bad++;
        return `<td><div class="cov ${ok ? 'ok' : 'bad'}">${n}/${NEED[g]}</div></td>`;
      }).join('')}<td></td></tr>`;
    });
    $('plan').innerHTML = h;
    const tot = db().staff.reduce((a, s) => a + weekHours(s.id), 0);
    const warns = db().staff.filter(s => weekHours(s.id) > s.contract || freeDays(s.id) < 2).length;
    $('planKpis').innerHTML = `
      <div class="kpi"><b>${tot}h</b><span>${t('Hores planificades', 'Horas planificadas')}</span></div>
      <div class="kpi"><b style="color:${bad ? 'var(--bad)' : 'var(--ok)'}">${bad ? bad : '✔'}</b><span>${t('Serveis sense cobertura', 'Servicios sin cobertura')}</span></div>
      <div class="kpi"><b style="color:${warns ? 'var(--bad)' : 'var(--ok)'}">${warns ? warns : '✔'}</b><span>${t('Avisos laborals', 'Avisos laborales')}</span></div>
      <div class="kpi"><b>${db().staff.length}</b><span>${t('Treballadors', 'Trabajadores')}</span></div>`;
  }
  $('plan').addEventListener('click', e => {
    const b = e.target.closest('.sh'); if (!b || b.disabled) return;
    const sid = b.dataset.s, d = +b.dataset.d; const cur = shiftOf(sid, d);
    const order = d === 6 ? ['L', 'D'] : ['L', 'D', 'S', 'P'];
    db().shifts[state.week][sid][d] = order[(order.indexOf(cur) + 1) % order.length]; MS.save();
  });
  $('prevW').onclick = () => { state.week = MS.addDays(state.week, -7); render(); };
  $('nextW').onclick = () => { state.week = MS.addDays(state.week, 7); render(); };
  $('thisW').onclick = () => { state.week = MS.mondayOf(MS.today()); render(); };
  $('auto').onclick = () => { db().shifts[state.week] = autoPlan(state.week); MS.save(); toast(t('Quadrant generat', 'Cuadrante generado')); };

  /* ---------- Fitxatge ---------- */
  const worked = (r) => { if (!r.out) return null; let m = MS.toMin(r.out) - MS.toMin(r.in); if (m <= 0) m += 1440; return m; };
  function renderClock() {
    const today = MS.today();
    const wk = MS.mondayOf(today); ensureWeek(wk);
    const di = (new Date().getDay() + 6) % 7;
    const hm = m => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;
    const nowHM = () => { const d = new Date(); return `${MS.pad(d.getHours())}:${MS.pad(d.getMinutes())}`; };
    let h = `<tr><th>${t('Treballador', 'Trabajador')}</th><th>${t('Torn d\'avui', 'Turno de hoy')}</th><th>${t('Fitxatges', 'Fichajes')}</th><th>${t('Avui', 'Hoy')}</th><th>${t('Setmana', 'Semana')}</th><th></th></tr>`;
    db().staff.forEach(s => {
      const c = db().shifts[wk][s.id][di];
      const recs = db().clock.filter(r => r.staffId === s.id && r.date === today);
      const open = recs.find(r => !r.out);
      const todayMin = recs.reduce((a, r) => a + (worked(r) || 0), 0);
      let weekMin = 0; for (let d = 0; d < 7; d++) db().clock.filter(r => r.staffId === s.id && r.date === MS.addDays(wk, d)).forEach(r => { weekMin += worked(r) || 0; });
      const late = START[c] && recs[0] && MS.toMin(recs[0].in) > MS.toMin(START[c]) + 5;
      h += `<tr><td><b>${esc(s.name)}</b><br><span class="muted small">${ROLES()[s.role]}</span></td>
        <td>${c === 'T' || c === 'L' ? `<span class="tag">${t('Lliure', 'Libre')}</span>` : `<span class="tag info">${c}</span> <span class="muted small">${START[c]}</span>`}</td>
        <td class="small">${recs.map(r => `${r.in}→${r.out || '…'}`).join(' · ') || '—'} ${late ? `<span class="tag warn">${t('Retard', 'Retraso')}</span>` : ''}</td>
        <td>${open ? `<span class="tag ok">${t('Treballant', 'Trabajando')}</span>` : hm(todayMin)}</td><td>${hm(weekMin)}</td>
        <td><button class="b sm ${open ? 'danger' : 'good'}" data-c="${s.id}">${open ? '⏹ ' + t('Surt', 'Sale') : '▶ ' + t('Entra', 'Entra')}</button></td></tr>`;
    });
    $('clockT').innerHTML = h;
    $('clockT').dataset.now = nowHM();
  }
  $('clockT').addEventListener('click', e => {
    const b = e.target.closest('[data-c]'); if (!b) return;
    const d = new Date(), now = `${MS.pad(d.getHours())}:${MS.pad(d.getMinutes())}`;
    const open = db().clock.find(r => r.staffId === b.dataset.c && r.date === MS.today() && !r.out);
    if (open) open.out = now; else db().clock.push({ id: MS.newId('c'), staffId: b.dataset.c, date: MS.today(), in: now, out: null });
    MS.save();
  });

  /* ---------- Equip ---------- */
  function renderTeam() {
    $('cards').innerHTML = db().staff.map(s => `<div class="sc"><div class="row" style="flex-wrap:nowrap"><div class="avatar">${esc(s.name[0])}</div><div><b>${esc(s.name)}</b><br><span class="muted small">${ROLES()[s.role]}</span></div></div>
      <p class="small muted" style="margin:10px 0">${t('Contracte', 'Contrato')}: ${s.contract} h/${t('setm.', 'sem.')} · ${t('Cost/hora estimat', 'Coste/hora estimado')}: ${fmt(s.rate)}<br>📞 ${esc(s.phone)}</p>
      <div class="row"><button class="b sm" data-e="${s.id}">✎ ${t('Edita', 'Editar')}</button><button class="b sm danger" data-x="${s.id}">✕</button></div></div>`).join('');
  }
  function staffModal(s) {
    const isNew = !s; s = s || { name: '', role: 'cambrer', contract: 40, rate: 10.5, phone: '600 000 000' };
    const m = showModal(`<h2>${isNew ? t('Nou treballador', 'Nuevo trabajador') : t('Edita treballador', 'Editar trabajador')}</h2>
      <div class="f"><label for="sN">${t('Nom (fictici)', 'Nombre (ficticio)')}</label><input id="sN" value="${esc(s.name)}"></div>
      <div class="f2"><div class="f"><label for="sR">${t('Rol', 'Rol')}</label><select id="sR">${Object.entries(ROLES()).map(([k, v]) => `<option value="${k}" ${k === s.role ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
      <div class="f"><label for="sC">${t('Hores contracte/setmana', 'Horas contrato/semana')}</label><input id="sC" type="number" min="5" max="40" value="${s.contract}"></div></div>
      <div class="f2"><div class="f"><label for="sRt">${t('Cost/hora estimat (€)', 'Coste/hora estimado (€)')}</label><input id="sRt" type="number" step="0.5" value="${s.rate}"></div><div class="f"><label for="sP">${t('Telèfon (fictici)', 'Teléfono (ficticio)')}</label><input id="sP" value="${esc(s.phone)}"></div></div>
      <div class="actions"><button class="b" id="sCancel">${t('Cancel·la', 'Cancelar')}</button><button class="b pri" id="sOk">${t('Desa', 'Guardar')}</button></div>`);
    m.querySelector('#sCancel').onclick = closeModal;
    m.querySelector('#sOk').onclick = () => {
      const v = i => m.querySelector(i).value; if (!v('#sN').trim()) return;
      const data = { name: v('#sN').trim(), role: v('#sR'), contract: +v('#sC'), rate: +v('#sRt'), phone: v('#sP') };
      if (isNew) { const id = 'p' + (db().seq++); db().staff.push({ id, ...data }); Object.values(db().shifts).forEach(w => { w[id] = ['T', 'L', 'L', 'L', 'L', 'L', 'L']; }); } else Object.assign(s, data);
      closeModal(); MS.save();
    };
  }
  $('addStaff').onclick = () => staffModal(null);
  $('cards').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.e) staffModal(db().staff.find(s => s.id === b.dataset.e));
    if (b.dataset.x && confirm(t('Eliminar aquest treballador?', '¿Eliminar a este trabajador?'))) { db().staff = db().staff.filter(s => s.id !== b.dataset.x); MS.save(); }
  });

  /* ---------- Costos ---------- */
  function renderCost() {
    ensureWeek(state.week);
    $('soc').value = db().settings.socialPct;
    const k = 1 + db().settings.socialPct / 100;
    const byRole = {}; let cost = 0, hrs = 0;
    db().staff.forEach(s => { const h = weekHours(s.id); const c = h * s.rate * k; byRole[s.role] = (byRole[s.role] || 0) + c; cost += c; hrs += h; });
    let sales = 0; for (let d = 0; d < 7; d++) sales += db().sales.filter(x => x.date === MS.addDays(state.week, d)).reduce((a, x) => a + x.total, 0);
    const net = sales / (1 + MS.IVA);
    $('costKpis').innerHTML = `
      <div class="kpi"><b>${fmt(cost)}</b><span>${t('Cost de personal (setmana)', 'Coste de personal (semana)')}</span></div>
      <div class="kpi"><b>${hrs}h</b><span>${t('Hores planificades', 'Horas planificadas')}</span></div>
      <div class="kpi"><b>${fmt(net)}</b><span>${t('Vendes netes (sense IVA)', 'Ventas netas (sin IVA)')}</span></div>
      <div class="kpi"><b style="color:${net && cost / net > 0.35 ? 'var(--bad)' : 'var(--ok)'}">${net ? Math.round(cost / net * 100) + '%' : '—'}</b><span>${t('Personal / vendes', 'Personal / ventas')}</span></div>`;
    const mx = Math.max(1, ...Object.values(byRole));
    $('costRole').innerHTML = Object.entries(byRole).map(([r, c]) => `<div class="occ"><div style="grid-template-columns:130px 1fr 80px"><span>${ROLES()[r]}</span><span class="bar"><i style="width:${(c / mx) * 100}%"></i></span><b>${fmt(c)}</b></div></div>`).join('');
    $('hoursBars').innerHTML = db().staff.map(s => { const h = weekHours(s.id); return `<div class="occ"><div style="grid-template-columns:90px 1fr 70px"><span>${esc(s.name)}</span><span class="bar ${h > s.contract ? 'red' : ''}"><i style="width:${Math.min(100, h / s.contract * 100)}%"></i></span><b>${h}/${s.contract}h</b></div></div>`; }).join('');
  }
  $('soc').addEventListener('change', e => { db().settings.socialPct = Math.max(0, +e.target.value || 0); MS.save(); });

  /* ---------- Pestanyes ---------- */
  $('tabs').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; state.tab = b.dataset.tab;
    document.querySelectorAll('#tabs button').forEach(x => x.setAttribute('aria-pressed', x === b));
    ['plan', 'clock', 'team', 'cost'].forEach(v => { $('v-' + v).hidden = v !== state.tab; });
    render();
  });
  function render() {
    if (state.tab === 'plan') renderPlan();
    if (state.tab === 'clock') renderClock();
    if (state.tab === 'team') renderTeam();
    if (state.tab === 'cost') renderCost();
  }
  window.addEventListener('ms:change', render);
  render();
})();
