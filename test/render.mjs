/* Software rasterizer used only for visual QA of the game (no GPU in the sandbox).
   Builds the real three.js scene from the game code and renders it to a PNG. */
import { JSDOM } from 'jsdom';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

const ROOT = path.resolve('.');
const html = fs.readFileSync(path.join(ROOT, 'game/index.html'), 'utf8');
const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
const { window } = dom;
window.innerWidth = 1100; window.innerHeight = 700;

const ctx2d = new Proxy({}, {
  get(t, p) {
    if (p === 'canvas') return { width: 128, height: 72 };
    if (p === 'createLinearGradient' || p === 'createRadialGradient') return () => ({ addColorStop() { } });
    return () => { };
  },
  set() { return true; }
});
window.HTMLCanvasElement.prototype.getContext = function (k) { return k === '2d' ? ctx2d : null; };
const load = (f) => window.eval(fs.readFileSync(path.join(ROOT, f), 'utf8'));
load('game/js/three.min.js');
window.eval(`THREE.WebGLRenderer=function(){this.domElement=document.createElement('canvas');this.shadowMap={};this.setPixelRatio=function(){};this.setSize=function(){};this.render=function(){};};window.AudioContext=undefined;`);
for (const f of ['core.js', 'data.js', 'lol.js', 'models.js', 'models_food.js', 'models_stuff.js', 'models_beings.js', 'char.js', 'arena.js', 'profile.js', 'modes.js', 'battle.js', 'ui.js', 'main.js']) load('game/js/' + f);
const OB = window.OB;
const THREE = window.THREE;

/* ---------------------------------------------------------------- PNG out */
function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const t = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])));
  return Buffer.concat([len, t, data, crc]);
}
function writePNG(file, w, h, rgb) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 3 + 1)] = 0;
    rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))
  ]);
  fs.writeFileSync(file, png);
  console.log('wrote', file, (png.length / 1024).toFixed(1) + 'kB');
}

