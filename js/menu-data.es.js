/* Traducción al castellano de la carta. Se carga DESPUÉS de menu-data.js.
   Los precios, alérgenos y disponibilidad se siguen editando solo en menu-data.js. */
(function () {
  const A = {
    gluten: "Gluten", crustacis: "Crustáceos", ous: "Huevos", peix: "Pescado", cacauets: "Cacahuetes",
    soja: "Soja", lactis: "Leche y lácteos", fruitsec: "Frutos secos", api: "Apio", mostassa: "Mostaza",
    sesam: "Sésamo", sulfits: "Sulfitos", tramussos: "Altramuces", molluscs: "Moluscos"
  };
  for (const k in A) ALLERGENS[k].name = A[k];

  const C = { entrants: "Entrantes", carns: "Carnes exclusivas", peixos: "Del mar", postres: "Postres" };
  CATEGORIES.forEach(c => c.name = C[c.id]);

  Object.assign(TAG_LABELS, { madurat: "Maduración propia", premium: "Pieza exclusiva" });

  const D = {
    1: ["Pulpo a la brasa con parmentier ahumado", "Pulpo cocido y marcado a la brasa sobre crema de patata, aceite de pimentón ahumado y sal en escamas.", "Pulpo, patata, mantequilla, leche, pimentón ahumado, aceite de oliva, sal"],
    2: ["Angus holandés madurado 21 días", "Entrecot (300 g) de ternera Angus de Holanda, sellado a fuego vivo y terminado con mantequilla de ceniza y hierbas.", "Ternera Angus, mantequilla, tomillo, romero, ajo, sal en escamas", "Maduración propia en nuestras vitrinas"],
    3: ["Rubia gallega madurada 45 días", "Chuletón de rubia gallega (700 g con hueso) a la brasa de encina, cortado en la mesa con sal ahumada y pimienta de Sichuan.", "Ternera rubia gallega, sal ahumada, pimienta de Sichuan, aceite de oliva", "Para 2 personas. Precio total de la pieza."],
    4: ["Wagyu japonés A5", "La pieza legendaria: 150 g de wagyu A5 con marmoleado perfecto, a la piedra caliente con wasabi fresco y sal de soja negra.", "Wagyu japonés A5, wasabi fresco, sal de soja negra, escamas de oro comestible", "Pieza limitada. Consulta disponibilidad."],
    5: ["Presa ibérica de bellota con miel de trufa", "Presa de cerdo ibérico de bellota, rosada por dentro y caramelizada por fuera, con miel de trufa y láminas de trufa negra.", "Presa de cerdo ibérico de bellota, miel, trufa negra, sal, aceite de oliva"],
    6: ["Lubina salvaje a la brasa con coliflor ahumada", "Lomo de lubina de palangre con piel crujiente, crema de coliflor ahumada y aceite de azafrán.", "Lubina salvaje, coliflor, leche, azafrán, aceite de oliva"],
    7: ["Pastel de chocolate, corazón de cereza y pimienta rosa", "Pastel de chocolate negro 70 % por capas, con corazón de cereza ácida y pimienta rosa.", "Chocolate negro, mantequilla, huevo, harina de trigo, azúcar, cereza, pimienta rosa", "Puede contener trazas de frutos secos"],
    8: ["Tarta de queso quemada a la brasa", "Tarta de queso cremosa con la parte superior socarrada a la brasa y confitura de higos.", "Queso crema, nata, huevo, azúcar, higos"],
    9: ["Coulant de chocolate con corazón de dulce de leche", "Coulant caliente que se abre en un corazón de dulce de leche, con helado de dulce de leche y pimienta de Sichuan.", "Chocolate negro, mantequilla, huevo, azúcar, harina de trigo, leche, pimienta de Sichuan", "Puede contener trazas de frutos secos"],
    10: ["Tiramisú «Brasa»", "El clásico con café de la casa, mascarpone suave y galleta socarrada a la brasa.", "Mascarpone, huevo, azúcar, café, galleta de trigo, cacao"]
  };
  DISHES.forEach(d => {
    const t = D[d.id]; if (!t) return;
    d.name = t[0]; d.desc = t[1]; d.ingredients = t[2];
    if (t[3]) d.note = t[3];
  });
})();
