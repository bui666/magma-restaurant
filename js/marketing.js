/* MAGMA · Màrqueting digital i xarxes (Fase 8).
   Totes les dades de seguidors, resultats i preus de campanya són ESTIMACIONS o dades fictícies del grup. */
(function () {
  const $ = id => document.getElementById(id);
  const fmt = MS.money;
  const W = 1080, H = 1350;
  const EMBER = '#ff7a1a', LAVA = '#d8330f', GOLD = '#f5b041', DARK = '#130706', CREAM = '#f6ece3';
  const KEY = 'magma-mk-v1';
  const store = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };
  const dish = re => (window.DISHES || []).find(d => re.test(d.name)) || (window.DISHES || [])[0];
  const loc = LANG === 'es' ? 'es-ES' : 'ca-ES';
  const addDays = (iso, n) => MS.addDays(iso, n);
  const nextMonday = () => { let d = MS.today(); const wd = new Date(d + 'T12:00:00').getDay(); return addDays(d, ((8 - wd) % 7) || 7); };
  const dlabel = iso => new Date(iso + 'T12:00:00').toLocaleDateString(loc, { weekday: 'short', day: 'numeric', month: 'short' });

  /* ================= Estratègia ================= */
  function renderEst() {
    $('v-est').innerHTML = `
    <div class="mk-hero"><div><p class="eyebrow">${t('Fase 8', 'Fase 8')}</p><h2>${t('Fer que ens trobin, ens triïn i tornin', 'Que nos encuentren, nos elijan y vuelvan')}</h2>
      <p class="lead">${t('Estratègia digital de MAGMA: convertir el foc, la maduració i la cuina oberta en contingut que genera reserves, sense dependre de descomptes.', 'Estrategia digital de MAGMA: convertir el fuego, la maduración y la cocina abierta en contenido que genera reservas, sin depender de descuentos.')}</p></div>
      <div class="mk-flame" aria-hidden="true"></div></div>
    <div class="kpis">
      <div class="kpi"><b>+30 %</b><span>${t('reserves web en 8 setmanes', 'reservas web en 8 semanas')}</span></div>
      <div class="kpi"><b>1.500</b><span>${t('seguidors a Instagram en 3 mesos', 'seguidores en Instagram en 3 meses')}</span></div>
      <div class="kpi"><b>4,6 ★</b><span>${t('valoració mitjana a Google', 'valoración media en Google')}</span></div>
      <div class="kpi"><b>&lt; 24 h</b><span>${t('temps de resposta a ressenyes', 'tiempo de respuesta a reseñas')}</span></div>
    </div>
    <p class="muted small">${t('Objectius del grup (fixats com a meta, no són dades reals).', 'Objetivos del grupo (fijados como meta, no son datos reales).')}</p>
    <h3 style="margin:18px 0 8px">${t('Embut de màrqueting', 'Embudo de marketing')}</h3>
    <div class="funnel">
      ${[['👀', t('Descobrir', 'Descubrir'), t('Reels de la brasa, TikTok, Google Maps, microinfluencers locals', 'Reels de la brasa, TikTok, Google Maps, microinfluencers locales'), t('Abast i visites al perfil', 'Alcance y visitas al perfil')],
         ['💭', t('Interessar-se', 'Interesarse'), t('Carta digital, fotos de plats, stories amb enquestes, cuina oberta', 'Carta digital, fotos de platos, stories con encuestas, cocina abierta'), t('Clics a la carta i desats', 'Clics a la carta y guardados')],
         ['📅', t('Reservar', 'Reservar'), t('Botó de reserva a la bio, web amb reserves, WhatsApp, Google Business', 'Botón de reserva en la bio, web con reservas, WhatsApp, Google Business'), t('Reserves i cost per reserva', 'Reservas y coste por reserva')],
         ['🔁', t('Tornar', 'Volver'), t('Resposta a ressenyes, promoció de fidelitat, UGC i correu de comiat', 'Respuesta a reseñas, promoción de fidelidad, UGC y correo de despedida'), t('Clients que repeteixen', 'Clientes que repiten')]]
        .map(([ic, n, c, k], i) => `<div class="fstep" style="--w:${100 - i * 9}%"><span class="fi">${ic}</span><b>${n}</b><small>${c}</small><em>${k}</em></div>`).join('')}
    </div>
    <h3 style="margin:22px 0 8px">${t('Pilars de contingut', 'Pilares de contenido')}</h3>
    <div class="staff-cards">
      ${[['🔥', t('Foc', 'Fuego'), t('La brasa d\'alzina, la cuina oberta i el moment del marcat.', 'La brasa de encina, la cocina abierta y el momento del marcado.')],
         ['🥩', t('Maduració', 'Maduración'), t('Les vitrines, els dies de maduració i el tall a taula.', 'Las vitrinas, los días de maduración y el corte en mesa.')],
         ['🌍', t('Origen', 'Origen'), t('Angus holandès, rubia gallega, wagyu A5: d\'on ve cada peça.', 'Angus holandés, rubia gallega, wagyu A5: de dónde viene cada pieza.')],
         ['🍷', t('Experiència', 'Experiencia'), t('Equip, sala, maridatge i celebracions.', 'Equipo, sala, maridaje y celebraciones.')]]
        .map(([ic, n, d]) => `<div class="panel"><div style="font-size:1.8rem">${ic}</div><h3 style="margin:.2em 0">${n}</h3><p class="muted small" style="margin:0">${d}</p></div>`).join('')}
    </div>
    <div class="panel" style="margin-top:14px"><h3 style="margin-top:0">${t('Veu de marca', 'Voz de marca')}</h3>
      <p class="small" style="margin:0">${t('Propera i apassionada, sense pressa: parlem de producte i d\'ofici. Frases curtes, verbs de foc (marcar, madurar, laquejar). Mai «ofertes agressives»: el valor és l\'experiència. Idioma: català i castellà segons la xarxa.', 'Cercana y apasionada, sin prisa: hablamos de producto y de oficio. Frases cortas, verbos de fuego (marcar, madurar, lacar). Nunca «ofertas agresivas»: el valor es la experiencia. Idioma: catalán y castellano según la red.')}</p></div>`;
  }

  /* ================= Competència ================= */
  const COMP = [
    { id: 'brabo', name: 'Brabo', where: t('Gràcia, Barcelona', 'Gràcia, Barcelona'), src: 'https://guide.michelin.com/en/catalunya/barcelona/restaurant/brabo',
      pos: t('Reconeixement extern: Plate Michelin i llista World\'s Best Steaks; identitat clara de vedella madurada a la brasa de llenya.', 'Reconocimiento externo: Plato Michelin y lista World\'s Best Steaks; identidad clara de vacuno madurado a la brasa de leña.'),
      mej: t('Hipòtesi: segment de preu alt (€€€) → espai per a una proposta més propera i amb més presència de cuina oberta.', 'Hipótesis: segmento de precio alto (€€€) → espacio para una propuesta más cercana y con más presencia de cocina abierta.') },
    { id: 'carnal', name: 'Carnal Steakhouse', where: t('Eixample, Barcelona', 'Eixample, Barcelona'), src: 'https://www.enprimeurclub.com/restaurants/carnal-steakhouse-barcelona-restaurant',
      pos: t('Carns madurades d\'Espanya, Amèrica del Sud i Japó, cuinades a la brasa; oferta de carn molt definida.', 'Carnes maduradas de España, Sudamérica y Japón cocinadas a la brasa; oferta de carne muy definida.'),
      mej: t('Hipòtesi: més varietat d\'orígens que història d\'un origen; MAGMA pot explicar millor el «per què» de cada peça.', 'Hipótesis: más variedad de orígenes que historia de un origen; MAGMA puede explicar mejor el «por qué» de cada pieza.') },
    { id: 'xurrades', name: 'Can Xurrades', where: t('Barcelona', 'Barcelona'), src: 'https://www.timeout.es/barcelona/es/restaurantes/los-mejores-restaurantes-a-la-brasa-de-barcelona',
      pos: t('Xef amb especialització en maduració de carns amb metodologia ancestral; present a les llistes de millors brases de Barcelona.', 'Chef con especialización en maduración de carnes con metodología ancestral; presente en las listas de mejores brasas de Barcelona.'),
      mej: t('Hipòtesi: comunicació molt centrada en el xef; MAGMA pot repartir protagonisme entre equip, brasa i producte.', 'Hipótesis: comunicación muy centrada en el chef; MAGMA puede repartir protagonismo entre equipo, brasa y producto.') }
  ];
  const CF = [['redes', t('Xarxes que utilitza', 'Redes que utiliza')], ['cont', t('Tipus de contingut', 'Tipo de contenido')], ['frec', t('Freqüència', 'Frecuencia')], ['seg', t('Seguidors (aprox.)', 'Seguidores (aprox.)')], ['promo', t('Promocions i ofertes', 'Promociones y ofertas')]];
  function renderComp() {
    const v = (id, f) => esc((store.comp || {})[id + '.' + f] || '');
    $('v-comp').innerHTML = `
    <p class="muted"><span class="ca">Tres restaurants reals de brasa i carn madurada a Barcelona. Les columnes d'<b>aspectes positius</b> es basen en fonts públiques (enllaços a sota); les dades de <b>xarxes, contingut, freqüència i seguidors</b> són editables: obre el perfil públic de cada restaurant i anota el que hi veus avui (data de consulta inclosa). No les hem inventat.</span><span class="es">Tres restaurantes reales de brasa y carne madurada en Barcelona. Las columnas de <b>aspectos positivos</b> se basan en fuentes públicas (enlaces abajo); los datos de <b>redes, contenido, frecuencia y seguidores</b> son editables: abre el perfil público de cada restaurante y anota lo que ves hoy (con fecha de consulta). No los hemos inventado.</span></p>
    <div class="panel" style="overflow:auto"><table class="t mk-comp"><tr><th></th>${COMP.map(c => `<th>${c.name}<br><small class="muted">${c.where}</small></th>`).join('')}<th>MAGMA <small class="muted">(${t('proposta', 'propuesta')})</small></th></tr>
      ${CF.map(([f, n]) => `<tr><th>${n}</th>${COMP.map(c => `<td><textarea data-c="${c.id}.${f}" rows="2" placeholder="${t('Anota-ho aquí…', 'Anótalo aquí…')}">${v(c.id, f)}</textarea></td>`).join('')}<td class="small">${{
        redes: 'Instagram · TikTok · Facebook · Google Business', cont: t('Reels de brasa, plat estrella, equip, ressenyes de clients', 'Reels de brasa, plato estrella, equipo, reseñas de clientes'), frec: t('4–5 publicacions + stories setmanals', '4–5 publicaciones + stories semanales'), seg: t('Nou: objectiu 1.500 en 3 mesos', 'Nuevo: objetivo 1.500 en 3 meses'), promo: t('Postres de cortesia a la primera visita; menú Foc', 'Postre de cortesía en la primera visita; menú Foc')
      }[f]}</td></tr>`).join('')}
      <tr><th>${t('Aspectes positius', 'Aspectos positivos')}</th>${COMP.map(c => `<td class="small">${c.pos}</td>`).join('')}<td class="small">${t('Cuina oberta, maduració pròpia a la vista, carta curta de 10 plats, reserva online.', 'Cocina abierta, maduración propia a la vista, carta corta de 10 platos, reserva online.')}</td></tr>
      <tr><th>${t('Per millorar', 'A mejorar')}</th>${COMP.map(c => `<td class="small">${c.mej}</td>`).join('')}<td class="small">${t('Reconeixement encara per construir: cal constància i ressenyes.', 'Reconocimiento aún por construir: hace falta constancia y reseñas.')}</td></tr>
    </table></div>
    <p class="small muted" style="margin-top:10px">${t('Fonts consultades: ', 'Fuentes consultadas: ')}${COMP.map(c => `<a href="${c.src}" target="_blank" rel="noopener">${c.name}</a>`).join(' · ')}</p>
    <div class="panel" style="margin-top:12px"><h3 style="margin-top:0">${t('Conclusió', 'Conclusión')}</h3><p class="small" style="margin:0">${t('El mercat de brasa premium de Barcelona és exigent però està poc «explicat» a les xarxes: el nostre espai és ensenyar el procés (foc, maduració, equip) amb constància i una crida clara a reservar.', 'El mercado de brasa premium de Barcelona es exigente pero está poco «explicado» en redes: nuestro espacio es enseñar el proceso (fuego, maduración, equipo) con constancia y una llamada clara a reservar.')}</p></div>`;
  }
  document.addEventListener('input', e => { const a = e.target.closest('[data-c]'); if (a) { (store.comp = store.comp || {})[a.dataset.c] = a.value; save(); } });

  /* ================= Client objectiu ================= */
  function renderCli() {
    const P = [
      { ic: '🥂', n: t('Marta i Jordi · «Els gurmets de cap de setmana»', 'Marta y Jordi · «Los gourmets de fin de semana»'), main: true,
        rows: [[t('Edat', 'Edad'), '32–48'], [t('Poder adquisitiu', 'Poder adquisitivo'), t('Mitjà-alt (ticket 40–60 € per persona)', 'Medio-alto (ticket 40–60 € por persona)')], [t('Procedència', 'Procedencia'), t('Barcelona i àrea metropolitana (≤ 25 km)', 'Barcelona y área metropolitana (≤ 25 km)')], [t('Preferències', 'Preferencias'), t('Carn de qualitat, producte d\'origen, cuina vista, bon vi', 'Carne de calidad, producto de origen, cocina a la vista, buen vino')], [t('Xarxes', 'Redes'), 'Instagram, TikTok, Google Maps, WhatsApp'], [t('Per què vindria', 'Por qué vendría'), t('Celebrar, sortir en parella o amb amics i veure la brasa en directe', 'Celebrar, salir en pareja o con amigos y ver la brasa en directo')]] },
      { ic: '🧳', n: t('Turista gastronòmic', 'Turista gastronómico'),
        rows: [[t('Edat', 'Edad'), '28–55'], [t('Poder adquisitiu', 'Poder adquisitivo'), t('Alt', 'Alto')], [t('Procedència', 'Procedencia'), t('Europa i Amèrica; ve a Barcelona uns dies', 'Europa y América; viene a Barcelona unos días')], [t('Preferències', 'Preferencias'), t('Experiències «locals», carn premium, wagyu', 'Experiencias «locales», carne premium, wagyu')], [t('Xarxes', 'Redes'), 'Google Maps, TripAdvisor, Instagram'], [t('Per què vindria', 'Por qué vendría'), t('Bones ressenyes en anglès i una experiència diferent', 'Buenas reseñas en inglés y una experiencia diferente')]] },
      { ic: '🎉', n: t('Celebracions i empreses', 'Celebraciones y empresas'),
        rows: [[t('Edat', 'Edad'), '30–60'], [t('Poder adquisitiu', 'Poder adquisitivo'), t('Mitjà-alt', 'Medio-alto')], [t('Procedència', 'Procedencia'), t('Catalunya', 'Cataluña')], [t('Preferències', 'Preferencias'), t('Taula gran, menú tancat, atenció cuidada', 'Mesa grande, menú cerrado, atención cuidada')], [t('Xarxes', 'Redes'), 'LinkedIn, WhatsApp, correu'], [t('Per què vindria', 'Por qué vendría'), t('Sopars d\'empresa i aniversaris amb un «efecte uau»', 'Cenas de empresa y cumpleaños con un «efecto wow»')]] }];
    $('v-cli').innerHTML = `<div class="persona-grid">${P.map(p => `<div class="panel persona ${p.main ? 'main' : ''}"><div class="pav">${p.ic}</div>${p.main ? `<span class="tag ok">${t('Client ideal', 'Cliente ideal')}</span>` : ''}<h3>${p.n}</h3><table class="t">${p.rows.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('')}</table></div>`).join('')}</div>
      <p class="muted small" style="margin-top:10px">${t('Perfils construïts pel grup a partir de la proposta del restaurant; no provenen d\'una enquesta real.', 'Perfiles construidos por el grupo a partir de la propuesta del restaurante; no provienen de una encuesta real.')}</p>`;
  }

  /* ================= Publicacions (canvas) ================= */
  const imgs = {};
  const load = src => imgs[src] || (imgs[src] = new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }));
  function cover(g, img, x, y, w, h) { if (!img) return; const s = Math.max(w / img.width, h / img.height), sw = w / s, sh = h / s; g.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h); }
  function lines(g, text, maxW) { const out = []; let cur = ''; text.split(' ').forEach(w => { const tt = cur ? cur + ' ' + w : w; if (g.measureText(tt).width > maxW && cur) { out.push(cur); cur = w; } else cur = tt; }); if (cur) out.push(cur); return out; }
  function text(g, str, x, y, { size = 48, font = 'Inter', weight = 600, color = '#fff', align = 'left', maxW = 900, lh = 1.15, spacing = 0, shadow = 0 } = {}) {
    g.font = `${weight} ${size}px ${font}, sans-serif`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'alphabetic';
    if (g.letterSpacing !== undefined) g.letterSpacing = spacing + 'px';
    if (shadow) { g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = shadow; }
    const ls = lines(g, str, maxW); ls.forEach((l, i) => g.fillText(l, x, y + i * size * lh)); g.shadowBlur = 0;
    return y + ls.length * size * lh;
  }
  const serif = (g, s, x, y, o) => text(g, s, x, y, Object.assign({ font: 'Cinzel', weight: 700 }, o));
  function sparks(g, n, seed, w, h, alpha) { let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, z = r() * 4 + 1; g.fillStyle = `rgba(255,${120 + r() * 100 | 0},30,${alpha * (.3 + r() * .7)})`; g.shadowColor = EMBER; g.shadowBlur = 14; g.beginPath(); g.arc(x, y, z, 0, 6.283); g.fill(); } g.shadowBlur = 0; }
  function vgrad(g, y0, y1, c0, c1, x = 0, w = W) { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fillRect(x, Math.min(y0, y1), w, Math.abs(y1 - y0)); }
  function pill(g, label, x, y, bg, fg, size = 36) { g.font = `700 ${size}px Inter, sans-serif`; const w = g.measureText(label).width + size * 1.6, h = size * 1.9; g.fillStyle = bg; g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.fill(); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, x + w / 2, y + h / 2 + 2); g.textBaseline = 'alphabetic'; return w; }
  function brand(g, dark) { g.font = '700 34px Cinzel, serif'; g.fillStyle = dark ? DARK : '#fff'; g.textAlign = 'left'; if (g.letterSpacing !== undefined) g.letterSpacing = '8px'; g.fillText('MAGMA', 60, 92); if (g.letterSpacing !== undefined) g.letterSpacing = '0px'; g.fillStyle = EMBER; g.beginPath(); g.arc(44, 80, 7, 0, 6.283); g.fill(); text(g, '@magma.brasa', W - 60, 92, { size: 28, weight: 500, align: 'right', color: dark ? DARK : 'rgba(255,255,255,.85)' }); }
  const logo = () => load('assets/logo.png');

  const POSTS = () => {
    const ang = dish(/Angus/i), pop = dish(/Pop/i), rub = dish(/Rubia/i), wag = dish(/Wagyu/i), tar = dish(/Tarta/i), cou = dish(/Coulant/i), pres = dish(/Presa/i);
    const until = new Date(addDays(MS.today(), 30) + 'T12:00:00').toLocaleDateString(loc, { day: 'numeric', month: 'long' });
    return [
      { id: 1, tag: t('Presentació del restaurant', 'Presentación del restaurante'), net: 'Instagram', imgs: ['assets/logo.png'],
        draw: async g => { const lg = await logo(); g.fillStyle = DARK; g.fillRect(0, 0, W, H); const rg = g.createRadialGradient(W / 2, 520, 40, W / 2, 520, 760); rg.addColorStop(0, 'rgba(255,100,20,.55)'); rg.addColorStop(.5, 'rgba(180,40,10,.25)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(0, 0, W, H);
          sparks(g, 70, 11, W, H, .9); if (lg) { const s = 780 / lg.width; g.shadowColor = 'rgba(255,110,20,.6)'; g.shadowBlur = 50; g.drawImage(lg, W / 2 - 390, 190, 780, lg.height * s); g.shadowBlur = 0; }
          serif(g, t('On la carn enamora', 'Donde la carne enamora'), W / 2, 1010, { size: 82, align: 'center', color: CREAM, maxW: 900, lh: 1.1 });
          g.fillStyle = GOLD; g.fillRect(W / 2 - 60, 1160, 120, 4);
          text(g, t('Cuina a la brasa · Carns madurades · Barcelona', 'Cocina a la brasa · Carnes maduradas · Barcelona'), W / 2, 1220, { size: 32, align: 'center', color: 'rgba(246,236,227,.85)', maxW: 900, spacing: 1 });
          text(g, 'CARRER DEL FOC 26 · DES DE 2026'.replace('DES DE', t('DES DE', 'DESDE')), W / 2, 1290, { size: 26, align: 'center', color: GOLD, spacing: 5, weight: 600 }); },
        cap: t('🔥 Obrim portes a MAGMA, on la carn enamora.\n\nBrasa d\'alzina, maduració pròpia a la vista i una carta curta de 10 plats pensada per gaudir sense pressa. Angus holandès, rubia gallega i wagyu A5, i molt de foc.\n\n📍 Carrer del Foc 26, Barcelona\n📅 Reserva a l\'enllaç de la bio', '🔥 Abrimos las puertas de MAGMA, donde la carne enamora.\n\nBrasa de encina, maduración propia a la vista y una carta corta de 10 platos pensada para disfrutar sin prisa. Angus holandés, rubia gallega y wagyu A5, y mucho fuego.\n\n📍 Carrer del Foc 26, Barcelona\n📅 Reserva en el enlace de la bio'),
        tags: '#MAGMA #CarneALaBrasa #Barcelona #RestauranteBarcelona #ParrillaBarcelona #CarneMadurada #DondeLaCarneEnamora #BarcelonaFoodie' },
      { id: 2, tag: t('Plat estrella', 'Plato estrella'), net: 'Instagram', imgs: [ang.image],
        draw: async g => { const im = await load(ang.image); g.fillStyle = DARK; g.fillRect(0, 0, W, H); cover(g, im, 0, 0, W, H); vgrad(g, 0, 380, 'rgba(10,3,2,.9)', 'rgba(10,3,2,0)'); vgrad(g, 640, H, 'rgba(10,3,2,0)', 'rgba(10,3,2,.96)'); brand(g);
          g.save(); g.translate(60, 440); g.rotate(-Math.PI / 2); pill(g, t('PLAT ESTRELLA', 'PLATO ESTRELLA'), 0, 0, EMBER, '#fff', 30); g.restore();
          text(g, t('MADURAT 21 DIES', 'MADURADO 21 DÍAS'), 70, 900, { size: 30, color: GOLD, spacing: 6, weight: 700 });
          serif(g, ang.name.replace(/ madurat.*| madurado.*/i, ''), 70, 985, { size: 88, color: '#fff', maxW: 720, lh: 1.05, shadow: 12 });
          text(g, t('300 g · brasa d\'alzina · mantega de cendra', '300 g · brasa de encina · mantequilla de ceniza'), 70, 1215, { size: 32, weight: 500, color: 'rgba(255,255,255,.9)', maxW: 760 });
          g.fillStyle = EMBER; g.shadowColor = 'rgba(255,90,0,.7)'; g.shadowBlur = 30; g.beginPath(); g.arc(W - 190, 1090, 120, 0, 6.283); g.fill(); g.shadowBlur = 0;
          text(g, fmt(ang.price).replace(/\s/g, ' '), W - 190, 1110, { size: 64, align: 'center', weight: 800, color: '#fff' }); text(g, t('per persona', 'por persona'), W - 190, 1150, { size: 24, align: 'center', weight: 500, color: 'rgba(255,255,255,.9)' }); },
        cap: t(`🥩 El plat que et farà tornar: ${ang.name}.\n\n300 g de vedella Angus d'Holanda, marcada a foc viu i acabada amb mantega de cendra. Tendra, sucosa i amb aquell punt de fum que només dóna l'alzina.\n\n💬 Com la prefereixes: poc feta, al punt o ben feta?\n📅 Reserva: enllaç a la bio`, `🥩 El plato que te hará volver: ${ang.name}.\n\n300 g de ternera Angus de Holanda, marcada a fuego vivo y acabada con mantequilla de ceniza. Tierna, jugosa y con ese punto de humo que solo da la encina.\n\n💬 ¿Cómo la prefieres: poco hecha, al punto o muy hecha?\n📅 Reserva: enlace en la bio`),
        tags: '#Angus #EntrecotAngus #CarneMadurada #BrasaDeEncina #MagmaBrasa #CarneBarcelona #FoodPorn #Steak' },
      { id: 3, tag: t('Menú especial', 'Menú especial'), net: 'Facebook / Instagram', imgs: [pop.image, rub.image, tar.image],
        draw: async g => { const [a, b, c] = await Promise.all([pop, rub, tar].map(d => load(d.image))); g.fillStyle = '#1b0b08'; g.fillRect(0, 0, W, H);
          const cw = 440; [[a, 0], [b, 450], [c, 900]].forEach(([im, y]) => { g.save(); g.beginPath(); g.rect(W - cw, y, cw, 450); g.clip(); cover(g, im, W - cw, y, cw, 450); g.restore(); });
          vgrad(g, 0, H, 'rgba(0,0,0,0)', 'rgba(0,0,0,0)'); g.fillStyle = LAVA; g.beginPath(); g.moveTo(W - cw - 70, 0); g.lineTo(W - cw + 10, 0); g.lineTo(W - cw - 60, H); g.lineTo(W - cw - 140, H); g.fill(); sparks(g, 26, 5, W - cw - 100, H, .6); brand(g);
          text(g, t('NOVETAT · NITS DE DIJOUS A DISSABTE', 'NOVEDAD · NOCHES DE JUEVES A SÁBADO'), 60, 250, { size: 26, color: GOLD, spacing: 4, weight: 700, maxW: 520 });
          serif(g, 'Menú FOC', 60, 380, { size: 98, color: '#fff', maxW: 560, lh: 1 });
          const items = [pop.name, rub.name, tar.name]; let y = 500; items.forEach((n, i) => { text(g, `${['I', 'II', 'III'][i]}.`, 60, y, { size: 32, color: EMBER, weight: 800 }); y = text(g, n, 130, y, { size: 32, weight: 500, color: CREAM, maxW: 440, lh: 1.2 }) + 34; });
          g.fillStyle = GOLD; g.fillRect(60, y + 10, 100, 4);
          text(g, '49 €', 60, y + 160, { size: 130, font: 'Cinzel', weight: 700, color: '#fff' }); text(g, t('per persona · begudes a part', 'por persona · bebidas aparte'), 60, y + 215, { size: 30, color: 'rgba(255,255,255,.85)', weight: 500 });
          text(g, t('Menú de demostració · preu fictici', 'Menú de demostración · precio ficticio'), 60, H - 70, { size: 22, color: 'rgba(255,255,255,.55)', weight: 500 }); },
        cap: t('🔥 Arriba el Menú FOC: tres temps pensats per recórrer la brasa de MAGMA.\n\nI. Pop a la brasa amb parmentier fumat\nII. Rubia gallega madurada\nIII. Tarta de formatge cremada a la brasa\n\n📆 De dijous a dissabte al vespre · 49 € per persona\n👉 Places limitades, reserva ja', '🔥 Llega el Menú FOC: tres tiempos pensados para recorrer la brasa de MAGMA.\n\nI. Pulpo a la brasa con parmentier ahumado\nII. Rubia gallega madurada\nIII. Tarta de queso quemada a la brasa\n\n📆 De jueves a sábado por la noche · 49 € por persona\n👉 Plazas limitadas, reserva ya'),
        tags: '#MenuDegustacion #MenuFoc #MAGMA #BrasaBarcelona #PlanBarcelona #CenaEnBarcelona #RestauranteBarcelona' },
      { id: 4, tag: t('Equip de cuina', 'Equipo de cocina'), net: 'Instagram', imgs: [],
        draw: async g => { g.fillStyle = DARK; g.fillRect(0, 0, W, H); const rg = g.createRadialGradient(W / 2, H, 100, W / 2, H, 1100); rg.addColorStop(0, 'rgba(255,90,20,.65)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(0, 0, W, H); sparks(g, 80, 3, W, H, .8); brand(g);
          text(g, t('LA BRIGADA', 'LA BRIGADA'), W / 2, 270, { size: 30, align: 'center', color: GOLD, spacing: 10, weight: 700 }); serif(g, t('Darrere del foc', 'Detrás del fuego'), W / 2, 380, { size: 100, align: 'center', color: '#fff', maxW: 900, lh: 1.05 });
          const ppl = [['L', 'Laia', t('Capcuina', 'Jefa de cocina'), '🔥'], ['O', 'Oriol', t('Mestre de brasa', 'Maestro de brasa'), '🥩'], ['P', 'Pau', t('Ajudant de cuina', 'Ayudante de cocina'), '🔪'], ['N', 'Núria', t('Cap de sala', 'Jefa de sala'), '🍷']];
          ppl.forEach(([ini, n, r, ic], i) => { const cx = 270 + (i % 2) * 540, cy = 700 + Math.floor(i / 2) * 330; const gr = g.createLinearGradient(cx - 100, cy - 100, cx + 100, cy + 100); gr.addColorStop(0, EMBER); gr.addColorStop(1, LAVA); g.fillStyle = gr; g.shadowColor = 'rgba(255,90,0,.6)'; g.shadowBlur = 30; g.beginPath(); g.arc(cx, cy, 100, 0, 6.283); g.fill(); g.shadowBlur = 0; text(g, ic, cx, cy + 28, { size: 84, align: 'center' }); text(g, n, cx, cy + 160, { size: 44, align: 'center', weight: 800, color: '#fff' }); text(g, r, cx, cy + 202, { size: 28, align: 'center', weight: 500, color: GOLD }); });
          text(g, t('El foc no és res sense qui el domina.', 'El fuego no es nada sin quien lo domina.'), W / 2, H - 70, { size: 32, align: 'center', color: 'rgba(255,255,255,.85)', weight: 500, maxW: 900 }); },
        cap: t('👩‍🍳🔥 Coneix la brigada de MAGMA.\n\nLaia porta la cuina, Oriol domina la brasa, Pau els acompanya al pas i Núria fa que la sala flueixi. Quatre ofici, una sola idea: respectar el producte.\n\n💬 Qui vols que et prepari el pròxim entrecot?', '👩‍🍳🔥 Conoce a la brigada de MAGMA.\n\nLaia lleva la cocina, Oriol domina la brasa, Pau les acompaña en el pase y Núria hace que la sala fluya. Cuatro oficios, una sola idea: respetar el producto.\n\n💬 ¿Quién quieres que te prepare el próximo entrecot?'),
        tags: '#EquipoMAGMA #BrigadaDeCocina #ChefLife #BrasaBarcelona #Hosteleria #DetrasDeLaBrasa #CocinaAbierta' },
      { id: 5, tag: t('Atreure nous clients', 'Atraer nuevos clientes'), net: 'Instagram / Facebook', imgs: [tar.image],
        draw: async g => { const im = await load(tar.image); g.fillStyle = CREAM; g.fillRect(0, 0, W, H); g.fillStyle = EMBER; g.fillRect(0, 0, W, 330); vgrad(g, 0, 330, LAVA, EMBER); for (let i = 0; i < 12; i++) { g.fillStyle = 'rgba(255,255,255,.06)'; g.beginPath(); g.moveTo(i * 120, 0); g.lineTo(i * 120 + 60, 330); g.lineTo(i * 120 + 120, 330); g.lineTo(i * 120 + 60, 0); g.fill(); } brand(g);
          serif(g, t('Primera vegada a MAGMA?', 'Primera vez en MAGMA?'), W / 2, 215, { size: 70, align: 'center', color: '#fff', maxW: 900, lh: 1.05 });
          g.save(); g.beginPath(); g.arc(W / 2, 600, 250, 0, 6.283); g.clip(); cover(g, im, W / 2 - 250, 350, 500, 500); g.restore(); g.strokeStyle = GOLD; g.lineWidth = 10; g.beginPath(); g.arc(W / 2, 600, 250, 0, 6.283); g.stroke();
          g.save(); g.translate(W / 2 + 230, 420); g.rotate(.22); pill(g, t('GRATIS', 'GRATIS'), -80, -40, LAVA, '#fff', 44); g.restore();
          serif(g, t('Postres de cortesia', 'Postre de cortesía'), W / 2, 960, { size: 80, align: 'center', color: DARK, maxW: 900 }); text(g, t('a la teva primera visita, amb qualsevol plat de brasa', 'en tu primera visita, con cualquier plato de brasa'), W / 2, 1040, { size: 32, align: 'center', color: '#6b4f41', weight: 500, maxW: 800 });
          g.setLineDash([14, 12]); g.strokeStyle = LAVA; g.lineWidth = 4; g.strokeRect(190, 1120, W - 380, 130); g.setLineDash([]); text(g, t('CODI', 'CÓDIGO'), W / 2, 1165, { size: 24, align: 'center', color: '#6b4f41', spacing: 8, weight: 700 }); serif(g, t('PRIMERAVEGADA', 'PRIMERAVEZ'), W / 2, 1230, { size: 60, align: 'center', color: LAVA, spacing: 4 });
          text(g, `${t('Vàlid fins al', 'Válido hasta el')} ${until} · ${t('promoció fictícia', 'promoción ficticia')}`, W / 2, 1305, { size: 22, align: 'center', color: '#6b4f41', weight: 500 }); },
        cap: t(`🎁 Si encara no has vingut a MAGMA, aquest és el moment.\n\nA la teva primera visita, postres de cortesia amb qualsevol plat de brasa. Només cal que diguis el codi PRIMERAVEGADA en reservar.\n\n⏳ Vàlid fins al ${until}\n📅 Reserva a l'enllaç de la bio\n👯 Etiqueta qui voldries portar-hi`, `🎁 Si aún no has venido a MAGMA, este es el momento.\n\nEn tu primera visita, postre de cortesía con cualquier plato de brasa. Solo di el código PRIMERAVEZ al reservar.\n\n⏳ Válido hasta el ${until}\n📅 Reserva en el enlace de la bio\n👯 Etiqueta a quién te gustaría llevar`),
        tags: '#PrimeraVez #PromoBarcelona #PostreGratis #Barcelona #PlanesBarcelona #MAGMA #DondeLaCarneEnamora' },
      { id: 6, tag: t('Aconseguir reserves', 'Conseguir reservas'), net: 'Instagram Stories / Google', imgs: [cou.image],
        draw: async g => { const im = await load(cou.image); vgrad(g, 0, H, LAVA, '#7a1305'); g.save(); g.globalAlpha = .25; cover(g, im, 0, 450, W, 900); g.restore(); vgrad(g, 400, H, 'rgba(120,20,5,0)', 'rgba(25,5,3,.95)'); sparks(g, 50, 9, W, H, .7); brand(g);
          text(g, t('AQUEST CAP DE SETMANA', 'ESTE FIN DE SEMANA'), 70, 270, { size: 34, color: GOLD, spacing: 8, weight: 700, maxW: 900 }); serif(g, t('Una taula al costat del foc', 'Una mesa junto al fuego'), 70, 420, { size: 118, color: '#fff', maxW: 940, lh: 1.02, shadow: 10 });
          g.save(); g.beginPath(); g.arc(W - 270, 960, 210, 0, 6.283); g.clip(); cover(g, im, W - 480, 750, 420, 420); g.restore(); g.strokeStyle = GOLD; g.lineWidth = 8; g.beginPath(); g.arc(W - 270, 960, 210, 0, 6.283); g.stroke();
          text(g, t('12 taules · 48 seients', '12 mesas · 48 plazas'), 70, 880, { size: 36, color: '#fff', weight: 600 }); text(g, t('Dimarts a diumenge\nDinar 13–16 h · Sopar 20–23 h', 'Martes a domingo\nComida 13–16 h · Cena 20–23 h').split('\n')[0], 70, 940, { size: 32, color: GOLD, weight: 700 }); text(g, t('Dinar 13–16 h · Sopar 20–23 h', 'Comida 13–16 h · Cena 20–23 h'), 70, 990, { size: 30, color: 'rgba(255,255,255,.85)', weight: 500 });
          const w = pill(g, t('RESERVA ARA →', 'RESERVA YA →'), 70, 1110, EMBER, '#fff', 48); text(g, t('Enllaç a la bio · reserva en 30 segons', 'Enlace en la bio · reserva en 30 segundos'), 70, 1265, { size: 28, color: 'rgba(255,255,255,.8)', weight: 500 }); },
        cap: t('🔥📅 Queden poques taules aquest cap de setmana.\n\nReserva en 30 segons des de l\'enllaç de la bio i tria si vols seure a prop de la brasa. Si volen més de 6 persones, escriu-nos per WhatsApp.\n\n👉 Enllaç a la bio', '🔥📅 Quedan pocas mesas este fin de semana.\n\nReserva en 30 segundos desde el enlace de la bio y elige si quieres sentarte cerca de la brasa. Si sois más de 6, escríbenos por WhatsApp.\n\n👉 Enlace en la bio'),
        tags: '#ReservaYa #MesaBarcelona #FinDeSemana #CenaBarcelona #MAGMA #BrasaBarcelona #PlanDeSabado' }
    ];
  };

  async function paint(cv, post) { const g = cv.getContext('2d'); cv.width = W; cv.height = H; try { await document.fonts.load('700 40px Cinzel'); await document.fonts.load('600 30px Inter'); } catch (e) {} await post.draw(g); }
  function renderPost() {
    const ps = POSTS();
    $('v-post').innerHTML = `<p class="muted"><span class="ca">Sis publicacions dissenyades pel grup (format Instagram 1080×1350), cadascuna amb imatge, text i hashtags. Es dibuixen aquí mateix amb les fotos de la carta: descarrega-les en PNG o copia el text. Ho pots editar al «Creador» de sota.</span><span class="es">Seis publicaciones diseñadas por el grupo (formato Instagram 1080×1350), cada una con imagen, texto y hashtags. Se dibujan aquí mismo con las fotos de la carta: descárgalas en PNG o copia el texto. Puedes editarlo en el «Creador» de abajo.</span></p>
      <div class="post-grid">${ps.map(p => `<article class="panel post"><div class="post-head"><b>${p.id}. ${p.tag}</b><span class="tag info">${p.net}</span></div><canvas data-post="${p.id}" class="post-cv"></canvas>
        <pre class="cap">${esc(p.cap)}\n\n${esc(p.tags)}</pre>
        <div class="row"><button class="b sm pri" data-dl="${p.id}">⬇ PNG</button><button class="b sm" data-copy="${p.id}">📋 ${t('Copia el text', 'Copia el texto')}</button></div></article>`).join('')}</div>
      <h3 style="margin:22px 0 8px">✨ ${t('Creador de publicacions', 'Creador de publicaciones')}</h3>
      <div class="panel studio"><div class="studio-ctl">
        <div class="f"><label>${t('Plat', 'Plato')}</label><select id="stDish">${DISHES.map(d => `<option value="${d.image}">${esc(d.name)}</option>`).join('')}</select></div>
        <div class="f"><label>${t('Estil', 'Estilo')}</label><select id="stStyle"><option value="a">${t('Foto completa', 'Foto completa')}</option><option value="b">${t('Marc daurat', 'Marco dorado')}</option><option value="c">${t('Cartell tipogràfic', 'Cartel tipográfico')}</option></select></div>
        <div class="f"><label>${t('Titular', 'Titular')}</label><input id="stHead" value="${t('Prova\'l a la brasa', 'Pruébalo a la brasa')}"></div>
        <div class="f"><label>${t('Subtítol', 'Subtítulo')}</label><input id="stSub" value="${t('Només a MAGMA · Barcelona', 'Solo en MAGMA · Barcelona')}"></div>
        <div class="f"><label>${t('Color d\'accent', 'Color de acento')}</label><input id="stCol" type="color" value="#ff7a1a"></div>
        <button class="b pri" id="stDl">⬇ PNG</button></div><canvas id="stCv" class="post-cv"></canvas></div>`;
    document.querySelectorAll('canvas[data-post]').forEach(cv => paint(cv, ps.find(p => p.id == cv.dataset.post)));
    studio();
  }
  async function studio() {
    const cv = $('stCv'); if (!cv) return; const g = cv.getContext('2d'); cv.width = W; cv.height = H;
    const im = await load($('stDish').value), col = $('stCol').value, head = $('stHead').value, sub = $('stSub').value, st = $('stStyle').value;
    try { await document.fonts.load('700 40px Cinzel'); } catch (e) {}
    g.fillStyle = DARK; g.fillRect(0, 0, W, H);
    if (st === 'a') { cover(g, im, 0, 0, W, H); vgrad(g, 600, H, 'rgba(10,3,2,0)', 'rgba(10,3,2,.95)'); brand(g); serif(g, head, 70, 1050, { size: 96, color: '#fff', maxW: 940, lh: 1.05, shadow: 12 }); g.fillStyle = col; g.fillRect(70, 1230, 130, 6); text(g, sub, 70, 1290, { size: 36, weight: 500, color: 'rgba(255,255,255,.9)', maxW: 900 }); }
    else if (st === 'b') { g.fillStyle = '#1b0b08'; g.fillRect(0, 0, W, H); cover(g, im, 90, 190, W - 180, 800); g.strokeStyle = col; g.lineWidth = 12; g.strokeRect(70, 170, W - 140, 840); brand(g); serif(g, head, W / 2, 1120, { size: 84, align: 'center', color: '#fff', maxW: 900, lh: 1.05 }); text(g, sub, W / 2, 1270, { size: 34, align: 'center', color: col, weight: 700, maxW: 900, spacing: 3 }); }
    else { g.fillStyle = col; g.fillRect(0, 0, W, H); vgrad(g, 0, H, 'rgba(0,0,0,.05)', 'rgba(0,0,0,.55)'); g.save(); g.globalAlpha = .35; cover(g, im, 0, 560, W, 790); g.restore(); brand(g); serif(g, head.toUpperCase(), 70, 330, { size: 150, color: '#fff', maxW: 950, lh: 1 }); text(g, sub, 70, 1230, { size: 44, weight: 700, color: '#fff', maxW: 900 }); }
  }
  document.addEventListener('input', e => { if (e.target.closest('.studio-ctl')) studio(); });
  const dl = (cv, name) => { const a = document.createElement('a'); a.download = name; a.href = cv.toDataURL('image/png'); a.click(); };
  document.addEventListener('click', e => {
    let b;
    if ((b = e.target.closest('[data-dl]'))) dl(document.querySelector(`canvas[data-post="${b.dataset.dl}"]`), `magma-post-${b.dataset.dl}.png`);
    else if (e.target.closest('#stDl')) dl($('stCv'), 'magma-creador.png');
    else if ((b = e.target.closest('[data-copy]'))) { const p = POSTS().find(x => x.id == b.dataset.copy); navigator.clipboard && navigator.clipboard.writeText(p.cap + '\n\n' + p.tags).then(() => toast(t('Text copiat', 'Texto copiado'))); }
    else if ((b = e.target.closest('[data-copyr]'))) { navigator.clipboard && navigator.clipboard.writeText(document.getElementById('r' + b.dataset.copyr).value).then(() => toast(t('Resposta copiada', 'Respuesta copiada'))); }
  });

  /* ================= Calendari ================= */
  function calRows() {
    const m = nextMonday(), r = [
      [0, 'Instagram Stories', t('Enquesta «Angus o rubia?»', 'Encuesta «¿Angus o rubia?»'), '19:00', t('Interacció', 'Interacción')],
      [1, 'Instagram', t('Publicació 1 · Presentació del restaurant', 'Publicación 1 · Presentación del restaurante'), '12:30', t('Notorietat', 'Notoriedad')],
      [2, 'TikTok / Reel', t('Vídeo: tall d\'entrecot sobre la brasa', 'Vídeo: corte de entrecot sobre la brasa'), '19:30', t('Abast', 'Alcance')],
      [3, 'Instagram', t('Publicació 2 · Plat estrella', 'Publicación 2 · Plato estrella'), '12:00', t('Interès', 'Interés')],
      [4, 'Facebook', t('Publicació 3 · Menú FOC', 'Publicación 3 · Menú FOC'), '11:30', t('Conversió (reserves cap de setmana)', 'Conversión (reservas fin de semana)')],
      [5, 'Instagram Stories', t('Darrere de càmeres del servei', 'Detrás de cámaras del servicio'), '18:00', t('Comunitat', 'Comunidad')],
      [6, 'Google Business', t('Novetat: horaris i botó de reserva', 'Novedad: horarios y botón de reserva'), '10:00', t('SEO local', 'SEO local')],
      [7, 'Instagram Stories', t('Compte enrere del cap de setmana', 'Cuenta atrás del fin de semana'), '19:00', t('Recordatori', 'Recordatorio')],
      [8, 'Instagram', t('Publicació 4 · Equip de cuina', 'Publicación 4 · Equipo de cocina'), '12:30', t('Confiança i marca', 'Confianza y marca')],
      [9, 'Reel / TikTok', t('Vídeo: la vitrina de maduració', 'Vídeo: la vitrina de maduración'), '19:30', t('Abast', 'Alcance')],
      [10, 'Instagram + Facebook', t('Publicació 5 · Promoció nous clients', 'Publicación 5 · Promoción nuevos clientes'), '12:00', t('Captació', 'Captación')],
      [11, 'Instagram', t('Publicació 6 · Reserva el cap de setmana', 'Publicación 6 · Reserva el fin de semana'), '17:30', t('Reserves', 'Reservas')],
      [12, 'Instagram Stories', t('Repost de clients (UGC)', 'Repost de clientes (UGC)'), '21:00', t('Prova social', 'Prueba social')],
      [13, 'Facebook', t('Resum de la setmana + ressenya destacada', 'Resumen de la semana + reseña destacada'), '11:00', t('Reputació', 'Reputación')]];
    return r.map(([o, ...rest]) => [addDays(m, o), ...rest]);
  }
  const NETC = { Instagram: '#e1306c', Facebook: '#1877f2', TikTok: '#25f4ee', Google: '#34a853' };
  const netColor = n => Object.entries(NETC).find(([k]) => n.includes(k))?.[1] || EMBER;
  function renderCal() {
    const rows = calRows();
    $('v-cal').innerHTML = `<p class="muted"><span class="ca">Calendari de dues setmanes (a partir del pròxim dilluns). El dilluns el restaurant és tancat: hi posem només stories lleugeres. Les hores són recomanacions generals, a ajustar amb les estadístiques reals.</span><span class="es">Calendario de dos semanas (desde el próximo lunes). Los lunes el restaurante está cerrado: solo ponemos stories ligeras. Las horas son recomendaciones generales, a ajustar con las estadísticas reales.</span></p>
      ${[0, 1].map(w => `<h3 style="margin:14px 0 8px">${t('Setmana', 'Semana')} ${w + 1}</h3><div class="cal-week">${rows.slice(w * 7, w * 7 + 7).map(r => `<div class="cal-day" style="--c:${netColor(r[1])}"><b>${dlabel(r[0])}</b><span class="tag">${r[3]}</span><div class="cn">${r[1]}</div><p>${r[2]}</p><em>${r[4]}</em></div>`).join('')}</div>`).join('')}
      <div class="panel" style="margin-top:14px;overflow:auto"><table class="t"><tr><th>${t('Data', 'Fecha')}</th><th>${t('Xarxa', 'Red social')}</th><th>${t('Tipus de contingut', 'Tipo de contenido')}</th><th>${t('Hora', 'Hora')}</th><th>${t('Objectiu', 'Objetivo')}</th></tr>${rows.map(r => `<tr><td>${dlabel(r[0])}</td><td><span class="dot" style="background:${netColor(r[1])}"></span> ${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td></tr>`).join('')}</table></div>
      <div class="row no-print" style="margin-top:10px"><button class="b" onclick="print()">🖨️ ${t('Imprimeix el calendari', 'Imprime el calendario')}</button></div>`;
  }

  /* ================= Reputació ================= */
  function renderRep() {
    const R = [
      { st: 5, k: 'good', q: t('«El menjar estava espectacular i el servei va ser excel·lent. Tornarem.»', '«La comida estaba espectacular y el servicio fue excelente. Volveremos.»'),
        a: t('Moltes gràcies pel vostre comentari! Ens alegra molt que hàgiu gaudit del foc i del servei: ho compartirem amb tot l\'equip, que es mereix aquestes paraules. Us esperem de nou ben aviat; si voleu, la propera vegada podem reservar-vos una taula a prop de la brasa.\n\nUna abraçada de tot l\'equip de MAGMA 🔥', '¡Muchas gracias por vuestro comentario! Nos alegra mucho que hayáis disfrutado del fuego y del servicio: lo compartiremos con todo el equipo, que se merece estas palabras. Os esperamos de nuevo muy pronto; si queréis, la próxima vez podemos reservaros una mesa junto a la brasa.\n\nUn abrazo de todo el equipo de MAGMA 🔥') },
      { st: 2, k: 'service', q: t('«Van trigar 45 minuts a servir-nos i el menjar va arribar fred.»', '«Tardaron 45 minutos en servirnos y la comida llegó fría.»'),
        a: t('Lamentem sincerament la vostra experiència: 45 minuts d\'espera i un plat fred no són l\'estàndard que volem a MAGMA. Hem revisat el servei d\'aquell dia amb cuina i sala per corregir el pas entre brasa i taula. M\'agradaria compensar-vos i escoltar-vos millor: podeu escriure\'ns a hola@magma.example o trucar-nos i us convidarem a repetir amb un detall de la casa.\n\nGràcies per ajudar-nos a millorar. — Marc, gerència', 'Lamentamos sinceramente vuestra experiencia: 45 minutos de espera y un plato frío no son el estándar que queremos en MAGMA. Hemos revisado el servicio de ese día con cocina y sala para corregir el paso entre brasa y mesa. Me gustaría compensaros y escucharos mejor: podéis escribirnos a hola@magma.example o llamarnos y os invitaremos a repetir con un detalle de la casa.\n\nGracias por ayudarnos a mejorar. — Marc, gerencia') },
      { st: 3, k: 'price', q: t('«Els preus em semblen massa elevats per a la quantitat de menjar.»', '«Los precios me parecen demasiado elevados para la cantidad de comida.»'),
        a: t('Gràcies per la vostra sinceritat. A MAGMA treballem amb carns d\'origen i maduració pròpia (de 21 a 45 dies) i peces com l\'Angus holandès, la rubia gallega o el wagyu A5, que determinen el preu. Aun així, entenem que la quantitat és important: la carta està pensada per compartir i oferim mitges racions i el menú FOC. La propera vegada us ajudarem a triar segons la gana i el pressupost.\n\nEsperem poder tornar a rebre-us.', 'Gracias por vuestra sinceridad. En MAGMA trabajamos con carnes de origen y maduración propia (de 21 a 45 días) y piezas como el Angus holandés, la rubia gallega o el wagyu A5, que determinan el precio. Aun así, entendemos que la cantidad importa: la carta está pensada para compartir y ofrecemos medias raciones y el menú FOC. La próxima vez os ayudaremos a elegir según el hambre y el presupuesto.\n\nEsperamos poder recibiros de nuevo.') },
      { st: 1, k: 'booking', q: t('«Havia reservat una taula i quan vaig arribar no tenien registrada la meva reserva.»', '«Había reservado una mesa y cuando llegué no tenían registrada mi reserva.»'),
        a: t('Ens sap molt de greu el contratemps: arribar amb una reserva i que no consti és un error que no hauria de passar. Hem revisat el registre per trobar què va fallar (el sistema de reserves ara envia una confirmació per correu i WhatsApp). Si ens indiqueu el nom i la data a hola@magma.example, ho investiguem i us oferim una taula preferent amb una copa de benvinguda.\n\nDisculpeu les molèsties. — Equip de MAGMA', 'Sentimos mucho el contratiempo: llegar con una reserva y que no conste es un error que no debería ocurrir. Hemos revisado el registro para encontrar qué falló (el sistema de reservas ahora envía una confirmación por correo y WhatsApp). Si nos indicáis el nombre y la fecha en hola@magma.example, lo investigamos y os ofrecemos una mesa preferente con una copa de bienvenida.\n\nDisculpad las molestias. — Equipo de MAGMA') }
    ];
    $('v-rep').innerHTML = `<p class="muted"><span class="ca">Respostes professionals a les quatre ressenyes de l'activitat. Es pot editar el text abans de copiar-lo. Estructura: agrair/empatitzar → concretar → acció → invitar a continuar en privat.</span><span class="es">Respuestas profesionales a las cuatro reseñas de la actividad. Se puede editar el texto antes de copiarlo. Estructura: agradecer/empatizar → concretar → acción → invitar a seguir en privado.</span></p>
      <div class="rev-grid">${R.map((r, i) => `<div class="panel rev ${r.k}"><div class="stars" aria-label="${r.st} / 5">${'★'.repeat(r.st)}<span>${'★'.repeat(5 - r.st)}</span></div><blockquote>${r.q}</blockquote><label class="small muted">${t('Resposta de MAGMA', 'Respuesta de MAGMA')}</label><textarea id="r${i}" rows="9">${esc(r.a)}</textarea><div class="row"><button class="b sm" data-copyr="${i}">📋 ${t('Copia', 'Copia')}</button><span class="tag ${r.st >= 4 ? 'ok' : 'warn'}">${{ good: t('Positiva', 'Positiva'), service: t('Servei', 'Servicio'), price: t('Preu', 'Precio'), booking: t('Reserva', 'Reserva') }[r.k]}</span></div></div>`).join('')}</div>
      <div class="panel" style="margin-top:14px"><h3 style="margin-top:0">${t('Protocol de reputació', 'Protocolo de reputación')}</h3><ul class="small" style="margin:0;padding-left:18px">
        <li>${t('Respondre totes les ressenyes en menys de 24 h (en menys de 4 h si són negatives).', 'Responder a todas las reseñas en menos de 24 h (en menos de 4 h si son negativas).')}</li>
        <li>${t('Mai discutir en públic: reconèixer, explicar breument i portar la conversa al correu o telèfon.', 'Nunca discutir en público: reconocer, explicar brevemente y llevar la conversación al correo o teléfono.')}</li>
        <li>${t('Anotar cada queixa a la «llibreta d\'incidències» i revisar-la cada setmana amb sala i cuina.', 'Anotar cada queja en el «cuaderno de incidencias» y revisarla cada semana con sala y cocina.')}</li>
        <li>${t('Demanar ressenyes als clients satisfets (QR a la taula) per mantenir la mitjana ≥ 4,6.', 'Pedir reseñas a los clientes satisfechos (QR en la mesa) para mantener la media ≥ 4,6.')}</li></ul></div>`;
  }

  /* ================= Campanya ================= */
  const C = store.camp || (store.camp = { meta: 90, goog: 40, cpcM: .45, cpcG: .85, conv: 5, ticket: 42 });
  function renderCamp() {
    const test = 150 - C.meta - C.goog;
    $('v-camp').innerHTML = `<p class="muted"><span class="ca">Pressupost: <b>150 €</b> durant 1 mes (sense despesa real). Mou els controls: el repartiment i els resultats estimats es recalculen. Tots els valors (CPC, conversió, tiquet) són <b>hipòtesis del grup</b>, no dades de cap plataforma.</span><span class="es">Presupuesto: <b>150 €</b> durante 1 mes (sin gasto real). Mueve los controles: el reparto y los resultados estimados se recalculan. Todos los valores (CPC, conversión, ticket) son <b>hipótesis del grupo</b>, no datos de ninguna plataforma.</span></p>
      <div class="camp-grid"><div class="panel"><h3 style="margin-top:0">${t('Repartiment', 'Reparto')}</h3>
        <div class="f"><label>Meta Ads (Instagram + Facebook): <b id="oMeta"></b></label><input type="range" id="cMeta" min="30" max="120" step="5"></div>
        <div class="f"><label>Google Ads local / Maps: <b id="oGoog"></b></label><input type="range" id="cGoog" min="10" max="80" step="5"></div>
        <p class="small">${t('Proves A/B de creativitats (reserva):', 'Pruebas A/B de creatividades (reserva):')} <b id="oTest"></b></p>
        <div class="row" style="align-items:center"><div class="donut" id="donut"></div><ul class="small" id="legend" style="margin:0;padding-left:16px"></ul></div>
        <hr style="border-color:var(--line)"><h3>${t('Hipòtesis', 'Hipótesis')}</h3>
        <div class="f"><label>CPC Meta (€)</label><input type="number" id="cCpcM" step=".05" min=".05"></div>
        <div class="f"><label>CPC Google (€)</label><input type="number" id="cCpcG" step=".05" min=".05"></div>
        <div class="f"><label>${t('Visites web → reserva (%)', 'Visitas web → reserva (%)')}</label><input type="number" id="cConv" step=".5" min=".5"></div>
        <div class="f"><label>${t('Tiquet mitjà per persona (€)', 'Ticket medio por persona (€)')}</label><input type="number" id="cTicket" step="1" min="10"></div></div>
        <div><div class="kpis" id="campKpi"></div>
          <div class="panel"><h3 style="margin-top:0">${t('Anunci', 'Anuncio')}</h3><canvas id="adCv" class="ad-cv"></canvas><button class="b sm" id="adDl" style="margin-top:8px">⬇ PNG</button></div></div></div>
      <div class="staff-cards" style="margin-top:14px">
        <div class="panel"><h3 style="margin-top:0">🎯 ${t('Públic', 'Público')}</h3><ul class="small" style="margin:0;padding-left:18px"><li>${t('28–55 anys, Barcelona i 15 km a l\'entorn', '28–55 años, Barcelona y 15 km alrededor')}</li><li>${t('Interessos: restaurants, carn, vi, gastronomia, escapades', 'Intereses: restaurantes, carne, vino, gastronomía, escapadas')}</li><li>${t('Públic semblant als visitants de la web (retargeting)', 'Público similar a los visitantes de la web (retargeting)')}</li></ul></div>
        <div class="panel"><h3 style="margin-top:0">📆 ${t('Durada', 'Duración')}: 30 ${t('dies', 'días')}</h3><ul class="small" style="margin:0;padding-left:18px"><li><b>${t('Setm. 1', 'Sem. 1')}</b> ${t('aprenentatge: 3 creativitats', 'aprendizaje: 3 creatividades')}</li><li><b>${t('Setm. 2', 'Sem. 2')}</b> ${t('es manté la millor', 'se mantiene la mejor')}</li><li><b>${t('Setm. 3-4', 'Sem. 3-4')}</b> ${t('retargeting + dijous-dissabte', 'retargeting + jueves-sábado')}</li></ul></div>
        <div class="panel"><h3 style="margin-top:0">🏁 ${t('Objectius', 'Objetivos')}</h3><ul class="small" style="margin:0;padding-left:18px"><li>${t('≥ 20 reserves atribuïdes a l\'anunci', '≥ 20 reservas atribuidas al anuncio')}</li><li>${t('Cost per reserva ≤ 7,5 €', 'Coste por reserva ≤ 7,5 €')}</li><li>${t('CTR ≥ 1,2 % i ROAS ≥ 5', 'CTR ≥ 1,2 % y ROAS ≥ 5')}</li></ul></div>
        <div class="panel"><h3 style="margin-top:0">📊 ${t('Indicadors', 'Indicadores')}</h3><ul class="small" style="margin:0;padding-left:18px"><li>${t('Impressions i abast, CTR i CPC', 'Impresiones y alcance, CTR y CPC')}</li><li>${t('Visites a la web i clics a «Reservar»', 'Visitas a la web y clics en «Reservar»')}</li><li>${t('Reserves (codi PRIMERAVEGADA) i ROAS', 'Reservas (código PRIMERAVEZ) y ROAS')}</li><li>${t('Seguidors nous i ressenyes', 'Seguidores nuevos y reseñas')}</li></ul></div></div>
      <p class="muted small" style="margin-top:10px">${t('Plataforma triada: Meta Ads (Instagram) com a principal, perquè el nostre client ideal és visual i hi descobreix restaurants; Google Ads local per captar qui ja busca «carn a la brasa Barcelona».', 'Plataforma elegida: Meta Ads (Instagram) como principal, porque nuestro cliente ideal es visual y descubre restaurantes ahí; Google Ads local para captar a quien ya busca «carne a la brasa Barcelona».')}</p>`;
    $('cMeta').value = C.meta; $('cGoog').value = C.goog; $('cCpcM').value = C.cpcM; $('cCpcG').value = C.cpcG; $('cConv').value = C.conv; $('cTicket').value = C.ticket;
    calc(); ad();
  }
  function calc() {
    if (C.meta + C.goog > 140) C.goog = 140 - C.meta;
    const test = 150 - C.meta - C.goog;
    $('cGoog').value = C.goog; $('oMeta').textContent = fmt(C.meta); $('oGoog').textContent = fmt(C.goog); $('oTest').textContent = fmt(test);
    const clicks = C.meta / C.cpcM + C.goog / C.cpcG + test / C.cpcM * .8, res = clicks * C.conv / 100, cov = res * 3.2, inc = cov * C.ticket;
    $('donut').style.background = `conic-gradient(${EMBER} 0 ${C.meta / 1.5}%, ${GOLD} 0 ${(C.meta + C.goog) / 1.5}%, ${LAVA} 0 100%)`;
    $('legend').innerHTML = `<li style="color:${EMBER}">Meta ${fmt(C.meta)}</li><li style="color:${GOLD}">Google ${fmt(C.goog)}</li><li style="color:${LAVA}">A/B ${fmt(test)}</li>`;
    $('campKpi').innerHTML = [[Math.round(clicks).toLocaleString(loc), t('visites web estimades', 'visitas web estimadas')], [Math.round(res), t('reserves estimades', 'reservas estimadas')], [fmt(150 / Math.max(res, .1)), t('cost per reserva', 'coste por reserva')], [fmt(inc), t('ingressos estimats', 'ingresos estimados')], ['×' + (inc / 150).toFixed(1), 'ROAS']].map(([b, s]) => `<div class="kpi"><b>${b}</b><span>${s}</span></div>`).join('');
    save();
  }
  async function ad() {
    const cv = $('adCv'); if (!cv) return; cv.width = 1200; cv.height = 628; const g = cv.getContext('2d'); const im = await load(dish(/Wagyu/i).image);
    try { await document.fonts.load('700 40px Cinzel'); } catch (e) {}
    g.fillStyle = DARK; g.fillRect(0, 0, 1200, 628); cover(g, im, 480, 0, 720, 628); const gr = g.createLinearGradient(380, 0, 900, 0); gr.addColorStop(0, DARK); gr.addColorStop(1, 'rgba(19,7,6,0)'); g.fillStyle = gr; g.fillRect(380, 0, 520, 628);
    sparks(g, 30, 8, 700, 628, .6); g.font = '700 28px Cinzel, serif'; g.fillStyle = '#fff'; g.letterSpacing = '8px'; g.fillText('MAGMA', 56, 70); g.letterSpacing = '0px';
    text(g, t('ONA LA CARN ENAMORA', 'DONDE LA CARNE ENAMORA').replace('ONA', 'ON'), 56, 150, { size: 22, color: GOLD, spacing: 5, weight: 700, maxW: 500 });
    serif(g, t('Wagyu A5 a la brasa d\'alzina', 'Wagyu A5 a la brasa de encina'), 56, 250, { size: 62, color: '#fff', maxW: 560, lh: 1.08 });
    text(g, t('Primera visita? Postres de cortesia.', '¿Primera vez? Postre de cortesía.'), 56, 450, { size: 30, color: CREAM, weight: 500, maxW: 520 });
    pill(g, t('Reserva ara', 'Reserva ya'), 56, 500, EMBER, '#fff', 30);
  }
  document.addEventListener('input', e => {
    const m = { cMeta: 'meta', cGoog: 'goog', cCpcM: 'cpcM', cCpcG: 'cpcG', cConv: 'conv', cTicket: 'ticket' }[e.target.id]; if (!m) return;
    C[m] = +e.target.value || 0; calc();
  });
  document.addEventListener('click', e => { if (e.target.closest('#adDl')) dl($('adCv'), 'magma-anunci.png'); });

  /* ================= Integració web ================= */
  function renderWeb() {
    const base = LANG === 'es' ? 'es/index.html' : 'index.html';
    $('v-web').innerHTML = `<p class="muted"><span class="ca">Els canvis ja són a la web pública (català i castellà). Prova'ls aquí o a la web.</span><span class="es">Los cambios ya están en la web pública (catalán y castellano). Pruébalos aquí o en la web.</span></p>
      <div class="staff-cards">${[['🔗', t('Icones de xarxes socials', 'Iconos de redes sociales'), t('Peu de pàgina i bloc «Segueix-nos» (Instagram, TikTok, Facebook, Google Maps, WhatsApp). Són enllaços de demostració, no comptes reals.', 'Pie de página y bloque «Síguenos» (Instagram, TikTok, Facebook, Google Maps, WhatsApp). Son enlaces de demostración, no cuentas reales.'), base + '#xarxes'],
        ['🎁', t('Novetats i promocions', 'Novedades y promociones'), t('Targetes animades amb el menú FOC, la promoció de nous clients i la novetat de la setmana.', 'Tarjetas animadas con el menú FOC, la promoción de nuevos clientes y la novedad de la semana.'), base + '#novetats'],
        ['🖼️', t('Banner publicitari', 'Banner publicitario'), t('Banner dissenyat pel grup sota el hero, amb la foto del wagyu i botó de reserva.', 'Banner diseñado por el grupo bajo el hero, con la foto del wagyu y botón de reserva.'), base + '#banner'],
        ['📅', t('Accés directe a reserves', 'Acceso directo a reservas'), t('Botó «Reserva» al banner, a cada promoció i al menú, que porta al formulari de reserves.', 'Botón «Reserva» en el banner, en cada promoción y en el menú, que lleva al formulario de reservas.'), base + '#reserves']]
        .map(([ic, n, d, h]) => `<div class="panel"><div style="font-size:1.8rem">${ic}</div><h3 style="margin:.2em 0">${n}</h3><p class="small muted">${d}</p><a class="b sm pri" href="${h}">${t('Veure-ho', 'Verlo')} →</a></div>`).join('')}</div>
      <div class="panel" style="margin-top:14px;padding:8px"><iframe src="${base}#banner" title="web" style="width:100%;height:560px;border:0;border-radius:10px;background:#130706"></iframe></div>`;
  }

  /* ================= Navegació ================= */
  const R = { est: renderEst, comp: renderComp, cli: renderCli, post: renderPost, cal: renderCal, rep: renderRep, camp: renderCamp, web: renderWeb };
  const done = {};
  function go(tab) {
    document.querySelectorAll('#tabs button').forEach(x => x.setAttribute('aria-pressed', x.dataset.tab === tab));
    Object.keys(R).forEach(k => { $('v-' + k).hidden = k !== tab; });
    if (!done[tab]) { R[tab](); done[tab] = true; }
  }
  $('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { location.hash = b.dataset.tab; } });
  go(R[location.hash.slice(1)] ? location.hash.slice(1) : 'est');
  addEventListener('hashchange', () => { if (R[location.hash.slice(1)]) go(location.hash.slice(1)); });
})();