/* ------------------------------------------------------------ rasterizer */
function render(root, camera, W, H, bg, opts = {}) {
  const buf = Buffer.alloc(W * H * 3);
  for (let i = 0; i < W * H; i++) { buf[i * 3] = bg[0]; buf[i * 3 + 1] = bg[1]; buf[i * 3 + 2] = bg[2]; }
  const zbuf = new Float32Array(W * H).fill(Infinity);
  root.updateMatrixWorld(true);
  camera.updateMatrixWorld(true);
  camera.updateProjectionMatrix();
  const vp = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  const light = new THREE.Vector3(0.5, 0.85, 0.35).normalize();
  const tris = [];
  root.traverse((o) => {
    if (!o.isMesh || !o.visible) return;
    const g = o.geometry;
    if (!g || !g.attributes || !g.attributes.position) return;
    const pos = g.attributes.position;
    const idx = g.index;
    const count = idx ? idx.count : pos.count;
    let col = [200, 200, 200];
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    if (m) {
      if (m.color) col = [m.color.r * 255, m.color.g * 255, m.color.b * 255];
      if (m.emissive && m.emissiveIntensity > 0.2) {
        col = [Math.min(255, col[0] + m.emissive.r * 160), Math.min(255, col[1] + m.emissive.g * 160), Math.min(255, col[2] + m.emissive.b * 160)];
      }
      if (m.map && m.transparent) col = [90, 24, 32]; /* mouth texture */
    }
    const wm = o.matrixWorld;
    const v = new THREE.Vector3();
    for (let i = 0; i < count; i += 3) {
      const ia = idx ? idx.getX(i) : i, ib = idx ? idx.getX(i + 1) : i + 1, ic = idx ? idx.getX(i + 2) : i + 2;
      const p0 = new THREE.Vector3().fromBufferAttribute(pos, ia).applyMatrix4(wm);
      const p1 = new THREE.Vector3().fromBufferAttribute(pos, ib).applyMatrix4(wm);
      const p2 = new THREE.Vector3().fromBufferAttribute(pos, ic).applyMatrix4(wm);
      tris.push([p0, p1, p2, col]);
    }
  });
  const tmp = new THREE.Vector4();
  function project(p) {
    tmp.set(p.x, p.y, p.z, 1).applyMatrix4(vp);
    if (tmp.w <= 0.0001) return null;
    return { x: (tmp.x / tmp.w * 0.5 + 0.5) * W, y: (-tmp.y / tmp.w * 0.5 + 0.5) * H, z: tmp.z / tmp.w };
  }
  let drawn = 0;
  for (const [a, b, c, col] of tris) {
    const pa = project(a), pb = project(b), pc = project(c);
    if (!pa || !pb || !pc) continue;
    const minX = Math.max(0, Math.floor(Math.min(pa.x, pb.x, pc.x)));
    const maxX = Math.min(W - 1, Math.ceil(Math.max(pa.x, pb.x, pc.x)));
    const minY = Math.max(0, Math.floor(Math.min(pa.y, pb.y, pc.y)));
    const maxY = Math.min(H - 1, Math.ceil(Math.max(pa.y, pb.y, pc.y)));
    if (maxX < minX || maxY < minY) continue;
    /* normal / shading */
    const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
    const lam = Math.abs(n.dot(light)) * 0.75 + 0.45;
    const cr = Math.min(255, col[0] * lam), cg = Math.min(255, col[1] * lam), cb = Math.min(255, col[2] * lam);
    const area = (pb.x - pa.x) * (pc.y - pa.y) - (pc.x - pa.x) * (pb.y - pa.y);
    if (Math.abs(area) < 0.0001) continue;
    drawn++;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5, py = y + 0.5;
        const w0 = ((pb.x - px) * (pc.y - py) - (pc.x - px) * (pb.y - py)) / area;
        const w1 = ((pc.x - px) * (pa.y - py) - (pa.x - px) * (pc.y - py)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < 0 || w1 < 0 || w2 < 0) continue;
        const z = w0 * pa.z + w1 * pb.z + w2 * pc.z;
        const i = y * W + x;
        if (z >= zbuf[i]) continue;
        zbuf[i] = z;
        buf[i * 3] = cr; buf[i * 3 + 1] = cg; buf[i * 3 + 2] = cb;
      }
    }
  }
  console.log('   triangles:', tris.length, 'rasterized:', drawn);
  return buf;
}

/* =================================================================== main */
fs.mkdirSync('test/out', { recursive: true });

/* ---- 1. character sheet: a few items, front view ---- */
const sheetW = 1000, sheetH = 640;
const sheet = Buffer.alloc(sheetW * sheetH * 3);
const items = ['Холодильник', 'Картошка', 'Унитаз', 'Котлета Хаоса', 'Микроволновка', 'Носок'];
const cw = Math.floor(sheetW / 3), chh = Math.floor(sheetH / 2);
items.forEach((name, idx) => {
  const spec = OB.makeSpec(name, { isPlayer: true });
  const char = OB.Char.build(spec);
  const scene = new THREE.Scene();
  scene.add(char.group);
  char.play('idle');
  char.setEmotion(idx % 2 ? 'happy' : 'normal');
  char.update(0.016);
  const h = char.height;
  const cam = new THREE.PerspectiveCamera(38, cw / chh, 0.1, 100);
  cam.position.set(0, h * 0.55, h * 2.15);
  cam.lookAt(0, h * 0.5, 0);
  const img = render(scene, cam, cw, chh, [26, 12, 40]);
  const ox = (idx % 3) * cw, oy = Math.floor(idx / 3) * chh;
  for (let y = 0; y < chh; y++) {
    img.copy(sheet, ((oy + y) * sheetW + ox) * 3, y * cw * 3, (y + 1) * cw * 3);
  }
  console.log('  item', name, 'rating', spec.rating, 'height', h.toFixed(2));
});
writePNG('test/out/characters.png', sheetW, sheetH, sheet);

