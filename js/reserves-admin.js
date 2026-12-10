/* Gestió de reserves de MAGMA: plànol d'ocupació, assignació automàtica de taula, bústia de la web i llista d'espera. */
(function () {
  const $ = id => document.getElementById(id);
  const db = () => MS.db;
  const state = { date: MS.today(), svc: 'all' };
  const LUNCH = ['13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00'];
  const DINNER = ['20:00', '20:30', '21:00', '21:30', '22:00', '22:30', '23:00'];
  const SRC = { web: '🌐', telefon: '📞', whatsapp: '💬', walkin: '🚶' };
  const SL = () => ({ pendent: t('Pendent', 'Pendiente'), confirmada: t('Confirmada', 'Confirmada'), arribada: t('A taula', 'En mesa'), finalitzada: t('Finalitzada', 'Finalizada'), cancellada: t('Cancel·lada', 'Cancelada'), noshow: t('No-show', 'No-show') });
  const dow = d => new Date(d + 'T12:00:00').getDay();
  const isClosed = d => dow(d) === 1;
  const slotsFor = (d, svc) => {
    const s = [];
    if (svc !== 'sopar') s.push(...LUNCH);
    if (svc !== 'dinar' && dow(d) !== 0) s.push(...DINNER);
    return s;
  };
  const dayRes = () => db().reservations.filter(r => r.date === state.date).sort((a, b) => a.time.localeCompare(b.time));
  const active = r => MS.ACTIVE.includes(r.status);

  /* ---------- Resum ---------- */
  function renderKpis() {
    const rs = dayRes();
    const act = rs.filter(r => r.status !== 'cancellada' && r.status !== 'noshow');
    const covers = act.reduce((s, r) => s + r.guests, 0);
    const occ = win => {
      const [a, b] = win; let used = 0;
      act.forEach(r => { const s = MS.toMin(r.time), e = s + MS.duration(r.guests); used += Math.max(0, Math.min(e, b) - Math.max(s, a)); });
      return Math.round(used / (12 * (b - a)) * 100);
    };
    const oL = occ([13 * 60, 16.5 * 60]), oD = dow(state.date) === 0 ? 0 : occ([20 * 60, 23.5 * 60]);
    $('kpis').innerHTML = `
      <div class="kpi"><b>${act.length}</b><span>${t('Reserves actives', 'Reservas activas')}</span></div>
      <div class="kpi"><b>${covers}</b><span>${t('Comensals previstos', 'Comensales previstos')}</span></div>
      <div class="kpi"><b>${oL}%</b><span>${t('Ocupació dinar', 'Ocupación comida')}</span></div>
      <div class="kpi"><b>${oD}%</b><span>${t('Ocupació sopar', 'Ocupación cena')}</span></div>
      <div class="kpi"><b>${rs.filter(r => r.status === 'pendent').length}</b><span>${t('Per confirmar', 'Por confirmar')}</span></div>
      <div class="kpi"><b>${rs.filter(r => r.status === 'noshow').length}</b><span>No-shows</span></div>`;
  }

  /* ---------- Plànol (timeline) ---------- */
  function renderTl() {
    const el = $('tl');
    if (isClosed(state.date)) { el.style.display = 'block'; el.style.minWidth = '0'; el.innerHTML = `<p class="muted" style="padding:20px">🔒 ${t('Dilluns: restaurant tancat.', 'Lunes: restaurante cerrado.')}</p>`; return; }
    const slots = slotsFor(state.date, state.svc);
    el.style.display = 'grid'; el.style.minWidth = '980px';
    el.style.gridTemplateColumns = `110px repeat(${slots.length}, minmax(60px, 1fr))`;
    let h = `<div class="h" style="position:sticky;left:0;z-index:4"></div>` + slots.map(s => `<div class="h">${s}</div>`).join('');
    const rs = dayRes().filter(active);
    MS.TABLES.forEach(tb => {
      h += `<div class="tn">T${tb.id} <small>${tb.seats} ${t('pl.', 'pl.')}</small></div>`;
      slots.forEach(s => {
        const blocks = rs.filter(r => r.table === tb.id && r.time === s).map(r => {
          const w = MS.duration(r.guests) / 30;
          const st = MS.toMin(r.time), en = st + MS.duration(r.guests);
          const clash = rs.some(o => o.id !== r.id && o.table === r.table && MS.overlap(st, en, MS.toMin(o.time), MS.toMin(o.time) + MS.duration(o.guests)));
          return `<div class="rb ${r.status}${clash ? ' conflict' : ''}" draggable="true" data-id="${r.id}" style="width:calc(${w * 100}% - 4px)" title="${esc(r.name)} · ${r.guests} ${t('pers.', 'pers.')} · ${SL()[r.status]}">${SRC[r.source] || ''} ${esc(r.name)} · ${r.guests}</div>`;
        }).join('');
        h += `<div class="c" data-t="${tb.id}" data-time="${s}">${blocks}</div>`;
      });
    });
    el.innerHTML = h;
  }

  function renderOcc() {
    const rs = dayRes().filter(r => active(r) && r.status !== 'finalitzada' || r.status === 'finalitzada');
    const slots = slotsFor(state.date, 'all');
    $('occ').innerHTML = isClosed(state.date) ? '' : slots.map(s => {
      const m = MS.toMin(s);
      const seats = rs.filter(r => { const a = MS.toMin(r.time); return a <= m && m < a + MS.duration(r.guests) && active(r); }).reduce((x, r) => x + r.guests, 0);
      const pct = Math.min(100, Math.round(seats / 48 * 100));
      return `<div><span>${s}</span><span class="bar ${pct > 90 ? 'red' : ''}"><i style="width:${pct}%"></i></span><b>${seats}/48</b></div>`;
    }).join('');
  }

  /* ---------- Llista ---------- */
  function waLink(r) {
    const phone = '34' + r.phone.replace(/\D/g, '');
    const d = new Date(r.date + 'T12:00:00').toLocaleDateString(window.locale, { weekday: 'long', day: 'numeric', month: 'long' });
    const msg = t(`Hola ${r.name.split(' ')[0]}! Et confirmem la teva reserva a MAGMA: ${r.guests} persones, ${d} a les ${r.time}. Fins aviat!`,
      `¡Hola ${r.name.split(' ')[0]}! Te confirmamos tu reserva en MAGMA: ${r.guests} personas, ${d} a las ${r.time}. ¡Hasta pronto!`);
    return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
  }
  function renderList() {
    const rs = dayRes();
    $('list').innerHTML = rs.map(r => {
      const a = [];
      if (r.status === 'pendent') a.push(`<button class="b sm good" data-a="confirm" data-id="${r.id}">✔ ${t('Confirma', 'Confirmar')}</button>`);
      if (r.status === 'pendent' || r.status === 'confirmada') a.push(`<a class="b sm" target="_blank" rel="noopener" href="${waLink(r)}" style="text-decoration:none">💬</a>`);
      if (r.status === 'confirmada' && r.date === MS.today()) a.push(`<button class="b sm pri" data-a="seat" data-id="${r.id}">🍽️ ${t('Seure', 'Sentar')}</button>`);
      if (r.status === 'arribada') a.push(`<a class="b sm pri" href="tpv.html" style="text-decoration:none">🧾 TPV</a>`);
      if (['pendent', 'confirmada'].includes(r.status)) { a.push(`<button class="b sm" data-a="noshow" data-id="${r.id}">No-show</button>`, `<button class="b sm danger" data-a="cancel" data-id="${r.id}">✕</button>`); }
      a.push(`<button class="b sm" data-a="edit" data-id="${r.id}">✎</button>`);
      return `<li><div class="top"><b>${r.time} · ${esc(r.name)}</b><span class="tag ${r.status === 'confirmada' ? 'ok' : r.status === 'pendent' ? 'warn' : r.status === 'arribada' ? 'info' : r.status === 'noshow' || r.status === 'cancellada' ? 'bad' : ''}">${SL()[r.status]}</span></div>
        <div class="muted small">${SRC[r.source] || ''} ${r.guests} ${t('pers.', 'pers.')} · ${r.table ? 'T' + r.table : '⚠️ ' + t('sense taula', 'sin mesa')} · ${esc(r.phone)}${r.notes ? `<br>📝 ${esc(r.notes)}` : ''}</div><div class="acts">${a.join('')}</div></li>`;
    }).join('') || `<li class="muted">${t('Cap reserva aquest dia.', 'Ninguna reserva este día.')}</li>`;
  }

  function renderWait() {
    const w = db().waitlist;
    $('wait').innerHTML = w.map(x => `<li><div class="top"><b>${esc(x.name)}</b><span class="tag">${x.guests} ${t('pers.', 'pers.')}</span></div><div class="acts"><button class="b sm pri" data-w="seat" data-id="${x.id}">${t('Seure ara', 'Sentar ahora')}</button><button class="b sm danger" data-w="del" data-id="${x.id}">✕</button></div></li>`).join('') || `<li class="muted small">${t('Ningú en espera.', 'Nadie en espera.')}</li>`;
  }

  /* ---------- Bústia web ---------- */
  function webInbox() {
    let all = []; try { all = JSON.parse(localStorage.getItem('magma-reserves') || '[]'); } catch (e) {}
    const done = db().importedCodes || [];
    return all.filter(r => !done.includes(r.code));
  }
  function renderInbox() {
    const inb = webInbox();
    $('inboxP').hidden = !inb.length;
    $('inbox').innerHTML = inb.map(r => `<li><div class="top"><b>${esc(r.name)}</b><span class="tag info">${r.code}</span></div>
      <div class="muted small">${r.date} ${r.time} · ${r.guests} ${t('pers.', 'pers.')} · ${esc(r.phone)}${r.notes ? `<br>📝 ${esc(r.notes)}` : ''}</div>
      <div class="acts"><button class="b sm good" data-i="acc" data-code="${r.code}">✔ ${t('Accepta', 'Aceptar')}</button><button class="b sm danger" data-i="rej" data-code="${r.code}">✕ ${t('Rebutja', 'Rechazar')}</button></div></li>`).join('');
  }

  /* ---------- Accions ---------- */
  $('inbox').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const r = webInbox().find(x => x.code === b.dataset.code); if (!r) return;
    db().importedCodes = [...(db().importedCodes || []), r.code];
    if (b.dataset.i === 'acc') {
      const table = MS.suggestTable(r.date, r.time, +r.guests);
      db().reservations.push({ id: 'r' + (db().seq++), name: r.name, phone: r.phone, date: r.date, time: r.time, guests: +r.guests, table, status: table ? 'confirmada' : 'pendent', notes: r.notes || '', source: 'web', created: Date.now() });
      state.date = r.date; $('dayIn').value = r.date;
      toast(table ? t('Reserva acceptada i taula assignada', 'Reserva aceptada y mesa asignada') : t('Acceptada, però no hi ha taula lliure', 'Aceptada, pero no hay mesa libre'));
    }
    MS.save();
  });
  $('list').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const r = db().reservations.find(x => x.id === b.dataset.id); if (!r) return;
    const a = b.dataset.a;
    if (a === 'confirm') r.status = 'confirmada';
    else if (a === 'cancel') r.status = 'cancellada';
    else if (a === 'noshow') r.status = 'noshow';
    else if (a === 'seat') { if (!MS.seat(r.id)) { toast(t('No s\'ha pogut seure: taula ocupada', 'No se pudo sentar: mesa ocupada')); return; } toast(t('Taula oberta al TPV', 'Mesa abierta en el TPV')); return; }
    else if (a === 'edit') { editModal(r); return; }
    MS.save();
  });
  $('wait').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const w = db().waitlist.find(x => x.id === b.dataset.id); if (!w) return;
    if (b.dataset.w === 'del') db().waitlist = db().waitlist.filter(x => x !== w);
    else {
      const d = new Date(); const slot = MS.fromMin(Math.floor((d.getHours() * 60 + d.getMinutes()) / 30) * 30);
      const table = MS.suggestTable(MS.today(), slot, w.guests);
      if (!table || MS.db.orders[table]) { toast(t('Ara no hi ha cap taula lliure', 'Ahora no hay ninguna mesa libre')); return; }
      const id = 'r' + (db().seq++);
      db().reservations.push({ id, name: w.name, phone: '600 000 000', date: MS.today(), time: slot, guests: w.guests, table, status: 'confirmada', notes: '', source: 'walkin', created: Date.now() });
      MS.seat(id); db().waitlist = db().waitlist.filter(x => x !== w); toast(`${t('Seguts a la taula', 'Sentados en la mesa')} T${table}`); return;
    }
    MS.save();
  });
  $('wAdd').addEventListener('click', () => {
    const n = $('wName').value.trim(); if (!n) return;
    db().waitlist.push({ id: MS.newId('w'), name: n, guests: +$('wG').value || 2 }); $('wName').value = ''; MS.save();
  });

  /* Drag & drop al plànol */
  let dragId = null;
  $('tl').addEventListener('dragstart', e => { const b = e.target.closest('.rb'); if (b) { dragId = b.dataset.id; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragId); } });
  $('tl').addEventListener('dragover', e => { const c = e.target.closest('.c'); if (c && dragId) { e.preventDefault(); c.classList.add('drop'); } });
  $('tl').addEventListener('dragleave', e => { const c = e.target.closest('.c'); if (c) c.classList.remove('drop'); });
  $('tl').addEventListener('drop', e => {
    const c = e.target.closest('.c'); if (!c || !dragId) return; e.preventDefault(); c.classList.remove('drop');
    const r = db().reservations.find(x => x.id === dragId); dragId = null; if (!r) return;
    const tid = +c.dataset.t, time = c.dataset.time, tb = MS.TABLES.find(x => x.id === tid);
    if (tb.seats < r.guests) { toast(t(`La taula T${tid} és massa petita`, `La mesa T${tid} es demasiado pequeña`)); return; }
    const s = MS.toMin(time);
    if (MS.tableBusy(tid, r.date, s, s + MS.duration(r.guests), r.id)) { toast(t('Aquesta taula ja està ocupada a aquesta hora', 'Esta mesa ya está ocupada a esta hora')); return; }
    r.table = tid; r.time = time; MS.save(); toast(t('Reserva moguda', 'Reserva movida'));
  });
  $('tl').addEventListener('dblclick', e => { const b = e.target.closest('.rb'); if (b) editModal(db().reservations.find(x => x.id === b.dataset.id)); });

  /* ---------- Modal reserva ---------- */
  function editModal(r) {
    const isNew = !r;
    r = r || { id: null, name: '', phone: '', date: state.date, time: '20:30', guests: 2, table: null, status: 'confirmada', notes: '', source: 'telefon' };
    const allSlots = [...LUNCH, ...DINNER];
    const m = showModal(`<h2>${isNew ? t('Nova reserva', 'Nueva reserva') : t('Edita la reserva', 'Edita la reserva')}</h2>
      <div class="f2"><div class="f"><label for="eN">${t('Nom', 'Nombre')}</label><input id="eN" value="${esc(r.name)}"></div><div class="f"><label for="eP">${t('Telèfon', 'Teléfono')}</label><input id="eP" value="${esc(r.phone)}"></div></div>
      <div class="f2"><div class="f"><label for="eD">${t('Data', 'Fecha')}</label><input id="eD" type="date" value="${r.date}"></div><div class="f"><label for="eT">${t('Hora', 'Hora')}</label><select id="eT">${allSlots.map(s => `<option ${s === r.time ? 'selected' : ''}>${s}</option>`).join('')}</select></div></div>
      <div class="f2"><div class="f"><label for="eG">${t('Comensals', 'Comensales')}</label><input id="eG" type="number" min="1" max="12" value="${r.guests}"></div><div class="f"><label for="eTb">${t('Taula', 'Mesa')}</label><select id="eTb"></select></div></div>
      <div class="f2"><div class="f"><label for="eS">${t('Origen', 'Origen')}</label><select id="eS">${['telefon', 'whatsapp', 'web', 'walkin'].map(s => `<option value="${s}" ${s === r.source ? 'selected' : ''}>${SRC[s]} ${s}</option>`).join('')}</select></div>
        <div class="f"><label for="eSt">${t('Estat', 'Estado')}</label><select id="eSt">${Object.entries(SL()).map(([k, v]) => `<option value="${k}" ${k === r.status ? 'selected' : ''}>${v}</option>`).join('')}</select></div></div>
      <div class="f"><label for="eNo">${t('Notes / al·lèrgies', 'Notas / alergias')}</label><textarea id="eNo" rows="2">${esc(r.notes)}</textarea></div>
      <p class="small muted" id="eMsg"></p>
      <div class="actions"><button class="b" id="eC">${t('Cancel·la', 'Cancelar')}</button><button class="b pri" id="eOk">${t('Desa', 'Guardar')}</button></div>`);
    const fillTables = (keep) => {
      const d = m.querySelector('#eD').value, tm = m.querySelector('#eT').value, g = +m.querySelector('#eG').value || 1;
      const s = MS.toMin(tm), e = s + MS.duration(g);
      const sug = MS.suggestTable(d, tm, g, r.id);
      m.querySelector('#eTb').innerHTML = `<option value="">${sug ? '✨ ' + t('Auto', 'Auto') + ' (T' + sug + ')' : '⚠️ ' + t('Cap lliure', 'Ninguna libre')}</option>` +
        MS.TABLES.map(tb => { const busy = MS.tableBusy(tb.id, d, s, e, r.id) || tb.seats < g; return `<option value="${tb.id}" ${busy ? 'disabled' : ''} ${keep && +keep === tb.id ? 'selected' : ''}>T${tb.id} · ${tb.seats} ${t('pl.', 'pl.')}${busy ? ' ✕' : ''}</option>`; }).join('');
    };
    fillTables(r.table);
    ['#eD', '#eT', '#eG'].forEach(s => m.querySelector(s).addEventListener('change', () => fillTables(null)));
    m.querySelector('#eC').onclick = closeModal;
    m.querySelector('#eOk').onclick = () => {
      const v = id => m.querySelector(id).value;
      const name = v('#eN').trim(), d = v('#eD'), g = +v('#eG');
      const msg = m.querySelector('#eMsg');
      if (!name) { msg.textContent = t('Falta el nom.', 'Falta el nombre.'); return; }
      if (isClosed(d)) { msg.textContent = t('Els dilluns tanquem.', 'Los lunes cerramos.'); return; }
      if (dow(d) === 0 && MS.toMin(v('#eT')) > 16 * 60) { msg.textContent = t('Diumenge només dinar.', 'Domingo solo comida.'); return; }
      let table = v('#eTb') ? +v('#eTb') : MS.suggestTable(d, v('#eT'), g, r.id);
      const data = { name, phone: v('#eP') || '—', date: d, time: v('#eT'), guests: g, table, status: v('#eSt'), notes: v('#eNo').trim(), source: v('#eS') };
      if (!table && MS.ACTIVE.includes(data.status)) { msg.textContent = t('No hi ha cap taula lliure per a aquesta hora i grup.', 'No hay ninguna mesa libre para esta hora y grupo.'); return; }
      if (isNew) db().reservations.push({ id: 'r' + (db().seq++), created: Date.now(), ...data }); else Object.assign(r, data);
      state.date = d; $('dayIn').value = d; closeModal(); MS.save(); toast(t('Reserva desada', 'Reserva guardada'));
    };
  }
  $('newRes').addEventListener('click', () => editModal(null));

  /* ---------- Simulació guiada (pas 3 de l'activitat 6) ---------- */
  function simulate() {
    let date = MS.addDays(MS.today(), 7); if (dow(date) === 1) date = MS.addDays(date, 1);
    // neteja de simulacions anteriors a la mateixa data
    db().reservations = db().reservations.filter(r => !(r.date === date && r.notes === 'Simulació guiada'));
    const free = time => { const s = MS.toMin(time), e = s + 90; return MS.TABLES.filter(tb => !MS.tableBusy(tb.id, date, s, e)).length; };
    const grid = () => ['20:00', '20:30', '21:00', '21:30', '22:00', '22:30'].map(tm => `<td>${free(tm)}</td>`).join('');
    const log = []; const mk = (name, time, guests, src) => {
      const table = MS.suggestTable(date, time, guests);
      const r = { id: 'r' + (db().seq++), name, phone: '600 000 000', date, time, guests, table, status: 'confirmada', notes: 'Simulació guiada', source: src, created: Date.now() };
      db().reservations.push(r); return r;
    };
    const dt = new Date(date + 'T12:00:00').toLocaleDateString(window.locale, { weekday: 'long', day: 'numeric', month: 'long' });
    log.push(['⚙️', t('Configuració: dimarts a diumenge, durada de la reserva 90 min (1–2 pers.), 120 min (3–4) i 150 min (5 o més); 12 taules i 48 places.', 'Configuración: martes a domingo, duración de la reserva 90 min (1–2 pers.), 120 min (3–4) y 150 min (5 o más); 12 mesas y 48 plazas.')]);
    const g0 = grid();
    const rs = [['Anna Vila', '20:00', 2, 'web'], ['Família Soler', '20:30', 4, 'telefon'], ['Sopar d\'empresa', '21:00', 6, 'telefon'], ['Aniversari Puig', '21:00', 8, 'whatsapp'], ['Jordi Ferrer', '21:30', 3, 'web']].map(a => mk(...a));
    rs.forEach(r => log.push(['✔', t(`Reserva creada: ${r.name}, ${r.guests} pers., ${dt} a les ${r.time} → taula T${r.table}`, `Reserva creada: ${r.name}, ${r.guests} pers., ${dt} a las ${r.time} → mesa T${r.table}`)]));
    const g1 = grid();
    const mv = rs[2]; const old = mv.time; mv.time = '22:00'; const nt = MS.suggestTable(date, '22:00', mv.guests, mv.id); mv.table = nt;
    log.push(['✎', t(`Hora modificada: ${mv.name} passa de les ${old} a les 22:00 → taula T${nt}`, `Hora modificada: ${mv.name} pasa de las ${old} a las 22:00 → mesa T${nt}`)]);
    const cn = rs[4]; cn.status = 'cancellada';
    log.push(['✕', t(`Reserva cancel·lada: ${cn.name} (${cn.time}) → la taula T${cn.table} torna a quedar lliure`, `Reserva cancelada: ${cn.name} (${cn.time}) → la mesa T${cn.table} vuelve a quedar libre`)]);
    const none = MS.suggestTable(date, '21:00', 8);
    log.push([none ? '✔' : '✖', none ? t('Hi havia taula per a 8 persones', 'Había mesa para 8 personas') : t('Intent de reserva per a 8 persones a les 21:00: NO hi ha disponibilitat (l\'única taula de 8 està ocupada). El sistema ho rebutja.', 'Intento de reserva para 8 personas a las 21:00: NO hay disponibilidad (la única mesa de 8 está ocupada). El sistema lo rechaza.')]);
    const alt = ['21:30', '22:00', '22:30', '20:00'].find(tm => MS.suggestTable(date, tm, 8));
    if (!none && alt) log.push(['💡', t(`Alternativa proposada: ${alt}`, `Alternativa propuesta: ${alt}`)]);
    const g2 = grid();
    MS.save();
    const hdr = ['20:00', '20:30', '21:00', '21:30', '22:00', '22:30'].map(x => `<th>${x}</th>`).join('');
    const m = showModal(`<h2>🧪 ${t('Simulació guiada de reserves', 'Simulación guiada de reservas')}</h2>
      <ul class="small" style="list-style:none;padding:0">${log.map(l => `<li style="margin:6px 0">${l[0]} ${esc(l[1])}</li>`).join('')}</ul>
      <h3 style="font-size:1rem">${t('Taules lliures per franja (de 12)', 'Mesas libres por franja (de 12)')}</h3>
      <table class="t"><tr><th></th>${hdr}</tr><tr><td>${t('Abans', 'Antes')}</td>${g0}</tr><tr><td>${t('Amb 5 reserves', 'Con 5 reservas')}</td>${g1}</tr><tr><td>${t('Després de modificar/cancel·lar', 'Tras modificar/cancelar')}</td>${g2}</tr></table>
      <p class="muted small">${t('El sistema actualitza la disponibilitat després de cada operació. Les reserves queden al plànol del dia indicat.', 'El sistema actualiza la disponibilidad tras cada operación. Las reservas quedan en el plano del día indicado.')}</p>
      <div class="actions"><button class="b danger" id="simDel">${t('Esborra la simulació', 'Borrar la simulación')}</button><button class="b pri" id="simGo">${t('Veure al plànol', 'Ver en el plano')}</button></div>`);
    m.querySelector('#simGo').onclick = () => { state.date = date; $('dayIn').value = date; closeModal(); render(); };
    m.querySelector('#simDel').onclick = () => { db().reservations = db().reservations.filter(r => !(r.date === date && r.notes === 'Simulació guiada')); closeModal(); MS.save(); };
    render();
  }
  $('simRes').addEventListener('click', simulate);

  /* ---------- Navegació ---------- */
  $('dayIn').value = state.date;
  $('dayIn').addEventListener('change', e => { state.date = e.target.value || MS.today(); render(); });
  $('prevD').onclick = () => { state.date = MS.addDays(state.date, -1); $('dayIn').value = state.date; render(); };
  $('nextD').onclick = () => { state.date = MS.addDays(state.date, 1); $('dayIn').value = state.date; render(); };
  $('todayD').onclick = () => { state.date = MS.today(); $('dayIn').value = state.date; render(); };
  $('svc').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; state.svc = b.dataset.s; document.querySelectorAll('#svc button').forEach(x => x.setAttribute('aria-pressed', x === b)); render(); });

  function render() { renderKpis(); renderTl(); renderOcc(); renderList(); renderWait(); renderInbox(); }
  window.addEventListener('ms:change', render);
  window.addEventListener('storage', e => { if (e.key === 'magma-reserves') renderInbox(); });
  render();
})();
