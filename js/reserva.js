/* Sistema de reserves de MAGMA (demostració sense servidor).
   Valida les dades, genera un codi de reserva, la desa al navegador
   i permet enviar-la per WhatsApp o correu. */
(function () {
  const form = document.getElementById('reservaForm');
  if (!form) return;

  const PHONE_WA = '34600000000';          // número fictici
  const EMAIL = 'reserves@magma-restaurant.example';
  const dateEl = form.elements.date, timeEl = form.elements.time;
  const es = document.documentElement.lang === 'es';
  const T = es ? {
    closed: 'Lunes cerrado', pick: 'Elige una hora', name: 'Escribe tu nombre.', phone: 'Teléfono no válido (mínimo 9 cifras).',
    email: 'Correo no válido.', date: 'Elige una fecha.', mon: 'Los lunes cerramos.', time: 'Elige una hora.',
    guests: 'Entre 1 y 12 personas.', consent: 'Debes aceptar el tratamiento de datos.', loc: 'es-ES',
    msg: (r, fecha) => `¡Hola MAGMA! Solicito reserva (${r.code}): ${r.guests} personas, ${fecha} a las ${r.time}. Nombre: ${r.name}. Tel: ${r.phone}.` + (r.notes ? ` Notas/alergias: ${r.notes}.` : ''),
    ticket: (r, fecha) => `${r.guests} personas · ${fecha} · ${r.time} h · a nombre de ${r.name}`, subj: 'Reserva '
  } : {
    closed: 'Dilluns tancat', pick: 'Tria una hora', name: 'Escriu el teu nom.', phone: 'Telèfon no vàlid (mínim 9 xifres).',
    email: 'Correu no vàlid.', date: 'Tria una data.', mon: 'Els dilluns tanquem.', time: 'Tria una hora.',
    guests: 'Entre 1 i 12 persones.', consent: 'Cal acceptar el tractament de dades.', loc: 'ca-ES',
    msg: (r, fecha) => `Hola MAGMA! Sol·licito reserva (${r.code}): ${r.guests} persones, ${fecha} a les ${r.time}. Nom: ${r.name}. Tel: ${r.phone}.` + (r.notes ? ` Notes/al·lèrgies: ${r.notes}.` : ''),
    ticket: (r, fecha) => `${r.guests} persones · ${fecha} · ${r.time} h · a nom de ${r.name}`, subj: 'Reserva '
  };

  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = new Date();
  dateEl.min = iso(today);
  const max = new Date(); max.setMonth(max.getMonth() + 3);
  dateEl.max = iso(max);

  const LUNCH = ['13:00', '13:30', '14:00', '14:30', '15:00'];
  const DINNER = ['20:00', '20:30', '21:00', '21:30', '22:00'];
  const DINNER_LATE = [...DINNER, '22:30'];

  function slotsFor(date) {
    const d = new Date(date + 'T12:00:00').getDay();
    if (d === 1) return null;                       // dilluns tancat
    if (d === 0) return [...LUNCH, '16:00'].slice(0, 5); // diumenge: només dinar
    return [...LUNCH, ...(d >= 5 ? DINNER_LATE : DINNER)];
  }

  function fillTimes() {
    timeEl.innerHTML = '';
    const slots = dateEl.value ? slotsFor(dateEl.value) : [];
    if (slots === null) {
      timeEl.innerHTML = `<option value="">${T.closed}</option>`;
      return;
    }
    timeEl.innerHTML = `<option value="">${T.pick}</option>` +
      slots.map(s => `<option>${s}</option>`).join('');
    // Si és avui, desactiva hores passades
    if (dateEl.value === iso(today)) {
      const now = today.getHours() * 60 + today.getMinutes();
      [...timeEl.options].forEach(o => {
        if (!o.value) return;
        const [hh, mm] = o.value.split(':').map(Number);
        if (hh * 60 + mm < now + 60) o.disabled = true;
      });
    }
  }
  dateEl.addEventListener('change', fillTimes);
  fillTimes();

  const setErr = (name, msg) => {
    const el = form.querySelector(`[data-err="${name}"]`);
    if (el) el.textContent = msg || '';
    const input = form.elements[name];
    if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  };

  function validate() {
    let ok = true;
    const f = form.elements;
    const rules = {
      name: () => f.name.value.trim().length >= 2 ? '' : T.name,
      phone: () => /^[+]?[\d\s]{9,15}$/.test(f.phone.value.trim()) ? '' : T.phone,
      email: () => f.email.value.trim() === '' || /^\S+@\S+\.\S+$/.test(f.email.value) ? '' : T.email,
      date: () => !f.date.value ? T.date : (slotsFor(f.date.value) === null ? T.mon : ''),
      time: () => f.time.value ? '' : T.time,
      guests: () => (f.guests.value >= 1 && f.guests.value <= 12) ? '' : T.guests,
      consent: () => f.consent.checked ? '' : T.consent
    };
    for (const k in rules) {
      const msg = rules[k]();
      setErr(k, msg);
      if (msg) ok = false;
    }
    return ok;
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!validate()) {
      const bad = form.querySelector('[aria-invalid="true"]');
      if (bad) bad.focus();
      return;
    }
    const f = form.elements;
    const code = 'MG-' + Math.random().toString(36).slice(2, 6).toUpperCase() + pad(today.getMonth() + 1) + pad(today.getDate());
    const r = {
      code, name: f.name.value.trim(), phone: f.phone.value.trim(), email: f.email.value.trim(),
      date: f.date.value, time: f.time.value, guests: f.guests.value, notes: f.notes.value.trim()
    };
    try {
      const all = JSON.parse(localStorage.getItem('magma-reserves') || '[]');
      all.push(r);
      localStorage.setItem('magma-reserves', JSON.stringify(all));
    } catch (err) {}

    const fecha = new Date(r.date + 'T12:00:00').toLocaleDateString(T.loc, { weekday: 'long', day: 'numeric', month: 'long' });
    const text = T.msg(r, fecha);
    document.getElementById('ticketCode').textContent = r.code;
    document.getElementById('ticketText').textContent = T.ticket(r, fecha);
    document.getElementById('waLink').href = `https://wa.me/${PHONE_WA}?text=${encodeURIComponent(text)}`;
    document.getElementById('mailLink').href = `mailto:${EMAIL}?subject=${encodeURIComponent(T.subj + r.code)}&body=${encodeURIComponent(text)}`;
    form.classList.add('hidden');
    const t = document.getElementById('ticket');
    t.classList.remove('hidden');
    t.focus();
  });

  document.getElementById('newRes')?.addEventListener('click', () => {
    document.getElementById('ticket').classList.add('hidden');
    form.classList.remove('hidden');
    form.reset();
    fillTimes();
  });
})();
