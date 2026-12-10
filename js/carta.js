/* Renderitza la carta a partir de menu-data.js amb filtres */
(function () {
  const $ = id => document.getElementById(id);
  const fmt = n => n.toFixed(2).replace('.', ',') + ' €';
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const es = document.documentElement.lang === 'es';
  const T = es
    ? { all: 'Toda la carta', plat: 'plato', plats: 'platos', none: 'Ningún alérgeno declarado', ingr: 'Ingredientes', warn: '⚠️ Contiene un alérgeno que quieres evitar', empty: 'Ningún plato coincide con los filtros. Prueba a quitar alguno.', alt: 'Ilustración de ' }
    : { all: 'Tota la carta', plat: 'plat', plats: 'plats', none: 'Cap al·lergen declarat', ingr: 'Ingredients', warn: '⚠️ Conté un al·lèrgen que vols evitar', empty: 'Cap plat coincideix amb els filtres. Prova de treure\'n algun.', alt: 'Il·lustració de ' };
  const state = { cat: 'all', q: '', diet: '', avoid: new Set() };

  // Pestanyes
  const tabs = $('tabs');
  tabs.innerHTML = [{ id: 'all', name: T.all }, ...CATEGORIES]
    .map(c => `<button class="tab" data-cat="${c.id}" aria-pressed="${c.id === 'all'}">${c.name}</button>`).join('');
  tabs.addEventListener('click', e => {
    const b = e.target.closest('.tab'); if (!b) return;
    state.cat = b.dataset.cat;
    tabs.querySelectorAll('.tab').forEach(t => t.setAttribute('aria-pressed', t === b));
    render();
  });

  // Al·lèrgens
  $('algGrid').innerHTML = Object.entries(ALLERGENS)
    .map(([k, a]) => `<label><input type="checkbox" value="${k}"> ${a.icon} ${a.name}</label>`).join('');
  $('algGrid').addEventListener('change', e => {
    e.target.checked ? state.avoid.add(e.target.value) : state.avoid.delete(e.target.value);
    $('algCount').textContent = state.avoid.size;
    render();
  });
  $('legend').innerHTML = Object.values(ALLERGENS).map(a => `<span>${a.icon} ${a.name}</span>`).join('');

  $('q').addEventListener('input', e => { state.q = e.target.value.toLowerCase().trim(); render(); });
  $('diet').addEventListener('change', e => { state.diet = e.target.value; render(); });

  function matches(d) {
    if (d.available === false) return false;
    if (state.cat !== 'all' && d.cat !== state.cat) return false;
    if (state.q && !(d.name + ' ' + d.desc + ' ' + d.ingredients).toLowerCase().includes(state.q)) return false;
    if (state.diet) {
      // Un plat vegà també és vegetarià
      const t = d.tags.includes('vega') && state.diet === 'veg' ? true : d.tags.includes(state.diet);
      if (!t) return false;
    }
    return true;
  }

  function card(d) {
    const unsafe = d.allergens.some(a => state.avoid.has(a));
    const img = d.image
      ? `<img src="${es ? '../' : ''}${esc(d.image)}" alt="${esc(d.name)}" loading="lazy">`
      : `<span role="img" aria-label="${T.alt}${esc(d.name)}">${d.emoji}</span>`;
    const alg = d.allergens.length
      ? d.allergens.map(a => `<span class="badge alg" title="${ALLERGENS[a].name}">${ALLERGENS[a].icon} ${ALLERGENS[a].name}</span>`).join('')
      : `<span class="badge">${T.none}</span>`;
    const tags = d.tags.map(t => `<span class="badge tag">${TAG_LABELS[t]}</span>`).join('');
    return `<article class="dish${unsafe ? ' unsafe' : ''}">
      <div class="dish-img">${img}</div>
      <div class="dish-body">
        <div class="dish-top"><h3>${esc(d.name)}</h3><span class="price">${fmt(d.price)}</span></div>
        <p>${esc(d.desc)}</p>
        <p class="ingr"><b>${T.ingr}:</b> ${esc(d.ingredients)}</p>
        ${d.note ? `<p class="note">ℹ️ ${esc(d.note)}</p>` : ''}
        ${unsafe ? `<p class="warn">${T.warn}</p>` : ''}
        <div class="badges">${alg}${tags}</div>
      </div></article>`;
  }

  function render() {
    const list = DISHES.filter(matches);
    const out = $('plats');
    if (!list.length) { out.innerHTML = `<p class="empty">${T.empty}</p>`; return; }
    out.innerHTML = CATEGORIES.map(c => {
      const items = list.filter(d => d.cat === c.id);
      return items.length
        ? `<h2 class="cat-title" id="c-${c.id}">${c.name}<small class="note">${items.length} ${items.length === 1 ? T.plat : T.plats}</small></h2><div class="dishes">${items.map(card).join('')}</div>`
        : '';
    }).join('');
  }
  render();
})();
