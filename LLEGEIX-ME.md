# MAGMA · Web del restaurant

Web estàtica (HTML + CSS + JS). No cal instal·lar res.

## Veure-la en local
Obre `index.html` amb doble clic.

## Pàgines
- `index.html` portada, restaurant, informació, mapa i reserves
- `carta.html` carta digital amb filtres i al·lèrgens
- `qr.html` suport de taula amb QR imprimible
- `memoria.html` respostes i documentació de les 5 parts

## Presentació del restaurant i sistemes digitals (TPV, reserves, personal)
- `presentacio.html` presentació (20 diapositives, fletxes ← →, F pantalla completa, O índex, botó PDF per exportar)
- `tpv.html` TPV: sala, cuina (KDS), cobrament i tancament de caixa
- `gestio-reserves.html` gestor de reserves (rep les sol·licituds del formulari de la web)
- `personal.html` quadrant, fitxatge, equip i costos
- `almacen.html` magatzem digital (activitat 7): zones, 34 productes, 5 proveïdors, lots FEFO, simulacions
  - pestanya **Compres**: inclou un catàleg **Makro simulat** (`js/makro-catalog.js`, 536 articles en 24 categories, preus i formats fictius) a més dels 5 proveïdors. Lògica a `js/compres.js`: portal simulat de comandes a proveïdors (catàleg amb fotos, carret, suggeriment de reposició, estats de la comanda, albarà amb control de temperatura, recepció amb lots FEFO, factura i pagament simulat)
- `marketing.html` màrqueting digital (fase 8): competència, client objectiu, 6 publicacions en PNG, calendari, reputació, campanya de 150 € i integració web
- `restaurant3d.html` visita virtual en 3D tipus Street View (sala, cuina oberta, brasa, vitrines i caixa); usa Three.js des d'un CDN (cal connexió)
- `documentacio.html` respostes i evidències de les activitats 6 i 7 (català i castellà)
Les dades de la demo es desen al navegador; el botó «Reinicia demo» torna a l'estat inicial. Pagaments simulats i dades fictícies.

## Menú ☰ i efectes visuals
El botó ☰ (a totes les pàgines) obre un menú amb totes les zones. `js/extras.js` + `css/fx.css` afegeixen el fons animat (graella neó i partícules) i animacions d'entrada; es poden apagar des del mateix menú («Efectes»). El catàleg Makro simulat té més de 1.000 articles (`js/makro-catalog.js` + `js/makro-extra.js`) i permet afegir articles lliures.

## Logo
`assets/logo.png` és el logo sense fons (només grifons i nom MAGMA); `assets/logo.jpg` es manté com a original i per a icona.

## Idiomes
Català (arrel) i castellà (carpeta `es/`), amb botó CA/ES a la capçalera.
Els textos castellans dels plats són a `js/menu-data.es.js` (preus i al·lèrgens només a `menu-data.js`).

## Canviar la carta
Edita `js/menu-data.js` (preus, plats, al·lèrgens). Per retirar un plat: `"available": false`.
Per posar una foto pròpia: `"image": "assets/foto.jpg"`.

## Publicar-la gratis (per al QR)
1. **Netlify Drop**: entra a app.netlify.com/drop i arrossega la carpeta `web`. Et dona un enllaç públic.
2. Enganxa l'enllaç de `carta.html` a `qr.html` i imprimeix el suport.
3. Escaneja el QR amb el mòbil per comprovar-ho.

## Reserves reals
El formulari és una demostració (desa al navegador i envia per WhatsApp/correu).
Per rebre-les automàticament, connecta'l a Formspree o utilitza un motor de reserves.
Canvia el número i el correu a `js/reserva.js` (són fictícis).

## Crèdits de les fotos de producte (Compres)
Fotos amb llicència CC0 / domini públic obtingudes via Openverse, a `assets/products/` i `assets/makro/` (autors i enllaços a `credits.json`). Alguns productes no tenen foto i mostren una icona.

## Crèdits de la visita 3D
Models 3D, textures PBR i HDRI de Poly Haven (polyhaven.com), llicència CC0. Carpeta `assets/pbr/` (~120 MB). Motor: Three.js.
