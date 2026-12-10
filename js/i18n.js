/* Idioma CA/ES para les pàgines de l'Entrega 6.
   - Text estàtic:  <span class="ca">…</span><span class="es">…</span>
   - Placeholders:  data-ph-ca / data-ph-es
   - JavaScript:    t('català', 'castellano') */
(function () {
  const root = document.documentElement;
  let lang = null;
  try { lang = localStorage.getItem('magma-lang'); } catch (e) {}
  if (lang !== 'ca' && lang !== 'es') lang = (navigator.language || 'ca').toLowerCase().startsWith('es') ? 'es' : 'ca';
  root.dataset.lang = lang;
  root.lang = lang;
  window.LANG = lang;
  window.t = (ca, es) => (lang === 'es' ? es : ca);
  window.locale = lang === 'es' ? 'es-ES' : 'ca-ES';

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-ph-ca]').forEach(el => {
      el.placeholder = el.getAttribute(lang === 'es' ? 'data-ph-es' : 'data-ph-ca');
    });
    document.querySelectorAll('[data-title-ca]').forEach(el => {
      el.title = el.getAttribute(lang === 'es' ? 'data-title-es' : 'data-title-ca');
    });
    const btn = document.getElementById('langBtn');
    if (btn) {
      btn.textContent = lang === 'es' ? 'CA' : 'ES';
      btn.addEventListener('click', () => {
        try { localStorage.setItem('magma-lang', lang === 'es' ? 'ca' : 'es'); } catch (e) {}
        location.reload();
      });
    }
  });
})();
