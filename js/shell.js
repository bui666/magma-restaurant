/* Capçalera comuna, finestres modals i avisos de les aplicacions de l'Entrega 6 */
(function () {
  const page = document.body.dataset.page || '';
  const link = (id, href, ca, es) =>
    `<a href="${href}"${page === id ? ' aria-current="page"' : ''}><span class="ca">${ca}</span><span class="es">${es}</span></a>`;

  const bar = document.createElement('header');
  bar.className = 'appbar';
  bar.innerHTML = `
    <div class="in">
      <a class="brand" href="index.html" aria-label="MAGMA"><span class="brand-mark">M</span>MAGMA</a>
      <nav class="modnav" aria-label="Mòduls">
        ${link('deck', 'presentacio.html', '🎬 Presentació', '🎬 Presentación')}
        ${link('tpv', 'tpv.html', '🧾 TPV', '🧾 TPV')}
        ${link('reserves', 'gestio-reserves.html', '📅 Reserves', '📅 Reservas')}
        ${link('personal', 'personal.html', '👥 Personal', '👥 Personal')}
        ${link('magatzem', 'almacen.html', '📦 Magatzem', '📦 Almacén')}
        ${link('3d', 'restaurant3d.html', '🏛️ Local 3D', '🏛️ Local 3D')}
        ${link('docs', 'documentacio.html', '📚 Documentació', '📚 Documentación')}
        ${link('web', 'index.html', '🌐 Web', '🌐 Web')}
      </nav>
      <div class="tools">
        <span class="clock" id="appClock"></span>
        <button class="b sm no-print" id="resetDemo" data-title-ca="Torna a les dades d'exemple" data-title-es="Vuelve a los datos de ejemplo">↺ <span class="ca">Reinicia demo</span><span class="es">Reiniciar demo</span></button>
        <a class="icon-btn lang" id="langBtn" href="#" aria-label="Canvia d'idioma / Cambia de idioma">ES</a>
        <button class="icon-btn" id="themeBtn" aria-label="Tema">☀️</button>
      </div>
    </div>`;
  document.body.prepend(bar);

  const tick = () => {
    const d = new Date();
    document.getElementById('appClock').textContent =
      d.toLocaleDateString(window.locale, { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' +
      d.toLocaleTimeString(window.locale, { hour: '2-digit', minute: '2-digit' });
  };
  tick(); setInterval(tick, 20000);

  /* Avisos */
  const toastEl = document.createElement('div');
  toastEl.className = 'toast'; toastEl.setAttribute('role', 'status');
  document.body.append(toastEl);
  let tt;
  window.toast = msg => { toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('show'), 2600); };

  /* Modal genèric */
  const bg = document.createElement('div');
  bg.className = 'modal-bg';
  bg.innerHTML = '<div class="modal" role="dialog" aria-modal="true"></div>';
  document.body.append(bg);
  const box = bg.firstElementChild;
  window.showModal = html => { box.innerHTML = html; bg.classList.add('open'); return box; };
  window.closeModal = () => bg.classList.remove('open');
  bg.addEventListener('mousedown', e => { if (e.target === bg) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  document.getElementById('resetDemo').addEventListener('click', () => {
    if (confirm(t('Tornar a les dades d\'exemple? Es perdran els canvis fets.', '¿Volver a los datos de ejemplo? Se perderán los cambios hechos.'))) {
      MS.reset(); toast(t('Demo reiniciada', 'Demo reiniciada'));
    }
  });

  window.esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
})();
