/* Visita virtual 3D de MAGMA (Three.js). Navegació tipus Street View: clica les fletxes del terra per avançar,
   arrossega per girar el cap i entra a la sala, la cuina oberta, la brasa, les vitrines i la caixa.
   L'estat de les taules ve de MS (TPV i gestor de reserves). */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

const $ = id => document.getElementById(id);
const MS = window.MS, tt = window.t;
const W = 20, D = 12, H = 3.4, EYE = 1.65;
const mapX = x => -9 + x / 100 * 17, mapZ = y => -3.2 + y / 100 * 9.6;
const COL = { free: 0x2fb36b, reserved: 0xe0a82e, busy: 0xd8442f, bill: 0x8a5ad8 };

/* ---------- Zones (nodes del recorregut) ---------- */
const NODES = {
  street: { x: 0, z: 12, look: [0, 2.7, 6], n: ['Carrer del Foc', 'Calle del Foc'], d: ['La façana de MAGMA. Fes clic a la fletxa del terra per anar cap a la porta.', 'La fachada de MAGMA. Haz clic en la flecha del suelo para ir hacia la puerta.'] },
  door: { x: 0, z: 5.5, look: [0, 1.5, -2], n: ['Entrada', 'Entrada'], d: ['Entrem al restaurant: càlid, fosc i amb la brasa al fons.', 'Entramos al restaurante: cálido, oscuro y con la brasa al fondo.'] },
  hall: { x: -1.8, z: 4.4, look: [1, 1.6, -5], n: ['Rebedor de la sala', 'Recibidor de la sala'], d: ['Des d\'aquí es veu tota la sala i, al fons, la cuina oberta.', 'Desde aquí se ve toda la sala y, al fondo, la cocina abierta.'] },
  salaL: { x: -5.7, z: 0.9, look: [-9.9, 2.2, 0], n: ['Sala · zona esquerra', 'Sala · zona izquierda'], d: ['Taules de 2 i de 4 comensals i la paret amb el logotip.', 'Mesas de 2 y de 4 comensales y la pared con el logotipo.'] },
  salaC: { x: -1.8, z: 0.9, look: [-1.4, 1.5, -5], n: ['Sala · zona central', 'Sala · zona central'], d: ['El cor de la sala, amb vista directa al passe de la cuina.', 'El corazón de la sala, con vista directa al pase de la cocina.'] },
  salaR: { x: 2.2, z: 1.2, look: [9.4, 1.3, 0], n: ['Sala · taules grans', 'Sala · mesas grandes'], d: ['Taules de 6 i de 8 persones per a grups i celebracions.', 'Mesas de 6 y de 8 personas para grupos y celebraciones.'] },
  vitr: { x: 7.4, z: 0.4, look: [9.4, 1.2, 0.2], n: ['Vitrines de maduració', 'Vitrinas de maduración'], d: ['Maduram la carn a la vista: Angus, rubia gallega i wagyu, fins a 45 dies.', 'Maduramos la carne a la vista: Angus, rubia gallega y wagyu, hasta 45 días.'] },
  caixa: { x: 4.8, z: 4.7, look: [7.2, 1.0, 5.0], n: ['Caixa i TPV', 'Caja y TPV'], d: ['La caixa amb el TPV, per cobrar, dividir comptes i imprimir tiquets.', 'La caja con el TPV, para cobrar, dividir cuentas e imprimir tiques.'] },
  cuina: { x: -1.35, z: -3.3, look: [1.2, 1.0, -6.8], n: ['Cuina oberta · passe', 'Cocina abierta · pase'], d: ['El passe: la comanda arriba aquí des del TPV i la cuina la veu al moment.', 'El pase: la comanda llega aquí desde el TPV y la cocina la ve al instante.'] },
  brasa: { x: -1.35, z: -5.4, look: [1.2, 0.9, -6.8], n: ['La brasa', 'La brasa'], d: ['Carbó d\'alzina i foc viu: el cor de MAGMA. Aquí es fan totes les carns.', 'Carbón de encina y fuego vivo: el corazón de MAGMA. Aquí se hacen todas las carnes.'] },
  prep: { x: -4.2, z: -5.4, look: [-6.4, 1.0, -6.9], n: ['Cuina · preparació', 'Cocina · preparación'], d: ['Zona de preparació i emplatat: els postres i el peix.', 'Zona de preparación y emplatado: los postres y el pescado.'] }
};
const EDGES = [['street', 'door'], ['door', 'hall'], ['hall', 'salaC'], ['hall', 'caixa', [[-0.5, 5.3], [3.0, 5.3]]], ['hall', 'salaL', [[-5.7, 4.6]]], ['salaL', 'salaC'], ['salaC', 'salaR'], ['salaR', 'caixa', [[3.4, 2.4], [4.9, 3.4]]], ['salaR', 'vitr', [[3.4, 2.2], [6.3, 2.0]]], ['salaC', 'cuina'], ['cuina', 'brasa'], ['brasa', 'prep']];
const TOUR = ['street', 'door', 'hall', 'salaL', 'salaC', 'cuina', 'brasa', 'prep', 'brasa', 'cuina', 'salaC', 'salaR', 'vitr', 'caixa', 'hall', 'door', 'street'];

const nodeId = Object.keys(NODES);
const adj = {}; nodeId.forEach(k => { adj[k] = []; });
EDGES.forEach(([a, b, via]) => {
  adj[a].push({ to: b, via: (via || []).map(p => new THREE.Vector3(p[0], EYE, p[1])) });
  adj[b].push({ to: a, via: (via || []).slice().reverse().map(p => new THREE.Vector3(p[0], EYE, p[1])) });
});
const nodePos = k => new THREE.Vector3(NODES[k].x, EYE, NODES[k].z);