/* ---- 2. battle scene from the real battle camera ---- */
OB.App.playerSpec = OB.makeSpec('Мега Холодильник', { isPlayer: true });
OB.App.beginVersus('classic', 'medium');
OB.App.setup.arenaKey = 'kitchen';
OB.App.startBattle();
const battle = OB.App.battle;
battle.player.x = -2.2; battle.entities[1].x = 2.4;
for (let i = 0; i < 90; i++) {
  battle.player.play('idle');
  battle.entities[1].play('idle');
  battle.updateCamera(0.033);
  battle.entities.forEach(e => e.char.update(0.033));
  battle.time += 0.033;
  battle.arena.update(0.033, battle.time);
}
battle.updateCamera(1);
const shot = render(battle.scene, battle.camera, 1100, 700, [20, 10, 30]);
writePNG('test/out/battle.png', 1100, 700, shot);

/* ---- 3. showcase (menu) view ---- */
OB.App.stopBattle();
OB.Showcase.set([{ spec: OB.App.playerSpec }]);
for (let i = 0; i < 20; i++) OB.Showcase.chars.forEach(c => c.char.update(0.033));
OB.Showcase.camera.aspect = 900 / 640; OB.Showcase.camera.updateProjectionMatrix(); OB.Showcase.fit();
const shot2 = render(OB.Showcase.scene, OB.Showcase.camera, 900, 640, [24, 11, 38]);
writePNG('test/out/showcase.png', 900, 640, shot2);

/* ---- 4. contact sheet: EVERY archetype, 3/4 view ---- */
const only = process.env.ONLY_ITEM;
const allArch = only ? [only] : OB.ARCH.map(a => a.key);
const cols = 8, rows = Math.ceil(allArch.length / cols);
const cellW = 190, cellH = 210;
const allW = cols * cellW, allH = rows * cellH;
const allSheet = Buffer.alloc(allW * allH * 3, 12);
allArch.forEach((key, idx) => {
  const arch = OB.ARCH.find(a => a.key === key);
  const spec = OB.makeSpec(arch.kw[0], { arch: arch, isPlayer: true });
  spec.hue = 0;                      /* neutral colours for QA */
  const char = OB.Char.build(spec);
  const scene = new THREE.Scene();
  scene.add(char.group);
  char.play('idle');
  char.update(0.016);
  scene.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(char.body);
  const size = box.getSize(new THREE.Vector3());
  const ctr = box.getCenter(new THREE.Vector3());
  const tanHalf = Math.tan((34 * Math.PI / 180) / 2);
  const aspect = cellW / cellH;
  const distV = (size.y * 0.5) / tanHalf;
  const distH = (Math.max(size.x, size.z) * 0.5) / (tanHalf * aspect);
  const dist = Math.max(distV, distH) * 1.35 + size.z * 0.6;
  const cam = new THREE.PerspectiveCamera(34, aspect, 0.05, 100);
  cam.position.set(ctr.x + size.x * 0.18, ctr.y + size.y * 0.14, ctr.z + dist);
  cam.lookAt(ctr.x, ctr.y, ctr.z);
  let img;
  try { img = render(scene, cam, cellW, cellH, [30, 18, 46]); }
  catch (e) { console.log('render failed for', key, e.message); img = Buffer.alloc(cellW * cellH * 3, 60); }
  const mid = (Math.floor(cellH / 2) * cellW + Math.floor(cellW / 2)) * 3;
  console.log('  cell', key, 'center px', img[mid], img[mid + 1], img[mid + 2]);
  const ox = (idx % cols) * cellW, oy = Math.floor(idx / cols) * cellH;
  for (let y = 0; y < cellH; y++) {
    img.copy(allSheet, ((oy + y) * allW + ox) * 3, y * cellW * 3, (y + 1) * cellW * 3);
  }
});
writePNG('test/out/all_items.png', allW, allH, allSheet);
console.log('sheet order (row-major):');
for (let r = 0; r < rows; r++) console.log('  ' + allArch.slice(r * cols, r * cols + cols).join(' | '));

process.exit(0);
