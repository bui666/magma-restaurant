/* Dades de la carta de MAGMA (10 elaboracions).
   Per canviar un preu o retirar un plat NOMÉS cal editar aquest fitxer:
   - preu: canvia "price"
   - retirar plat: posa "available": false (o esborra l'objecte)
   - foto pròpia: canvia "image" per "assets/nom-foto.jpg" */
window.ALLERGENS = {
  gluten:   { name: "Gluten",         icon: "🌾" },
  crustacis:{ name: "Crustacis",      icon: "🦐" },
  ous:      { name: "Ous",            icon: "🥚" },
  peix:     { name: "Peix",           icon: "🐟" },
  cacauets: { name: "Cacauets",       icon: "🥜" },
  soja:     { name: "Soja",           icon: "🫘" },
  lactis:   { name: "Llet i lactis",  icon: "🥛" },
  fruitsec: { name: "Fruits secs",    icon: "🌰" },
  api:      { name: "Api",            icon: "🥬" },
  mostassa: { name: "Mostassa",       icon: "🟡" },
  sesam:    { name: "Sèsam",          icon: "⚪" },
  sulfits:  { name: "Sulfits",        icon: "🍷" },
  tramussos:{ name: "Tramussos",      icon: "🌼" },
  molluscs: { name: "Mol·luscs",      icon: "🐚" }
};

window.CATEGORIES = [
  { id: "entrants", name: "Entrants" },
  { id: "carns",    name: "Carns exclusives" },
  { id: "peixos",   name: "Del mar" },
  { id: "postres",  name: "Postres" }
];

window.DISHES = [
  { id: 1, cat: "entrants", name: "Pop a la brasa amb parmentier fumat",
    desc: "Pop bullit i marcat a la brasa sobre crema de patata, oli de pebre fumat i sal en escates.",
    ingredients: "Pop, patata, mantega, llet, pebre fumat, oli d'oliva, sal",
    price: 18.50, allergens: ["molluscs", "lactis"], emoji: "🐙", image: "assets/dishes/pop.jpg", tags: [] },

  { id: 2, cat: "carns", name: "Angus holandès madurat 21 dies",
    desc: "Entrecot (300 g) de vedella Angus d'Holanda, marcat a foc viu i acabat amb mantega de cendra i herbes.",
    ingredients: "Vedella Angus, mantega, farigola, romaní, all, sal en escates",
    price: 29.50, allergens: ["lactis"], emoji: "🥩", image: "assets/dishes/angus.jpg", tags: ["madurat", "premium"],
    note: "Maduració pròpia a les nostres vitrines" },
  { id: 3, cat: "carns", name: "Rubia gallega madurada 45 dies",
    desc: "Xuletó de rubia gallega (700 g amb os) a la brasa d'alzina, tallat a taula amb sal de fum i pebre de Sichuan.",
    ingredients: "Vedella rubia gallega, sal fumada, pebre de Sichuan, oli d'oliva",
    price: 62.00, allergens: [], emoji: "🍖", image: "assets/dishes/rubia.jpg", tags: ["madurat", "premium"],
    note: "Per a 2 persones. Preu total de la peça." },
  { id: 4, cat: "carns", name: "Wagyu japonès A5",
    desc: "La llegendària peça: 150 g de wagyu A5 amb marbratge perfecte, a la pedra calenta amb wasabi fresc i sal de soja negra.",
    ingredients: "Wagyu japonès A5, wasabi fresc, sal de soja negra, escates d'or comestible",
    price: 74.00, allergens: ["soja"], emoji: "✨", image: "assets/dishes/wagyu.jpg", tags: ["premium"],
    note: "Peça limitada. Consulta disponibilitat." },
  { id: 5, cat: "carns", name: "Presa ibèrica de gla amb mel de tòfona",
    desc: "Presa de porc ibèric de gla, rosada per dins i caramel·litzada per fora, amb mel de tòfona i làmines de tòfona negra.",
    ingredients: "Presa de porc ibèric de gla, mel, tòfona negra, sal, oli d'oliva",
    price: 24.50, allergens: [], emoji: "🍽️", image: "assets/dishes/presa.jpg", tags: ["premium"] },

  { id: 6, cat: "peixos", name: "Llobarro salvatge a la brasa amb coliflor fumada",
    desc: "Llom de llobarro de palangre amb pell cruixent, crema de coliflor fumada i oli de safrà.",
    ingredients: "Llobarro salvatge, coliflor, llet, safrà, oli d'oliva",
    price: 23.00, allergens: ["peix", "lactis"], emoji: "🐟", image: "assets/dishes/llobarro.jpg", tags: [] },

  { id: 7, cat: "postres", name: "Pastís de xocolata, cor de cirera i pebre rosa",
    desc: "Pastís de xocolata negra 70 % per capes, amb cor de cirera àcida i pebre rosa.",
    ingredients: "Xocolata negra, mantega, ou, farina de blat, sucre, cirera, pebre rosa",
    price: 7.50, allergens: ["gluten", "ous", "lactis"], emoji: "🍰", image: "assets/dishes/pastis-xocolata.jpg", tags: [],
    note: "Pot contenir traces de fruits secs" },
  { id: 8, cat: "postres", name: "Tarta de formatge cremada a la brasa",
    desc: "Tarta de formatge cremosa amb el cim socarrat a la brasa i confitura de figues.",
    ingredients: "Formatge crema, nata, ou, sucre, figues",
    price: 7.50, allergens: ["ous", "lactis"], emoji: "🧀", image: "assets/dishes/tarta-formatge.jpg", tags: [] },
  { id: 9, cat: "postres", name: "Coulant de xocolata amb cor de dolç de llet",
    desc: "Coulant calent que s'obre en un cor de dolç de llet, amb gelat de dolç de llet i pebre de Sichuan.",
    ingredients: "Xocolata negra, mantega, ou, sucre, farina de blat, llet, pebre de Sichuan",
    price: 8.00, allergens: ["gluten", "ous", "lactis"], emoji: "🍫", image: "assets/dishes/coulant.jpg", tags: [],
    note: "Pot contenir traces de fruits secs" },
  { id: 10, cat: "postres", name: "Tiramisú «Brasa»",
    desc: "El clàssic amb cafè de la casa, mascarpone suau i galeta socarrada a la brasa.",
    ingredients: "Mascarpone, ou, sucre, cafè, galeta de blat, cacau",
    price: 7.50, allergens: ["gluten", "ous", "lactis"], emoji: "☕", image: "assets/dishes/tiramisu.jpg", tags: [] }
];

window.TAG_LABELS = {
  madurat: "Maduració pròpia", premium: "Peça exclusiva"
};