try {
  /* ---------- Render ---------- */
  const canvas = $('c3d'), host = $('v3');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.35;
  const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 200);
  camera.rotation.order = 'YXZ';
  const orbit = new OrbitControls(camera, canvas);
  orbit.enableDamping = true; orbit.maxPolarAngle = Math.PI / 2.02; orbit.minDistance = 4; orbit.maxDistance = 42; orbit.enabled = false;
  const rt = new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  let aoPass = null;
  try { const ao = new GTAOPass(scene, camera, innerWidth, innerHeight); ao.updateGtaoMaterial({ radius: 0.35, distanceExponent: 1.4, thickness: 1.2, scale: 1.1, samples: 16 }); ao.blendIntensity = 0.85; const aoRender = ao.render.bind(ao); ao.render = (...args) => { const hid = []; scene.traverse(o => { if (o.isSprite && o.visible) { o.visible = false; hid.push(o); } }); aoRender(...args); hid.forEach(o => { o.visible = true; }); }; aoPass = ao; composer.addPass(ao); } catch (e) { console.warn('GTAO desactivat', e); }
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.22, 0.45, 0.97); composer.addPass(bloom);
  composer.addPass(new OutputPass());

  /* ---------- Models 3D reals i HDRI (Poly Haven, llicència CC0) ---------- */
  const MODEL_IDS = ['potted_plant_01', 'potted_plant_02', 'potted_plant_04', 'calathea_orbifolia_01', 'anthurium_botany_01', 'pachira_aquatica_01', 'modern_arm_chair_01', 'round_wooden_table_02', 'modern_ceiling_lamp_01', 'industrial_wall_sconce', 'wine_bottles_01', 'brass_pan_01', 'brass_pot_01', 'brass_pot_02', 'pot_enamel_01', 'wooden_cutting_board', 'wicker_basket_01', 'CashRegister_01', 'standing_chalkboard_01', 'wall_clock', 'wine_barrel_01', 'brass_goblets', 'wooden_bowl_01', 'wooden_bowl_02', 'jug_01', 'yellow_onion', 'lemon', 'planter_box_01', 'ceramic_vase_01', 'ceramic_vase_02', 'metal_stool_01', 'sweet_potato', 'strawberry_chocolate_cake', 'carrot_cake', 'carved_wooden_plate', 'wooden_spoon'];
  const GLB = {}, gltfLoader = new GLTFLoader(), rgbe = new RGBELoader(), progEl = document.getElementById('loadErr');
  let nLoaded = 0;
  await Promise.all(MODEL_IDS.map(id => gltfLoader.loadAsync(`assets/pbr/models/${id}/${id}_1k.gltf`).then(g => { GLB[id] = g.scene; progEl.textContent = tt('Models carregats: ', 'Modelos cargados: ') + (++nLoaded) + '/' + MODEL_IDS.length; }).catch(e => console.warn('model no carregat', id, e))));
  const hdrIn = await rgbe.loadAsync('assets/pbr/hdri/wooden_lounge_1k.hdr'); hdrIn.mapping = THREE.EquirectangularReflectionMapping;
  const hdrNight = await rgbe.loadAsync('assets/pbr/hdri/cobblestone_street_night_1k.hdr'); hdrNight.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = pmrem.fromEquirectangular(hdrIn).texture;
  /* Col·loca una còpia d'un model, escalada a una alçada (h) o mida màxima (w), amb la base a terra i centrada */
  function inst(id, o = {}) {
    if (!GLB[id]) return null;
    const m = GLB[id].clone(true), parent = o.parent || ROOT;
    let b = new THREE.Box3().setFromObject(m); const sz = b.getSize(new THREE.Vector3());
    const k = o.h ? o.h / sz.y : o.w ? o.w / Math.max(sz.x, sz.z) : (o.s || 1); m.scale.multiplyScalar(k);
    b = new THREE.Box3().setFromObject(m); const c = b.getCenter(new THREE.Vector3()); m.position.set(-c.x, -b.min.y, -c.z);
    const w = new THREE.Group(); w.add(m); w.position.set(o.x || 0, o.y || 0, o.z || 0); w.rotation.y = o.ry || 0; parent.add(w);
    w.traverse(n => { if (n.isMesh) { n.castShadow = o.cast !== false; n.receiveShadow = true; } });
    w.userData.size = new THREE.Box3().setFromObject(m).getSize(new THREE.Vector3()); return w;
  }

  /* ---------- Textures procedurals ---------- */
  const rand = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  function ctex(w, h, draw, rep) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.anisotropy = 8;
    if (rep) tx.repeat.set(rep[0], rep[1]); return tx;
  }
  const woodTex = ctex(512, 512, (g, w, h) => {
    for (let i = 0; i < 8; i++) { const sh = 60 + rand() * 28; g.fillStyle = `rgb(${sh + 30},${sh * 0.62 + 12},${sh * 0.38 + 8})`; g.fillRect(i * 64, 0, 64, h);
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; g.strokeRect(i * 64, 0, 64, h);
      for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(0,0,0,${0.04 + rand() * 0.07})`; g.beginPath(); const y = rand() * h; g.moveTo(i * 64 + 4, y); g.lineTo(i * 64 + 60, y + rand() * 8 - 4); g.stroke(); } }
  }, [5, 3]);
  const brickTex = ctex(256, 256, (g, w, h) => {
    g.fillStyle = '#2a1410'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++) for (let c = -1; c < 4; c++) { const x = c * 64 + (r % 2 ? 32 : 0), y = r * 32; const sh = 70 + rand() * 40; g.fillStyle = `rgb(${sh + 40},${sh * 0.42},${sh * 0.32})`; g.fillRect(x + 2, y + 2, 60, 28); }
  }, [6, 1.6]);
  const stoneTex = ctex(256, 256, (g, w, h) => { g.fillStyle = '#3a3532'; g.fillRect(0, 0, w, h); for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(${rand() > .5 ? 255 : 0},${rand() > .5 ? 255 : 0},${rand() > .5 ? 255 : 0},${rand() * 0.05})`; g.fillRect(rand() * w, rand() * h, 3, 3); } g.strokeStyle = 'rgba(0,0,0,.4)'; g.strokeRect(0, 0, w, h); g.strokeRect(0, h / 2, w, 0); }, [14, 3]);
  const logoTex = new THREE.TextureLoader().load('assets/logo.jpg'); logoTex.colorSpace = THREE.SRGBColorSpace;
  /* Parell (color + relleu) de textures procedurals */
  function ptex(w, h, fn, rep) {
    const k = 2, W2 = w * k, H2 = h * k;
    const mk = () => { const c = document.createElement('canvas'); c.width = W2; c.height = H2; return c; };
    const cc = mk(), hc = mk(), g = cc.getContext('2d'), H = hc.getContext('2d');
    g.scale(k, k); H.scale(k, k); H.fillStyle = '#808080'; H.fillRect(0, 0, w, h); fn(g, H, w, h);
    const src = H.getImageData(0, 0, W2, H2).data;
    const nc = mk(), rc = mk(), ng = nc.getContext('2d'), rg = rc.getContext('2d'), nd = ng.createImageData(W2, H2), rd = rg.createImageData(W2, H2);
    const ht = (x, y) => src[(((y + H2) % H2) * W2 + ((x + W2) % W2)) * 4];
    for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) {
      const dx = (ht(x + 1, y) - ht(x - 1, y)) / 255 * 5, dy = (ht(x, y + 1) - ht(x, y - 1)) / 255 * 5, l = Math.hypot(dx, dy, 1), o = (y * W2 + x) * 4;
      nd.data[o] = (-dx / l * 0.5 + 0.5) * 255; nd.data[o + 1] = (dy / l * 0.5 + 0.5) * 255; nd.data[o + 2] = (1 / l * 0.5 + 0.5) * 255; nd.data[o + 3] = 255;
      const r = 70 + 0.45 * (255 - src[o]); rd.data[o] = rd.data[o + 1] = rd.data[o + 2] = r; rd.data[o + 3] = 255;
    }
    ng.putImageData(nd, 0, 0); rg.putImageData(rd, 0, 0);
    const mkT = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); if (rep) t.repeat.set(rep[0], rep[1]); if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
    return { map: mkT(cc, true), normal: mkT(nc, false), rough: mkT(rc, false) };
  }
  const speck = (g, w, h, n, a, s = 2) => { for (let i = 0; i < n; i++) { const v = rand() > 0.5 ? 255 : 0; g.fillStyle = `rgba(${v},${v},${v},${rand() * a})`; g.fillRect(rand() * w, rand() * h, s, s); } };
  const T = {};
  T.wood = ptex(512, 512, (g, H, w, h) => {
    for (let i = 0; i < 6; i++) {
      const x0 = i * 85, sh = 0.75 + rand() * 0.5, r = 118 * sh, gg = 72 * sh, b = 40 * sh;
      const gr = g.createLinearGradient(x0, 0, x0 + 85, 0); gr.addColorStop(0, `rgb(${r * 1.08},${gg * 1.08},${b * 1.08})`); gr.addColorStop(1, `rgb(${r * 0.9},${gg * 0.9},${b * 0.9})`); g.fillStyle = gr; g.fillRect(x0, 0, 85, h);
      H.fillStyle = '#9a9a9a'; H.fillRect(x0 + 2, 0, 81, h);
      for (let k = 0; k < 70; k++) { const x = x0 + 3 + rand() * 79, a = 0.05 + rand() * 0.16, w2 = 0.5 + rand() * 1.6; g.strokeStyle = `rgba(${rand() > 0.4 ? '30,14,6' : '200,150,100'},${a})`; g.lineWidth = w2; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + rand() * 6 - 3, h * 0.33, x + rand() * 6 - 3, h * 0.66, x + rand() * 4 - 2, h); g.stroke(); H.strokeStyle = `rgba(0,0,0,${a * 0.9})`; H.lineWidth = w2; H.beginPath(); H.moveTo(x, 0); H.lineTo(x + rand() * 4 - 2, h); H.stroke(); }
      if (rand() > 0.35) { const kx = x0 + 15 + rand() * 55, ky = rand() * h; for (let r2 = 12; r2 > 1; r2 -= 3) { g.strokeStyle = `rgba(35,16,6,${0.18 + (12 - r2) * 0.03})`; g.lineWidth = 1.5; g.beginPath(); g.ellipse(kx, ky, r2 * 0.6, r2 * 1.6, 0, 0, 7); g.stroke(); H.strokeStyle = 'rgba(0,0,0,.25)'; H.beginPath(); H.ellipse(kx, ky, r2 * 0.6, r2 * 1.6, 0, 0, 7); H.stroke(); } }
      g.fillStyle = 'rgba(10,4,2,.85)'; g.fillRect(x0, 0, 2.5, h); H.fillStyle = '#202020'; H.fillRect(x0, 0, 3, h);
      const jy = rand() * h; g.fillStyle = 'rgba(10,4,2,.7)'; g.fillRect(x0, jy, 85, 2); H.fillStyle = '#202020'; H.fillRect(x0, jy, 85, 2);
    }
    speck(g, w, h, 900, 0.07);
  }, [4.5, 2.7]);
  T.walnut = ptex(512, 512, (g, H, w, h) => {
    g.fillStyle = '#4a2a18'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 220; k++) { const x = rand() * w, a = 0.05 + rand() * 0.22; g.strokeStyle = `rgba(${rand() > 0.5 ? '20,8,2' : '150,95,55'},${a})`; g.lineWidth = 0.6 + rand() * 2.2; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + rand() * 40 - 20, h * 0.3, x + rand() * 40 - 20, h * 0.7, x + rand() * 30 - 15, h); g.stroke(); H.strokeStyle = `rgba(0,0,0,${a})`; H.lineWidth = 0.8; H.beginPath(); H.moveTo(x, 0); H.lineTo(x + rand() * 20 - 10, h); H.stroke(); }
    speck(g, w, h, 700, 0.06);
  }, [1, 1]);
  T.brick = ptex(512, 512, (g, H, w, h) => {
    g.fillStyle = '#8f857b'; g.fillRect(0, 0, w, h); H.fillStyle = '#303030'; H.fillRect(0, 0, w, h); speck(g, w, h, 1400, 0.25);
    for (let r = 0; r < 16; r++) for (let c = -1; c < 8; c++) {
      const x = c * 64 + (r % 2 ? 32 : 0), y = r * 32, v = rand(); const R = 120 + v * 70, G = 40 + v * 38, B = 28 + v * 26;
      g.fillStyle = `rgb(${R},${G},${B})`; g.fillRect(x + 2, y + 2, 60, 28); H.fillStyle = `rgb(${190 + rand() * 40},${190 + rand() * 40},${190 + rand() * 40})`; H.fillRect(x + 2, y + 2, 60, 28);
      for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(${rand() > 0.5 ? '0,0,0' : '255,200,160'},${rand() * 0.22})`; g.fillRect(x + 2 + rand() * 58, y + 2 + rand() * 26, 1 + rand() * 3, 1 + rand() * 2); }
      if (rand() > 0.82) { g.fillStyle = 'rgba(20,8,4,.35)'; g.fillRect(x + 2 + rand() * 40, y + 2, 16 + rand() * 20, 28); }
    }
  }, [5, 1.4]);
  T.subway = ptex(512, 512, (g, H, w, h) => {
    g.fillStyle = '#9a9a96'; g.fillRect(0, 0, w, h); H.fillStyle = '#202020'; H.fillRect(0, 0, w, h);
    for (let r = 0; r < 16; r++) for (let c = -1; c < 8; c++) {
      const x = c * 64 + (r % 2 ? 32 : 0), y = r * 32, v = 232 + rand() * 18; const gr = g.createLinearGradient(x, y, x + 62, y + 30); gr.addColorStop(0, `rgb(${v + 10},${v + 10},${v + 8})`); gr.addColorStop(1, `rgb(${v - 14},${v - 14},${v - 16})`);
      g.fillStyle = gr; g.fillRect(x + 2, y + 2, 60, 28); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1; g.strokeRect(x + 2.5, y + 2.5, 59, 27);
      H.fillStyle = '#d8d8d8'; H.fillRect(x + 2, y + 2, 60, 28);
    }
    speck(g, w, h, 500, 0.06);
  }, [4.5, 1.2]);
  T.quarry = ptex(512, 512, (g, H, w, h) => {
    g.fillStyle = '#1a1210'; g.fillRect(0, 0, w, h); H.fillStyle = '#202020'; H.fillRect(0, 0, w, h);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const v = rand(); g.fillStyle = `rgb(${88 + v * 40},${46 + v * 24},${34 + v * 18})`; g.fillRect(c * 128 + 3, r * 128 + 3, 122, 122); H.fillStyle = `rgb(${190 + rand() * 30},${190 + rand() * 30},${190 + rand() * 30})`; H.fillRect(c * 128 + 3, r * 128 + 3, 122, 122);
      for (let k = 0; k < 250; k++) { g.fillStyle = `rgba(${rand() > 0.5 ? '0,0,0' : '255,170,120'},${rand() * 0.18})`; g.fillRect(c * 128 + 3 + rand() * 120, r * 128 + 3 + rand() * 120, 2, 2); } }
  }, [12, 1.6]);
  T.steel = ptex(256, 256, (g, H, w, h) => {
    g.fillStyle = '#9ca3a8'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) { const y = rand() * h, a = 0.03 + rand() * 0.1; g.strokeStyle = rand() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; g.lineWidth = 0.5 + rand(); g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + rand() * 2 - 1); g.stroke(); H.strokeStyle = `rgba(0,0,0,${a * 0.8})`; H.beginPath(); H.moveTo(0, y); H.lineTo(w, y); H.stroke(); }
  }, [2, 2]);
  T.cloth = ptex(128, 128, (g, H, w, h) => {
    g.fillStyle = '#efe6d4'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 3) { g.fillStyle = `rgba(120,100,70,${0.07 + rand() * 0.06})`; g.fillRect(i, 0, 1.2, h); g.fillRect(0, i, w, 1.2); H.fillStyle = 'rgba(0,0,0,.35)'; H.fillRect(i, 0, 1.4, h); H.fillRect(0, i, w, 1.4); }
  }, [5, 5]);
  T.plaster = ptex(512, 512, (g, H, w, h) => {
    g.fillStyle = '#35221b'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const x = rand() * w, y = rand() * h, r = 20 + rand() * 80, gr = g.createRadialGradient(x, y, 0, x, y, r); const l = rand() > 0.5; gr.addColorStop(0, l ? 'rgba(255,200,160,.07)' : 'rgba(0,0,0,.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); H.fillStyle = gr; H.fillRect(x - r, y - r, r * 2, r * 2); }
    speck(g, w, h, 3000, 0.12);
  }, [5, 1.8]);
  T.leather = ptex(256, 256, (g, H, w, h) => {
    g.fillStyle = '#3a2216'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { const x = rand() * w, y = rand() * h; g.strokeStyle = `rgba(0,0,0,${0.05 + rand() * 0.1})`; g.lineWidth = 0.7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rand() * 7 - 3.5, y + rand() * 7 - 3.5); g.stroke(); H.strokeStyle = 'rgba(0,0,0,.25)'; H.beginPath(); H.moveTo(x, y); H.lineTo(x + rand() * 7 - 3.5, y + rand() * 7 - 3.5); H.stroke(); }
  }, [2, 2]);
  T.marble = ptex(512, 512, (g, H, w, h) => {
    g.fillStyle = '#26262a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 22; i++) { g.strokeStyle = `rgba(230,230,235,${0.1 + rand() * 0.22})`; g.lineWidth = 0.6 + rand() * 2.4; g.beginPath(); let x = rand() * w, y = rand() * h; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += rand() * 120 - 40; y += rand() * 100 - 50; g.quadraticCurveTo(x + rand() * 60 - 30, y + rand() * 60 - 30, x, y); } g.stroke(); }
    speck(g, w, h, 1200, 0.1);
  }, [1, 1]);
  T.embers = ptex(256, 256, (g, H, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { const x = rand() * w, y = rand() * h, r = 5 + rand() * 18, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,${120 + rand() * 90},30,${0.6 + rand() * 0.4})`); gr.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  }, [1, 1]);
  T.logEnd = ptex(128, 128, (g, H) => { g.fillStyle = '#8a6240'; g.fillRect(0, 0, 128, 128); for (let r = 60; r > 3; r -= 5) { g.strokeStyle = `rgba(60,30,12,${0.25 + rand() * 0.25})`; g.lineWidth = 1.4; g.beginPath(); g.arc(64, 64, r, 0, 7); g.stroke(); } }, [1, 1]);

  const mat = (c, r = 0.7, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  const M = {
    floor: new THREE.MeshStandardMaterial({ map: woodTex, bumpMap: woodTex, bumpScale: 1.2, roughness: 0.42, metalness: 0.05 }),
    brick: new THREE.MeshStandardMaterial({ map: brickTex, bumpMap: brickTex, bumpScale: 2.5, roughness: 0.92 }),
    wall: mat(0x2b1a16, 0.9), dark: mat(0x1a0f0c, 0.8), wood: new THREE.MeshStandardMaterial({ color: 0x7a4a28, roughness: 0.38, metalness: 0.02 }), steel: mat(0xaeb4ba, 0.35, 0.8), black: mat(0x15110f, 0.5, 0.4),
    cloth: mat(0xf1e6d3, 0.9), plate: mat(0xe2ddd3, 0.35), chair: mat(0x3b2418, 0.7), ceil: mat(0x120a08, 0.95),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xcfeaff, roughness: 0.05, transparent: true, opacity: 0.16, depthWrite: false }),
    meat: mat(0x7d1f2a, 0.5), fat: mat(0xf0d9c8, 0.6),
    lampE: new THREE.MeshBasicMaterial({ color: 0xffc27a }), fireE: new THREE.MeshBasicMaterial({ color: 0xff7a1a }), coal: new THREE.MeshBasicMaterial({ color: 0xc13a0a }),
    asphalt: mat(0x16161a, 0.95), side: new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.9 }), stone: mat(0x4a423d, 0.95)
  };
  /* Materials millorats amb textures */
  const std = (t, o = {}) => { const ns = (o.bumpScale || 1) * 0.7, useR = o.rough; delete o.bumpScale; delete o.rough;
    const m = new THREE.MeshStandardMaterial(Object.assign({ map: t.map, normalMap: t.normal, normalScale: new THREE.Vector2(ns, ns) }, o));
    if (useR) { m.roughnessMap = t.rough; m.roughness = 1; } return m; };
  M.floor = std(T.wood, { rough: true, bumpScale: 1.6, metalness: 0.04 });
  M.brick = std(T.brick, { rough: true, bumpScale: 4, roughness: 0.9 });
  M.wall = std(T.plaster, { rough: true, bumpScale: 1.4, roughness: 0.95 });
  M.wood = std(T.walnut, { rough: true, bumpScale: 0.8, metalness: 0.02 });
  M.chair = std(T.leather, { rough: true, bumpScale: 1.2, roughness: 0.5 });
  M.cloth = std(T.cloth, { bumpScale: 0.5, roughness: 0.95, color: 0xcfc6b4 });
  M.steelB = std(T.steel, { bumpScale: 0.4, roughness: 0.28, metalness: 0.92, color: 0xd6dade });
  M.subway = std(T.subway, { bumpScale: 1.2, roughness: 0.3, metalness: 0.0, color: 0xb9b9b4 });
  M.quarry = std(T.quarry, { rough: true, bumpScale: 1.4, roughness: 0.75 });
  M.marble = std(T.marble, { bumpScale: 0.2, roughness: 0.12, metalness: 0.1 });
  M.coalB = new THREE.MeshStandardMaterial({ color: 0x120d0b, roughness: 0.95, emissive: 0xff5a14, emissiveMap: T.embers.map, emissiveIntensity: 2.4 });
  M.logSide = mat(0x5a3a24, 0.9); M.logEnd = new THREE.MeshStandardMaterial({ map: T.logEnd.map, roughness: 0.9 });
  M.ceil = std(T.walnut, { rough: true, bumpScale: 0.6, roughness: 0.6, color: 0x7a6658 });
  /* Textures PBR fotogràfiques (Poly Haven, CC0) */
  const texL = new THREE.TextureLoader(), AN = renderer.capabilities.getMaxAnisotropy();
  function pbr(id, rep, o = {}) {
    const ld = (suf, srgb) => { const t = texL.load(`assets/pbr/tex/${id}_${suf}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = AN; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
    return new THREE.MeshStandardMaterial(Object.assign({ map: ld('diff', true), normalMap: ld('nor', false), roughnessMap: ld('rough', false), roughness: 1 }, o));
  }
  M.floor = pbr('smooth_concrete_floor', [5, 3], { color: 0x948e88, roughness: 0.75 }); M.brick = pbr('brick_wall_003', [5, 1.4], { color: 0xc8b8ae }); M.wall = pbr('grey_plaster', [5, 1.8], { color: 0x77726e });
  M.subway = pbr('long_white_tiles', [5, 1.2], { color: 0xd2d2cd }); M.quarry = pbr('large_floor_tiles_02', [10, 1.4], { color: 0x7a665c });
  M.marbleBlack = pbr('marble016', [3, 1.4], { color: 0xffffff }); M.marble = pbr('marble021', [2, 1], { color: 0xf0eeea }); M.ribbed = pbr('ribbed_concrete_wall', [7, 1.2], { color: 0x9a948e });
  M.ceil = pbr('concrete_wall_004', [4, 2], { color: 0x4e4a47 }); M.steelB = pbr('metal_plate', [2, 2], { metalness: 0.85, color: 0xd0d4d8 }); M.blackSteel = pbr('metal_plate', [2, 2], { metalness: 0.9, color: 0x2c2c30 });
  M.wood = pbr('black_walnut_veneer_01', [1, 1], { color: 0xd8c8b8 });
  M.asphalt = pbr('asphalt_floor', [40, 10]); M.side = pbr('brick_pavement_03', [20, 2]); M.facade = pbr('brick_wall_003', [4, 1.2], { color: 0x8a7a70 });
  M.lampE.color.multiplyScalar(0.95); M.fireE.color.multiplyScalar(1.25); M.coal.color.multiplyScalar(1.4);
  let ROOT = scene;
  const box = (w, h, d, m, x, y, z, cast = true, parent = ROOT) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; };
  const cyl = (rt, rb, h, m, x, y, z, seg = 24, parent = ROOT) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; };
  function label(text, sub, w = 1.8, col = '#f6ece3') {
    const c = document.createElement('canvas'); c.width = 512; c.height = 160; const g = c.getContext('2d');
    g.fillStyle = 'rgba(20,7,6,.78)'; g.beginPath(); g.roundRect(4, 4, 504, 152, 28); g.fill(); g.strokeStyle = '#ff7a1a'; g.lineWidth = 4; g.stroke();
    g.fillStyle = col; g.font = 'bold 66px Cinzel, Georgia, serif'; g.textAlign = 'center'; g.fillText(text, 256, sub ? 82 : 100);
    if (sub) { g.fillStyle = '#cdb4a4'; g.font = '38px Inter, sans-serif'; g.fillText(sub, 256, 132); }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false })); s.scale.set(w, w * 160 / 512, 1); return s;
  }

  /* ---------- Sala (parets de dins) ---------- */
  const plane = (w, h, m, x, y, z, ry = 0, rx = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); o.receiveShadow = true; scene.add(o); return o; };
  plane(W, D + 1.5, M.floor, 0, 0, -0.75, 0, -Math.PI / 2);
  const ceiling = plane(W, D + 1.5, M.ceil, 0, H, -0.75, 0, Math.PI / 2); ceiling.receiveShadow = false;
  plane(W, H, M.brick, 0, H / 2, -D / 2 - 1.5);                       // paret del fons (cuina)
  plane(D + 1.5, H, M.marbleBlack, -W / 2, H / 2, -0.75, Math.PI / 2);          // esquerra
  plane(D + 1.5, H, M.ribbed, W / 2, H / 2, -0.75, -Math.PI / 2);          // dreta
  plane(8.8, H, M.wall, -5.6, H / 2, D / 2, Math.PI); plane(8.8, H, M.wall, 5.6, H / 2, D / 2, Math.PI); plane(2.4, 1.0, M.wall, 0, 2.9, D / 2, Math.PI);
  // Sòcol de fusta i bigues
  box(W, 0.9, 0.06, mat(0x2a2a2e, 0.6), 0, 0.45, -D / 2 - 1.5 + 0.03, false);
  for (let x = -8; x <= 8; x += 4) box(0.25, 0.3, D + 1.5, M.dark, x, H - 0.15, -0.75, false);
  // Logotip a la paret esquerra
  const logoMat = new THREE.MeshBasicMaterial({ map: logoTex });
  plane(3.2, 2.4, logoMat, -W / 2 + 0.03, 2.1, 0, Math.PI / 2);
  box(0.07, 2.6, 3.4, M.wood, -W / 2 + 0.03, 2.1, 0, false);

  /* ---------- Taules (un sol model) i seients moderns ---------- */
  const tables = {};
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, transparent: true, opacity: 0.16, metalness: 0, clearcoat: 1 });
  const bowlG = new THREE.CylinderGeometry(0.038, 0.026, 0.085, 16, 1, true), stemG = new THREE.CylinderGeometry(0.005, 0.005, 0.09, 6), baseG = new THREE.CylinderGeometry(0.03, 0.03, 0.004, 14);
  const tableGroup = new THREE.Group(); scene.add(tableGroup);
  MS.TABLES.forEach(tb => {
    const g = new THREE.Group(); g.position.set(mapX(tb.x), 0, mapZ(tb.y)); tableGroup.add(g);
    const k = tb.seats <= 4 ? 1 : 2, per = Math.ceil(tb.seats / k);
    const probe = inst('round_wooden_table_02', { parent: g, w: 1.1 }); const sz = probe.userData.size, topY = sz.y, R = Math.max(sz.x, sz.z) / 2; g.remove(probe);
    const people = [], tabs = [];
    for (let ti = 0; ti < k; ti++) {
      const cx0 = k === 1 ? 0 : (ti ? R : -R);
      const tab = inst('round_wooden_table_02', { parent: g, w: 1.1, x: cx0 }); tab.traverse(n => { if (n.isMesh) n.userData.tableId = tb.id; }); tabs.push(tab);
      const dir = k === 1 ? 0 : (ti ? Math.PI / 2 : -Math.PI / 2), span = k === 1 ? Math.PI * 2 : Math.min(Math.PI * 0.95, (per - 1) * 0.62);
      for (let j = 0; j < per; j++) {
        const a = k === 1 ? j / per * Math.PI * 2 + 0.4 : dir + (per > 1 ? (j / (per - 1) - 0.5) * span : 0);
        inst('modern_arm_chair_01', { parent: g, h: 0.82, x: cx0 + Math.sin(a) * (R + 0.3), z: Math.cos(a) * (R + 0.3), ry: a + Math.PI });
        const px = cx0 + Math.sin(a) * (R * 0.58), pz = Math.cos(a) * (R * 0.58);
        const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.014, 28), M.plate); pl.position.set(px, topY + 0.007, pz); pl.castShadow = false; g.add(pl);
        const gx = px + 0.17 * Math.cos(a), gz = pz - 0.17 * Math.sin(a);
        const gb = new THREE.Mesh(baseG, glassM); gb.position.set(gx, topY + 0.002, gz); g.add(gb);
        const gs = new THREE.Mesh(stemG, glassM); gs.position.set(gx, topY + 0.05, gz); g.add(gs);
        const gw = new THREE.Mesh(bowlG, glassM); gw.position.set(gx, topY + 0.14, gz); g.add(gw);
      }
      inst(tb.id % 2 ? 'ceramic_vase_02' : 'jug_01', { parent: g, x: cx0, y: topY, h: 0.2, cast: false });
      inst('modern_ceiling_lamp_01', { parent: g, x: cx0, y: H - 1.05, h: 1.05, cast: false });
    }
    const disc = new THREE.Mesh(new THREE.RingGeometry(R + 0.7, R + 0.92, 48), new THREE.MeshBasicMaterial({ color: COL.free, transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.025; if (k === 2) disc.scale.set(2.0, 1, 1); g.add(disc);
    const lab = label('T' + tb.id, tb.seats + ' ' + tt('places', 'plazas'), 1.1); lab.position.set(0, 1.55, 0); g.add(lab);
    tables[tb.id] = { g, top: tabs[0], cloth: null, disc, lab, people, tb };
  });

  /* ---------- Cuina oberta (alta qualitat) ---------- */
  const flames = [], fx = { fire: [], spark: [], steam: [], arms: [] };
  const kz = -D / 2;
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const spr = (color, blend, op = 1) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, blending: blend, transparent: true, depthWrite: false, opacity: op })); scene.add(s); return s; };
  const STEEL = M.steelB, DARK = M.black;
  /* Talls de carn: geometria deformada + textures pròpies (crosta amb marques de graella, vora de greix, carn madurada) */
  const meatT = {
    top: ptex(256, 256, (g, H, w, h) => { g.fillStyle = '#4a2412'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1100; i++) { g.fillStyle = `rgba(${rand() > 0.5 ? '18,7,3' : '165,80,34'},${rand() * 0.4})`; g.fillRect(rand() * w, rand() * h, 2 + rand() * 6, 2 + rand() * 6); }
      for (const [dx, off] of [[1, 0], [-1, 40]]) for (let k = -3; k < 10; k++) { g.strokeStyle = 'rgba(10,4,1,.8)'; g.lineWidth = 9; H.strokeStyle = 'rgba(0,0,0,.5)'; H.lineWidth = 9; g.beginPath(); g.moveTo(-10, k * 34 + off); g.lineTo(w + 10, k * 34 + off - 70 * dx); g.stroke(); H.beginPath(); H.moveTo(-10, k * 34 + off); H.lineTo(w + 10, k * 34 + off - 70 * dx); H.stroke(); if (dx < 0) break; }
      for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(255,200,140,.10)'; g.fillRect(rand() * w, rand() * h, 3, 3); } }, [1, 1]),
    side: ptex(256, 256, (g, H, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a1c0e'); gr.addColorStop(0.18, '#7a3a24'); gr.addColorStop(0.5, '#b4504a'); gr.addColorStop(0.82, '#7a3a24'); gr.addColorStop(1, '#3a1c0e'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${rand() > 0.5 ? '255,230,220' : '60,10,10'},${rand() * 0.16})`; g.fillRect(rand() * w, rand() * h, 1 + rand() * 8, 1); } g.fillStyle = 'rgba(245,232,214,.65)'; g.fillRect(0, h * 0.04, w, h * 0.07); H.fillStyle = '#aaaaaa'; H.fillRect(0, h * 0.04, w, h * 0.07); }, [3, 1]),
    agedTop: ptex(256, 256, (g, H, w, h) => { g.fillStyle = '#5a1a1c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(240,225,210,${0.15 + rand() * 0.4})`; g.lineWidth = 1 + rand() * 4; g.beginPath(); let x = rand() * w, y = rand() * h; g.moveTo(x, y); g.quadraticCurveTo(x + rand() * 80 - 40, y + rand() * 80 - 40, x + rand() * 100 - 50, y + rand() * 100 - 50); g.stroke(); } speck(g, w, h, 900, 0.18); }, [1, 1]),
    agedSide: ptex(256, 256, (g, H, w, h) => { g.fillStyle = '#3a0f12'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(238,224,206,.8)'; g.fillRect(0, 0, w, h * 0.2); speck(g, w, h, 600, 0.2); for (let i = 0; i < 30; i++) { g.strokeStyle = 'rgba(200,170,150,.2)'; g.lineWidth = 2; g.beginPath(); g.moveTo(rand() * w, h * 0.2); g.lineTo(rand() * w, h); g.stroke(); } }, [3, 1])
  };
  const meatM = (t, ns) => { const m = new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normal, normalScale: new THREE.Vector2(ns, ns), roughnessMap: t.rough, roughness: 0.8 }); return m; };
  const steakMats = { cooked: [meatM(meatT.side, 1.2), meatM(meatT.top, 1.6), meatM(meatT.top, 1.6)], aged: [meatM(meatT.agedSide, 1), meatM(meatT.agedTop, 1), meatM(meatT.agedTop, 1)] };
  function steak(kind, len, wid, th) {
    const geo = new THREE.CylinderGeometry(0.5, 0.5, 1, 56, 6, false), pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) { let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); const a = Math.atan2(z, x), n = 1 + 0.09 * Math.sin(a * 3 + 1.3) + 0.05 * Math.sin(a * 5 + 0.4) + 0.03 * Math.sin(a * 9);
      const edge = 1 - 0.2 * Math.pow(Math.abs(y) * 2, 5), r2 = (x * x + z * z) * 4; x *= n * edge; z *= n * edge; y *= 1 + 0.18 * (1 - Math.min(1, r2)) * Math.sign(y || 1); pos.setXYZ(i, x * len, y * th, z * wid); }
    geo.computeVertexNormals(); const m = new THREE.Mesh(geo, steakMats[kind]); m.castShadow = false; m.receiveShadow = true; return m;
  }
  const kfloor = new THREE.Mesh(new THREE.PlaneGeometry(W, 3.1), M.quarry); kfloor.rotation.x = -Math.PI / 2; kfloor.position.set(0, 0.006, -6.05); kfloor.receiveShadow = true; scene.add(kfloor);
  // Paret d'azulejos
  const tw = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.2, 2.45), M.subway); tw.position.set(0, 1.225, -D / 2 - 1.5 + 0.015); tw.receiveShadow = true; scene.add(tw);
  box(W - 0.2, 0.04, 0.05, STEEL, 0, 2.46, -D / 2 - 1.5 + 0.03, false);
  // Passe: peus d'acer i taulell de marbre
  [[-5.5, 7], [1.4, 4.2], [6.5, 5]].forEach(([cx, w]) => { box(w, 0.9, 0.7, M.blackSteel, cx, 0.47, -4.2); box(w, 0.09, 0.1, DARK, cx, 0.045, -3.84); box(w + 0.06, 0.06, 0.8, M.marble, cx, 0.96, -4.2); box(w, 0.014, 0.014, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd9a8).multiplyScalar(1.1) }), cx, 0.9, -3.83, false); });
  box(9.6, 0.04, 0.3, STEEL, -5.1, 1.5, -4.2, false);
  // Plats emplatats i llums de calor
  const foodCols = [0x9a3a2a, 0xc8a24a, 0x6a8a3a, 0x7a2a3a, 0xd8c8a8];
  for (let i = 0; i < 6; i++) { const px = -8.6 + i * 1.05; cyl(0.17, 0.15, 0.015, M.plate, px, 1.0, -4.15, 28); const st = steak('cooked', 0.2, 0.15, 0.03); st.position.set(px - 0.03, 1.025, -4.15); st.rotation.y = rand() * 3; scene.add(st); inst(i % 2 ? 'lemon' : 'yellow_onion', { x: px + 0.1, y: 1.01, z: -4.1, h: 0.05, cast: false }); }
  box(7.5, 0.03, 0.03, DARK, -5.5, 1.95, -4.2, false);
  for (let i = 0; i < 5; i++) { const hl = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.14, 20, 1, true), mat(0x1a1210, 0.5, 0.6)); hl.material.side = THREE.DoubleSide; hl.position.set(-8.3 + i * 1.5, 1.86, -4.2); scene.add(hl); const hb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff5a1a).multiplyScalar(1.3) })); hb.position.set(-8.3 + i * 1.5, 1.82, -4.2); scene.add(hb); }
  // Tiquets de comanda al raïl i pantalla KDS
  box(2.2, 0.02, 0.02, STEEL, -8.1, 1.66, -4.5, false); for (let i = 0; i < 9; i++) { const tk = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14 + rand() * 0.08, 0.004), mat(0xf6f3ea, 0.9)); tk.position.set(-9.1 + i * 0.22, 1.56, -4.49); tk.rotation.z = rand() * 0.1 - 0.05; scene.add(tk); }
  const kdsC = document.createElement('canvas'); kdsC.width = 512; kdsC.height = 300; const kdsG = kdsC.getContext('2d'); const kdsTex = new THREE.CanvasTexture(kdsC); kdsTex.colorSpace = THREE.SRGBColorSpace;
  box(1.5, 0.9, 0.06, DARK, -5.1, 2.1, -4.5); const kds = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.8), new THREE.MeshBasicMaterial({ map: kdsTex, toneMapped: false })); kds.position.set(-5.1, 2.1, -4.466); scene.add(kds);
  function drawKds() {
    kdsG.fillStyle = '#0a1018'; kdsG.fillRect(0, 0, 512, 300); kdsG.fillStyle = '#16212e'; kdsG.fillRect(0, 0, 512, 40); kdsG.fillStyle = '#7fd4ff'; kdsG.font = 'bold 24px Inter, sans-serif'; kdsG.fillText('KDS · ' + tt('CUINA', 'COCINA'), 14, 28);
    const rows = []; Object.values(MS.db.orders).forEach(o => { const ls = o.lines.filter(l => ['pendent', 'preparant', 'llest'].includes(l.state)); if (ls.length) rows.push([o, ls]); });
    if (!rows.length) { kdsG.fillStyle = '#7a8a99'; kdsG.font = '22px Inter, sans-serif'; kdsG.fillText(tt('Cap comanda pendent', 'Ninguna comanda pendiente'), 14, 100); }
    rows.slice(0, 3).forEach(([o, ls], i) => { const x = 10 + i * 168; const st = ls[0].state; kdsG.fillStyle = st === 'llest' ? '#1e5a36' : st === 'preparant' ? '#6a5214' : '#1d3f6a'; kdsG.fillRect(x, 52, 158, 238); kdsG.fillStyle = '#fff'; kdsG.font = 'bold 22px Inter, sans-serif'; kdsG.fillText('T' + o.tableId, x + 8, 80);
      kdsG.font = '16px Inter, sans-serif'; ls.slice(0, 7).forEach((l, k) => { const d = MS.dishById(l.dish); kdsG.fillText(l.qty + '× ' + (d ? d.name : '').slice(0, 15), x + 8, 108 + k * 24); }); });
    kdsTex.needsUpdate = true;
  }
  const KZ = -1.5; const kitchenG = new THREE.Group(); kitchenG.position.z = KZ; scene.add(kitchenG); ROOT = kitchenG;
  // Nevera de dues portes
  box(1.3, 2.05, 0.7, STEEL, -9.15, 1.03, -5.62); box(0.012, 1.95, 0.02, DARK, -9.15, 1.03, -5.265, false);
  [-0.12, 0.12].forEach(o => cyl(0.012, 0.012, 0.5, M.steel, -9.15 + o * 4.2, 1.25, -5.22, 8));
  const fl = label('FRED', null, 0.55); fl.position.set(-9.15, 2.3, -5.3); ROOT.add(fl);
  // Taula de preparació amb tauletes de tallar
  box(2.8, 0.88, 0.85, STEEL, -6.2, 0.44, -5.4); box(2.8, 0.05, 0.9, STEEL, -6.2, 0.9, -5.4); box(2.6, 0.04, 0.7, DARK, -6.2, 0.2, -5.4, false); box(2.6, 0.03, 0.02, M.lampE, -6.2, 0.86, -4.97, false);
  const knifeB = box(0.28, 0.02, 0.2, DARK, -5.0, 0.94, -5.5); [[0, 0], [1, 0]].forEach(() => 0);
  [-6.6, -6.4].forEach((kx, i) => { const bl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.006, 0.04), M.steel); bl.position.set(kx - 0.12 + i * 0.05, 0.945, -5.62); ROOT.add(bl); const hd = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 0.025), DARK); hd.position.set(kx + 0.06 + i * 0.05, 0.95, -5.62); ROOT.add(hd); });
  [[-7.3, 0.2], [-7.55, 0.2]].forEach(([bx]) => { const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.09, 0.1, 20), STEEL); bowl.position.set(bx, 0.97, -5.5); ROOT.add(bowl); });
  // Fregadero amb aixeta
  box(1.4, 0.88, 0.62, STEEL, -3.0, 0.44, -5.65); box(1.4, 0.05, 0.66, STEEL, -3.0, 0.9, -5.65); box(1.0, 0.06, 0.4, DARK, -3.0, 0.92, -5.62, false);
  cyl(0.02, 0.02, 0.4, M.steel, -3.0, 1.12, -5.9, 10); box(0.03, 0.03, 0.28, M.steel, -3.0, 1.32, -5.76, false); const sp = cyl(0.012, 0.012, 0.5, M.steel, -2.75, 1.1, -5.9, 8);
  for (let i = 0; i < 4; i++) cyl(0.17, 0.17, 0.03, M.plate, -3.4, 0.95 + i * 0.03, -5.65, 24);
  // Utensilis penjats
  box(2.4, 0.03, 0.03, STEEL, -3.0, 1.75, -5.93, false);
  for (let i = 0; i < 6; i++) { const ux = -4.0 + i * 0.38; cyl(0.008, 0.008, 0.34, M.steel, ux, 1.57, -5.9, 6); if (i % 2) { const sc = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), STEEL); sc.scale.set(1, 0.6, 1); sc.position.set(ux, 1.37, -5.9); ROOT.add(sc); } else { box(0.08, 0.1, 0.01, STEEL, ux, 1.4, -5.9, false); } }
  // Prestatges amb olles, pots i especies
  for (let s = 0; s < 2; s++) box(4.4, 0.04, 0.32, STEEL, -6.5, 1.95 + s * 0.5, -5.8, false);
  for (let i = 0; i < 12; i++) cyl(0.05, 0.05, 0.13, new THREE.MeshPhysicalMaterial({ color: [0x8a4a1a, 0xa83a2a, 0x4a6a2a, 0xc8a04a][i % 4], roughness: 0.2, clearcoat: 1, transparent: true, opacity: 0.9 }), -8.3 + i * 0.36, 2.58, -5.8, 12);
  // Cambra freda
  box(1.3, 2.25, 0.16, STEEL, 8.7, 1.12, -5.9); cyl(0.02, 0.02, 0.5, M.steel, 8.2, 1.1, -5.78, 8); const camLab = label('CAMBRA', null, 0.9); camLab.position.set(8.7, 2.5, -5.8); ROOT.add(camLab);
  // Cuina de gas: fogons, forn i olles
  box(1.7, 0.9, 0.85, STEEL, 4.6, 0.45, -5.5); box(1.7, 0.04, 0.9, DARK, 4.6, 0.92, -5.5, false);
  [[-0.4, -0.2], [0.4, -0.2], [-0.4, 0.2], [0.4, 0.2]].forEach(([bx, bz]) => { cyl(0.1, 0.1, 0.02, DARK, 4.6 + bx, 0.95, -5.5 + bz, 18); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.008, 6, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x4aa8ff).multiplyScalar(2) })); ring.rotation.x = Math.PI / 2; ring.position.set(4.6 + bx, 0.965, -5.5 + bz); ROOT.add(ring); });
  box(1.2, 0.5, 0.03, DARK, 4.6, 0.42, -5.07); const ow = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.32), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff8a2a).multiplyScalar(0.6) })); ow.position.set(4.6, 0.42, -5.052); ROOT.add(ow); box(1.2, 0.025, 0.04, STEEL, 4.6, 0.7, -5.04, false);
  for (let i = 0; i < 5; i++) cyl(0.025, 0.025, 0.03, DARK, 4.1 + i * 0.25, 0.8, -5.06, 8).rotation.x = Math.PI / 2;
  [[4.2, -5.7], [5.0, -5.7]].forEach(([px, pz], i) => { cyl(0.17, 0.17, 0.2, STEEL, px, 1.05, pz, 24); cyl(0.175, 0.175, 0.02, STEEL, px, 1.16, pz, 24); cyl(0.02, 0.02, 0.04, DARK, px, 1.2, pz, 8); box(0.2, 0.03, 0.03, DARK, px + 0.25, 1.1, pz, false); fx.steam.push({ x: px, z: pz }); });
  const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.05, 24), mat(0x1c1a1a, 0.4, 0.8)); pan.position.set(4.2, 1.0, -5.3); ROOT.add(pan); box(0.28, 0.025, 0.03, DARK, 4.45, 1.0, -5.3, false);
  // Planxa
  box(1.3, 0.9, 0.85, STEEL, 6.3, 0.45, -5.5); box(1.2, 0.03, 0.75, mat(0x15110f, 0.35, 0.85), 6.3, 0.93, -5.5, false);
  for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 12), M.meat); m.position.set(5.95 + k * 0.2, 0.97, -5.5); ROOT.add(m); }
  box(0.28, 0.01, 0.1, STEEL, 6.5, 0.96, -5.3, false);
  // Campana (acer, amb filtres i llums)
  const hoodG = new THREE.Group(); hoodG.position.set(1.2, 0, -5.3); ROOT.add(hoodG);
  box(3.6, 0.55, 1.7, STEEL, 0, 2.45, 0, true, hoodG); box(0.8, 1.0, 0.8, STEEL, 0, 3.0, 0, true, hoodG);
  for (let i = 0; i < 6; i++) box(0.5, 0.02, 1.5, DARK, -1.35 + i * 0.54, 2.17, 0, false, hoodG);
  [-1.2, 0, 1.2].forEach(hx => { const hl = new THREE.Mesh(new THREE.CircleGeometry(0.09, 14), M.lampE); hl.rotation.x = Math.PI / 2; hl.position.set(hx, 2.16, 0.78); hoodG.add(hl); });
  const hood2 = new THREE.Group(); hood2.position.set(5.45, 0, -5.45); ROOT.add(hood2);
  box(3.3, 0.5, 1.3, STEEL, 0, 2.4, 0, true, hood2); box(0.7, 1.0, 0.7, STEEL, 0, 2.95, 0, true, hood2); for (let i = 0; i < 5; i++) box(0.5, 0.02, 1.1, DARK, -1.2 + i * 0.6, 2.14, 0, false, hood2);
  // Brasa: base de maçoneria, graella, llenya i brases
  const grill = new THREE.Group(); grill.position.set(1.2, 0, -5.3); ROOT.add(grill);
  box(3.0, 0.8, 1.15, M.brick, 0, 0.4, 0, true, grill); box(3.1, 0.06, 1.25, DARK, 0, 0.83, 0, true, grill);
  const coalBed = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.9), M.coalB); coalBed.position.set(0, 0.88, 0); grill.add(coalBed);
  for (let i = 0; i < 70; i++) { const c = new THREE.Mesh(new THREE.DodecahedronGeometry(0.05 + rand() * 0.05, 0), M.coalB); c.position.set((rand() - 0.5) * 2.5, 0.93 + rand() * 0.06, (rand() - 0.5) * 0.8); c.rotation.set(rand() * 3, rand() * 3, rand() * 3); c.scale.y = 0.7; grill.add(c); }
  for (let i = -6; i <= 6; i++) box(0.018, 0.025, 0.95, STEEL, i * 0.2, 1.12, 0, false, grill); box(2.7, 0.03, 0.04, STEEL, 0, 1.1, -0.45, false, grill); box(2.7, 0.03, 0.04, STEEL, 0, 1.1, 0.45, false, grill);
  [[-0.95, 0.02, 0.3], [-0.2, 0.14, 2.1], [0.55, -0.1, 4.0], [1.15, 0.1, 5.2]].forEach(([ox, oz, ry]) => { const st = steak('cooked', 0.27, 0.19, 0.04); st.position.set(ox, 1.16, oz); st.rotation.y = ry; grill.add(st); });
  inst('sweet_potato', { parent: grill, x: -0.45, y: 1.135, z: -0.25, w: 0.2, ry: 0.6, cast: false }); inst('sweet_potato', { parent: grill, x: 0.95, y: 1.135, z: -0.22, w: 0.2, ry: 2.2, cast: false }); inst('yellow_onion', { parent: grill, x: 0.2, y: 1.135, z: 0.3, h: 0.07, cast: false }); inst('yellow_onion', { parent: grill, x: -1.1, y: 1.135, z: 0.28, h: 0.07, cast: false });
  for (let i = 0; i < 7; i++) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.5, 14), [M.logSide, M.logEnd, M.logEnd]); lg.rotation.z = Math.PI / 2; lg.position.set(1.9 + (i % 2) * 0.04, 0.12 + Math.floor(i / 3) * 0.14, -0.35 + (i % 3) * 0.17); lg.castShadow = true; grill.add(lg); }
  box(0.04, 0.5, 0.04, DARK, -1.45, 1.4, -0.55, false, grill); box(0.5, 0.02, 0.02, STEEL, -1.2, 1.6, -0.55, false, grill);
  ROOT = scene;
  const fireLight = new THREE.PointLight(0xff7a1a, 16, 8, 2); fireLight.position.set(1.2, 1.4, -4.9 + KZ); scene.add(fireLight);
  // Partícules: flames, espurnes i vapor
  for (let i = 0; i < 26; i++) { const s = spr(i % 3 ? 0xff6a14 : 0xffb43a, THREE.AdditiveBlending); s.userData = { t: rand() * 1.6, ox: (rand() - 0.5) * 2.4, oz: (rand() - 0.5) * 0.6, sp: 0.7 + rand() * 0.6 }; fx.fire.push(s); }
  for (let i = 0; i < 10; i++) { const s = spr(0xffd27a, THREE.AdditiveBlending); s.userData = { t: rand() * 3, ox: (rand() - 0.5) * 2.2, oz: (rand() - 0.5) * 0.5, sp: 0.9 + rand() * 0.9, dx: (rand() - 0.5) * 0.4 }; fx.spark.push(s); }
  fx.steam = fx.steam.map(e => { const arr = []; for (let i = 0; i < 7; i++) { const s = spr(0xffffff, THREE.NormalBlending, 0.3); s.userData = { t: rand() * 2.4, x: e.x, z: e.z }; arr.push(s); } return arr; }).flat();
  function fxStep(t) {
    fx.fire.forEach(s => { const u = s.userData; const a = ((t * u.sp + u.t) % 1.4) / 1.4; s.position.set(1.2 + u.ox + Math.sin(t * 3 + u.t * 5) * 0.05, 1.0 + a * 1.05, -5.3 + KZ + u.oz); const sc = 0.3 * (1 - a) + 0.04; s.scale.set(sc, sc * 1.5, 1); s.material.opacity = (a < 0.1 ? a * 8 : 1 - a) * 0.22; });
    fx.spark.forEach(s => { const u = s.userData; const a = ((t * u.sp * 0.5 + u.t) % 2.6) / 2.6; s.position.set(1.2 + u.ox + u.dx * a * 4, 1.1 + a * 1.4, -5.3 + KZ + u.oz + Math.sin(t * 5 + u.t) * 0.04); const sc = 0.03 + (1 - a) * 0.03; s.scale.set(sc, sc, 1); s.material.opacity = (1 - a) * 0.7; });
    fx.steam.forEach(s => { const u = s.userData; const a = ((t * 0.4 + u.t) % 2.4) / 2.4; s.position.set(u.x + Math.sin(t + u.t * 4) * 0.05, 1.25 + a * 1.0, u.z + KZ); const sc = 0.15 + a * 0.55; s.scale.set(sc, sc, 1); s.material.opacity = (1 - a) * 0.28; });
    coalFlicker(t);
  }
  function coalFlicker(t) { M.coalB.emissiveIntensity = 1.2 + Math.sin(t * 5.3) * 0.3 + Math.sin(t * 13.7) * 0.15; }
  const cuinaLab = label(tt('CUINA OBERTA', 'COCINA ABIERTA'), null, 2.4); cuinaLab.position.set(1.2, 3.05, -4.1 + KZ); scene.add(cuinaLab);
  const kitLight = new THREE.PointLight(0xfff0dd, 3.5, 7, 2); kitLight.position.set(-4.5, 2.6, -4.9 + KZ); scene.add(kitLight);

  /* ---------- Vitrines de maduració ---------- */
  [-2.0, 0.2, 2.4].forEach(vz => {
    const v = new THREE.Group(); v.position.set(9.35, 0, vz); scene.add(v);
    box(0.9, 0.35, 1.6, M.black, 0, 0.18, 0, true, v); box(0.9, 0.12, 1.6, M.black, 0, 2.08, 0, true, v);
    const gl = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.72, 1.56), M.glass); gl.position.y = 1.12; v.add(gl);
    for (let s = 0; s < 3; s++) { box(0.8, 0.02, 1.5, M.steel, 0, 0.6 + s * 0.55, 0, false, v);
      for (let i = 0; i < 3; i++) { const m = steak('aged', 0.42, 0.3, 0.22); m.position.set(0, 0.72 + s * 0.55, -0.5 + i * 0.5); m.rotation.y = rand() * 0.6 - 0.3; v.add(m); } }
    const lt = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.6, 1.5), new THREE.MeshBasicMaterial({ color: 0xbfe4ff })); lt.position.set(0.4, 1.12, 0); v.add(lt);
  });
  const vLab = label(tt('MADURACIÓ PRÒPIA', 'MADURACIÓN PROPIA'), null, 2.6); vLab.position.set(9.3, 2.75, 0.2); vLab.material.rotation = 0; scene.add(vLab);
  const vLight = new THREE.PointLight(0xbfe4ff, 6, 6, 2); vLight.position.set(8.6, 1.6, 0.2); scene.add(vLight);

  /* ---------- Caixa i TPV ---------- */
  box(3.2, 1.05, 0.7, M.wood, 7.2, 0.52, 5.0); box(3.3, 0.05, 0.8, M.marble, 7.2, 1.07, 5.0);
  box(0.4, 0.28, 0.03, new THREE.MeshBasicMaterial({ color: 0x66d9ff }), 6.6, 1.28, 4.92).rotation.x = -0.25; box(0.36, 0.1, 0.24, M.steel, 7.6, 1.13, 4.95);
  [-1, 0, 1].forEach(i => inst('metal_stool_01', { x: 6.3 + i * 0.9, z: 4.25, h: 0.72 }));
  inst('CashRegister_01', { x: 7.9, y: 1.1, z: 4.98, w: 0.42, ry: Math.PI }); inst('brass_goblets', { x: 8.4, y: 1.1, z: 5.0, w: 0.3 }); inst('ceramic_vase_01', { x: 6.0, y: 1.1, z: 5.0, h: 0.32 });
  [['strawberry_chocolate_cake', 6.45], ['carrot_cake', 7.0]].forEach(([id, x]) => { inst('carved_wooden_plate', { x, y: 1.095, z: 4.84, w: 0.36, cast: false }); inst(id, { x, y: 1.115, z: 4.84, w: 0.22, cast: false }); const dome = new THREE.Mesh(new THREE.SphereGeometry(0.2, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), glassM); dome.position.set(x, 1.1, 4.84); scene.add(dome); });
  const cLab = label(tt('CAIXA · TPV', 'CAJA · TPV'), null, 1.6); cLab.position.set(7.2, 2.0, 5.0); scene.add(cLab);

  /* ---------- Entrada, façana i carrer ---------- */
  const facade = new THREE.Group(); scene.add(facade);
  const fp = (w, h, m, x, y, z, ry) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.y = ry; facade.add(o); return o; };
  const fm = M.facade;
  fp(W + 0.8, H + 0.4, fm, 0, (H + 0.4) / 2, -D / 2 - 1.7, Math.PI); fp(D + 1.9, H + 0.4, fm, -W / 2 - 0.2, (H + 0.4) / 2, -0.75, -Math.PI / 2); fp(D + 1.9, H + 0.4, fm, W / 2 + 0.2, (H + 0.4) / 2, -0.75, Math.PI / 2);
  fp(8.8 + 0.4, H + 0.4, fm, -5.8, (H + 0.4) / 2, D / 2 + 0.2, 0); fp(8.8 + 0.4, H + 0.4, fm, 5.8, (H + 0.4) / 2, D / 2 + 0.2, 0); fp(2.4, 1.4, fm, 0, 3.1, D / 2 + 0.2, 0);
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.8, D + 1.9), M.stone); roof.rotation.x = -Math.PI / 2; roof.position.z = -0.75; roof.position.y = H + 0.4; facade.add(roof);
  [-1.2, 1.2].forEach(x => { const j = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.4, 0.44), M.dark); j.position.set(x, 1.2, D / 2 + 0.1); facade.add(j); });
  const lin = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.0, 0.44), M.dark); lin.position.set(0, 2.9, D / 2 + 0.1); facade.add(lin);
  // Rètol de la façana: tauler de fusta fosca, neó «MAGMA», logotip i aplics de llum
  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.95, 0.09), M.wood); signBoard.position.set(0, 3.42, D / 2 + 0.47); signBoard.castShadow = true; facade.add(signBoard);
  [[-2.85, 0.5], [2.85, 0.5]].forEach(([sx]) => { const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.95, 0.12), M.black); post.position.set(sx, 3.42, D / 2 + 0.47); facade.add(post); });
  const neonC = document.createElement('canvas'); neonC.width = 1024; neonC.height = 200; const ng = neonC.getContext('2d');
  ng.textAlign = 'center'; ng.shadowColor = '#ff7a1a'; ng.shadowBlur = 36; ng.fillStyle = '#ffb067'; ng.font = 'bold 150px Cinzel, Georgia, serif'; ng.fillText('MAGMA', 512, 138); ng.shadowBlur = 8; ng.fillStyle = '#fff1dc'; ng.fillText('MAGMA', 512, 138);
  const neonT = new THREE.CanvasTexture(neonC); neonT.colorSpace = THREE.SRGBColorSpace;
  const neon = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 0.64), new THREE.MeshBasicMaterial({ map: neonT, transparent: true, depthWrite: false, color: new THREE.Color(1.5, 1.2, 1.0) })); neon.position.set(0.35, 3.42, D / 2 + 0.52); facade.add(neon);
  const logoPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.74), new THREE.MeshStandardMaterial({ map: logoTex, emissiveMap: logoTex, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.6 })); logoPlate.position.set(-2.05, 3.42, D / 2 + 0.525); facade.add(logoPlate);
  [-2.4, 0, 2.4].forEach(sx => inst('industrial_wall_sconce', { parent: facade, x: sx, y: 3.62, z: D / 2 + 0.6, h: 0.28, ry: 0, cast: false }));
  const signLight = new THREE.SpotLight(0xffe2c0, 28, 9, 0.9, 0.8, 2); signLight.position.set(0, 3.9, D / 2 + 2.2); signLight.target.position.set(0, 3.4, D / 2 + 0.5); scene.add(signLight, signLight.target);
  const warm = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffb35a).multiplyScalar(1.8) }); [-6.5, -3.5, 3.5, 6.5].forEach(x => { const w = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.3), warm); w.position.set(x, 1.55, D / 2 + 0.46); facade.add(w); const fr = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.45, 0.06), M.dark); fr.position.set(x, 1.55, D / 2 + 0.39); facade.add(fr); });
  // Carrer, voravia i edificis veïns
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), M.asphalt); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; scene.add(ground);
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(60, 3.2), M.side); walk.rotation.x = -Math.PI / 2; walk.position.set(0, -0.01, D / 2 + 1.7); scene.add(walk);
  const neigh = (x, h, c) => { const b = new THREE.Mesh(new THREE.BoxGeometry(14, h, D + 4), mat(c, 0.95)); b.position.set(x, h / 2, 0); scene.add(b);
    for (let f = 0; f < 3; f++) for (let k = -2; k <= 2; k++) { if (Math.random() > 0.75) continue; const w = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.4), new THREE.MeshBasicMaterial({ color: 0xffc27a })); w.position.set(x + k * 2.6, 3.4 + f * 2.6, D / 2 + 2.01); scene.add(w); } return b; };
  neigh(-17.2, 9, 0x2b2623); neigh(17.2, 8, 0x302722); neigh(-32, 11, 0x24201f); neigh(32, 10, 0x27211e);
  const streetLights = [-6, 7].map(x => { cyl(0.05, 0.07, 3.6, M.black, x, 1.8, D / 2 + 2.9, 8); const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), M.lampE); b.position.set(x, 3.7, D / 2 + 2.9); scene.add(b); const l = new THREE.PointLight(0xffc27a, 14, 11, 2); l.position.set(x, 3.5, D / 2 + 2.9); scene.add(l); return l; });
  const doorLight = new THREE.PointLight(0xffa04a, 10, 8, 2); doorLight.position.set(0, 2.4, D / 2 - 0.3); scene.add(doorLight);

  /* ---------- Decoració i detalls ---------- */
  const frameM = mat(0x1a0f0b, 0.5, 0.2), dishImgs = ['angus', 'rubia', 'wagyu', 'tarta-formatge', 'coulant'];
  const framePic = (name, x, y, z, ry, w = 1.1) => { const t = new THREE.TextureLoader().load('assets/dishes/' + name + '.jpg'); t.colorSpace = THREE.SRGBColorSpace; const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g);
    const fr = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, w * 0.67 + 0.1, 0.05), frameM); fr.castShadow = true; g.add(fr);
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.67), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })); pic.position.z = 0.03; g.add(pic);
    const spot = new THREE.Mesh(new THREE.BoxGeometry(w * 0.6, 0.03, 0.08), M.lampE); spot.position.set(0, w * 0.67 / 2 + 0.2, 0.08); g.add(spot); };
  framePic('angus', -7.2, 1.7, D / 2 - 0.04, Math.PI); framePic('rubia', -4.6, 1.7, D / 2 - 0.04, Math.PI); framePic('wagyu', 2.6, 1.7, D / 2 - 0.04, Math.PI);
  framePic('tarta-formatge', -W / 2 + 0.05, 1.6, -3.1, Math.PI / 2, 0.9); framePic('coulant', -W / 2 + 0.05, 1.6, 3.1, Math.PI / 2, 0.9);
  // Plantes
  const PLANTS = ['potted_plant_01', 'pachira_aquatica_01', 'calathea_orbifolia_01', 'potted_plant_02', 'anthurium_botany_01', 'potted_plant_04']; let pIdx = 0;
  function plant(x, z, h = 1.3) { inst(PLANTS[pIdx++ % PLANTS.length], { x, z, h: Math.max(0.9, h) }); }
  plant(-9.2, 5.2, 1.5); plant(9.2, 3.5, 1.1); plant(-9.2, -3.3, 1.6); plant(3.4, 5.4, 1.0); plant(-5.8, 5.4, 1.2); plant(9.2, -4.0, 1.3);
  // Aplics de paret
  [-5.5, -1.8, 1.8, 5.4].forEach(z => inst('industrial_wall_sconce', { x: -W / 2 + 0.14, y: 1.95, z, h: 0.4, ry: Math.PI / 2, cast: false }));
  // Alfombra d'entrada
  plane(3.4, 2.2, mat(0x4a1a14, 1), 0, 0.012, 5.1, 0, -Math.PI / 2); plane(3.0, 1.8, mat(0x6a2a1c, 1), 0, 0.014, 5.1, 0, -Math.PI / 2);
  // Prestatge d'ampolles a la zona de caixa
  box(3.4, 0.05, 0.3, M.wood, 7.2, 1.6, D / 2 - 0.2, false); box(3.4, 0.05, 0.3, M.wood, 7.2, 2.1, D / 2 - 0.2, false);
  inst('wine_bottles_01', { x: 6.5, y: 1.625, z: D / 2 - 0.2, w: 1.5, ry: Math.PI }); inst('wine_bottles_01', { x: 8.0, y: 2.125, z: D / 2 - 0.2, w: 1.5, ry: Math.PI });
  // Cuina: tauletes i ingredients reals
  ROOT = kitchenG;
  inst('wooden_cutting_board', { x: -6.7, y: 0.93, z: -5.35, w: 0.55, cast: false }); inst('wooden_cutting_board', { x: -5.7, y: 0.93, z: -5.4, w: 0.5, ry: 0.3, cast: false });
  [[-6.9, -5.5], [-6.55, -5.25], [-5.5, -5.55]].forEach(([x, z], i) => inst(i === 2 ? 'lemon' : 'yellow_onion', { x, y: 0.97, z, h: 0.07, cast: false }));
  inst('pot_enamel_01', { x: -8.2, y: 1.97, z: -5.8, h: 0.26 }); inst('brass_pot_01', { x: -7.3, y: 1.97, z: -5.8, h: 0.24 }); inst('brass_pan_01', { x: -6.2, y: 1.97, z: -5.8, w: 0.4 }); inst('pot_enamel_01', { x: -5.2, y: 1.97, z: -5.8, h: 0.22 });
  inst('wooden_bowl_01', { x: -4.6, y: 0.97, z: -5.35, w: 0.3, cast: false });
  inst('brass_pan_01', { x: 4.2, y: 0.96, z: -5.3, w: 0.42 }); inst('brass_pot_01', { x: 5.0, y: 0.96, z: -5.3, h: 0.24 });
  ROOT = scene;
  // Sala: barril, pissarra de menú, rellotge, cistella, jardinera
  inst('wine_barrel_01', { x: 9.3, z: 5.3, h: 0.95 }); inst('wine_barrel_01', { x: 9.35, z: -5.0, h: 0.95, ry: 0.6 });
  inst('standing_chalkboard_01', { x: -2.4, z: 5.4, h: 1.25, ry: 0.25 });
  inst('wall_clock', { x: W / 2 - 0.05, y: 2.55, z: -4.0, w: 0.5, ry: -Math.PI / 2, cast: false });
  inst('wicker_basket_01', { x: -9.1, z: 2.6, h: 0.5 }); inst('planter_box_01', { x: 9.1, z: -2.8, w: 0.9 });
  // Il·luminació moderna: tira LED a la paret de marbre, carril de focus i rentat de paret
  box(0.03, 0.03, D + 1.5, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd9a8).multiplyScalar(1.2) }), -W / 2 + 0.09, 0.06, -0.75, false);
  box(0.06, 0.06, 9, M.black, -5.5, H - 0.12, 1.2, false);
  for (let i = 0; i < 6; i++) { const sp = cyl(0.04, 0.05, 0.12, M.black, -5.5, H - 0.2, -2.6 + i * 1.4, 10); sp.castShadow = false; const lens = new THREE.Mesh(new THREE.CircleGeometry(0.035, 12), M.lampE); lens.rotation.x = Math.PI / 2; lens.position.set(-5.5, H - 0.265, -2.6 + i * 1.4); scene.add(lens); }
  const wash = new THREE.SpotLight(0xfff0e0, 22, 12, 0.6, 0.9, 2); wash.position.set(-6.5, H - 0.2, 0); wash.target.position.set(-W / 2 + 0.1, 1.6, 0); scene.add(wash, wash.target);
  // Downlights del sostre sobre la cuina
  for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.1, 16), M.lampE); d.rotation.x = Math.PI / 2; d.position.set(-7 + i * 3, H - 0.01, -5.4); scene.add(d); }

  /* ---------- Llums ---------- */
  const hemi = new THREE.HemisphereLight(0xffe2c0, 0x2a1a12, 0.4); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffefd8, 0.2); sun.position.set(-8, 16, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 12, bottom: -12, near: 1, far: 50 }); sun.shadow.bias = -0.0005; scene.add(sun);
  const lampLights = [[-5.2, 0.6, true], [-1.0, 0.8, true], [3.2, 0.8, true], [-5.0, -2.2, false], [-1.0, 3.6, false]].map(([x, z, sh]) => { const l = new THREE.SpotLight(0xffeedd, 30, 14, 1.0, 1, 2); l.position.set(x, H - 0.2, z); l.target.position.set(x, 0, z); scene.add(l, l.target); if (sh) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.0008; l.shadow.radius = 5; } return l; });
  let mood = 'night';
  function setMood(m) {
    mood = m; const day = m === 'day';
    scene.background = day ? new THREE.Color(0x9fc3e0) : hdrNight; scene.backgroundIntensity = 0.55; scene.backgroundBlurriness = 0.05; scene.fog = new THREE.Fog(day ? 0x9fc3e0 : 0x0a0d18, 28, 90);
    bloom.strength = day ? 0.18 : 0.55; scene.environmentIntensity = day ? 0.9 : 0.4; hemi.intensity = day ? 1.0 : 0.75; sun.intensity = day ? 2.2 : 0.2; renderer.toneMappingExposure = 1.0;
    lampLights.forEach(l => { l.intensity = day ? 8 : 26; }); streetLights.forEach(l => { l.intensity = day ? 0 : 14; });
    document.querySelectorAll('#mood button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); renderer.shadowMap.needsUpdate = true;
  }
  setMood('night');

  /* ---------- Estat en viu de les taules ---------- */
  let live = true;
  const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  function tstatus(tb) {
    const o = MS.db.orders[tb.id]; if (o) return o.billRequested ? 'bill' : 'busy';
    const n = nowMin(); const r = MS.db.reservations.find(x => x.table === tb.id && x.date === MS.today() && ['pendent', 'confirmada'].includes(x.status) && MS.toMin(x.time) - 60 <= n && MS.toMin(x.time) + 30 >= n);
    return r ? 'reserved' : 'free';
  }
  function refreshTables() {
    Object.values(tables).forEach(t => {
      const st = live ? tstatus(t.tb) : 'free'; t.disc.material.color.setHex(COL[st]); t.disc.visible = live;
      const o = live ? MS.db.orders[t.tb.id] : null;
      t.people.forEach((p, i) => { p.visible = !!o && i < o.guests; });
    });
    drawMini(); drawKds();
  }
  $('liveBtn').addEventListener('click', e => { live = !live; e.currentTarget.classList.toggle('on', live); e.currentTarget.setAttribute('aria-pressed', live); refreshTables(); });
  window.addEventListener('ms:change', refreshTables); setInterval(refreshTables, 20000);

  /* ---------- Navegació Street View ---------- */
  let mode = 'walk', cur = 'street', yaw = 0, pitch = 0, busy = false, anim = null, touring = false, tourTimer = null;
  const lookAngles = (from, to) => { const d = new THREE.Vector3(to[0] - from.x, to[1] - from.y, to[2] - from.z); return { yaw: Math.atan2(-d.x, -d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) * 0.8 }; };
  const angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
  function applyView() { camera.rotation.set(pitch, yaw, 0); }
  function setNodeView(k) { camera.position.copy(nodePos(k)); const a = lookAngles(camera.position, NODES[k].look); yaw = a.yaw; pitch = a.pitch; applyView(); }

  function pathBetween(a, b) { // BFS pel graf
    const prev = { [a]: null }, q = [a];
    while (q.length) { const c = q.shift(); if (c === b) break; adj[c].forEach(e => { if (!(e.to in prev)) { prev[e.to] = c; q.push(e.to); } }); }
    const out = []; for (let c = b; c; c = prev[c]) out.unshift(c); return out;
  }
  function hopTween(from, to, done) {
    const e = adj[from].find(x => x.to === to);
    const pts = [nodePos(from), ...e.via, nodePos(to)];
    const len = pts.reduce((s, p, i) => (i ? s + p.distanceTo(pts[i - 1]) : 0), 0);
    const dur = Math.min(3.6, Math.max(0.9, len / 3.2)) * 1000;
    const end = lookAngles(nodePos(to), NODES[to].look);
    const y0 = yaw, p0 = pitch, dy = angDiff(y0, end.yaw), dp = end.pitch - p0, t0 = performance.now();
    busy = true; clearHotspots();
    anim = now => {
      const k = Math.min(1, (now - t0) / dur), s = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      let acc = s * len, i = 1; while (i < pts.length - 1 && acc > pts[i].distanceTo(pts[i - 1])) { acc -= pts[i].distanceTo(pts[i - 1]); i++; }
      const seg = pts[i].distanceTo(pts[i - 1]) || 1; camera.position.lerpVectors(pts[i - 1], pts[i], Math.min(1, acc / seg));
      yaw = y0 + dy * s; pitch = p0 + dp * s; applyView();
      if (k >= 1) { anim = null; busy = false; cur = to; arrive(); done && done(); }
    };
  }
  function goTo(target, done) {
    if (busy || target === cur) return;
    const path = pathBetween(cur, target); let i = 0;
    const step = () => { if (i < path.length - 1) { const a = path[i], b = path[i + 1]; i++; hopTween(a, b, step); } else done && done(); };
    step();
  }
  function arrive() { showHotspots(); caption(cur); drawMini(); }

  /* Hotspots: fletxes al terra cap als nodes veïns */
  const hotGroup = new THREE.Group(); scene.add(hotGroup);
  const hotMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, side: THREE.DoubleSide });
  const hotHover = new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 1, side: THREE.DoubleSide });
  const hots = [];
  function clearHotspots() { while (hotGroup.children.length) hotGroup.remove(hotGroup.children[0]); hots.length = 0; }
  function showHotspots() {
    clearHotspots(); if (mode !== 'walk' || touring) return;
    adj[cur].forEach(e => {
      const t = NODES[e.to], from = nodePos(cur), p = nodePos(e.to);
      const first = e.via.length ? e.via[0] : p; const dirv = new THREE.Vector3(first.x - from.x, 0, first.z - from.z).normalize();
      const dist = Math.min(3.4, Math.hypot(first.x - from.x, first.z - from.z) * 0.55);
      const pos = new THREE.Vector3(from.x + dirv.x * dist, 0.04, from.z + dirv.z * dist);
      const g = new THREE.Group(); g.position.copy(pos); g.userData.node = e.to;
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.46, 36), hotMat); ring.rotation.x = -Math.PI / 2; g.add(ring);
      const sh = new THREE.Shape(); sh.moveTo(0, 0.24); sh.lineTo(0.2, -0.14); sh.lineTo(0, -0.04); sh.lineTo(-0.2, -0.14); sh.closePath();
      const arrow = new THREE.Mesh(new THREE.ShapeGeometry(sh), hotMat); arrow.rotation.x = -Math.PI / 2; arrow.rotation.z = Math.atan2(dirv.x, dirv.z) + Math.PI; arrow.rotation.order = 'ZXY'; g.add(arrow);
      arrow.rotation.set(-Math.PI / 2, 0, 0); arrow.rotation.z = 0; g.rotation.y = Math.atan2(dirv.x, dirv.z) + Math.PI; // la punta (+Y del shape→−Z) mira cap a la direcció
      const hit = new THREE.Mesh(new THREE.CircleGeometry(0.75, 20), new THREE.MeshBasicMaterial({ visible: false })); hit.rotation.x = -Math.PI / 2; hit.position.y = 0.05; hit.userData.node = e.to; g.add(hit);
      g.userData.ring = ring; g.userData.arrow = arrow; hotGroup.add(g); hots.push(g);
    });
  }

  /* Rètol de zona */
  function caption(k) {
    const n = NODES[k], i = LANG === 'es' ? 1 : 0;
    $('caption').innerHTML = `<b>${n.n[i]}</b><span>${n.d[i]}</span>`; $('caption').classList.add('open');
  }

  /* Minimapa */
  const mini = $('mini'), mg = mini.getContext('2d'), MW = mini.width, MH = mini.height;
  const mx = x => (x + 11) / 22 * MW, mz = z => (z + 8.2) / 21.2 * MH;
  function drawMini() {
    mg.clearRect(0, 0, MW, MH); mg.fillStyle = 'rgba(20,7,6,.88)'; mg.fillRect(0, 0, MW, MH);
    mg.fillStyle = '#2a1812'; mg.fillRect(mx(-10), mz(-7.5), mx(10) - mx(-10), mz(6) - mz(-7.5)); mg.strokeStyle = '#ff7a1a'; mg.lineWidth = 1.5; mg.strokeRect(mx(-10), mz(-7.5), mx(10) - mx(-10), mz(6) - mz(-7.5));
    mg.fillStyle = '#4a2a20'; mg.fillRect(mx(-10), mz(-7.5), mx(10) - mx(-10), mz(-4.5) - mz(-7.5)); mg.fillStyle = '#c13a0a'; mg.fillRect(mx(-0.3), mz(-7.3), mx(2.7) - mx(-0.3), 6);
    mg.fillStyle = '#9ab9d6'; mg.fillRect(mx(9), mz(-2.8), 5, mz(3.2) - mz(-2.8)); mg.fillStyle = '#6b4426'; mg.fillRect(mx(5.6), mz(4.65), mx(8.8) - mx(5.6), 6);
    mg.fillStyle = '#17171b'; mg.fillRect(0, mz(6.2), MW, MH); mg.fillStyle = '#ccc'; mg.fillRect(mx(-1.2), mz(6) - 1, mx(1.2) - mx(-1.2), 3);
    Object.values(tables).forEach(t => { const st = live ? tstatus(t.tb) : 'free'; mg.fillStyle = '#' + COL[st].toString(16).padStart(6, '0'); mg.beginPath(); mg.arc(mx(t.g.position.x), mz(t.g.position.z), 2.5 + t.tb.seats * 0.4, 0, 7); mg.fill(); });
    nodeId.forEach(k => { const n = NODES[k]; mg.fillStyle = k === cur ? '#fff' : 'rgba(255,255,255,.55)'; mg.beginPath(); mg.arc(mx(n.x), mz(n.z), k === cur ? 4 : 3, 0, 7); mg.fill(); });
    if (mode === 'walk') { const px = mx(camera.position.x), pz = mz(camera.position.z); mg.fillStyle = 'rgba(255,122,26,.55)'; mg.beginPath(); mg.moveTo(px, pz); mg.arc(px, pz, 22, -yaw - Math.PI / 2 - 0.55 + Math.PI / 2 * 0 - Math.PI / 2 * 0, -yaw - Math.PI / 2 + 0.55, false); mg.closePath(); mg.fill(); mg.fillStyle = '#ff7a1a'; mg.beginPath(); mg.arc(px, pz, 4.5, 0, 7); mg.fill(); }
  }
  mini.addEventListener('click', e => {
    const r = mini.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * MW, pz = (e.clientY - r.top) / r.height * MH;
    let best = null, bd = 16; nodeId.forEach(k => { const d = Math.hypot(mx(NODES[k].x) - px, mz(NODES[k].z) - pz); if (d < bd) { bd = d; best = k; } });
    if (best && mode === 'walk') { stopTour(); goTo(best); }
  });

  /* Control del ratolí / tàctil en mode visita */
  let drag = null; const tip = $('tip'); const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  const setPtr = e => { const r = canvas.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, camera); };
  function pickHot() { const hits = ray.intersectObjects(hotGroup.children, true).filter(h => h.object.userData.node); return hits.length ? hits[0].object.userData.node : null; }
  function pickTable() { const meshes = []; tableGroup.traverse(o => { if (o.userData.tableId) meshes.push(o); }); const h = ray.intersectObjects(meshes, false); return h.length ? h[0].object.userData.tableId : null; }
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, moved: false }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 4) drag.moved = true;
      if (mode === 'walk' && drag.moved) { stopTour(); yaw += dx * 0.0035; pitch = Math.max(-1.1, Math.min(1.1, pitch + dy * 0.0035)); applyView(); drag.x = e.clientX; drag.y = e.clientY; drawMini(); } return; }
    if (mode === 'walk') { setPtr(e); const h = pickHot(), t = h ? null : pickTable(); canvas.style.cursor = h || t ? 'pointer' : 'grab';
      hots.forEach(g => { const on = g.userData.node === h; g.userData.ring.material = on ? hotHover : hotMat; g.userData.arrow.material = on ? hotHover : hotMat; g.scale.setScalar(on ? 1.25 : 1); });
      if (h) { tip.textContent = NODES[h].n[LANG === 'es' ? 1 : 0]; tip.style.left = e.clientX + 14 + 'px'; tip.style.top = e.clientY + 14 + 'px'; tip.style.display = 'block'; } else tip.style.display = 'none'; }
  });
  canvas.addEventListener('pointerup', e => {
    const wasClick = drag && !drag.moved; drag = null; if (!wasClick) return; setPtr(e);
    if (mode === 'walk') { const h = pickHot(); if (h && !busy) { stopTour(); goTo(h); return; } }
    const t = pickTable(); if (t) showInfo(t); else if (mode !== 'walk') $('info').classList.remove('open');
  });
  canvas.addEventListener('wheel', e => { if (mode !== 'walk') return; e.preventDefault(); camera.fov = Math.max(35, Math.min(85, camera.fov + e.deltaY * 0.04)); camera.updateProjectionMatrix(); }, { passive: false });
  document.addEventListener('keydown', e => {
    if (mode !== 'walk' || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.key === 'ArrowLeft') { yaw += 0.12; applyView(); drawMini(); } else if (e.key === 'ArrowRight') { yaw -= 0.12; applyView(); drawMini(); }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); if (busy) return; const f = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)); if (e.key === 'ArrowDown') f.negate(); let best = null, bs = 0.3; adj[cur].forEach(n => { const d = new THREE.Vector3(NODES[n.to].x - NODES[cur].x, 0, NODES[n.to].z - NODES[cur].z).normalize(); const s = d.dot(f); if (s > bs) { bs = s; best = n.to; } }); if (best) { stopTour(); goTo(best); } }
  });

  /* Informació de taula */
  function showInfo(id) {
    const tb = MS.TABLES.find(x => x.id === id), st = tstatus(tb), o = MS.db.orders[id];
    const res = MS.db.reservations.filter(r => r.table === id && r.date === MS.today() && ['pendent', 'confirmada', 'arribada'].includes(r.status)).sort((a, b) => a.time.localeCompare(b.time));
    const lab = { free: tt('Lliure', 'Libre'), reserved: tt('Reservada', 'Reservada'), busy: tt('Ocupada', 'Ocupada'), bill: tt('Compte demanat', 'Cuenta pedida') };
    const total = o ? o.lines.reduce((s, l) => s + (MS.dishById(l.dish) ? MS.dishById(l.dish).price * l.qty : 0), 0) : 0;
    $('info').innerHTML = `<button class="x" id="infoX" aria-label="Tanca">×</button><h2>${tt('Taula', 'Mesa')} ${id}</h2><p class="small muted" style="margin:0 0 8px">${tb.seats} ${tt('places', 'plazas')} · <span class="tag ${st === 'free' ? 'ok' : st === 'reserved' ? 'warn' : 'bad'}">${lab[st]}</span></p>
      ${o ? `<p class="small"><b>${o.guests} ${tt('comensals', 'comensales')}</b> · ${MS.money(total)}<br>${o.lines.map(l => `${l.qty}× ${esc(MS.dishById(l.dish).name)}`).join('<br>') || '—'}</p>` : ''}
      ${res.length ? `<p class="small"><b>${tt('Reserves d\'avui', 'Reservas de hoy')}:</b><br>${res.map(r => `${r.time} · ${esc(r.name)} (${r.guests})`).join('<br>')}</p>` : `<p class="small muted">${tt('Cap reserva avui.', 'Ninguna reserva hoy.')}</p>`}
      <p style="margin:10px 0 0"><a class="b sm pri" style="text-decoration:none" href="tpv.html">🧾 ${tt('Obre al TPV', 'Abrir en el TPV')}</a> <a class="b sm" style="text-decoration:none" href="gestio-reserves.html">📅 ${tt('Reserves', 'Reservas')}</a></p>`;
    $('info').classList.add('open'); $('infoX').onclick = () => $('info').classList.remove('open');
  }

  /* ---------- Modes: visita, general, planta, recorregut ---------- */
  function stopTour() { if (!touring) return; touring = false; clearTimeout(tourTimer); setViewBtn(mode); showHotspots(); }
  function runTour(i = 0) {
    if (!touring) return; if (i >= TOUR.length) i = 0;
    const next = TOUR[i]; if (next === cur) { tourTimer = setTimeout(() => runTour(i + 1), 300); return; }
    goTo(next, () => { tourTimer = setTimeout(() => runTour(i + 1), 4200); });
  }
  function setViewBtn(v) { document.querySelectorAll('#views button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); }
  function setMode(v) {
    stopTour(); clearTimeout(tourTimer); anim = null; busy = false;
    document.querySelector('#hudInfo');
    if (v === 'tour') { mode = 'walk'; touring = true; orbit.enabled = false; facade.visible = true; ceiling.visible = true; camera.fov = 70; camera.updateProjectionMatrix(); setNodeView('street'); cur = 'street'; clearHotspots(); caption('street'); drawMini(); setViewBtn('tour'); setTimeout(() => runTour(1), 800); return; }
    mode = v === 'walk' ? 'walk' : v; setViewBtn(v);
    const walking = v === 'walk';
    facade.visible = walking; ceiling.visible = walking; orbit.enabled = !walking; canvas.style.cursor = walking ? 'grab' : 'default';
    $('caption').classList.toggle('open', walking); $('mini').parentElement.style.display = 'block';
    if (walking) { camera.fov = 70; camera.updateProjectionMatrix(); setNodeView(cur); showHotspots(); caption(cur); }
    else {
      hotGroup.visible = false; camera.fov = 45; camera.updateProjectionMatrix();
      if (v === 'orbit') { camera.position.set(15, 13, 17); orbit.target.set(0, 0.6, 0.5); }
      else { camera.position.set(0.01, 25, 0.4); orbit.target.set(0, 0, 0.3); }
      orbit.update();
    }
    hotGroup.visible = walking; drawMini();
  }
  $('views').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setMode(b.dataset.v); });
  $('mood').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setMood(b.dataset.m); });

  /* ---------- Bucle ---------- */
  function resize() { const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(host); resize();
  const clock = new THREE.Clock();
  function frame(now) {
    requestAnimationFrame(frame);
    const t = clock.getElapsedTime();
    flames.forEach((f, i) => { f.scale.y = 0.8 + Math.sin(t * 9 + i * 1.7) * 0.35; f.scale.x = f.scale.z = 0.85 + Math.sin(t * 7 + i) * 0.2; f.position.y = 1.05 + f.scale.y * 0.12; });
    fireLight.intensity = (mood === 'day' ? 8 : 16) + Math.sin(t * 11) * 2.5 + Math.sin(t * 17) * 2;
    fxStep(t);
    hots.forEach(g => { const p = 1 + Math.sin(t * 3) * 0.05; if (g.scale.x < 1.2) g.scale.setScalar(p); });
    if (anim) anim(performance.now());
    if (aoPass) aoPass.enabled = !(anim || (drag && drag.moved));
    if (mode !== 'walk') orbit.update();
    composer.render();
  }
  // Estalvi: només les peces grans projecten ombra
  scene.traverse(o => { if (o.isMesh && o.castShadow && o.geometry) { o.geometry.computeBoundingBox(); const sz = new THREE.Vector3(); o.geometry.boundingBox.getSize(sz); sz.multiply(o.getWorldScale(new THREE.Vector3())); if (Math.max(sz.x, sz.y, sz.z) < 0.3) o.castShadow = false; } });
  // Optimització: les matrius de l'escena estàtica es congelen i les ombres es calculen una sola vegada
  scene.traverse(o => { if ((o.isMesh || o.isGroup) && o !== hotGroup && !o.userData.keep) { o.matrixAutoUpdate = false; o.updateMatrix(); } });
  scene.updateMatrixWorld(true); renderer.shadowMap.needsUpdate = true;
  refreshTables(); setNodeView('street'); applyView(); arrive();
  requestAnimationFrame(frame);
  $('loading').classList.add('done');
  window.__m3d = { step: () => { if (anim) anim(performance.now()); }, camera, goTo, setMode, get cur() { return cur; }, NODES, scene, THREE, get yaw() { return yaw; } };
} catch (err) {
  console.error(err);
  const e = document.getElementById('loadErr'); if (e) e.textContent = (window.t ? window.t('No s\'ha pogut carregar la visita 3D (cal connexió per carregar Three.js). ', 'No se pudo cargar la visita 3D (hace falta conexión para cargar Three.js). ') : '') + err.message;
}
