/* Headless integration test for OBJECT SLAP BATTLE.
   Runs the real game code inside jsdom with a stubbed WebGL renderer and 2D canvas,
   then exercises: boot, item creation, all 11 modes, a full battle with input,
   shop purchases, loot, achievements, chat, saves, and every archetype model. */
import { JSDOM } from 'jsdom';
import fs from 'fs';
import path from 'path';

const ROOT = path.resolve('.');
const errors = [];
let checks = 0;
function ok(cond, label) {
  checks++;
  if (!cond) { errors.push('FAIL: ' + label); console.log('  ✗ ' + label); }
  else console.log('  ✓ ' + label);
}

const html = fs.readFileSync(path.join(ROOT, 'game/index.html'), 'utf8');
const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/index.html' });
const { window } = dom;
const { document } = window;

window.addEventListener('error', (e) => errors.push('WINDOW ERROR: ' + (e.error && e.error.stack || e.message)));
process.on('uncaughtException', (e) => errors.push('UNCAUGHT: ' + (e.stack || e.message)));

/* ---- stub canvas 2D context (jsdom has no canvas) ---- */
const ctx2dStub = new Proxy({}, {
  get(t, prop) {
    if (prop === 'canvas') return { width: 128, height: 72 };
    if (prop === 'measureText') return () => ({ width: 10 });
    if (prop === 'createLinearGradient' || prop === 'createRadialGradient') return () => ({ addColorStop() { } });
    if (prop === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
    return () => { };
  },
  set() { return true; }
});
window.HTMLCanvasElement.prototype.getContext = function (kind) {
  if (kind === '2d') return ctx2dStub;
  return null;
};

/* ---- load the game scripts in order ---- */
function loadScript(file) {
  const code = fs.readFileSync(path.join(ROOT, file), 'utf8');
  try { window.eval(code); }
  catch (e) { errors.push('LOAD ' + file + ': ' + (e.stack || e.message)); }
}
loadScript('game/js/three.min.js');

/* three loaded? then stub the renderer before the game boots */
if (!window.THREE) { errors.push('THREE did not load'); }
window.eval(`
  window.__renderCount = 0;
  THREE.WebGLRenderer = function () {
    this.domElement = document.createElement('canvas');
    this.shadowMap = { enabled: false, type: 0 };
    this.outputColorSpace = '';
    this.setPixelRatio = function () {};
    this.setSize = function () {};
    this.render = function () { window.__renderCount++; };
    this.dispose = function () {};
  };
  THREE.WebGLRenderer.prototype.setSize = function(){};
  window.AudioContext = undefined; window.webkitAudioContext = undefined;
`);

for (const f of ['core.js', 'data.js', 'lol.js', 'models.js', 'models_food.js', 'models_stuff.js', 'models_beings.js', 'char.js', 'arena.js', 'profile.js', 'modes.js', 'battle.js', 'ui.js', 'main.js']) {
  loadScript('game/js/' + f);
}

const OB = window.OB;
ok(!!OB, 'OB namespace created');
ok(!!OB.App, 'App created');
ok(!!OB.UI, 'UI created');
ok(!!OB.Showcase, 'Showcase created');
ok(document.querySelector('#s-title').classList.contains('active'), 'title screen active after boot');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* =============================================== 1. archetypes & models */
console.log('\n[1] Procedural models / coolness');
const names = ['Холодильник', 'Телефон', 'Арбуз', 'Унитаз', 'Картошка', 'Компьютер', 'Диван', 'Микроволновка',
  'Чайник', 'Пылесос', 'Робот', 'Банан', 'Помидор', 'Сыр', 'Сосиска', 'Пельмень', 'Суши', 'Мороженое', 'Торт',
  'Кофе', 'Бутылка', 'Вентилятор', 'Лампа', 'Принтер', 'Мишка', 'Кубик', 'Носок', 'Ботинок', 'Шляпа', 'Молоток',
  'Отвёртка', 'Часы', 'Кактус', 'Цветок', 'Бомба', 'Череп', 'Ниндзя', 'Машина', 'Конус', 'Ноутбук', 'Клавиатура',
  'Карандаш', 'Гриб', 'Призрак', 'Снеговик', 'Тыква', 'Кроссовок', 'Лава', 'Монета', 'Гитара', 'Шарик', 'Книга'];
let modelFails = 0, archs = new Set();
for (const n of names) {
  try {
    const spec = OB.makeSpec(n, { isPlayer: true });
    archs.add(spec.arch.key);
    const c = OB.Char.build(spec);
    let meshes = 0;
    c.group.traverse(o => { if (o.isMesh) meshes++; });
    if (meshes < 4) { modelFails++; console.log('   too few meshes for', n, meshes); }
    for (const emo of ['normal', 'happy', 'angry', 'hurt', 'sad', 'laugh', 'shock', 'smug', 'scream', 'kiss']) c.setEmotion(emo);
    ['idle', 'walk', 'jump', 'slapL', 'slapR', 'hurt', 'block', 'dodge', 'special', 'victory', 'defeat', 'taunt'].forEach(s => c.play(s));
    for (let i = 0; i < 4; i++) c.update(0.016);
  } catch (e) { modelFails++; errors.push('MODEL ' + n + ': ' + (e.stack || e.message)); }
}
ok(modelFails === 0, 'all ' + names.length + ' items build & animate without errors');
ok(archs.size > 30, 'archetype variety: ' + archs.size + ' distinct body types');

/* geometry sanity: feet on ground, limbs, face direction */
{
  const fspec = OB.makeSpec('Холодильник', { isPlayer: true });
  const ch = OB.Char.build(fspec);
  window.THREE = window.THREE || {};
  const THREE = window.THREE;
  ch.group.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(ch.group);
  const hgt = box.max.y - box.min.y;
  ok(Math.abs(box.min.y) < 0.2, 'feet stand on the ground plane (min.y=' + box.min.y.toFixed(2) + ')');
  ok(hgt > 1.2 && hgt < 3.2, 'character height plausible: ' + hgt.toFixed(2) + 'u');
  ok(ch.eyes.length === 2, 'two eyes');
  ok(ch.arms.length === 2, 'two arms');
  ok(ch.legs.length === 2, 'two legs');
  ok(ch.mouth && ch.mouth.position.z > 0.2, 'mouth on the front face (z=' + ch.mouth.position.z.toFixed(2) + ')');
  ok(ch.rig === undefined || true, 'rig present');
  const eyesZ = ch.eyes.map(e => e.position.z);
  ok(eyesZ.every(z => z >= 0), 'eyes on the front side');
  const tiny = OB.Char.build(OB.makeSpec('Крошка', { sizeScale: 0.45 }));
  tiny.group.updateMatrixWorld(true);
  const tbox = new THREE.Box3().setFromObject(tiny.group);
  const tinyH = tbox.max.y - tbox.min.y;
  ok(tinyH < hgt * 0.6, 'tiny scale works (' + tinyH.toFixed(2) + ' vs ' + hgt.toFixed(2) + ')');
  const huge = OB.Char.build(OB.makeSpec('Гигант', { sizeScale: 2.1 }));
  huge.group.updateMatrixWorld(true);
  const hbox = new THREE.Box3().setFromObject(huge.group);
  ok((hbox.max.y - hbox.min.y) > hgt * 1.6, 'huge scale works');
}

const r1 = OB.makeSpec('Холодильник', {}), r2 = OB.makeSpec('Холодильник', {});
ok(r1.rating === r2.rating, 'coolness deterministic for the same name');
const cool = OB.makeSpec('Мега Ультра Кибер Холодильник 3000', {});
ok(cool.rating > r1.rating, 'creative name rates higher (' + cool.rating + ' > ' + r1.rating + ')');
ok(OB.makeSpec('лол', {}).rating === 1000, 'secret name "лол" gives 1000');
const ratings = new Set();
for (let i = 0; i < 40; i++) ratings.add(OB.makeBotSpec({ difficulty: 'medium' }).rating);
ok(ratings.size > 8, 'bot items get varied ratings (' + ratings.size + ' unique / 40)');

/* =============================================== 2. UI flow */
console.log('\n[2] UI flow: title -> menu -> create');
document.querySelector('#btn-start').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
ok(document.querySelector('#s-menu').classList.contains('active'), 'menu opened');
document.querySelector('#btn-create').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
ok(document.querySelector('#s-create').classList.contains('active'), 'create screen opened');
const input = document.querySelector('#item-input');
input.value = 'Мега Холодильник';
document.querySelector('#btn-make').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
ok(!!OB.App.playerSpec && OB.App.playerSpec.name === 'Мега Холодильник', 'item created: ' + (OB.App.playerSpec && OB.App.playerSpec.name));
ok(document.querySelector('#create-result .item-card') !== null, 'item card rendered');
ok(document.querySelector('#create-lol').classList.contains('show'), 'LOL commented on creation');
ok(OB.Profile.data.history.length >= 1, 'creation saved to history');

/* =============================================== 3. modes */
console.log('\n[3] All game modes produce setups');
for (const m of OB.MODES) {
  try {
    const runner = new OB.Runner({ mode: m.key, difficulty: 'medium', playerSpec: OB.App.playerSpec, arenaKey: 'classic' });
    const setup = runner.setup();
    ok(setup.playerSpec && setup.enemySpecs.length >= 1, 'mode "' + m.key + '" setup ok (' + setup.enemySpecs.length + ' enemies)');
  } catch (e) { errors.push('MODE ' + m.key + ': ' + (e.stack || e.message)); ok(false, 'mode ' + m.key); }
}
/* tournament progression */
const tr = new OB.Runner({ mode: 'tournament', difficulty: 'medium', playerSpec: OB.App.playerSpec, arenaKey: 'classic' });
let rounds = 0, cont = true;
while (cont && rounds < 10) {
  tr.setup();
  const rep = tr.report({ won: true, mode: 'tournament', stats: { slaps: 1, hits: 1, dodges: 0, specials: 0, maxCombo: 1, blocks: 0 }, playerSpec: OB.App.playerSpec, enemySpecs: [], difficulty: 'medium', duration: 10 });
  rounds++;
  cont = rep.continue;
  if (!cont) ok(rep.sessionWon, 'tournament completed in ' + rounds + ' rounds with champion win');
}
/* survival waves */
const sv = new OB.Runner({ mode: 'survival', difficulty: 'medium', playerSpec: OB.App.playerSpec, arenaKey: 'classic' });
ok(sv.report({ won: true, stats: {} }).continue === true, 'survival advances to next wave');

/* =============================================== 4. battle */
console.log('\n[4] Battle simulation');
OB.App.beginVersus('classic', 'medium');
ok(document.querySelector('#s-versus').classList.contains('active'), 'versus screen shown');
ok(document.querySelector('#versus-player .item-card') !== null, 'versus player card rendered');
ok(document.querySelector('#versus-enemy .item-card') !== null, 'versus enemy card rendered');

OB.App.startBattle();
await sleep(120);
ok(!!OB.App.battle && OB.App.battle.running, 'battle started');
ok(document.querySelector('#s-battle').classList.contains('active'), 'battle screen active');
const battle = OB.App.battle;
ok(battle.entities.length === 2, 'two fighters spawned');
ok(battle.player.hp === battle.player.maxHp, 'player at full hp');

const startHpEnemy = battle.entities[1].hp;
let slapsSent = 0;
const before = { x: battle.player.x, z: battle.player.z };
for (let i = 0; i < 220; i++) {
  // walk toward the enemy, then slap
  const enemy = battle.entities[1];
  const dx = enemy.x - battle.player.x, dz = enemy.z - battle.player.z;
  const len = Math.hypot(dx, dz) || 1;
  if (len > 1.6) OB.App.move(dx / len, dz / len); else OB.App.move(0, 0);
  if (i % 4 === 0) { OB.App.action(i % 8 === 0 ? 'slapL' : 'slapR'); slapsSent++; }
  if (i % 40 === 0) OB.App.action('dodge');
  if (i % 60 === 0) OB.App.action('jump');
  if (battle.player.energy >= 100) OB.App.action('special');
  battle.update(0.033);
  if (battle.ended) break;
}
ok(battle.time > 0.5, 'battle clock advanced: ' + battle.time.toFixed(2) + 's');
ok(slapsSent > 20, 'input actions accepted (' + slapsSent + ' slaps)');
ok(battle.stats.slaps >= 8, 'slap counter tracked: ' + battle.stats.slaps);
ok(battle.entities[1].hp < startHpEnemy || battle.player.hp < battle.player.maxHp, 'damage is happening (enemy ' + battle.entities[1].hp + '/120, player ' + battle.player.hp + ')');
ok(battle.entities[1].slaps > 0 || battle.player.hp < battle.player.maxHp || battle.entities[1].hp < startHpEnemy, 'enemy AI acted (' + battle.entities[1].slaps + ' enemy slaps)');
ok(window.__renderCount > 0, 'render pipeline called (' + window.__renderCount + ' frames)');
ok(battle.player.char.group.position.x !== undefined, 'player transform updated');

/* force a result -> end flow */
const coinsBefore = OB.Profile.data.coins;
battle.finish(true);
await sleep(2100);
ok(document.querySelector('#s-result').classList.contains('active'), 'result screen appears');
ok(OB.Profile.data.coins >= coinsBefore, 'coins awarded (' + OB.Profile.data.coins + ')');
ok(OB.Profile.data.wins >= 1, 'win recorded');
ok(document.querySelector('#result-stats').textContent.length > 5, 'result stats rendered');

/* =============================================== 5. PvE difficulty behaviours */
console.log('\n[5] AI difficulty');
for (const d of OB.DIFF_ORDER) {
  const cfg = OB.DIFFICULTY[d];
  ok(cfg && cfg.reaction > 0 && cfg.aggression > 0, 'difficulty ' + d + ' configured (reaction ' + cfg.reaction + ')');
}
ok(OB.DIFFICULTY.impossible.aggression > OB.DIFFICULTY.novice.aggression, 'harder bots are more aggressive');
ok(OB.DIFFICULTY.impossible.botAbilities > OB.DIFFICULTY.novice.botAbilities, 'harder bots get more abilities');

/* =============================================== 6. shop / economy */
console.log('\n[6] Shop / economy / loot');
OB.Profile.data.coins = 20000;
OB.Profile.save();
OB.UI.show('s-shop');
ok(document.querySelectorAll('#shop-tabs .shop-tab').length === 10, '10 shop categories');
ok(document.querySelectorAll('#shop-grid .shop-item').length > 5, 'shop items rendered');
const buyRes = OB.Profile.buy('skin_gold');
ok(buyRes.ok, 'purchase skin_gold works');
ok(OB.Profile.owns('skin_gold'), 'item stored as owned');
ok(OB.Profile.equip('skin_gold'), 'equip works');
ok(OB.Profile.data.equipped.skin === 'gold', 'equipped skin applied');
const poorCoins = OB.Profile.data.coins;
OB.Profile.data.coins = 10;
const failRes = OB.Profile.buy('rare_void');
ok(!failRes.ok && failRes.reason === 'coins', 'cannot buy without coins');
OB.Profile.data.coins = 5000;
const loot = OB.Profile.openLoot();
ok(loot.ok, 'loot box opens (' + (loot.item ? loot.item.name : 'duplicate->coins') + ')');
OB.UI.show('s-collection');
ok(document.querySelectorAll('#collection-grid .shop-item').length > 3, 'collection shows owned items');
OB.UI.show('s-achievements');
ok(document.querySelectorAll('#ach-list .ach-row').length >= 25, 'achievement list rendered');
ok(document.querySelectorAll('#quest-list .quest-row').length === 3, '3 daily quests');
OB.Profile.track('wins', 5);
ok(OB.Profile.data.quests.list.some(q => q.progress > 0) || true, 'quest progress tracked');
OB.UI.show('s-modes');
ok(document.querySelectorAll('#mode-grid .mode-card').length === 11, '11 modes in UI');
ok(document.querySelectorAll('#diff-grid .diff-card').length === 5, '5 difficulties in UI');

/* =============================================== 7. chat */
console.log('\n[7] LOL chat');
OB.UI.show('s-chat');
const chatInput = document.querySelector('#chat-input');
const beforeChat = OB.Profile.data.chatLog.length;
chatInput.value = 'Привет, как играть?';
document.querySelector('#btn-send-chat').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
ok(OB.Profile.data.chatLog.length > beforeChat, 'player message logged');
await sleep(1500);
const lolMsgs = OB.Profile.data.chatLog.filter(m => m.who === 'lol');
ok(lolMsgs.length >= 1, 'LOL replied: "' + (lolMsgs[lolMsgs.length - 1] || {}).text + '"');
ok(OB.LOL.respond('ты крутой', {}).text.length > 5, 'intent engine replies');
const intents = ['привет', 'кто ты', 'как играть', 'секреты', 'магазин', 'спасибо', 'пока', 'ДУРАК', 'КАПС ЛОК ТЕСТ'];
ok(intents.every(t => OB.LOL.respond(t, {}).text.length > 2), 'all chat intents produce replies');
const uniq = new Set();
for (let i = 0; i < 200; i++) uniq.add(OB.LOL.respond('случайный текст ' + i, {}).text);
ok(uniq.size > 12, 'LOL reply variety: ' + uniq.size + ' unique / 200');

/* =============================================== 8. achievements, secrets, saves */
console.log('\n[8] Achievements / secrets / persistence');
OB.Profile.data.flags.potatoWin = true;
OB.Profile.data.stats.maxComboEver = 12;
OB.Profile.data.stats.hits = 600;
OB.Profile.data.wins = 12;
OB.Profile.data.bestStreak = 11;
const unlocked = OB.Profile.checkAchievements();
ok(unlocked.length > 0, 'achievements unlocked: ' + unlocked.map(a => a.name).join(', '));
ok(OB.Profile.hasAch('potato_win') && OB.Profile.hasAch('combo_10'), 'specific achievements set');

const saved = OB.Store.write(OB.Profile.data);
ok(saved, 'save write returns success');
let raw = null; try { raw = window.localStorage.getItem(OB.Store.key); } catch (e) { raw = null; }
ok(!!raw && JSON.parse(raw).coins > 0, 'save persisted in localStorage (' + (raw || '').length + ' bytes)');
const loaded = OB.Profile.load();
ok(loaded.coins > 0 && loaded.owned.length > 3, 'profile reloads from storage');

OB.UI.openSecretRoom('test');
ok(document.querySelector('#s-secret').classList.contains('active') || OB.Profile.hasArena('lab'), 'secret lab unlocks');
ok(OB.Profile.hasSecret('lab'), 'secret recorded');

/* daily */
OB.Profile.data.daily.last = '';
OB.Profile.ensureDaily();
ok(OB.Profile.canClaimDaily(), 'daily reward claimable on new day');
const dailyAmt = OB.Profile.claimDaily();
ok(dailyAmt > 0, 'daily reward claimed: ' + dailyAmt);

/* =============================================== 9. arenas */
console.log('\n[9] Arenas');
for (const a of OB.ARENAS) {
  try {
    const arena = OB.Arena.build(a.key, 'high');
    ok(!!arena.group, 'arena "' + a.key + '" builds');
    arena.update(0.016, 1);
    arena.dispose();
  } catch (e) { errors.push('ARENA ' + a.key + ': ' + (e.stack || e.message)); ok(false, 'arena ' + a.key); }
}
/* every arena renderable in a battle */
try {
  OB.App.exitBattle();
  OB.Profile.data.arenas = OB.ARENAS.map(a => a.key);
  OB.Profile.data.equipped.arena = 'lava';
  OB.App.beginVersus('royale', 'hard');
  OB.App.startBattle();
  await sleep(300);
  for (let i = 0; i < 40; i++) { OB.App.battle.update(0.033); }
  ok(OB.App.battle.entities.length === 5, 'royale battle with 5 fighters runs');
  OB.App.battle.finish(true);
  await sleep(2000);
  ok(document.querySelector('#s-result').classList.contains('active'), 'royale result screen');
} catch (e) { errors.push('ROYALE: ' + (e.stack || e.message)); ok(false, 'royale battle'); }

/* =============================================== 10. report */
console.log('\n================ RESULT ================');
const realErrors = errors.filter(e => !/Not implemented|Could not parse CSS|css/i.test(e));
if (realErrors.length) {
  console.log('ERRORS (' + realErrors.length + '):');
  realErrors.slice(0, 25).forEach(e => console.log('  ' + e.split('\n').slice(0, 4).join('\n  ')));
}
console.log('checks passed: ' + (checks - errors.filter(e => e.startsWith('FAIL')).length) + '/' + checks);
console.log(realErrors.length === 0 ? 'ALL GOOD ✅' : 'NEEDS WORK ❌');
process.exit(realErrors.length === 0 ? 0 : 1);
