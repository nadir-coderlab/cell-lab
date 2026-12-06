// The cell in 3D: a cut-open animal cell (and its plant twin) built from primitives in Three.js.
// Drag to turn it, pinch / wheel to zoom, click an organelle to pick it. Colours follow the picture.
import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const COL = {
  membrane:0xf2a48c, cyto:0x7fd6d0, nucleus:0x9b4fd8, nucleusIn:0xb27be0, nucleolus:0xb0105a, rer:0x2f5df0, ribo:0x1b1f6a,
  ser:0x5fdcf2, golgi:0xf6c92e, mito:0xf0592c, mitoIn:0xffa057, lyso:0x1fae35, centr:0xc9a67a, vac:0xdff6ff,
  wall:0xcfd08e, chloro:0x55c22a, grana:0x2f8f1a,
};
const rnd = (a, b) => a + Math.random()*(b - a);
const R = 10, SQ = .82, CUT = 3;              // cell radius, vertical squash, height of the cut
const CUT_R = Math.sqrt(R*R - (CUT/SQ)**2);    // radius of the cut surface

function noiseTex(c1, c2, n = 2600, size = 256, dot = [1, 3]){
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const g = cv.getContext('2d');
  g.fillStyle = c1; g.fillRect(0, 0, size, size);
  for(let i = 0; i < n; i++){ g.fillStyle = c2; g.globalAlpha = Math.random()*.6; g.beginPath(); g.arc(Math.random()*size, Math.random()*size, rnd(dot[0], dot[1]), 0, 6.283); g.fill(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
function fiberTex(){
  const s = 512, cv = document.createElement('canvas'); cv.width = cv.height = s; const g = cv.getContext('2d');
  g.fillStyle = '#d8d6a0'; g.fillRect(0, 0, s, s);
  for(let i = 0; i < 900; i++){ g.strokeStyle = Math.random() < .5 ? 'rgba(150,140,90,.5)' : 'rgba(255,255,230,.6)'; g.lineWidth = rnd(.6, 1.8);
    g.beginPath(); const x = Math.random()*s, y = Math.random()*s, a = rnd(-.5, .5) + (Math.random() < .5 ? 0 : 1.57); g.moveTo(x, y); g.lineTo(x + Math.cos(a)*rnd(30, 120), y + Math.sin(a)*rnd(30, 120)); g.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 2); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({color, roughness:.32, metalness:0, clearcoat:.8, clearcoatRoughness:.25, ...o});

export function mount(host, opts = {}){
  const W = () => host.clientWidth, H = () => host.clientHeight;
  const renderer = new THREE.WebGLRenderer({antialias:true, alpha:false});
  renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.setSize(W(), H());
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none';
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x000000);
  const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  const camera = new THREE.PerspectiveCamera(34, W()/H(), .1, 200); camera.position.set(0, 21, 27);
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(8, 20, 10); scene.add(key);
  scene.add(new THREE.HemisphereLight(0xdff4ff, 0x201810, .5));
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = .08; controls.enablePan = false;
  controls.minDistance = 9; controls.maxDistance = 55; controls.target.set(0, 1.5, 0);
  controls.autoRotate = true; controls.autoRotateSpeed = .7;
  controls.addEventListener('start', () => { controls.autoRotate = false; clearTimeout(mount.t); });
  controls.addEventListener('end', () => { clearTimeout(mount.t); mount.t = setTimeout(() => controls.autoRotate = auto, 9000); });
  let auto = true;

  const cell = new THREE.Group(); scene.add(cell);
  const pickables = []; const byId = {};
  function tag(obj, id){ obj.traverse(o => { o.userData.id = id; if(o.isMesh) pickables.push(o); }); (byId[id] ||= []).push(obj); return obj; }
  const anchor = {};   // id -> Object3D whose world position carries the label

  // ---------- membrane: a squashed sphere with its top sliced off, double layer at the rim
  const thetaCut = Math.acos(CUT/SQ/R);
  const memGeo = new THREE.SphereGeometry(R, 96, 64, 0, Math.PI*2, thetaCut, Math.PI - thetaCut);
  const memTex = noiseTex('#f2a48c', '#ffd2c2', 1800, 256, [2, 6]);
  const membrane = new THREE.Mesh(memGeo, mat(COL.membrane, {map:memTex, transparent:true, opacity:.62, side:THREE.DoubleSide, depthWrite:false, roughness:.25}));
  membrane.scale.y = SQ; membrane.renderOrder = 3; cell.add(tag(membrane, 'membrane'));
  const rimA = new THREE.Mesh(new THREE.TorusGeometry(CUT_R, .16, 12, 160), mat(0xe98a72)); rimA.rotation.x = Math.PI/2; rimA.position.y = CUT; cell.add(tag(rimA, 'membrane'));
  const rimB = new THREE.Mesh(new THREE.TorusGeometry(CUT_R - .42, .1, 10, 160), mat(0xf7b9a6)); rimB.rotation.x = Math.PI/2; rimB.position.y = CUT; cell.add(tag(rimB, 'membrane'));
  anchor.membrane = new THREE.Object3D(); anchor.membrane.position.set(-CUT_R*.62, -3.2, CUT_R*.62); cell.add(anchor.membrane);

  // ---------- cytoplasm: the jelly. The cut surface is a disc; the body below is see-through.
  const cytoTop = new THREE.Mesh(new THREE.CircleGeometry(CUT_R - .2, 128), mat(COL.cyto, {transparent:true, opacity:.42, depthWrite:false, roughness:.1, clearcoat:1, map:noiseTex('#7fd6d0', '#e9ffff', 900, 256, [1, 3])}));
  cytoTop.rotation.x = -Math.PI/2; cytoTop.position.y = CUT - .02; cytoTop.renderOrder = 2; cell.add(tag(cytoTop, 'cytoplasm'));
  const cytoBody = new THREE.Mesh(new THREE.SphereGeometry(R - .35, 64, 48, 0, Math.PI*2, thetaCut + .02, Math.PI - thetaCut - .02),
    mat(COL.cyto, {transparent:true, opacity:.16, depthWrite:false, side:THREE.BackSide}));
  cytoBody.scale.y = SQ; cytoBody.renderOrder = 1; cell.add(cytoBody);
  anchor.cytoplasm = new THREE.Object3D(); anchor.cytoplasm.position.set(6.4, CUT, 4.2); cell.add(anchor.cytoplasm);
  // cytoskeleton: faint fibres just under the surface
  { const pts = []; for(let i = 0; i < 70; i++){ const a = rnd(0, 6.28), r0 = rnd(1, CUT_R - 1), a2 = a + rnd(-.9, .9), r1 = rnd(1, CUT_R - 1);
      pts.push(Math.cos(a)*r0, CUT - rnd(.05, .4), Math.sin(a)*r0, Math.cos(a2)*r1, CUT - rnd(.05, .4), Math.sin(a2)*r1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const ls = new THREE.LineSegments(g, new THREE.LineBasicMaterial({color:0xffffff, transparent:true, opacity:.28})); cell.add(ls);
    anchor.cytoskeleton = new THREE.Object3D(); anchor.cytoskeleton.position.set(4.5, CUT, 6.5); cell.add(anchor.cytoskeleton); }

  // ---------- nucleus: double envelope with pores, cut open with a wedge, nucleolus inside
  const nucG = new THREE.Group(); nucG.position.set(-2.6, 2.3, -1.4); cell.add(nucG);
  { const r = 2.9, phi0 = Math.PI*.75, phiL = Math.PI*1.5;
    const chrom = noiseTex('#8c3fc8', '#d9a8ff', 3200, 256, [1, 2.5]);
    const outer = new THREE.Mesh(new THREE.SphereGeometry(r, 72, 54, phi0, phiL), mat(COL.nucleus, {side:THREE.DoubleSide}));
    const inner = new THREE.Mesh(new THREE.SphereGeometry(r*.94, 72, 54, phi0, phiL), mat(COL.nucleusIn, {side:THREE.BackSide, map:chrom, roughness:.6}));
    nucG.add(tag(outer, 'nucleus'), tag(inner, 'nucleus'));
    for(const phi of [phi0, phi0 + phiL]){
      const face = new THREE.Mesh(new THREE.CircleGeometry(r*.97, 48, -Math.PI/2, Math.PI), mat(COL.nucleusIn, {map:chrom, side:THREE.DoubleSide, roughness:.7}));
      face.rotation.y = Math.PI + phi; nucG.add(tag(face, 'nucleus'));
    }
    // nuclear pores
    const pore = new THREE.TorusGeometry(.12, .045, 8, 16), pm = mat(0x5a1f8c);
    const n = 60, inst = new THREE.InstancedMesh(pore, pm, n); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(); let k = 0;
    while(k < n){ v.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(); let ph = Math.atan2(v.z, -v.x); if(ph < 0) ph += 6.283;
      let rel = ph - ((phi0 + 6.283) % 6.283); if(rel < 0) rel += 6.283; if(rel > phiL - .08) continue;
      q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), v); m4.compose(v.clone().multiplyScalar(r + .02), q, new THREE.Vector3(1, 1, 1)); inst.setMatrixAt(k++, m4); }
    nucG.add(tag(inst, 'nucleus'));
    const nl = new THREE.Mesh(new THREE.SphereGeometry(1.05, 40, 30), mat(COL.nucleolus, {map:noiseTex('#b0105a', '#ff5aa8', 2400, 256, [1, 2]), roughness:.55}));
    nl.position.set(.2, -.1, .2); nucG.add(tag(nl, 'nucleolus'));
    anchor.nucleus = new THREE.Object3D(); anchor.nucleus.position.set(-1.2, 2.5, -1.4); nucG.add(anchor.nucleus);
    anchor.nucleolus = new THREE.Object3D(); anchor.nucleolus.position.set(.5, .7, .6); nucG.add(anchor.nucleolus);
  }
  // ---------- rough ER: stacked wavy sheets hugging the nucleus, studded with ribosomes
  const rerG = new THREE.Group(); nucG.add(rerG);
  { const rm = mat(COL.rer, {side:THREE.DoubleSide, roughness:.45}); const riboPts = [];
    for(let i = 0; i < 5; i++){
      const rad = 3.35 + i*.48, h = 1.5 - i*.12, t0 = Math.PI*.95, tl = Math.PI*1.25;
      const g = new THREE.CylinderGeometry(rad, rad, h, 120, 6, true, t0, tl); const p = g.attributes.position;
      for(let j = 0; j < p.count; j++){ const x = p.getX(j), z = p.getZ(j), a = Math.atan2(x, z);
        const w = 1 + .07*Math.sin(a*9 + i*1.7); p.setX(j, x*w); p.setZ(j, z*w); p.setY(j, p.getY(j) + .25*Math.sin(a*5 + i)); }
      g.computeVertexNormals(); const sheet = new THREE.Mesh(g, rm); sheet.position.y = .25; rerG.add(sheet);
      for(let j = 0; j < 150; j++){ const a = t0 + Math.random()*tl, y = rnd(-h/2, h/2); const w = 1 + .07*Math.sin(a*9 + i*1.7);
        riboPts.push([Math.sin(a)*(rad*w + .07), y + .25 + .25*Math.sin(a*5 + i), Math.cos(a)*(rad*w + .07)]); }
    }
    tag(rerG, 'rer');
    const ri = new THREE.InstancedMesh(new THREE.SphereGeometry(.07, 8, 6), mat(COL.ribo), riboPts.length); const m4 = new THREE.Matrix4();
    riboPts.forEach((p, i) => { m4.makeTranslation(p[0], p[1], p[2]); ri.setMatrixAt(i, m4); }); rerG.add(tag(ri, 'ribosome'));
    anchor.rer = new THREE.Object3D(); anchor.rer.position.set(-3.9, 1.2, -2.6); nucG.add(anchor.rer);
    anchor.ribosome = new THREE.Object3D(); anchor.ribosome.position.set(-4.4, .9, -.6); nucG.add(anchor.ribosome);
  }
  // ---------- smooth ER: branching tubes
  const serG = new THREE.Group(); serG.position.set(.6, CUT - .25, 3.4); cell.add(serG);
  { const sm = mat(COL.ser, {roughness:.2, clearcoat:1});
    const paths = [[[-3, 0, 0], [-1.5, .3, .8], [0, 0, .2], [1.6, .3, 1], [3, 0, .4]], [[-1.5, .3, .8], [-1.2, .2, 2.2], [-.2, .4, 2.8]],
                   [[0, 0, .2], [.4, .2, -1.2], [1.4, .1, -1.8]], [[1.6, .3, 1], [1.8, .4, 2.4], [2.9, .2, 2.9]], [[-3, 0, 0], [-3.6, .2, -1.2]]];
    for(const p of paths){ const c = new THREE.CatmullRomCurve3(p.map(a => new THREE.Vector3(...a))); serG.add(new THREE.Mesh(new THREE.TubeGeometry(c, 40, .24, 12), sm)); }
    tag(serG, 'ser'); anchor.ser = new THREE.Object3D(); anchor.ser.position.set(1.6, .4, 1); serG.add(anchor.ser);
  }
  // ---------- Golgi: curved stacked sacs, vesicles budding off
  const golG = new THREE.Group(); golG.position.set(5.2, CUT + .15, -.4); golG.rotation.y = -.5; cell.add(golG);
  { const gm = mat(COL.golgi, {roughness:.3});
    for(let i = 0; i < 5; i++){ const g = new THREE.SphereGeometry(1, 48, 16); const p = g.attributes.position; const sx = 2.4 - i*.22, sz = 1.05 - i*.06;
      for(let j = 0; j < p.count; j++){ const x = p.getX(j)*sx, z = p.getZ(j)*sz; p.setXYZ(j, x, p.getY(j)*.17 + .1*x*x - .2, z); }
      g.computeVertexNormals(); const s = new THREE.Mesh(g, gm); s.position.set(0, i*.36, i*.12); golG.add(s); }
    for(let i = 0; i < 9; i++){ const v = new THREE.Mesh(new THREE.SphereGeometry(rnd(.14, .24), 16, 12), gm); const a = rnd(0, 6.28);
      v.position.set(Math.cos(a)*rnd(2.4, 3.1), rnd(-.2, 1.4), Math.sin(a)*rnd(1, 1.6)); golG.add(v); }
    tag(golG, 'golgi'); anchor.golgi = new THREE.Object3D(); anchor.golgi.position.set(0, 1.7, .4); golG.add(anchor.golgi);
    const ves = new THREE.Group(); for(let i = 0; i < 4; i++){ const v = new THREE.Mesh(new THREE.SphereGeometry(.2, 16, 12), gm); v.position.set(2.9 + i*.55, .3 + i*.05, 1.4 + i*.3); ves.add(v); }
    golG.add(tag(ves, 'vesicle')); anchor.vesicle = new THREE.Object3D(); anchor.vesicle.position.set(3.6, .4, 1.8); golG.add(anchor.vesicle);
  }
  // ---------- mitochondria: two cut open (cristae inside), the rest whole
  const mitoMat = mat(COL.mito, {roughness:.4, side:THREE.DoubleSide, map:noiseTex('#f0592c', '#ff8a5a', 900, 128, [1, 3])}), mitoIn = mat(COL.mitoIn, {roughness:.5, side:THREE.DoubleSide});
  function mito(open){
    const g = new THREE.Group(), L = 1.5, r = .72;
    if(open){
      const prof = []; for(let i = 0; i <= 24; i++){ const a = -Math.PI/2 + Math.PI*i/24; prof.push(new THREE.Vector2(Math.cos(a)*r, Math.sin(a)*r + (a > 0 ? L/2 : -L/2))); }
      const shell = new THREE.Mesh(new THREE.LatheGeometry(prof, 40, Math.PI/2, Math.PI), mitoMat); shell.rotation.z = Math.PI/2; g.add(shell);
      const lid = new THREE.Mesh(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p.x*.86, p.y*.95)), 40, Math.PI/2, Math.PI), mitoIn); lid.rotation.z = Math.PI/2; g.add(lid);
      for(let i = 0; i < 7; i++){ const x = -1.3 + i*.43; const plate = new THREE.Mesh(new THREE.BoxGeometry(.09, .5, (i % 2 ? .95 : .95)), mitoIn);
        plate.position.set(x, -.25, i % 2 ? .18 : -.18); g.add(plate); }
    } else { const c = new THREE.Mesh(new THREE.CapsuleGeometry(r, L, 12, 24), mitoMat); c.rotation.z = Math.PI/2; g.add(c); }
    return g;
  }
  const MITO = [[-5.8, 3.4, true, .4], [1.4, 6.3, true, -.2], [5.2, -4.6, false, 1.1], [-1.8, -6.6, false, .2], [7.3, 3.2, false, -1.2], [-6.8, -3.4, false, 2]];
  const mitos = MITO.map(([x, z, open, ry], i) => { const m = mito(open); m.position.set(x, CUT + (open ? .05 : .1), z); m.rotation.y = ry; cell.add(tag(m, 'mito')); return m; });
  anchor.mito = new THREE.Object3D(); anchor.mito.position.set(0, .7, 0); mitos[1].add(anchor.mito);
  // ---------- lysosomes, small vacuoles, centrioles
  const lysos = [[-4.2, 6.1], [3.6, -7.2], [7.6, -1.6], [-7.6, .9], [-.4, -4.2]].map(([x, z]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(.5, 32, 24), mat(COL.lyso, {roughness:.08, clearcoat:1}));
    s.position.set(x, CUT + .25, z); cell.add(tag(s, 'lysosome')); return s; });
  anchor.lysosome = new THREE.Object3D(); anchor.lysosome.position.set(0, .5, 0); lysos[0].add(anchor.lysosome);
  const vacs = [[-7.3, 4.6, .8], [6.6, -5.2, .65], [3.6, 3.6, .45]].map(([x, z, r]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), mat(COL.vac, {transparent:true, opacity:.45, roughness:.02, clearcoat:1}));
    s.position.set(x, CUT + .2, z); cell.add(tag(s, 'vacuole')); return s; });
  anchor.vacuole = new THREE.Object3D(); anchor.vacuole.position.set(0, .9, 0); vacs[0].add(anchor.vacuole);
  const cenG = new THREE.Group(); cenG.position.set(2.2, CUT + .7, -3.4); cell.add(cenG);
  { const cm = mat(COL.centr, {roughness:.5});
    const one = () => { const g = new THREE.Group(); for(let i = 0; i < 9; i++){ const a = i/9*6.283; for(let t = 0; t < 3; t++){
      const c = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 1.5, 8), cm); const rr = .42 + t*.0; c.position.set(Math.cos(a + t*.12)*(rr - t*.05), 0, Math.sin(a + t*.12)*(rr - t*.05)); g.add(c); } } return g; };
    const c1 = one(); c1.position.set(0, .2, 0); const c2 = one(); c2.rotation.z = Math.PI/2; c2.position.set(.9, -.25, .6); cenG.add(c1, c2);
    tag(cenG, 'centriole'); anchor.centriole = new THREE.Object3D(); anchor.centriole.position.set(0, 1, 0); cenG.add(anchor.centriole); }
  // free ribosomes
  { const n = 120, ri = new THREE.InstancedMesh(new THREE.SphereGeometry(.06, 8, 6), mat(COL.ribo), n); const m4 = new THREE.Matrix4();
    for(let i = 0; i < n; i++){ const a = rnd(0, 6.28), r = Math.sqrt(Math.random())*(CUT_R - .8); m4.makeTranslation(Math.cos(a)*r, CUT + .02, Math.sin(a)*r); ri.setMatrixAt(i, m4); }
    cell.add(tag(ri, 'ribosome')); }

  // ---------- plant parts (hidden in the animal cell)
  const plant = new THREE.Group(); plant.visible = false; cell.add(plant);
  const wall = new THREE.Mesh(new THREE.SphereGeometry(R + .55, 96, 64, 0, Math.PI*2, Math.acos(CUT/SQ/(R + .55)) - .015, Math.PI - Math.acos(CUT/SQ/(R + .55)) + .015),
    mat(COL.wall, {map:fiberTex(), side:THREE.DoubleSide, roughness:.85, clearcoat:0}));
  wall.scale.y = SQ; plant.add(tag(wall, 'wall'));
  const wallRim = new THREE.Mesh(new THREE.RingGeometry(CUT_R + .05, Math.sqrt((R + .55)**2 - (CUT/SQ)**2) + .02, 160), mat(0xe4e2b0, {map:fiberTex(), side:THREE.DoubleSide, roughness:.9, clearcoat:0}));
  wallRim.rotation.x = -Math.PI/2; wallRim.position.y = CUT + .01; plant.add(tag(wallRim, 'wall'));
  anchor.wall = new THREE.Object3D(); anchor.wall.position.set(CUT_R*.55, -4, CUT_R*.6); plant.add(anchor.wall);
  const cvac = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), mat(COL.vac, {transparent:true, opacity:.38, roughness:0, clearcoat:1, depthWrite:false}));
  cvac.scale.set(4.4, 2.1, 3.9); cvac.position.set(1.4, CUT - .3, -.2); cvac.renderOrder = 4; plant.add(tag(cvac, 'cvac'));
  anchor.cvac = new THREE.Object3D(); anchor.cvac.position.set(1.4, CUT + 1.9, -.2); plant.add(anchor.cvac);
  const chloros = [[-7.2, 1.6, .3], [-3.4, 6.8, -.5], [4.6, 6.4, .6], [8, -2.6, 1.3], [2.4, -7.6, .1]].map(([x, z, ry], i) => {
    const g = new THREE.Group(); const open = i % 2 === 0;
    const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24, 0, Math.PI*2, open ? Math.PI*.42 : 0, open ? Math.PI*.58 : Math.PI), mat(COL.chloro, {side:THREE.DoubleSide, roughness:.35}));
    shell.scale.set(1.45, .8, .85); g.add(shell);
    if(open) for(let s = 0; s < 3; s++) for(let d = 0; d < 4; d++){ const disc = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, .1, 20), mat(COL.grana, {roughness:.4}));
      disc.position.set(-.75 + s*.75, -.05 + d*.13, 0); g.add(disc); }
    g.position.set(x, CUT + .15, z); g.rotation.y = ry; plant.add(tag(g, 'chloro')); return g; });
  anchor.chloro = new THREE.Object3D(); anchor.chloro.position.set(0, .9, 0); chloros[0].add(anchor.chloro);

  const AIM = {nucleus:nucG, nucleolus:nucG, golgi:golG, vesicle:golG, mito:mitos[1], lysosome:lysos[0], centriole:cenG, ser:serG, vacuole:vacs[0], chloro:chloros[0]};
  // ---------- animal <-> plant
  const animalOnly = [...lysos, cenG]; const N0 = nucG.position.clone(), G0 = golG.position.clone();
  const N1 = new THREE.Vector3(-5.2, 2.3, -3), G1 = new THREE.Vector3(6.2, CUT + .15, 2.2);
  let mode = 'animal', mk = 0;
  function setMode(m){ mode = m; }

  // ---------- labels (same look as the picture's hotspots)
  const layer = document.createElement('div'); layer.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden'; host.appendChild(layer);
  const labels = {};
  function label(id){ if(labels[id]) return labels[id]; const d = opts.info(id); if(!d) return null;
    const el = document.createElement('div'); el.className = 'hs lab'; el.innerHTML = `<div class="dot"></div><div class="lb"><span class="t">${d.ar}</span><small>${d.en}</small></div>`;
    el.querySelector('.dot').onclick = el.querySelector('.lb').onclick = e => { e.stopPropagation(); pick(id); };
    layer.appendChild(el); return labels[id] = {el, vis:0}; }
  let shown = [], sel = null;
  function setLabels(ids){ shown = ids.slice(); for(const L of Object.values(labels)) L.el.classList.remove('ok', 'no'); }

  // ---------- picking
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(); let down = null, hoverId = null;
  renderer.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', e => { if(!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const id = hit(e); if(id) pick(id); });
  renderer.domElement.addEventListener('pointermove', e => { if(e.buttons) return; const id = hit(e); if(id !== hoverId){ hoverId = id; renderer.domElement.style.cursor = id ? 'pointer' : 'grab'; } });
  function hit(e){ const r = renderer.domElement.getBoundingClientRect(); mouse.set((e.clientX - r.left)/r.width*2 - 1, -(e.clientY - r.top)/r.height*2 + 1);
    ray.setFromCamera(mouse, camera); const hits = ray.intersectObjects(pickables.filter(o => visible(o)), false);
    // prefer anything that is not the see-through jelly or skin when both are hit
    const order = hits.map(h => h.object.userData.id); const solid = order.find(id => !['cytoplasm', 'membrane', 'cvac', 'wall'].includes(id));
    return solid && hits.findIndex(h => h.object.userData.id === solid) < 4 ? solid : order[0]; }
  function visible(o){ for(let p = o; p; p = p.parent) if(!p.visible) return false; return true; }
  function pick(id){ sel = id; if(!shown.includes(id)) shown.push(id); opts.onPick?.(id); }

  // ---------- loop
  let running = false, raf = 0, last = performance.now(), wantDist = null, baseDist = 34, goalT = null, goalPhi = null, hl = [];
  const sph = new THREE.Spherical();
  const tmp = new THREE.Vector3(), glowMats = new Map();
  function frame(now){
    if(!running) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last)/1000); last = now;
    mk += ((mode === 'plant' ? 1 : 0) - mk)*Math.min(1, dt*3);
    plant.visible = mk > .02; plant.scale.setScalar(.96 + .04*mk);
    plant.traverse(o => { if(o.material){ o.material.transparent = true; o.material.opacity = (o.userData.baseOp ??= o.material.opacity)*mk; } });
    animalOnly.forEach(o => { o.visible = mk < .98; o.scale.setScalar(1 - mk*.999); });
    mitos[5].visible = mk < .5; nucG.position.lerpVectors(N0, N1, mk); nucG.scale.setScalar(1 - .14*mk); golG.position.lerpVectors(G0, G1, mk);
    if(goalT){ const k = Math.min(1, dt*3.2); tmp.copy(goalT).sub(controls.target).multiplyScalar(k); controls.target.add(tmp); camera.position.add(tmp); if(tmp.lengthSq() < 1e-6) goalT = null; }
    if(goalPhi !== null){ tmp.copy(camera.position).sub(controls.target); sph.setFromVector3(tmp); sph.phi += (goalPhi - sph.phi)*Math.min(1, dt*2.5);
      tmp.setFromSpherical(sph); camera.position.copy(controls.target).add(tmp); if(Math.abs(goalPhi - sph.phi) < .002) goalPhi = null; }
    if(wantDist !== null){ const d = camera.position.distanceTo(controls.target); const nd = d + (wantDist - d)*Math.min(1, dt*4);
      tmp.copy(camera.position).sub(controls.target).setLength(nd); camera.position.copy(controls.target).add(tmp); if(Math.abs(nd - wantDist) < .05) wantDist = null; }
    controls.update();
    // gentle life: organelles bob
    const t = now/1000; mitos.forEach((m, i) => m.position.y = CUT + .08 + .05*Math.sin(t*1.3 + i)); lysos.forEach((l, i) => l.position.y = CUT + .25 + .07*Math.sin(t*1.7 + i*2));
    // selected organelle glows
    for(const [id, objs] of Object.entries(byId)) objs.forEach(o => o.traverse(m => { if(!m.isMesh || !m.material.emissive) return;
      const on = id === sel || hl.includes(id) || (id === hoverId && id !== 'cytoplasm' && id !== 'membrane'); m.material.emissive.setHex(on ? 0x332200 : 0); m.material.emissiveIntensity = on ? .6 + .4*Math.sin(t*5) : 0; }));
    renderer.render(scene, camera);
    // labels
    const w = W(), h = H(); const mob = w < 700;
    for(const id of Object.keys(labels)) if(!shown.includes(id)) labels[id].el.style.opacity = 0;
    for(const id of shown){ const a = anchor[id]; if(!a || !visible(a)) { if(labels[id]) labels[id].el.style.opacity = 0; continue; } const L = label(id); if(!L) continue;
      a.getWorldPosition(tmp); const dist = camera.position.distanceTo(tmp); tmp.project(camera);
      const x = (tmp.x*.5 + .5)*w, y = (-tmp.y*.5 + .5)*h; const front = tmp.z < 1;
      L.el.style.transform = `translate(${x}px,${y}px)`; L.el.style.opacity = front ? 1 : 0;
      L.el.classList.toggle('sel', id === sel);
      const lb = L.el.querySelector('.lb'); const dx = x < w/2 ? -1 : 1; const ox = dx*(mob ? 60 : 90), oy = -(mob ? 30 : 46);
      const hw = (lb.offsetWidth || 100)/2 + 8; const cx = Math.max(hw, Math.min(w - hw, x + ox)); lb.style.left = (cx - x) + 'px'; lb.style.top = oy + 'px';
      L.el.querySelector('.dot').style.pointerEvents = 'auto'; }
  }
  function start(){ if(running) return; running = true; last = performance.now(); resize(); raf = requestAnimationFrame(frame); }
  function stop(){ running = false; cancelAnimationFrame(raf); }
  function resize(){ renderer.setSize(W(), H()); camera.aspect = W()/H(); camera.updateProjectionMatrix(); }
  addEventListener('resize', () => running && resize());
  return {debug(){ return {pos:camera.position.toArray().map(v => +v.toFixed(2)), dist:+camera.position.distanceTo(controls.target).toFixed(2), auto:controls.autoRotate}; }, start, stop, setMode, setLabels, select(id){ sel = id; if(id && !shown.includes(id)) shown.push(id); },
    zoom(z){ wantDist = baseDist/z; },
    focus(f = {}){ baseDist = f.dist || 34; wantDist = baseDist; goalPhi = f.phi ?? 1.0;
      const o = f.id && (AIM[f.id] || byId[f.id]?.[0]);
      goalT = o ? (o.getWorldPosition(new THREE.Vector3()).setY(Math.max(1.5, o.getWorldPosition(new THREE.Vector3()).y))) : new THREE.Vector3(0, 1.5, 0); },
    aim(id, dist){ const o = AIM[id]; if(!o) return; goalT = o.getWorldPosition(new THREE.Vector3()); if(dist){ baseDist = dist; wantDist = dist; } },
    highlight(ids){ hl = ids || []; },
    mark(id, cls){ const L = label(id); if(!L) return; L.el.classList.remove('ok', 'no'); if(cls) L.el.classList.add(cls); if(!shown.includes(id)) shown.push(id); }, setAuto(v){ auto = v; controls.autoRotate = v; }, get mode(){ return mode; },
    view(theta, phi){ const d = camera.position.distanceTo(controls.target); camera.position.setFromSphericalCoords(d, phi, theta).add(controls.target); },
    screenOf(id){ const a = anchor[id]; if(!a) return null; a.getWorldPosition(tmp); tmp.project(camera); const r = host.getBoundingClientRect(); return [r.left + (tmp.x*.5 + .5)*W(), r.top + (-tmp.y*.5 + .5)*H()]; },
    canvas: renderer.domElement};
}
