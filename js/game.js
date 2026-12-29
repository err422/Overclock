import { sound } from './audio.js';
import { iconSvg } from './icons.js';
import {
  STARTER_WEAPONS,
  WEAPON_BY_ID,
  DIFFICULTIES,
  DIFF_BY_ID,
  loadMeta,
  saveMeta,
  getMetaBonuses,
} from './meta.js';
import { TechTreeUI, calcPrestigeGain } from './techtree.js';
import {
  WEAPON_DEF_BY_ID,
  SKILL_DEF_BY_ID,
  createWeaponInstance,
  createSkillInstance,
  rollDraftCards,
  aggregateSkillBonuses,
} from './loadout.js';
import { SECTORS, SHIPS, SHIP_BY_ID, GOALS } from './content.js';
import {
  ITEM_BY_ID,
  getChestCost,
  rollChestItem,
  aggregateItemBonuses,
  SlotMachineUI,
} from './items.js';
import {
  BOSS_VARIANTS,
  getBossDisplayName,
  getBossQuote,
  spawnBossEncounter,
  updateBossBehavior,
  updateHazards,
  drawHazards,
  drawBossEntity,
} from './bosses.js';
import {
  CHUNK_SIZE,
  SHRINE_DEFS,
  generateChunk,
  resolveCircleObstacle,
  pointToSegmentDistWorld,
  drawSectorBackdrop,
  drawWorldObstacles,
  drawWorldHazards,
  drawWorldShrines,
} from './world.js';
import { buildShipVisualRig, drawModularShip } from './shipRenderer.js';
import {
  pickSectorEnemyType,
  getSectorElitePool,
  createEnemyStats,
  updateSectorEnemyAI,
  drawEnemyEntity,
} from './enemies.js';
import { TouchController, computeDashDirection } from './touchControls.js';

// ---------- DOM Elements ----------
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const crtFxEl = document.getElementById('crt-fx');
const rgbFlashEl = document.getElementById('rgb-flash');
const lowHpVignetteEl = document.getElementById('low-hp-vignette');
const hudEl = document.getElementById('hud');
const styleMeterEl = document.getElementById('style-meter');
const styleLetterEl = document.getElementById('style-letter');
const styleLabelEl = document.getElementById('style-label');
const styleBarFillEl = document.getElementById('style-bar-fill');
const bossIntroBannerEl = document.getElementById('boss-intro-banner');
const bossIntroTitleEl = document.getElementById('boss-intro-title');
const bossIntroQuoteEl = document.getElementById('boss-intro-quote');
const hpBarFillEl = document.getElementById('hp-bar-fill');
const hpTextEl = document.getElementById('hp-text');
const shieldRowEl = document.getElementById('shield-row');
const shieldBarFillEl = document.getElementById('shield-bar-fill');
const shieldTextEl = document.getElementById('shield-text');
const ocRowEl = document.getElementById('oc-row');
const ocBarFillEl = document.getElementById('oc-bar-fill');
const ocTextEl = document.getElementById('oc-text');
const dashFillEl = document.getElementById('dash-bar-fill');
const chipsLiveEl = document.getElementById('chips-live');
const coresLiveEl = document.getElementById('cores-live');
const sectorBadgeEl = document.getElementById('sector-badge');
const timerLabelEl = document.getElementById('timer-label');
const levelLabelEl = document.getElementById('level-label');
const xpFillEl = document.getElementById('xp-bar-fill');
const swarmAlertEl = document.getElementById('swarm-alert');
const bossBarWrap = document.getElementById('boss-bar-wrap');
const bossNameLabel = document.getElementById('boss-name-label');
const bossPhaseBadge = document.getElementById('boss-phase-badge');
const bossBarFill = document.getElementById('boss-bar-fill');
const scoreValEl = document.getElementById('score-val');
const comboBadgeEl = document.getElementById('combo-badge');
const itemBarEl = document.getElementById('item-bar');
const weaponSlotsRackEl = document.getElementById('weapon-slots-rack');
const skillSlotsRackEl = document.getElementById('skill-slots-rack');

const titleOverlay = document.getElementById('title-overlay');
const titleCurrenciesEl = document.getElementById('title-currencies');
const trophyStripEl = document.getElementById('trophy-strip');
const goalsBtn = document.getElementById('goals-btn');
const goalsOverlay = document.getElementById('goals-overlay');
const goalsCurrenciesEl = document.getElementById('goals-currencies');
const goalsListEl = document.getElementById('goals-list');
const goalsCloseBtn = document.getElementById('goals-close-btn');

const hangarOverlay = document.getElementById('hangar-overlay');
const hangarCanvas = document.getElementById('hangar-canvas');
const hctx = hangarCanvas.getContext('2d');
const hangarCurrenciesEl = document.getElementById('hangar-currencies');
const hangarShipNameEl = document.getElementById('hangar-ship-name');
const hangarShipDescEl = document.getElementById('hangar-ship-desc');
const hangarStatBarsEl = document.getElementById('hangar-stat-bars');
const hangarSectorTitleEl = document.getElementById('hangar-sector-title');
const hangarSectorDescEl = document.getElementById('hangar-sector-desc');
const hangarSectorModsEl = document.getElementById('hangar-sector-mods');
const hangarCardsEl = document.getElementById('hangar-cards');
const dtabShipBtn = document.getElementById('dtab-ship');
const dtabWeaponBtn = document.getElementById('dtab-weapon');
const dtabSectorBtn = document.getElementById('dtab-sector');
const hangarLaunchBtn = document.getElementById('hangar-launch-btn');
const hangarTechBtn = document.getElementById('hangar-tech-btn');
const hangarBackBtn = document.getElementById('hangar-back-btn');

const techOverlay = document.getElementById('tech-overlay');
const techCurrenciesEl = document.getElementById('tech-currencies');
const tabMainTreeBtn = document.getElementById('tab-main-tree');
const tabPrestigeTreeBtn = document.getElementById('tab-prestige-tree');
const treeCenterBtn = document.getElementById('tree-center-btn');
const prestigeRebootBtn = document.getElementById('prestige-reboot-btn');
const techBtn = document.getElementById('tech-btn');
const techCloseBtn = document.getElementById('tech-close-btn');

const modOverlay = document.getElementById('mod-overlay');
const modWaveClearedEl = document.getElementById('mod-wave-cleared');
const modModalTitleEl = document.getElementById('mod-modal-title');
const modModalSubEl = document.getElementById('mod-modal-sub');
const modCardsEl = document.getElementById('mod-cards');
const rerollBtn = document.getElementById('reroll-btn');

const pauseOverlay = document.getElementById('pause-overlay');
const gameoverOverlay = document.getElementById('gameover-overlay');
const shrineOverlay = document.getElementById('shrine-overlay');
const shrineEyebrowEl = document.getElementById('shrine-eyebrow');
const shrineTitleEl = document.getElementById('shrine-title');
const shrineSubEl = document.getElementById('shrine-sub');
const shrineChoicesEl = document.getElementById('shrine-choices');
const shrineLeaveBtn = document.getElementById('shrine-leave-btn');

const finalTimeEl = document.getElementById('final-time');
const finalLevelEl = document.getElementById('final-level');
const finalScoreEl = document.getElementById('final-score');
const finalKillsEl = document.getElementById('final-kills');
const finalBestEl = document.getElementById('final-best');
const finalChipsWrapEl = document.getElementById('final-chips-wrap');
const finalCoresWrapEl = document.getElementById('final-cores-wrap');
const finalDpsEl = document.getElementById('final-dps');
const finalModsEl = document.getElementById('final-mods');

const startBtn = document.getElementById('start-btn');
const resumeBtn = document.getElementById('resume-btn');
const restartPauseBtn = document.getElementById('restart-pause-btn');
const menuPauseBtn = document.getElementById('menu-pause-btn');
const retryBtn = document.getElementById('retry-btn');
const gameoverTechBtn = document.getElementById('gameover-tech-btn');
const musicBtn = document.getElementById('music-btn');
const muteBtn = document.getElementById('mute-btn');
const pauseBtn = document.getElementById('pause-btn');

// ---------- Canvas Sizing ----------
let W = window.innerWidth;
let H = window.innerHeight;
const BOUNCE_PAD = 6;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = Math.floor(W * dpr);
  canvas.height = Math.floor(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

// ---------- Utilities ----------
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
const rand = (min, max) => min + Math.random() * (max - min);
const angleBetween = (x1, y1, x2, y2) => Math.atan2(y2 - y1, x2 - x1);

function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function xpRequiredForLevel(lvl) {
  return Math.round(50 + (lvl - 1) * 32 + Math.pow(lvl - 1, 1.42) * 10);
}

let nextEntityId = 1;
const getNextId = () => nextEntityId++;

// ---------- Meta State ----------
const meta = loadMeta();

// ---------- Input State ----------
const keys = new Set();
const mouse = { x: W / 2, y: H / 2, down: false };

window.addEventListener('keydown', (e) => {
  const code = e.code;
  keys.add(code);

  if (code === 'KeyM') toggleMute();
  if (code === 'KeyN') toggleMusic();

  if (code === 'Escape' || code === 'KeyP') {
    if (state.mode === 'shrine_choice') closeShrineChoice();
    else if (state.mode === 'playing') setPaused(true);
    else if (state.mode === 'paused') setPaused(false);
  }
  if (state.mode === 'shrine_choice') {
    if (code === 'Digit1' && state.activeShrineChoices && state.activeShrineChoices[0]) {
      state.activeShrineChoices[0].onPick();
    } else if (code === 'Digit2' && state.activeShrineChoices && state.activeShrineChoices[1]) {
      state.activeShrineChoices[1].onPick();
    }
    return;
  }
  if (state.mode === 'mod_select') {
    if (code === 'Digit1' && state.currentModChoices[0]) selectDraftCard(0);
    if (code === 'Digit2' && state.currentModChoices[1]) selectDraftCard(1);
    if (code === 'Digit3' && state.currentModChoices[2]) selectDraftCard(2);
    if (code === 'Digit4' && state.currentModChoices[3]) selectDraftCard(3);
    if (code === 'KeyR') rerollCurrentDraft();
  }
  if (state.mode === 'gameover' && code === 'KeyR') {
    startNewRun();
  }
  if (state.mode === 'slot_spin') {
    if (code === 'Space' || code === 'KeyE' || code === 'Enter') {
      e.preventDefault();
      slotMachineUI.skipOrClaim();
    }
    return;
  }
  if (code === 'KeyE' && state.mode === 'playing') {
    tryInteractNearby();
  }
  if ((code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight') && state.mode === 'playing') {
    e.preventDefault();
    tryDash();
  }
  if (code === 'KeyQ' && state.mode === 'playing') {
    tryActivateOverclock();
  }
});

window.addEventListener('keyup', (e) => keys.delete(e.code));

// Clear held inputs on tab switch or window blur (do not force-pause!)
const clearHeldInputs = () => {
  keys.clear();
  mouse.down = false;
  if (touchCtrl) touchCtrl.reset();
};
window.addEventListener('blur', clearHeldInputs);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearHeldInputs();
});

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = e.clientX - rect.left;
  mouse.y = e.clientY - rect.top;
});

canvas.addEventListener('mousedown', (e) => {
  if (e.button === 0) {
    sound.init();
    mouse.down = true;
  } else if (e.button === 2 && state.mode === 'playing') {
    tryActivateOverclock();
  }
});
window.addEventListener('mouseup', (e) => {
  if (e.button === 0) mouse.down = false;
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

const touchCtrl = new TouchController({
  canvas,
  overlayEl: document.getElementById('mobile-controls'),
  aimToggleBtn: document.getElementById('mob-aim-btn'),
  fireToggleBtn: document.getElementById('mob-fire-btn'),
  dashBtn: document.getElementById('mob-dash-btn'),
  ocBtn: document.getElementById('mob-oc-btn'),
  interactBtn: document.getElementById('mob-interact-btn'),
  onDash: () => { if (state.mode === 'playing') tryDash(); },
  onOverclock: () => { if (state.mode === 'playing') tryActivateOverclock(); },
  onInteract: () => { if (state.mode === 'playing') tryInteractNearby(); },
});

// ---------- Game State ----------
const state = {
  mode: 'title', // title | playing | mod_select | paused | gameover
  elapsed: 0,
  level: 1,
  xp: 0,
  xpToNext: xpRequiredForLevel(1),
  draftQueue: [], // { title, eyebrow, sub, highTier }

  score: 0,
  bestScore: Number(localStorage.getItem('overclock_best') || 0),
  kills: 0,
  runChips: 0,
  runCores: 0,
  passiveChipAccum: 0,
  rerollsLeft: 0,
  banishesLeft: 0,
  banishedSet: new Set(),
  activeDraftCfg: null,
  secondWindUsed: false,
  critHealCounter: 0,
  combo: 1,
  comboTimer: 0,
  stylePoints: 0,
  styleRankIdx: 0,
  bossBannerTimer: 0,
  shake: 0,
  hitstop: 0,
  gridPulse: 0,
  time: 0,
  shotCounter: 0,
  overdriveTimer: 0,
  dashCritTimer: 0,
  ocCharge: 0,
  ocActiveTimer: 0,
  ocStormAccum: 0,
  mineTimer: 2.0,
  turretTimer: 6.0,

  // Procedural Open-Space World & Shrines
  worldSeed: 1337,
  chunks: new Map(),
  activeObstacles: [],
  activeWorldHazards: [],
  activeShrines: [],
  activeShrineChoices: null,
  activeShrineRef: null,
  shrineBuffs: { dmgMult: 1, rofMult: 1, critBonus: 0, speedMult: 1 },
  thermalCooldownTimer: 0,
  phaseAnchorTimer: 0,
  lowHpSmokeTimer: 0,
  cameraZoom: 1,

  camera: { x: 0, y: 0 },

  // Spawners & World Event Timers
  spawnTimer: 0.4,
  nextSwarmTime: 30,
  swarmCount: 0,
  bossCounter: 0,
  swarmWarningActive: false,
  swarmAlertTimer: 0,
  nextEliteTime: 24,
  nextCrateTime: 18,
  nextShrineTime: 42,
  nextChestTime: 22,
  chestsOpened: 0,
  runItems: {},

  runWeapons: [],
  runSkills: [],
  ship: SHIP_BY_ID[meta.ship] || SHIPS[0],
  sector: SECTORS[meta.difficulty] || SECTORS.standard,
  weapon: WEAPON_BY_ID[meta.weapon] || STARTER_WEAPONS[0],
  diff: DIFF_BY_ID[meta.difficulty] || DIFFICULTIES[0],
  stats: null,
  currentModChoices: [],

  player: null,
  bullets: [],
  playerBeams: [],
  enemyBullets: [],
  enemies: [],
  beams: [],
  strikes: [],
  crates: [],
  shrines: [],
  chests: [],
  sectorFeatures: [],
  mines: [],
  turrets: [],
  particles: [],
  rings: [],
  bolts: [],
  singularities: [],
  pickups: [],
  floatTexts: [],
  afterimages: [],
  orbitals: [],
};

// Live Animated Arcade Dogfight for Title Screen background!
const demo = {
  camX: 0,
  camY: 0,
  ship: { x: 0, y: 0, vx: 0, vy: 0, angle: 0, fireTimer: 0 },
  bullets: [],
  enemies: Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return { x: Math.cos(a) * 320, y: Math.sin(a) * 240, vx: 0, vy: 0, hp: 2, color: i % 3 === 0 ? '#ffb830' : '#ff2e97', r: 13, angle: 0 };
  }),
  particles: [],
  rings: [],
};

function updateTitleDemo(dt) {
  const s = demo.ship;
  // Find nearest demo enemy
  let target = demo.enemies[0];
  let bestD = Infinity;
  for (const e of demo.enemies) {
    const d = dist(s.x, s.y, e.x, e.y);
    if (d < bestD) {
      bestD = d;
      target = e;
    }
  }

  // Smooth figure-8 / orbit flight
  const orbitA = state.time * 0.75;
  const goalVx = Math.cos(orbitA) * 210;
  const goalVy = Math.sin(orbitA * 1.4) * 165;
  s.vx += (goalVx - s.vx) * Math.min(1, 3 * dt);
  s.vy += (goalVy - s.vy) * Math.min(1, 3 * dt);
  s.x += s.vx * dt;
  s.y += s.vy * dt;
  demo.camX = s.x - W / 2;
  demo.camY = s.y - H / 2;

  if (target) {
    s.angle = angleBetween(s.x, s.y, target.x, target.y);
    s.fireTimer -= dt;
    if (s.fireTimer <= 0) {
      s.fireTimer = 0.16;
      for (const off of [-0.08, 0.08]) {
        const a = s.angle + off;
        demo.bullets.push({ x: s.x + Math.cos(a) * 18, y: s.y + Math.sin(a) * 18, vx: Math.cos(a) * 700, vy: Math.sin(a) * 700, life: 1.0 });
      }
    }
  }

  for (let i = demo.bullets.length - 1; i >= 0; i--) {
    const b = demo.bullets[i];
    b.life -= dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.life <= 0) {
      demo.bullets.splice(i, 1);
      continue;
    }
    for (const e of demo.enemies) {
      if (dist(b.x, b.y, e.x, e.y) < e.r + 5) {
        e.hp -= 1;
        demo.bullets.splice(i, 1);
        for (let k = 0; k < 6; k++) {
          const a = Math.random() * Math.PI * 2;
          demo.particles.push({ x: e.x, y: e.y, vx: Math.cos(a) * rand(60, 190), vy: Math.sin(a) * rand(60, 190), color: e.color, life: 0.35, maxLife: 0.35 });
        }
        if (e.hp <= 0) {
          demo.rings.push({ x: e.x, y: e.y, r: 4, maxR: 42, color: e.color, life: 0.3, maxLife: 0.3 });
          const ra = Math.random() * Math.PI * 2;
          const rd = Math.hypot(W / 2, H / 2) + 40;
          e.x = s.x + Math.cos(ra) * rd;
          e.y = s.y + Math.sin(ra) * rd;
          e.hp = 2;
        }
        break;
      }
    }
  }

  for (const e of demo.enemies) {
    const a = angleBetween(e.x, e.y, s.x, s.y);
    e.angle = a;
    e.x += Math.cos(a) * 130 * dt;
    e.y += Math.sin(a) * 130 * dt;
    if (dist(e.x, e.y, s.x, s.y) < 30) {
      const ra = Math.random() * Math.PI * 2;
      e.x = s.x + Math.cos(ra) * 420;
      e.y = s.y + Math.sin(ra) * 320;
    }
  }

  for (let i = demo.particles.length - 1; i >= 0; i--) {
    const pt = demo.particles[i];
    pt.life -= dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    if (pt.life <= 0) demo.particles.splice(i, 1);
  }
  for (let i = demo.rings.length - 1; i >= 0; i--) {
    demo.rings[i].life -= dt;
    if (demo.rings[i].life <= 0) demo.rings.splice(i, 1);
  }
}

function renderTitleDemo() {
  drawSectorBackdrop(ctx, 'standard', demo.camX, demo.camY, W, H, state.time, 0);

  ctx.save();
  ctx.translate(-demo.camX, -demo.camY);

  for (const rg of demo.rings) {
    const t = 1 - rg.life / rg.maxLife;
    ctx.strokeStyle = rg.color;
    ctx.globalAlpha = 1 - t;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(rg.x, rg.y, rg.r + (rg.maxR - rg.r) * t, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  for (const b of demo.bullets) {
    ctx.fillStyle = '#3cf2ff';
    ctx.beginPath();
    ctx.arc(b.x, b.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const e of demo.enemies) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.rotate(e.angle);
    ctx.fillStyle = '#090d18';
    ctx.strokeStyle = e.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(15, 0);
    ctx.lineTo(-10, -11);
    ctx.lineTo(-5, 0);
    ctx.lineTo(-10, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Demo player modular starfighter
  const s = demo.ship;
  const demoRig = buildShipVisualRig({
    shipId: 'ship_interceptor',
    shipColor: '#3cf2ff',
    starterWeaponId: 'pulse',
    runWeapons: [{ id: 'pulse', level: 3 }, { id: 'missiles', level: 2 }],
    runSkills: [{ id: 'sk_armor', level: 2 }, { id: 'sk_haste', level: 2 }],
    speedRatio: 1.15,
    bankAngle: Math.sin(state.time * 1.1) * 0.14,
  });
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(s.angle);
  drawModularShip(ctx, demoRig, state.time);
  ctx.restore();

  for (const pt of demo.particles) {
    ctx.globalAlpha = pt.life / pt.maxLife;
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

// ---------- Tech Tree Controller & Menus ----------
const techTreeUI = new TechTreeUI({
  viewportEl: document.getElementById('tree-viewport'),
  worldEl: document.getElementById('tree-world'),
  linesSvgEl: document.getElementById('tree-lines'),
  nodesLayerEl: document.getElementById('tree-nodes'),
  floatCardEl: document.getElementById('tree-float-card'),
  progressEl: document.getElementById('tree-progress-text'),
  onMutate: () => {
    saveMeta(meta);
    sound.playPickup(true);
    renderCurrencyBars();
    renderPrestigeButton();
  },
});

function currencyPillsHtml() {
  return `
    <span class="cur-pill chips">${iconSvg('chip', 13)}<span>${meta.chips.toLocaleString()}</span></span>
    <span class="cur-pill cores">${iconSvg('boss_core', 13)}<span>${meta.cores.toLocaleString()}</span></span>
    <span class="cur-pill tokens">${iconSvg('prestige', 13)}<span>${meta.tokens.toLocaleString()}</span></span>
  `;
}

function renderCurrencyBars() {
  const html = currencyPillsHtml();
  titleCurrenciesEl.innerHTML = html;
  techCurrenciesEl.innerHTML = html;
  if (goalsCurrenciesEl) goalsCurrenciesEl.innerHTML = html;
  if (hangarCurrenciesEl) hangarCurrenciesEl.innerHTML = html;
}

function renderPrestigeButton() {
  const gain = calcPrestigeGain(meta);
  prestigeRebootBtn.disabled = gain <= 0;
  prestigeRebootBtn.innerHTML =
    gain > 0
      ? `${iconSvg('prestige', 13)}<span>REBOOT (+${gain} TOKENS)</span>`
      : `${iconSvg('prestige', 13)}<span>REBOOT (${meta.cycleChips}/500 CHIPS)</span>`;
}

function triggerPrestigeReboot() {
  const gain = calcPrestigeGain(meta);
  if (gain <= 0) return;
  const seedChips = getMetaBonuses(meta).seedChipsOnReboot;
  meta.tokens += gain;
  meta.reboots += 1;
  meta.chips = seedChips;
  meta.cycleChips = 0;
  meta.mainTree = { nexus: 1 };
  saveMeta(meta);

  sound.playWaveClear(true);
  renderCurrencyBars();
  renderPrestigeButton();
  techTreeUI.setTab('prestige');
  tabMainTreeBtn.classList.remove('active');
  tabPrestigeTreeBtn.classList.add('active');
}

function initStaticButtonIcons() {
  musicBtn.innerHTML = iconSvg('music', 16);
  muteBtn.innerHTML = iconSvg(sound.muted ? 'sound_off' : 'sound_on', 16);
  pauseBtn.innerHTML = iconSvg('pause', 16);
  techBtn.innerHTML = `${iconSvg('tree', 15)}<span>TECH TREE</span>`;
  goalsBtn.innerHTML = `${iconSvg('prestige', 15)}<span>GOALS</span>`;
  gameoverTechBtn.innerHTML = `${iconSvg('tree', 16)}<span>TECH TREE</span>`;
}

let selectedShipIdx = Math.max(0, SHIPS.findIndex((s) => s.id === meta.ship));
let selectedWeaponIdx = Math.max(0, STARTER_WEAPONS.findIndex((w) => w.id === meta.weapon));
let selectedDiffIdx = Math.max(0, DIFFICULTIES.findIndex((d) => d.id === meta.difficulty));
let hangarDrawerTab = 'ship'; // 'ship' | 'weapon' | 'sector'

function isShipUnlocked(ship) {
  if (ship.unlockedByDefault) return true;
  return Boolean(meta.completedGoals && meta.completedGoals[ship.unlockGoalId]);
}

function renderTitleMenu() {
  renderCurrencyBars();
  const tr = meta.bossTrophies || {};
  trophyStripEl.innerHTML = `
    <span class="trophy-badge${tr.helios ? ' earned' : ''}" title="Defeat Helios: +20% Crit Dmg & +15% Overclock Charge">${iconSvg('boss_core', 12)}HELIOS</span>
    <span class="trophy-badge${tr.carrier ? ' earned' : ''}" title="Defeat Aether Carrier: +25% Shield & +1 Drone">${iconSvg('boss_core', 12)}AETHER</span>
    <span class="trophy-badge${tr.gemini ? ' earned' : ''}" title="Defeat Gemini Twins: +15% RoF & Dash Wake">${iconSvg('boss_core', 12)}GEMINI</span>
  `;
}

function openHangar() {
  state.mode = 'hangar';
  titleOverlay.classList.add('hidden');
  techOverlay.classList.add('hidden');
  goalsOverlay.classList.add('hidden');
  gameoverOverlay.classList.add('hidden');
  hangarOverlay.classList.remove('hidden');
  renderHangarUI();
}

function closeHangar() {
  state.mode = 'title';
  hangarOverlay.classList.add('hidden');
  renderTitleMenu();
  titleOverlay.classList.remove('hidden');
}

function setHangarTab(tab) {
  hangarDrawerTab = tab;
  dtabShipBtn.classList.toggle('active', tab === 'ship');
  dtabWeaponBtn.classList.toggle('active', tab === 'weapon');
  dtabSectorBtn.classList.toggle('active', tab === 'sector');
  renderHangarUI();
}

function renderHangarUI() {
  renderCurrencyBars();
  const tech = getMetaBonuses(meta);
  const sh = SHIPS[selectedShipIdx];
  const w = STARTER_WEAPONS[selectedWeaponIdx];
  const d = DIFFICULTIES[selectedDiffIdx];
  const sec = SECTORS[d.id] || SECTORS.standard;

  const shUnlocked = isShipUnlocked(sh);
  const wUnlocked = tech.unlockedWeapons.has(w.id);
  const dUnlocked = tech.unlockedDiffs.has(d.id);

  // Left panel: Ship info & live stat bars
  hangarShipNameEl.textContent = sh.name;
  hangarShipNameEl.style.color = sh.color;
  hangarShipDescEl.textContent = shUnlocked ? sh.desc : `LOCKED // ${sh.unlockHint}`;

  const sm = sh.mods || {};
  const estHp = Math.max(40, Math.round(100 + tech.bonusMaxHp + (sm.bonusHp || 0)));
  const estShd = Math.round(tech.maxShield);
  const estDps = Math.round((w.stats.damage * w.stats.projectiles / w.stats.fireInterval) * tech.damageMult * tech.fireRateMult);
  const estSpd = Math.round(320 * w.stats.moveBonus * tech.speedMult * (sm.speedMult || 1));
  const estLuck = Math.round((tech.luckBonus + (sm.luckBonus || 0)) * 100);

  const statRow = (label, valStr, pct) => `
    <div class="hstat-row">
      <div class="hstat-top"><span>${label}</span><span class="hstat-val">${valStr}</span></div>
      <div class="hstat-bg"><div class="hstat-fill" style="width:${clamp(pct, 4, 100)}%"></div></div>
    </div>`;

  hangarStatBarsEl.innerHTML =
    statRow('HULL HP', `${estHp}`, (estHp / 450) * 100) +
    statRow('SHIELD', `${estShd}`, (estShd / 300) * 100) +
    statRow('FIREPOWER', `${estDps} DPS`, (estDps / 320) * 100) +
    statRow('SPEED', `${estSpd}`, ((estSpd - 220) / 260) * 100) +
    statRow('LUCK', `+${estLuck}%`, (estLuck / 120) * 100);

  // Right panel: Sector telemetry (mutator, hazard, boss, multipliers)
  hangarSectorTitleEl.textContent = `${sec.code} // ${sec.name}`;
  hangarSectorTitleEl.style.color = sec.accent;
  hangarSectorDescEl.textContent = sec.desc;
  hangarSectorModsEl.innerHTML = `
    <div class="sec-mod-row" style="border-color:${sec.accent}"><span>MUTATOR</span><span>${sec.mutatorName || 'STANDARD'}</span></div>
    <div class="sec-mod-row" style="border-color:${sec.accent}"><span>HAZARD</span><span>${sec.hazardLabel}</span></div>
    <div class="sec-mod-row" style="border-color:${sec.accent}"><span>BOSS</span><span>${sec.bossName || 'OVERLORD'}</span></div>
    <div class="sec-mod-row" style="border-color:${sec.accent}"><span>THREAT / CHIPS</span><span>×${d.hpMult.toFixed(1)} / ×${d.chipMult.toFixed(1)}</span></div>
  `;

  // Bottom drawer cards
  hangarCardsEl.className = `hangar-cards${hangarDrawerTab === 'sector' ? ' three' : ''}`;
  hangarCardsEl.innerHTML = '';

  if (hangarDrawerTab === 'ship') {
    SHIPS.forEach((item, idx) => {
      const unl = isShipUnlocked(item);
      const btn = document.createElement('button');
      btn.className = `hcard${idx === selectedShipIdx ? ' selected' : ''}${unl ? '' : ' locked'}`;
      btn.style.setProperty('--card-accent', item.color);
      btn.innerHTML = `
        <div class="hcard-head">${iconSvg(item.icon, 20)}<span class="hcard-tag">${unl ? 'READY' : item.unlockHint}</span></div>
        <div class="hcard-name">${item.name}</div>
        <div class="hcard-desc">${item.desc}</div>
      `;
      btn.addEventListener('click', () => {
        selectedShipIdx = idx;
        if (unl) { meta.ship = item.id; saveMeta(meta); }
        renderHangarUI();
      });
      hangarCardsEl.appendChild(btn);
    });
  } else if (hangarDrawerTab === 'weapon') {
    STARTER_WEAPONS.forEach((item, idx) => {
      const unl = tech.unlockedWeapons.has(item.id);
      const btn = document.createElement('button');
      btn.className = `hcard${idx === selectedWeaponIdx ? ' selected' : ''}${unl ? '' : ' locked'}`;
      btn.style.setProperty('--card-accent', '#3cf2ff');
      btn.innerHTML = `
        <div class="hcard-head">${iconSvg(item.icon, 20)}<span class="hcard-tag">${unl ? item.tag : 'TECH TREE'}</span></div>
        <div class="hcard-name">${item.name.toUpperCase()}</div>
        <div class="hcard-desc">${item.desc}</div>
      `;
      btn.addEventListener('click', () => {
        selectedWeaponIdx = idx;
        if (unl) { meta.weapon = item.id; saveMeta(meta); }
        renderHangarUI();
      });
      hangarCardsEl.appendChild(btn);
    });
  } else {
    DIFFICULTIES.forEach((item, idx) => {
      const s = SECTORS[item.id] || SECTORS.standard;
      const unl = tech.unlockedDiffs.has(item.id);
      const btn = document.createElement('button');
      btn.className = `hcard${idx === selectedDiffIdx ? ' selected' : ''}${unl ? '' : ' locked'}`;
      btn.style.setProperty('--card-accent', s.accent);
      btn.innerHTML = `
        <div class="hcard-head">${iconSvg('boss_core', 18)}<span class="hcard-tag">${unl ? `${item.chipMult}× CHIPS` : 'TECH TREE'}</span></div>
        <div class="hcard-name">${s.code} // ${s.name}</div>
        <div class="hcard-desc">${s.desc}</div>
      `;
      btn.addEventListener('click', () => {
        selectedDiffIdx = idx;
        if (unl) { meta.difficulty = item.id; saveMeta(meta); }
        renderHangarUI();
      });
      hangarCardsEl.appendChild(btn);
    });
  }

  const ready = shUnlocked && wUnlocked && dUnlocked;
  hangarLaunchBtn.disabled = !ready;
  hangarLaunchBtn.textContent = ready
    ? 'LAUNCH SORTIE'
    : !shUnlocked
    ? 'UNLOCK CHASSIS IN GOALS'
    : 'UNLOCK IN TECH TREE';
}

function renderHangarPreview() {
  const rect = hangarCanvas.parentElement.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cw = Math.max(100, Math.floor(rect.width));
  const ch = Math.max(100, Math.floor(rect.height));
  if (hangarCanvas.width !== Math.floor(cw * dpr) || hangarCanvas.height !== Math.floor(ch * dpr)) {
    hangarCanvas.width = Math.floor(cw * dpr);
    hangarCanvas.height = Math.floor(ch * dpr);
  }
  hctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const d = DIFFICULTIES[selectedDiffIdx];
  const sec = SECTORS[d.id] || SECTORS.standard;
  const sh = SHIPS[selectedShipIdx];
  const w = STARTER_WEAPONS[selectedWeaponIdx];
  const tech = getMetaBonuses(meta);

  // Live sector multi-layer parallax backdrop inside the Hangar Bay!
  drawSectorBackdrop(hctx, sec.id, state.time * 24, state.time * 12, cw, ch, state.time, 0);

  const cx = cw / 2;
  const cy = ch / 2;
  const ringScale = Math.min(1, Math.min(cw, ch) / 310);

  // Rotating technical blueprint rings
  hctx.save();
  hctx.translate(cx, cy);
  hctx.scale(ringScale, ringScale);
  hctx.strokeStyle = `${sec.gridColor} 0.28)`;
  hctx.lineWidth = 1.5;
  hctx.beginPath();
  hctx.arc(0, 0, 118, 0, Math.PI * 2);
  hctx.stroke();

  hctx.rotate(state.time * 0.35);
  hctx.strokeStyle = sec.accent;
  hctx.setLineDash([14, 10]);
  hctx.beginPath();
  hctx.arc(0, 0, 96, 0, Math.PI * 2);
  hctx.stroke();
  hctx.setLineDash([]);
  hctx.restore();

  // Giant live-animated modular Starfighter + Weapon Mount Preview!
  const previewWeapons = [{ id: w.id, level: 2 }];
  if (sh.mods && sh.mods.startWeapon && sh.mods.startWeapon !== w.id) {
    previewWeapons.push({ id: sh.mods.startWeapon, level: 1 });
  }
  const previewSkills = [];
  if (sh.mods && sh.mods.startSkill) {
    previewSkills.push({ id: sh.mods.startSkill, level: 2 });
  }
  const previewRig = buildShipVisualRig({
    shipId: sh.id,
    shipColor: sh.color,
    starterWeaponId: w.id,
    runWeapons: previewWeapons,
    runSkills: previewSkills,
    hpRatio: 1,
    shield: tech.maxShield,
    maxShield: tech.maxShield,
    bankAngle: Math.sin(state.time * 1.4) * 0.14,
    speedRatio: 1.12,
  });

  const hoverY = Math.sin(state.time * 2.4) * 6;
  const pitch = Math.sin(state.time * 1.3) * 0.14 - Math.PI / 2;
  const shipScale = 3.2 * ringScale;
  hctx.save();
  hctx.translate(cx, cy + hoverY);
  hctx.rotate(pitch);
  hctx.scale(shipScale, shipScale);
  drawModularShip(hctx, previewRig, state.time);
  hctx.restore();
}

function checkGoals(silent = false) {
  let changed = false;
  for (const g of GOALS) {
    if (meta.completedGoals[g.id]) continue;
    const val = (meta.stats && meta.stats[g.stat]) || 0;
    if (val >= g.target) {
      meta.completedGoals[g.id] = true;
      if (g.reward.chips) {
        meta.chips += g.reward.chips;
        meta.cycleChips = (meta.cycleChips || 0) + g.reward.chips;
      }
      if (g.reward.cores) meta.cores += g.reward.cores;
      changed = true;
      if (!silent && state.mode === 'playing') {
        sound.playWaveClear(true);
        showSwarmBanner(`GOAL COMPLETE // ${g.name} (${g.rewardText})`, 4.0);
      }
    }
  }
  if (changed) saveMeta(meta);
}

function renderGoalsModal() {
  renderCurrencyBars();
  goalsListEl.innerHTML = '';
  for (const g of GOALS) {
    const done = Boolean(meta.completedGoals[g.id]);
    const val = (meta.stats && meta.stats[g.stat]) || 0;
    const pct = clamp((val / g.target) * 100, 0, 100);
    const valLabel = g.stat === 'bestTime' ? `${formatTime(val)} / ${formatTime(g.target)}` : `${Math.min(val, g.target)} / ${g.target}`;
    const card = document.createElement('div');
    card.className = `goal-card${done ? ' done' : ''}`;
    card.innerHTML = `
      <div class="goal-head">
        <span class="goal-name">${g.name}</span>
        <span class="goal-status">${done ? 'COMPLETE' : valLabel}</span>
      </div>
      <div class="goal-desc">${g.desc}</div>
      <div class="goal-bar-bg"><div class="goal-bar-fill" style="width:${done ? 100 : pct}%"></div></div>
      <div class="goal-reward">REWARD: ${g.rewardText}</div>
    `;
    goalsListEl.appendChild(card);
  }
}

function openGoals() {
  titleOverlay.classList.add('hidden');
  renderGoalsModal();
  goalsOverlay.classList.remove('hidden');
}

function closeGoals() {
  goalsOverlay.classList.add('hidden');
  renderTitleMenu();
  titleOverlay.classList.remove('hidden');
}

function openTechTree() {
  state.mode = 'tech';
  titleOverlay.classList.add('hidden');
  gameoverOverlay.classList.add('hidden');
  renderCurrencyBars();
  renderPrestigeButton();
  techOverlay.classList.remove('hidden');
  techTreeUI.hideCard();
  techTreeUI.render(meta);
  techTreeUI.centerView();
}

function closeTechTree() {
  techTreeUI.hideCard();
  techOverlay.classList.add('hidden');
  state.mode = 'title';
  renderTitleMenu();
  titleOverlay.classList.remove('hidden');
}

function returnToMenu() {
  sound.stopMusic();
  state.mode = 'title';
  hudEl.classList.add('hidden');
  lowHpVignetteEl.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  gameoverOverlay.classList.add('hidden');
  modOverlay.classList.add('hidden');
  renderTitleMenu();
  titleOverlay.classList.remove('hidden');
}

// ---------- Player ----------
function createPlayer(tech, ship) {
  const sm = (ship && ship.mods) || {};
  const maxHp = Math.max(40, Math.round(100 + tech.bonusMaxHp + (sm.bonusHp || 0)));
  const maxShield = Math.round(tech.maxShield);
  return {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    r: 14,
    angle: 0,
    hp: maxHp,
    maxHp,
    shield: maxShield,
    maxShield,
    shieldRegenDelay: 0,
    invuln: 0,
    fireTimer: 0,
    burstQueue: 0,
    burstTimer: 0,
    dashTimer: 0,
    dashCooldownTimer: 0,
    dashDirX: 1,
    dashDirY: 0,
    recoil: 0,
    muzzleFlash: 0,
    bankAngle: 0,
    prevAngle: 0,
  };
}

const slotMachineUI = new SlotMachineUI({
  overlayEl: document.getElementById('slot-overlay'),
  stripEl: document.getElementById('slot-strip'),
  resultEl: document.getElementById('slot-result'),
  titleEl: document.getElementById('slot-title'),
  skipHintEl: document.getElementById('slot-skip-hint'),
  claimBtnEl: document.getElementById('slot-claim-btn'),
});
document.getElementById('slot-claim-btn').addEventListener('click', () => slotMachineUI.skipOrClaim());

function recalcStats() {
  const tech = getMetaBonuses(meta);
  const sk = aggregateSkillBonuses(state.runSkills);
  const it = aggregateItemBonuses(state.runItems);
  const sm = (state.ship && state.ship.mods) || {};
  const orbWeapon = state.runWeapons.find((w) => w.id === 'orbitals');
  const orbCount =
    tech.starterDrones +
    (orbWeapon ? WEAPON_DEF_BY_ID.orbitals.base.proj + orbWeapon.projBonus + sk.projBonus + it.projBonus : 0);

  const sb = state.shrineBuffs || { dmgMult: 1, rofMult: 1, critBonus: 0, speedMult: 1 };

  state.stats = {
    damage: 22 * tech.damageMult * sk.dmgMult * it.dmgMult * sb.dmgMult,
    damageMult: tech.damageMult * sk.dmgMult * it.dmgMult * sb.dmgMult,
    fireRateMult: tech.fireRateMult * sk.rofMult * it.rofMult * sb.rofMult,
    projBonus: tech.baseProjectiles + sk.projBonus + it.projBonus,
    areaMult: sk.areaMult * (sm.areaMult || 1),
    bulletSpeedMult: tech.bulletSpeedMult,
    knockbackMult: tech.knockbackMult,
    basePierce: tech.basePierce,
    baseBounces: tech.baseBounces + it.bounceBonus,
    bossDamageMult: tech.bossDamageMult * it.bossDmgMult,
    executeBonus: tech.executeBonus,
    critChance: Math.min(0.95, 0.05 + tech.critChanceBonus + sk.critBonus + it.critBonus + sb.critBonus),
    critMult: 2.2 + tech.critMultBonus + sk.critDmgBonus + it.critDmgBonus,
    critArcs: tech.critArcs,
    critSplash: tech.critSplash,
    corpseDetonate: tech.corpseDetonate,
    corpseBlastRadius: tech.corpseBlastRadius * sk.areaMult * (sm.areaMult || 1),
    corpseBlastPct: tech.corpseBlastPct,
    corpseChainMult: tech.corpseChainMult,
    hpRegen: tech.hpRegen + sk.hpRegenBonus,
    hpOnKill: tech.hpOnKill + sk.hpOnKillBonus + it.hpOnKill,
    healMult: tech.healMult,
    armorReduction: Math.min(0.84, tech.armorReduction + sk.armorBonus + it.armorBonus + (sm.armorBonus || 0)),
    flatBlock: tech.flatBlock,
    thornsDmg: tech.thornsDmg,
    invulnBonus: tech.invulnBonus,
    dodgeChance: tech.dodgeChance,
    maxShield: tech.maxShield,
    shieldRegenRate: tech.shieldRegenRate,
    shieldDelay: tech.shieldDelay,
    shieldBreakNova: tech.shieldBreakNova,
    dashWakeDmg: tech.dashWakeDmg + (sm.dashRamDmg || 0),
    dashCritBonus: sm.dashCritBonus || 0,
    dashShield: it.dashShield,
    secondWind: tech.secondWind,
    dashCooldown: Math.max(0.34, 1.35 * tech.dashCdMult * (sm.dashCdMult || 1)),
    moveSpeed: 320 * state.weapon.stats.moveBonus * tech.speedMult * it.speedMult * (sm.speedMult || 1) * sb.speedMult,
    magnetRadius: 195 * tech.magnetMult * sk.magnetMult * it.magnetMult,
    xpMult: tech.xpMult * sk.xpMult * it.xpMult,
    chipMult: tech.chipMult * sk.chipMult * it.chipMult,
    goldenChance: tech.goldenChance,
    goldenMult: tech.goldenMult,
    eventRateMult: tech.eventRateMult,
    chestDiscount: Math.min(0.65, (tech.chestDiscount || 0) + (sm.chestDiscount || 0)),
    shrineSpeedMult: tech.shrineSpeedMult,
    crateBonusMult: tech.crateBonusMult,
    shrineBonusChips: tech.shrineBonusChips,
    nukeDropMult: tech.nukeDropMult,
    bossChipMult: tech.bossChipMult,
    comboChipBonus: tech.comboChipBonus,
    passiveChipsPerSec: tech.passiveChipsPerSec,
    bonusBossCores: tech.bonusBossCores,
    eliteCoreChance: tech.eliteCoreChance,
    totalLuck: tech.luckBonus + sk.luckBonus + it.luckBonus + (sm.luckBonus || 0),
    weaponSlots: tech.weaponSlots,
    skillSlots: tech.skillSlots,
    banishesPerRun: tech.banishesPerRun,
    rerollsPerRun: tech.rerollsPerRun,
    draftChoices: tech.draftChoices,
    startFreeMods: tech.startFreeMods,
    vaultPicks: tech.vaultPicks,
    orbitalCount: orbCount,
    orbitalFireInterval:
      orbWeapon
        ? Math.max(0.12, 1 / (WEAPON_DEF_BY_ID.orbitals.base.rof * orbWeapon.rofMult * tech.fireRateMult * sk.rofMult * it.rofMult * (tech.droneSpeedMult || 1)))
        : 0.55 / (tech.droneSpeedMult || 1),
    orbitalDmg:
      (orbWeapon
        ? WEAPON_DEF_BY_ID.orbitals.base.dmg * orbWeapon.dmgMult * tech.damageMult * sk.dmgMult * it.dmgMult
        : 16 * tech.damageMult * sk.dmgMult * it.dmgMult) * (sm.droneDmgMult || 1),
    activeOverclock: tech.activeOverclock,
    ocChargeRate: tech.ocChargeRate + it.ocChargeBonus,
    ocDuration: tech.ocDuration + it.ocDurBonus,
    ocNovaDmg: tech.ocNovaDmg,
    ocStormBolts: tech.ocStormBolts,
    ocChrono: tech.ocChrono,
    minesEnabled: tech.minesEnabled,
    mineInterval: tech.mineInterval,
    mineDmgMult: tech.mineDmgMult * (sm.droneDmgMult || 1),
    mineCluster: tech.mineCluster,
    turretsEnabled: tech.turretsEnabled,
    turretDpsMult: tech.turretDpsMult * (sm.droneDmgMult || 1),
    maxTurrets: tech.maxTurrets,
    turretChain: tech.turretChain,
    // Item procs
    teslaProcChance: it.teslaProcChance,
    cryoNovaStacks: it.cryoNovaStacks,
    midasCritChance: it.midasCritChance,
    shrapnelCount: it.shrapnelCount,
    missileProcCount: it.missileProcCount,
    chaosStacks: it.chaosStacks,
  };
}

// ---------- Run Lifecycle ----------
function startNewRun(sectorOverride = null) {
  sound.init();
  sound.setBossIntensity(false);
  sound.playCrtPowerOn();
  triggerCrtFx('power-on');

  const metaBonuses = getMetaBonuses(meta);
  const shPick = SHIPS[selectedShipIdx];
  const wPick = STARTER_WEAPONS[selectedWeaponIdx];
  const dPick = DIFFICULTIES[selectedDiffIdx];
  const forcedDiff = typeof sectorOverride === 'string' && DIFF_BY_ID[sectorOverride] ? DIFF_BY_ID[sectorOverride] : null;
  state.ship = isShipUnlocked(shPick) ? shPick : SHIPS[0];
  state.weapon = metaBonuses.unlockedWeapons.has(wPick.id) ? wPick : WEAPON_BY_ID.pulse;
  state.diff = forcedDiff || (metaBonuses.unlockedDiffs.has(dPick.id) ? dPick : DIFF_BY_ID.standard);
  state.sector = SECTORS[state.diff.id] || SECTORS.standard;

  sound.setSectorTheme(state.sector.id);
  if (sound.musicEnabled) sound.startMusic();

  sectorBadgeEl.textContent = `${state.sector.code} // ${state.sector.name}`;
  sectorBadgeEl.style.color = state.sector.accent;

  state.mode = 'playing';
  state.elapsed = 0;
  state.level = 1;
  state.xp = 0;
  state.xpToNext = xpRequiredForLevel(1);
  state.draftQueue = [];

  state.score = 0;
  state.kills = 0;
  state.runChips = 0;
  state.runCores = 0;
  state.passiveChipAccum = 0;
  state.secondWindUsed = false;
  state.critHealCounter = 0;
  state.combo = 1;
  state.comboTimer = 0;
  state.stylePoints = 0;
  state.styleRankIdx = 0;
  state.bossBannerTimer = 0;
  bossIntroBannerEl.classList.add('hidden');
  state.shake = 0;
  state.hitstop = 0;
  state.gridPulse = 0;
  state.shotCounter = 0;
  state.overdriveTimer = 0;
  state.dashCritTimer = 0;
  state.ocCharge = 0;
  state.ocActiveTimer = 0;
  state.ocStormAccum = 0;
  state.mineTimer = 1.6;
  state.turretTimer = 4.5;
  state.worldSeed = Math.floor(Math.random() * 900000) + 1000;
  state.chunks = new Map();
  state.activeObstacles = [];
  state.activeWorldHazards = [];
  state.activeShrines = [];
  state.activeShrineChoices = null;
  state.activeShrineRef = null;
  state.shrineBuffs = { dmgMult: 1, rofMult: 1, critBonus: 0, speedMult: 1 };
  state.thermalCooldownTimer = 0;
  state.phaseAnchorTimer = 0;
  state.lowHpSmokeTimer = 0;
  touchCtrl.reset();

  state.spawnTimer = 0.2;
  state.nextSwarmTime = 24;
  state.swarmCount = 0;
  state.bossCounter = 0;
  state.swarmWarningActive = false;
  state.swarmAlertTimer = 0;
  state.nextEliteTime = 18;
  state.nextCrateTime = Math.max(8, 18 / metaBonuses.eventRateMult);
  state.nextShrineTime = 99999; // Shrines now spawn organically in procedural world chunks
  state.nextChestTime = Math.max(10, 20 / metaBonuses.eventRateMult);
  state.chestsOpened = 0;
  state.runItems = {};

  state.runWeapons = [createWeaponInstance(state.weapon.id)];
  if (state.ship.mods.startWeapon && state.ship.mods.startWeapon !== state.weapon.id) {
    state.runWeapons.push(createWeaponInstance(state.ship.mods.startWeapon));
  }
  state.runSkills = [];
  if (state.ship.mods.startSkill) {
    state.runSkills.push(createSkillInstance(state.ship.mods.startSkill));
  }
  state.banishedSet = new Set();
  recalcStats();
  state.rerollsLeft = state.stats.rerollsPerRun;
  state.banishesLeft = state.stats.banishesPerRun;

  state.player = createPlayer(metaBonuses, state.ship);
  state.cameraZoom = W < 620 ? 0.72 : 1;
  state.camera.x = state.player.x - W / (2 * state.cameraZoom);
  state.camera.y = state.player.y - H / (2 * state.cameraZoom);

  state.bullets = [];
  state.playerBeams = [];
  state.enemyBullets = [];
  state.enemies = [];
  state.beams = [];
  state.strikes = [];
  state.crates = [];
  state.shrines = [];
  state.chests = [];
  state.sectorFeatures = [];
  state.mines = [];
  state.turrets = [];
  state.particles = [];
  state.rings = [];
  state.bolts = [];
  state.singularities = [];
  state.pickups = [];
  state.floatTexts = [];
  state.afterimages = [];
  state.orbitals = [];
  syncOrbitals();
  syncWorldChunks();

  titleOverlay.classList.add('hidden');
  hangarOverlay.classList.add('hidden');
  techOverlay.classList.add('hidden');
  modOverlay.classList.add('hidden');
  shrineOverlay.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  gameoverOverlay.classList.add('hidden');
  bossBarWrap.classList.add('hidden');
  swarmAlertEl.classList.add('hidden');
  lowHpVignetteEl.classList.add('hidden');
  hudEl.classList.remove('hidden');
  document.body.dataset.state = 'playing';

  updateHudAll();
  showSwarmBanner(`${state.sector.code} // ${state.sector.mutatorName}`, 3.0);

  for (let i = 0; i < 6; i++) {
    spawnOutsideViewport(pickContinuousEnemyType());
  }
  spawnMapChest(false);

  // Pre-loaded starter mod drafts from Tech Tree / Prestige Matrix!
  for (let i = 0; i < state.stats.startFreeMods; i++) {
    queueModDraft({
      eyebrow: `PRE-LOADED MODULE // ${i + 1} OF ${state.stats.startFreeMods}`,
      title: 'INSTALL STARTER MOD',
      sub: 'Granted by your Tech Tree before combat begins',
      highTier: false,
    });
  }
  processDraftQueue();
}

function setPaused(paused) {
  if (paused) {
    state.mode = 'paused';
    pauseOverlay.classList.remove('hidden');
  } else {
    state.mode = 'playing';
    pauseOverlay.classList.add('hidden');
  }
}

function toggleMute() {
  const muted = sound.toggleMute();
  muteBtn.innerHTML = iconSvg(muted ? 'sound_off' : 'sound_on', 16);
}

function toggleMusic() {
  const on = sound.toggleMusic();
  musicBtn.classList.toggle('dim', !on);
}

const STYLE_RANKS = [
  { letter: 'D', label: 'IDLE',      cls: 'rank-d', min: 0,   bonus: 0.0 },
  { letter: 'C', label: 'CLEAN',     cls: 'rank-c', min: 75,  bonus: 0.1 },
  { letter: 'B', label: 'BRUTAL',    cls: 'rank-b', min: 170, bonus: 0.2 },
  { letter: 'A', label: 'APEX',      cls: 'rank-a', min: 290, bonus: 0.3 },
  { letter: 'S', label: 'SAVAGE',    cls: 'rank-s', min: 430, bonus: 0.4 },
  { letter: 'OC', label: 'OVERCLOCK', cls: 'rank-oc', min: 540, bonus: 0.5 },
];

function getStyleRankBonus() {
  return STYLE_RANKS[state.styleRankIdx]?.bonus || 0;
}

function addStyle(pts) {
  const prevIdx = state.styleRankIdx;
  state.stylePoints = clamp(state.stylePoints + pts, 0, 620);
  let idx = 0;
  for (let i = STYLE_RANKS.length - 1; i >= 0; i--) {
    if (state.stylePoints >= STYLE_RANKS[i].min) { idx = i; break; }
  }
  state.styleRankIdx = idx;
  if (idx > prevIdx) {
    sound.playRankUp();
    if (idx >= 4) triggerRgbFlash();
  }
  updateHudStyle();
}

function updateHudStyle() {
  const cur = STYLE_RANKS[state.styleRankIdx];
  const next = STYLE_RANKS[state.styleRankIdx + 1];
  styleMeterEl.className = `style-meter ${cur.cls}`;
  styleLetterEl.textContent = cur.letter;
  styleLabelEl.textContent = cur.bonus > 0 ? `${cur.label} +${Math.round(cur.bonus * 100)}%` : cur.label;
  const pct = next
    ? clamp(((state.stylePoints - cur.min) / (next.min - cur.min)) * 100, 0, 100)
    : 100;
  styleBarFillEl.style.width = `${pct}%`;
}

function triggerCrtFx(kind) {
  crtFxEl.className = `crt-fx ${kind}`;
  void crtFxEl.offsetWidth;
  setTimeout(() => crtFxEl.classList.add('hidden'), kind === 'power-off' ? 440 : 320);
}

function triggerRgbFlash() {
  rgbFlashEl.classList.remove('hidden');
  rgbFlashEl.style.animation = 'none';
  void rgbFlashEl.offsetWidth;
  rgbFlashEl.style.animation = '';
  setTimeout(() => rgbFlashEl.classList.add('hidden'), 190);
}

function showBossBanner(title, quote, dur = 3.6) {
  bossIntroTitleEl.textContent = title;
  bossIntroQuoteEl.textContent = quote;
  bossIntroBannerEl.classList.remove('hidden');
  state.bossBannerTimer = dur;
  triggerRgbFlash();
}

function addChips(baseAmount) {
  const styleMult = 1 + getStyleRankBonus();
  const gained = Math.max(1, Math.round(baseAmount * state.diff.chipMult * state.stats.chipMult * styleMult));
  state.runChips += gained;
  chipsLiveEl.innerHTML = `${iconSvg('chip', 14)}<span>${state.runChips.toLocaleString()}</span>`;
}

function addCores(amount = 1) {
  state.runCores += amount;
  coresLiveEl.innerHTML = `${iconSvg('boss_core', 14)}<span>${state.runCores}</span>`;
}

function triggerGameOver() {
  state.mode = 'gameover';
  sound.setBossIntensity(false);
  sound.playCrtPowerOff();
  triggerCrtFx('power-off');
  lowHpVignetteEl.classList.add('hidden');
  bossIntroBannerEl.classList.add('hidden');

  addChips(Math.floor(state.elapsed / 12) * 2);
  meta.chips += state.runChips;
  meta.cycleChips = (meta.cycleChips || 0) + state.runChips;
  meta.cores += state.runCores;
  meta.stats.bestTime = Math.max(meta.stats.bestTime || 0, Math.floor(state.elapsed));
  meta.stats.bestLevel = Math.max(meta.stats.bestLevel || 1, state.level);
  checkGoals(true);
  saveMeta(meta);

  if (state.score > state.bestScore) {
    state.bestScore = state.score;
    localStorage.setItem('overclock_best', String(state.bestScore));
  }
  finalTimeEl.textContent = formatTime(state.elapsed);
  finalLevelEl.textContent = state.level;
  finalScoreEl.textContent = state.score.toLocaleString();
  finalKillsEl.textContent = state.kills;
  finalBestEl.textContent = state.bestScore.toLocaleString();
  finalChipsWrapEl.innerHTML = `+${iconSvg('chip', 13)}<span>${state.runChips.toLocaleString()} CHIPS</span>`;
  finalCoresWrapEl.innerHTML =
    state.runCores > 0 ? `&nbsp;//&nbsp; +${iconSvg('boss_core', 13)}<span>${state.runCores} CORES</span>` : '';

  // Render Per-Weapon DPS Telemetry Breakdown!
  const sortedW = [...state.runWeapons].sort((a, b) => (b.totalDamage || 0) - (a.totalDamage || 0));
  const totalDmg = Math.max(1, sortedW.reduce((s, w) => s + (w.totalDamage || 0), 0));
  finalDpsEl.innerHTML =
    '<div class="dps-header">COMBAT TELEMETRY // WEAPON DAMAGE SHARE</div>' +
    sortedW
      .map((w) => {
        const def = WEAPON_DEF_BY_ID[w.id];
        const dmg = Math.round(w.totalDamage || 0);
        const pct = Math.round((dmg / totalDmg) * 100);
        const label = w.fused ? `${w.fusedName}` : `${def.name} LV${w.level}`;
        return `
          <div class="dps-row">
            <span class="dps-name${w.fused ? ' fused' : ''}">${label}</span>
            <div class="dps-bar-bg"><div class="dps-bar-fill" style="width:${pct}%"></div></div>
            <span class="dps-val">${dmg.toLocaleString()} (${pct}%)</span>
          </div>`;
      })
      .join('');

  finalModsEl.innerHTML = '';
  for (const w of state.runWeapons) {
    const def = WEAPON_DEF_BY_ID[w.id];
    const pill = document.createElement('div');
    pill.className = `mod-pill${w.fused ? ' evo' : ''}`;
    pill.innerHTML = `${iconSvg(def.icon, 13)}<span>${w.fused ? w.fusedName : def.name}</span><span class="mod-count">LV ${w.level}</span>`;
    finalModsEl.appendChild(pill);
  }
  for (const s of state.runSkills) {
    const def = SKILL_DEF_BY_ID[s.id];
    const pill = document.createElement('div');
    pill.className = 'mod-pill evo';
    pill.innerHTML = `${iconSvg(def.icon, 13)}<span>${def.name}</span><span class="mod-count">LV ${s.level}</span>`;
    finalModsEl.appendChild(pill);
  }
  gameoverOverlay.classList.remove('hidden');
}

// ---------- Continuous Spawning, Elites, Bosses & World Events ----------
function getThreatLevel() {
  return 1 + state.elapsed / 24;
}

function spawnOutsideViewport(type, angleOverride = null, distBonus = 0, isElite = false) {
  const p = state.player;
  const a = angleOverride !== null ? angleOverride : Math.random() * Math.PI * 2;
  const halfDiag = Math.hypot(W / 2, H / 2) / (state.cameraZoom || 1);
  const d = halfDiag + rand(45, 130) + distBonus;
  return spawnEnemy(type, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, false, isElite);
}

function pickContinuousEnemyType() {
  return pickSectorEnemyType(state.sector ? state.sector.id : 'standard', state.elapsed);
}

function showSwarmBanner(text, duration) {
  swarmAlertEl.innerHTML = `${iconSvg('alert', 14)}<span>${text}</span>`;
  swarmAlertEl.classList.remove('hidden');
  state.swarmAlertTimer = duration;
}

function triggerSwarmEvent() {
  state.swarmCount += 1;
  state.swarmWarningActive = false;
  state.nextSwarmTime = state.elapsed + 38;
  state.gridPulse = 1;
  state.shake = Math.max(state.shake, 7);

  const p = state.player;
  const mode = state.swarmCount % 3;
  const secId = state.sector ? state.sector.id : 'standard';

  if (mode === 1) {
    showSwarmBanner('ENCIRCLING SWARM SURGE', 3.2);
    const count = Math.min(44, Math.round((20 + state.swarmCount * 4) * state.diff.spawnMult));
    const ringRadius = Math.hypot(W / 2, H / 2) + 55;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const type = i % 6 === 0 ? pickSectorEnemyType(secId, state.elapsed) : 'swarmer';
      spawnEnemy(type, p.x + Math.cos(a) * ringRadius, p.y + Math.sin(a) * ringRadius);
    }
    addRing(p.x, p.y, 40, ringRadius, '#ff2e97', 0.65, 3);
  } else if (mode === 2) {
    showSwarmBanner('SECTOR ELITE VANGUARD', 3.2);
    const baseAngle = Math.random() * Math.PI * 2;
    const flankDist = Math.hypot(W / 2, H / 2) + 75;
    const elites = getSectorElitePool(secId);
    for (let i = 0; i < 5; i++) {
      const side = i % 2 === 0 ? 0 : Math.PI;
      const t = i % 2 === 0 ? elites[0] : 'charger';
      spawnEnemy(t, p.x + Math.cos(baseAngle + side + rand(-0.4, 0.4)) * flankDist, p.y + Math.sin(baseAngle + side + rand(-0.4, 0.4)) * flankDist);
    }
    spawnOutsideViewport(elites[Math.floor(Math.random() * elites.length)], null, 0, true);
    for (let i = 0; i < 6; i++) spawnOutsideViewport(pickSectorEnemyType(secId, state.elapsed + 30));
  } else {
    // Sector-Exclusive Multi-Phase Signature Boss!
    const variant = (state.sector && state.sector.bossVariant) || BOSS_VARIANTS[state.bossCounter % BOSS_VARIANTS.length];
    state.bossCounter += 1;
    const bName = getBossDisplayName(variant);
    showBossBanner(bName, getBossQuote(variant, 1), 3.8);

    const a = Math.random() * Math.PI * 2;
    const r = Math.hypot(W / 2, H / 2) + 60;
    const scale = 1 + (getThreatLevel() - 1) * 0.35;
    spawnBossEncounter(variant, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, scale, state.diff, getNextId, state);

    bossNameLabel.textContent = bName;
    bossPhaseBadge.classList.add('hidden');
    bossBarWrap.classList.remove('hidden');
    bossBarFill.style.width = '100%';
    sound.setBossIntensity(true);
  }
}

function spawnEnemy(type, x, y, mini = false, isElite = false) {
  const threatBoost = state.sector && state.sector.id === 'nightmare' ? 1.12 : 1;
  const scale = (1 + (getThreatLevel() - 1) * 0.65 * threatBoost) * state.diff.hpMult * 2.15;
  const dmgScale = (1 + state.elapsed / 40) * state.diff.dmgMult * (isElite ? 1.45 : 1);
  const spdMult = state.diff.speedMult * (isElite ? 1.15 : 1.05);
  const eliteHp = isElite ? 4.5 : 1;
  const eliteSize = isElite ? 1.32 : 1;
  const isGolden = !isElite && !mini && Math.random() < state.stats.goldenChance;
  const id = getNextId();

  const enemy = createEnemyStats(type, {
    id,
    x,
    y,
    scale,
    dmgScale,
    spdMult,
    eliteHp,
    eliteSize,
    mini,
    elapsed: state.elapsed,
  });

  enemy.maxHp = enemy.hp;
  enemy.angle = 0;
  enemy.hitFlash = 0;
  enemy.chillTimer = 0;
  enemy.scorchTimer = 0;
  enemy.eliteBlinkCd = isElite ? rand(2.5, 4.2) : 0;
  enemy.isElite = isElite;
  enemy.isGolden = isGolden;
  if (isGolden) {
    enemy.color = '#ffd24c';
    enemy.chips = Math.round(3 * (state.stats.goldenMult || 8));
  }
  if (isElite) {
    enemy.score *= 4;
    enemy.xp *= 3;
    enemy.chips = (enemy.chips || 0) + 12;
  }
  state.enemies.push(enemy);
  return enemy;
}

// Stream deterministic open-space procedural chunks around the player
function syncWorldChunks() {
  const p = state.player;
  if (!p) return;
  const pcx = Math.floor(p.x / CHUNK_SIZE);
  const pcy = Math.floor(p.y / CHUNK_SIZE);
  const secId = state.sector ? state.sector.id : 'standard';
  const threat = getThreatLevel();

  const obstacles = [];
  const hazards = [];
  const shrines = [];

  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const cx = pcx + dx;
      const cy = pcy + dy;
      const key = `${cx},${cy}`;
      let chunk = state.chunks.get(key);
      if (!chunk) {
        chunk = generateChunk(cx, cy, secId, state.worldSeed, threat);
        state.chunks.set(key, chunk);
      }
      for (const o of chunk.obstacles) {
        if (o.hp > 0) obstacles.push(o);
      }
      for (const h of chunk.hazards) hazards.push(h);
      for (const sh of chunk.shrines) {
        if (!sh.claimed) shrines.push(sh);
      }
    }
  }

  // Guarantee at least 1 nearby landmark shrine on initial load so edge pointers guide exploration
  if (shrines.length === 0 && state.chunks.size <= 9) {
    const chunk = state.chunks.get('1,0');
    if (chunk && chunk.shrines.length === 0) {
      const def = SHRINE_DEFS.overcharge_beacon;
      const starterShrine = {
        uid: 'shr_1_0_guaranteed',
        type: def.id,
        name: def.name,
        shortLabel: def.shortLabel,
        color: def.color,
        accent: def.accent,
        mode: def.mode,
        x: CHUNK_SIZE + 260,
        y: 120,
        r: def.r,
        progress: 0,
        duration: def.duration,
        claimed: false,
        ambushActive: false,
        ambushIds: [],
      };
      chunk.shrines.push(starterShrine);
      shrines.push(starterShrine);
    }
  }

  state.activeObstacles = obstacles;
  state.activeWorldHazards = hazards;
  state.activeShrines = shrines;
}

function spawnMapChest(isBoss = false, x = null, y = null) {
  const p = state.player;
  const a = Math.random() * Math.PI * 2;
  const d = rand(280, 520);
  state.chests.push({
    x: x !== null ? x : p.x + Math.cos(a) * d,
    y: y !== null ? y : p.y + Math.sin(a) * d,
    r: isBoss ? 22 : 18,
    isBoss,
  });
}

function findNearbyInteractable() {
  const p = state.player;
  if (!p) return null;

  let nearestChestIdx = -1;
  let bestChestD = 92;
  for (let i = 0; i < state.chests.length; i++) {
    const ch = state.chests[i];
    const d = dist(p.x, p.y, ch.x, ch.y);
    if (d < bestChestD) {
      bestChestD = d;
      nearestChestIdx = i;
    }
  }
  if (nearestChestIdx !== -1) {
    const ch = state.chests[nearestChestIdx];
    const cost = ch.isBoss ? 0 : getChestCost(state.chestsOpened, state.stats.chestDiscount);
    return { kind: 'chest', idx: nearestChestIdx, chest: ch, label: ch.isBoss ? 'OPEN FREE' : `CHEST (${cost})` };
  }

  let nearestShrine = null;
  let bestShrineD = Infinity;
  for (const sh of state.activeShrines) {
    if (sh.claimed || sh.ambushActive) continue;
    const d = dist(p.x, p.y, sh.x, sh.y);
    if (d < sh.r + 42 && d < bestShrineD) {
      bestShrineD = d;
      nearestShrine = sh;
    }
  }
  if (nearestShrine) {
    return { kind: 'shrine', shrine: nearestShrine, label: nearestShrine.shortLabel };
  }
  return null;
}

function tryInteractNearby() {
  const target = findNearbyInteractable();
  if (!target) return;
  if (target.kind === 'chest') {
    openChestByIndex(target.idx);
  } else if (target.kind === 'shrine') {
    activateShrine(target.shrine);
  }
}

function openChestByIndex(nearestIdx) {
  const ch = state.chests[nearestIdx];
  if (!ch) return;
  const cost = ch.isBoss ? 0 : getChestCost(state.chestsOpened, state.stats.chestDiscount);
  if (state.runChips < cost) {
    sound.playPlayerHit();
    addFloatText(ch.x, ch.y - 28, `NEED ${cost} CHIPS`, '#ff3355', 13);
    return;
  }

  if (cost > 0) {
    state.runChips -= cost;
    state.chestsOpened += 1;
    chipsLiveEl.innerHTML = `${iconSvg('chip', 14)}<span>${state.runChips.toLocaleString()}</span>`;
  }
  meta.stats.totalChests = (meta.stats.totalChests || 0) + 1;
  checkGoals();
  state.chests.splice(nearestIdx, 1);

  const wonItem = rollChestItem(state.level, state.stats.totalLuck, ch.isBoss);
  state.mode = 'slot_spin';
  document.body.dataset.state = 'slot_spin';
  slotMachineUI.open(wonItem, ch.isBoss, (item) => {
    grantRunItem(item);
    state.mode = 'playing';
    document.body.dataset.state = 'playing';
  });
}

function grantRunItem(item) {
  state.runItems[item.id] = (state.runItems[item.id] || 0) + 1;
  const p = state.player;

  if (item.id === 'item_plate') {
    p.maxHp += 22;
    p.hp = Math.min(p.maxHp, p.hp + 22);
  } else if (item.id === 'item_crown') {
    p.maxHp += 100;
    p.hp = Math.min(p.maxHp, p.hp + 100);
    p.maxShield += 80;
    p.shield = Math.min(p.maxShield, p.shield + 80);
  } else if (item.id === 'item_glass') {
    p.maxHp = Math.max(25, Math.round(p.maxHp * 0.88));
    p.hp = Math.min(p.hp, p.maxHp);
  }

  recalcStats();
  syncOrbitals();
  updateHudAll();
  addRing(p.x, p.y, 12, 160, '#ffb830', 0.35, 3);
  addFloatText(p.x, p.y - 32, `+${item.name.toUpperCase()}`, '#ffb830', 15);
}

function spawnSupplyCrate() {
  const p = state.player;
  const a = Math.random() * Math.PI * 2;
  const d = rand(360, 620);
  state.crates.push({
    x: p.x + Math.cos(a) * d,
    y: p.y + Math.sin(a) * d,
    r: 18,
    hp: 35,
    maxHp: 35,
  });
}

function spawnHackShrine() {
  const p = state.player;
  const a = Math.random() * Math.PI * 2;
  const d = rand(420, 680);
  state.shrines.push({
    x: p.x + Math.cos(a) * d,
    y: p.y + Math.sin(a) * d,
    r: 86,
    progress: 0,
    duration: 4.0,
    completed: false,
  });
}

// ---------- XP, Draft Queue & Evolutions ----------
function gainXp(baseAmount) {
  const amount = Math.round(baseAmount * state.stats.xpMult);
  state.xp += amount;
  while (state.xp >= state.xpToNext) {
    state.xp -= state.xpToNext;
    state.level += 1;
    state.xpToNext = xpRequiredForLevel(state.level);
    queueModDraft({
      eyebrow: `LEVEL ${String(state.level).padStart(2, '0')} REACHED`,
      title: 'SELECT OVERCLOCK MOD',
      sub: 'Mods stack and combine into Ultimate Evolutions',
      highTier: false,
    });
  }
  updateHudXp();
  processDraftQueue();
}

function queueModDraft(cfg) {
  state.draftQueue.push(cfg);
}

function processDraftQueue() {
  if (state.draftQueue.length > 0 && state.mode === 'playing') {
    const next = state.draftQueue.shift();
    openModSelection(next);
  }
}

function openModSelection(cfg) {
  state.mode = 'mod_select';
  state.activeDraftCfg = cfg;
  const count = state.stats.draftChoices || 3;
  const choices = rollDraftCards({
    count,
    runLevel: state.level,
    totalLuck: state.stats.totalLuck,
    highTier: Boolean(cfg.highTier),
    runWeapons: state.runWeapons,
    runSkills: state.runSkills,
    maxWeaponSlots: state.stats.weaponSlots,
    maxSkillSlots: state.stats.skillSlots,
    banished: state.banishedSet,
  });

  if (choices.length === 0) {
    modOverlay.classList.add('hidden');
    state.mode = 'playing';
    return;
  }

  const hasHigh = choices.some((c) => c.rarity.id === 'epic' || c.rarity.id === 'legendary');
  sound.playWaveClear(hasHigh);

  modWaveClearedEl.textContent = cfg.eyebrow;
  modModalTitleEl.textContent = cfg.title;
  modModalSubEl.textContent = `WEAPONS ${state.runWeapons.length}/${state.stats.weaponSlots}  //  SKILLS ${state.runSkills.length}/${state.stats.skillSlots}  //  LUCK +${Math.round(state.stats.totalLuck * 100)}%`;

  state.currentModChoices = choices;
  modCardsEl.classList.toggle('four', choices.length >= 4);
  modCardsEl.innerHTML = '';

  choices.forEach((cardData, i) => {
    const card = document.createElement('div');
    card.className = `mod-card rarity-${cardData.rarity.id}`;
    const kindLabel =
      cardData.kind === 'fusion'
        ? `WEAPON FUSION -> LV ${cardData.nextLevel}`
        : cardData.kind === 'weapon'
        ? cardData.isNew
          ? `NEW ${cardData.mode === 'auto' ? 'AUTO ' : ''}WEAPON`
          : `WEAPON -> LV ${cardData.nextLevel}`
        : cardData.isNew
        ? 'NEW SKILL (TOME)'
        : `SKILL -> LV ${cardData.nextLevel}`;

    const linesHtml = cardData.lines.map((l) => `<li>${l}</li>`).join('');
    const showBanish = cardData.isNew && state.banishesLeft > 0;

    card.innerHTML = `
      <div class="mod-card-top">
        <div class="mod-icon">${iconSvg(cardData.icon, 24)}</div>
        <span class="mod-key">[${i + 1}]</span>
      </div>
      <div class="mod-rarity">${cardData.rarity.label}</div>
      <div class="card-kind-tag">${kindLabel}</div>
      <div class="mod-title">${cardData.name}</div>
      <ul class="card-stat-lines">${linesHtml}</ul>
      ${showBanish ? `<button class="banish-mini-btn" type="button">${iconSvg('banish', 11)}<span>BANISH (${state.banishesLeft})</span></button>` : ''}
    `;

    card.addEventListener('click', (e) => {
      if (e.target.closest('.banish-mini-btn')) {
        e.stopPropagation();
        banishDraftCard(cardData);
        return;
      }
      selectDraftCard(i);
    });
    modCardsEl.appendChild(card);
  });

  if (state.rerollsLeft > 0) {
    rerollBtn.innerHTML = `${iconSvg('reroll', 15)}<span>REROLL [R] (${state.rerollsLeft})</span>`;
    rerollBtn.classList.remove('hidden');
  } else {
    rerollBtn.classList.add('hidden');
  }

  modOverlay.classList.remove('hidden');
}

function banishDraftCard(cardData) {
  if (state.banishesLeft <= 0) return;
  state.banishesLeft -= 1;
  state.banishedSet.add(`${cardData.kind === 'weapon' ? 'w' : 's'}:${cardData.id}`);
  sound.playPlayerHit();
  openModSelection(state.activeDraftCfg);
}

function rerollCurrentDraft() {
  if (state.mode !== 'mod_select' || state.rerollsLeft <= 0 || !state.activeDraftCfg) return;
  state.rerollsLeft -= 1;
  sound.playDash();
  openModSelection(state.activeDraftCfg);
}

function selectDraftCard(idx) {
  if (state.mode !== 'mod_select') return;
  const cardData = state.currentModChoices[idx];
  if (!cardData) return;

  if (cardData.kind === 'fusion') {
    cardData.apply();
    meta.stats.totalFusions = (meta.stats.totalFusions || 0) + 1;
    checkGoals();
    triggerRgbFlash();
    addFloatText(state.player.x, state.player.y - 36, `FUSED // ${cardData.name}!`, '#ff2e97', 18);
  } else if (cardData.kind === 'weapon') {
    cardData.apply(state.runWeapons);
  } else {
    cardData.apply(state.runSkills, state.player);
  }

  recalcStats();
  syncOrbitals();
  sound.playPickup(true);
  updateHudAll();

  if (state.draftQueue.length > 0) {
    const next = state.draftQueue.shift();
    openModSelection(next);
  } else {
    modOverlay.classList.add('hidden');
    state.mode = 'playing';
    addRing(state.player.x, state.player.y, 12, 170, cardData.rarity.color, 0.35, 3);
  }
}

function syncOrbitals() {
  const target = state.stats.orbitalCount;
  while (state.orbitals.length < target) {
    state.orbitals.push({
      angle: (state.orbitals.length / Math.max(1, target)) * Math.PI * 2,
      fireTimer: rand(0.15, 0.5),
      x: state.player.x,
      y: state.player.y,
    });
  }
  state.orbitals.forEach((o, idx) => {
    o.angle = (idx / state.orbitals.length) * Math.PI * 2;
  });
}

// ---------- Multi-Weapon Firing System (10 Distinct Weapons!) ----------
function fireWeapon(w) {
  const def = WEAPON_DEF_BY_ID[w.id];
  const p = state.player;
  const s = state.stats;

  const dmg = def.base.dmg * w.dmgMult * s.damageMult;
  const count = Math.max(1, def.base.proj + w.projBonus + s.projBonus);
  const pierce = def.base.pierce + w.pierceBonus + s.basePierce;
  const bounces = def.base.bounce + w.bounceBonus + s.baseBounces;
  const area = def.base.area * w.areaMult * s.areaMult;
  const speed = def.base.speed * s.bulletSpeedMult;
  const critBonus = def.base.crit + w.critBonus;

  // 1. THERMAL LANCE (Instant piercing aimed laser beam)
  if (w.id === 'beam') {
    const len = 760 * area;
    const width = 12 * area;
    for (let i = 0; i < count; i++) {
      const off = (i - (count - 1) / 2) * 0.14;
      const a = p.angle + off;
      const x2 = p.x + Math.cos(a) * len;
      const y2 = p.y + Math.sin(a) * len;
      state.playerBeams.push({
        x1: p.x, y1: p.y, x2, y2, width, life: 0.16, maxLife: 0.16,
        color: w.fused ? '#ffb830' : '#3cf2ff',
      });
      for (const e of state.enemies) {
        if (e.hp <= 0) continue;
        // point-to-segment distance
        const dx = x2 - p.x;
        const dy = y2 - p.y;
        const t = clamp(((e.x - p.x) * dx + (e.y - p.y) * dy) / (dx * dx + dy * dy), 0, 1);
        const d = dist(e.x, e.y, p.x + t * dx, p.y + t * dy);
        if (d < width * 0.55 + e.r) {
          damageEnemy(e, dmg, true, w.fused ? '#ffb830' : '#3cf2ff', true, a, critBonus, w.cryoBonus, w.id);
        }
      }
    }
    sound.playLaser();
    p.recoil = Math.min(8, p.recoil + 4);
    state.shake = Math.min(10, state.shake + 2.5);
    return;
  }

  // 2. ARC TESLA (Auto-targeting branching chain lightning)
  if (w.id === 'tesla') {
    if (state.enemies.length === 0) return;
    let nearest = null;
    let bestD = 360 * area;
    for (const e of state.enemies) {
      if (e.hp <= 0) continue;
      const d = dist(p.x, p.y, e.x, e.y);
      if (d < bestD) { bestD = d; nearest = e; }
    }
    if (!nearest) return;
    addLightningBolt(p.x, p.y, nearest.x, nearest.y, '#7df9ff');
    sound.playZap();
    damageEnemy(nearest, dmg, true, '#7df9ff', false, null, critBonus, w.cryoBonus, w.id);
    triggerChainLightning(nearest, dmg * 0.78, count, w.id);
    return;
  }

  // 3. VOID SINGULARITY (Auto-targeting gravity well launcher)
  if (w.id === 'singularity') {
    let targetA = p.angle;
    if (state.enemies.length > 0) {
      const e = state.enemies[Math.floor(Math.random() * state.enemies.length)];
      if (e) targetA = angleBetween(p.x, p.y, e.x, e.y);
    }
    for (let i = 0; i < Math.min(3, count); i++) {
      const a = targetA + (i - (Math.min(3, count) - 1) / 2) * 0.35;
      state.bullets.push({
        x: p.x + Math.cos(a) * 18, y: p.y + Math.sin(a) * 18,
        vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
        r: 9 * area, damage: dmg, bouncesLeft: 0, bounceCount: 0, pierceLeft: 0,
        hitIds: new Set(), homing: 0, life: 1.0, singularity: true, singArea: area, sourceW: w.id,
        critBonus, cryo: w.cryoBonus, color: '#b86bff', trail: [],
      });
    }
    sound.playShoot(true, 1, 'pulse');
    return;
  }

  // 4. SEEKER SWARM (Auto-targeting homing AoE missiles)
  if (w.id === 'missiles') {
    if (state.enemies.length === 0) return;
    for (let i = 0; i < count; i++) {
      const a = p.angle + (i - (count - 1) / 2) * 0.35 + rand(-0.15, 0.15);
      state.bullets.push({
        x: p.x + Math.cos(a) * 16, y: p.y + Math.sin(a) * 16,
        vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
        r: 5 * area, damage: dmg, bouncesLeft: bounces, bounceCount: 0, pierceLeft: 0,
        hitIds: new Set(), homing: 6.5 + w.homingBonus, life: 2.2, sourceW: w.id,
        missile: true, blastR: 62 * area, critBonus, cryo: w.cryoBonus, color: '#ffb830', trail: [],
      });
    }
    sound.playShoot(false, count, 'pulse');
    return;
  }

  // 5. VECTOR GLAIVE (Aimed spinning boomerang that curves back!)
  if (w.id === 'boomerang') {
    for (let i = 0; i < count; i++) {
      const a = p.angle + (i - (count - 1) / 2) * 0.22;
      state.bullets.push({
        x: p.x + Math.cos(a) * 18, y: p.y + Math.sin(a) * 18,
        vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
        r: 10 * area, damage: dmg, bouncesLeft: 0, bounceCount: 0, pierceLeft: 99,
        hitIds: new Set(), homing: 0, life: 1.9, maxLife: 1.9, sourceW: w.id,
        boomerang: true, spin: 0, critBonus, cryo: w.cryoBonus, color: '#4eff8f', trail: [],
      });
    }
    sound.playDash();
    return;
  }

  // 6. STANDARD AIMED BALLISTICS (Pulse Rifle, Scattergun, Rail Sniper, Plasma SMG)
  const spreadStep = count > 1 ? Math.max(def.base.spread / count, Math.min(0.14, 0.72 / count)) : 0;
  for (let i = 0; i < count; i++) {
    const offset = (i - (count - 1) / 2) * spreadStep;
    const jitter = rand(-def.base.spread * 0.45, def.base.spread * 0.45);
    const a = p.angle + offset + jitter;
    state.bullets.push({
      x: p.x + Math.cos(a) * (p.r + 8),
      y: p.y + Math.sin(a) * (p.r + 8),
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed,
      r: (w.id === 'rail' ? 5.4 : w.id === 'smg' ? 3.5 : 4.4) * area,
      damage: dmg,
      bouncesLeft: bounces,
      bounceCount: 0,
      pierceLeft: pierce,
      hitIds: new Set(),
      homing: w.homingBonus,
      life: 2.2,
      singularity: false,
      sourceW: w.id,
      fused: w.fused,
      critBonus,
      cryo: w.cryoBonus,
      color: w.fused
        ? w.id === 'smg'
          ? '#ff2e97'
          : w.id === 'rail'
          ? '#ff55ff'
          : '#ffb830'
        : w.cryoBonus > 0
        ? '#70e8ff'
        : state.ocActiveTimer > 0
        ? '#ffb830'
        : '#3cf2ff',
      trail: [],
    });
  }

  p.recoil = Math.min(9, 3.2 + (w.id === 'shotgun' || w.id === 'rail' ? 3 : 0));
  p.muzzleFlash = 0.05;
  state.shake = Math.min(10, state.shake + (w.id === 'shotgun' || w.id === 'rail' ? 2.2 : 0.9));
  sound.playShoot(w.id === 'shotgun', count, w.id);

  // Micro-Missile Pod proc item: every 5th aimed shot launches homing missiles!
  state.shotCounter += 1;
  if (state.stats.missileProcCount > 0 && state.shotCounter % 5 === 0) {
    for (let k = 0; k < state.stats.missileProcCount; k++) {
      const a = p.angle + rand(-0.45, 0.45);
      state.bullets.push({
        x: p.x + Math.cos(a) * 16, y: p.y + Math.sin(a) * 16,
        vx: Math.cos(a) * 560, vy: Math.sin(a) * 560,
        r: 4.5, damage: state.stats.damage * 1.4, bouncesLeft: 0, bounceCount: 0, pierceLeft: 0,
        hitIds: new Set(), homing: 7.0, life: 2.0, missile: true, blastR: 60 * state.stats.areaMult,
        color: '#ffb830', trail: [],
      });
    }
  }
}

function tryActivateOverclock() {
  if (!state.stats.activeOverclock || state.ocCharge < 100 || state.ocActiveTimer > 0) return;
  state.ocCharge = 0;
  state.ocActiveTimer = state.stats.ocDuration;
  state.shake = Math.max(state.shake, 14);
  state.gridPulse = 1;
  sound.playWaveClear(true);
  addRing(state.player.x, state.player.y, 16, 360, '#ff2e97', 0.45, 4);
  addFloatText(state.player.x, state.player.y - 34, 'OVERCLOCK SURGE!', '#ffb830', 18);

  if (state.stats.ocNovaDmg > 0) {
    for (const e of state.enemies) {
      if (dist(state.player.x, state.player.y, e.x, e.y) < 340 + e.r) {
        damageEnemy(e, state.stats.ocNovaDmg, false, '#ff2e97');
      }
    }
  }
  updateHudOverclock();
}

function tryDash() {
  const p = state.player;
  if (p.dashCooldownTimer > 0 || p.dashTimer > 0) return;

  let kbX = 0;
  let kbY = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) kbY -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) kbY += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) kbX -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) kbX += 1;

  const { dx, dy } = computeDashDirection({
    kbX,
    kbY,
    touchEnabled: touchCtrl.enabled,
    touchMoveVec: touchCtrl.moveVec,
    vx: p.vx,
    vy: p.vy,
    angle: p.angle,
    isTouchAutoAim: touchCtrl.aimMode === 'auto',
    hasAutoTarget: Boolean(touchCtrl.autoTargetPos),
  });

  p.dashDirX = dx;
  p.dashDirY = dy;
  p.dashTimer = 0.16;
  p.invuln = Math.max(p.invuln, 0.25);
  p.dashCooldownTimer = state.stats.dashCooldown;
  if (state.stats.dashCritBonus > 0) state.dashCritTimer = 1.5;

  sound.playDash();
  addStyle(10);
  spawnParticles(p.x, p.y, '#3cf2ff', 14, 180);

  // Phase Battery item: dashing restores Energy Shield (or HP if no shield)
  if (state.stats.dashShield > 0) {
    if (p.maxShield > 0) {
      p.shield = Math.min(p.maxShield, p.shield + state.stats.dashShield);
    } else {
      p.hp = Math.min(p.maxHp, p.hp + Math.round(state.stats.dashShield * 0.55));
    }
    updateHudHp();
  }

  if (state.stats.dashWakeDmg > 0) {
    addRing(p.x, p.y, 8, 95, '#3cf2ff', 0.25, 2.5);
    for (const e of state.enemies) {
      if (dist(p.x, p.y, e.x, e.y) < 95 + e.r) {
        damageEnemy(e, state.stats.dashWakeDmg, false, '#3cf2ff');
      }
    }
  }

  if (state.stats.evoPhantom) {
    state.overdriveTimer = 2.5;
    addFloatText(p.x, p.y - 24, 'OVERDRIVE!', '#ffb830', 15);
  }

  // Plasma Nova Dash & Phantom Overdrive
  if (state.stats.novaDashStacks > 0 || state.stats.evoPhantom) {
    const stacks = Math.max(1, state.stats.novaDashStacks);
    const novaRadius = 145 + stacks * 35 + (state.stats.evoPhantom ? 55 : 0);
    addRing(p.x, p.y, 12, novaRadius, state.stats.evoPhantom ? '#ffb830' : '#4eff8f', 0.34, 3.5);
    state.shake = Math.min(14, state.shake + 5);

    for (const e of state.enemies) {
      const d = dist(p.x, p.y, e.x, e.y);
      if (d < novaRadius + e.r) {
        const ang = angleBetween(p.x, p.y, e.x, e.y);
        e.vx += Math.cos(ang) * 380;
        e.vy += Math.sin(ang) * 380;
        damageEnemy(e, state.stats.damage * (1.25 + stacks * 0.45), false, '#4eff8f');
      }
    }

    const bolts = state.stats.evoPhantom ? 18 : 6 + stacks * 4;
    for (let i = 0; i < bolts; i++) {
      const a = (i / bolts) * Math.PI * 2;
      state.bullets.push({
        x: p.x + Math.cos(a) * 16,
        y: p.y + Math.sin(a) * 16,
        vx: Math.cos(a) * 660,
        vy: Math.sin(a) * 660,
        r: 4.5,
        damage: state.stats.damage * 0.8,
        bouncesLeft: state.stats.bounces,
        bounceCount: 0,
        pierceLeft: state.stats.evoPhantom ? 3 : 0,
        hitIds: new Set(),
        homing: state.stats.homingStrength,
        life: 1.35,
        singularity: false,
        color: state.stats.evoPhantom ? '#ffb830' : '#4eff8f',
        trail: [],
      });
    }
  }
}

// ---------- Damage, Shielding, Chain Lightning & Kills ----------
function damageEnemy(enemy, rawDmg, canCrit = true, fxColor = null, triggerChain = true, hitFromAngle = null, extraCrit = 0, cryo = 0, sourceWeaponId = null) {
  if (enemy.hp <= 0) return;

  let dmg = rawDmg;
  if (enemy.type === 'boss' || enemy.isElite) {
    dmg *= state.stats.bossDamageMult || 1;
  }
  if (state.stats.executeBonus > 0 && enemy.hp / enemy.maxHp <= 0.4) {
    dmg *= 1 + state.stats.executeBonus;
  }

  // Shielded Bruiser frontal damage reduction
  if (enemy.type === 'bruiser' && hitFromAngle !== null) {
    const incomingDir = hitFromAngle + Math.PI;
    if (Math.abs(angleDiff(incomingDir, enemy.shieldAngle)) < 1.15) {
      dmg *= 0.3;
      spawnParticles(
        enemy.x + Math.cos(enemy.shieldAngle) * enemy.r,
        enemy.y + Math.sin(enemy.shieldAngle) * enemy.r,
        '#3cf2ff',
        6,
        160
      );
    }
  }

  let isCrit = false;
  const dashCrit = state.dashCritTimer > 0 ? state.stats.dashCritBonus : 0;
  if (canCrit && Math.random() < Math.min(0.95, state.stats.critChance + extraCrit + dashCrit)) {
    isCrit = true;
    const scorchMult = enemy.scorchTimer > 0 ? 1.2 : 1; // Molten Core Forge Thermal Surge mutator!
    dmg *= state.stats.critMult * scorchMult;
    addStyle(5);
    if (dmg >= 220) triggerRgbFlash();
    if (state.stats.midasCritChance > 0 && Math.random() < state.stats.midasCritChance) {
      addChips(1);
    }
    if (state.stats.critArcs > 0 && triggerChain) {
      triggerChainLightning(enemy, dmg * 0.55, state.stats.critArcs);
    }
    if (state.stats.critSplash > 0) {
      addRing(enemy.x, enemy.y, 4, 65 * state.stats.areaMult, '#ffb830', 0.2, 2);
      for (const other of state.enemies) {
        if (other.id !== enemy.id && other.hp > 0 && dist(enemy.x, enemy.y, other.x, other.y) < 65 * state.stats.areaMult + other.r) {
          damageEnemy(other, dmg * state.stats.critSplash, false, '#ffb830', false);
        }
      }
    }
  }

  enemy.hp -= dmg;
  enemy.hitFlash = 0.1;

  if (sourceWeaponId) {
    const wInst = state.runWeapons.find((w) => w.id === sourceWeaponId);
    if (wInst) wInst.totalDamage = (wInst.totalDamage || 0) + dmg;
  }

  if (cryo > 0) {
    enemy.chillTimer = Math.max(enemy.chillTimer, 2.2 + cryo * 0.6);
  }

  // Arc Capacitor & Chaos Engine on-hit procs
  if (triggerChain && state.stats.teslaProcChance > 0 && Math.random() < state.stats.teslaProcChance) {
    triggerChainLightning(enemy, dmg * 0.65, 2);
  }
  if (triggerChain && state.stats.chaosStacks > 0 && Math.random() < Math.min(0.55, 0.16 * state.stats.chaosStacks)) {
    const pick = Math.random();
    if (pick < 0.4) {
      triggerChainLightning(enemy, dmg * 0.8, 3);
    } else if (pick < 0.75) {
      const a = Math.random() * Math.PI * 2;
      state.bullets.push({
        x: state.player.x, y: state.player.y, vx: Math.cos(a) * 580, vy: Math.sin(a) * 580,
        r: 5, damage: dmg * 1.1, bouncesLeft: 0, bounceCount: 0, pierceLeft: 0,
        hitIds: new Set(), homing: 7.5, life: 2.0, missile: true, blastR: 65, color: '#ffb830', trail: [],
      });
    } else {
      addRing(enemy.x, enemy.y, 6, 110, '#70e8ff', 0.28, 2.5);
      for (const other of state.enemies) {
        if (other.hp > 0 && dist(enemy.x, enemy.y, other.x, other.y) < 110 + other.r) {
          other.chillTimer = Math.max(other.chillTimer, 3.0);
        }
      }
    }
  }

  sound.playHit(isCrit);
  spawnParticles(
    enemy.x,
    enemy.y,
    isCrit ? '#ffb830' : fxColor || enemy.color,
    isCrit ? 10 : 5,
    isCrit ? 220 : 130
  );

  addFloatText(
    enemy.x + rand(-8, 8),
    enemy.y - enemy.r - 4,
    isCrit ? `${Math.round(dmg)}!` : `${Math.round(dmg)}`,
    isCrit ? '#ffb830' : '#eaf6ff',
    isCrit ? 16 : 12
  );

  if (enemy.hp <= 0) {
    killEnemy(enemy);
  } else if (enemy.type === 'boss') {
    updateBossHud();
  }
}

function updateBossHud() {
  const bosses = state.enemies.filter((e) => e.type === 'boss' && e.hp > 0);
  if (bosses.length === 0) {
    bossBarWrap.classList.add('hidden');
    sound.setBossIntensity(false);
    return;
  }
  const curHp = bosses.reduce((s, b) => s + b.hp, 0);
  const maxHp = bosses.reduce((s, b) => s + b.maxHp, 0);
  const anyEnraged = bosses.some((b) => b.phase >= 2);
  bossNameLabel.textContent = getBossDisplayName(bosses[0].bossVariant);
  bossPhaseBadge.classList.toggle('hidden', !anyEnraged);
  bossBarWrap.classList.remove('hidden');
  bossBarFill.style.width = `${clamp((curHp / maxHp) * 100, 0, 100)}%`;
}

function triggerChainLightning(sourceEnemy, arcDmg, countOverride = null, sourceWeaponId = null) {
  const visited = new Set([sourceEnemy.id]);
  let current = sourceEnemy;
  const maxArcs = countOverride !== null ? countOverride : 2;
  const maxRange = 220 * (state.stats.areaMult || 1);

  for (let i = 0; i < maxArcs; i++) {
    let best = null;
    let bestD = maxRange;
    for (const candidate of state.enemies) {
      if (candidate.hp <= 0 || visited.has(candidate.id)) continue;
      const d = dist(current.x, current.y, candidate.x, candidate.y);
      if (d < bestD) {
        bestD = d;
        best = candidate;
      }
    }
    if (!best) break;
    visited.add(best.id);
    addLightningBolt(current.x, current.y, best.x, best.y, '#7df9ff');
    sound.playZap();
    damageEnemy(best, arcDmg, false, '#7df9ff', false, null, 0, 0, sourceWeaponId);
    current = best;
  }
}

function detonateBomber(enemy) {
  const blastR = enemy.isElite ? 125 : 92;
  sound.playExplosion(true);
  state.shake = Math.max(state.shake, 8);
  spawnParticles(enemy.x, enemy.y, '#ff6a2b', 22, 260);
  addRing(enemy.x, enemy.y, 10, blastR, '#ff6a2b', 0.3, 3);
  if (dist(enemy.x, enemy.y, state.player.x, state.player.y) < blastR + state.player.r - 4) {
    damagePlayer(enemy.damage || 36);
  }
}

function killEnemy(enemy) {
  state.kills += 1;
  addStyle(enemy.type === 'boss' ? 160 : enemy.isElite ? 45 : 14);
  if (enemy.type === 'boss') triggerRgbFlash();
  meta.stats.totalKills = (meta.stats.totalKills || 0) + 1;
  if (enemy.type === 'boss') meta.stats.bossesKilled = (meta.stats.bossesKilled || 0) + 1;
  if (state.kills % 10 === 0 || enemy.type === 'boss') checkGoals();
  state.combo = Math.min(5, +(state.combo + 0.15).toFixed(2));
  state.comboTimer = 3.2;

  // Lifesteal / Siphon Matrix HP on kill
  if (state.stats.hpOnKill > 0 && state.player.hp < state.player.maxHp) {
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + state.stats.hpOnKill);
    updateHudHp();
  }

  // Charge Active Overclock meter on kills
  if (state.stats.activeOverclock && state.ocActiveTimer <= 0) {
    const baseCharge = enemy.type === 'boss' ? 40 : enemy.isElite ? 16 : 4.2;
    state.ocCharge = Math.min(100, state.ocCharge + baseCharge * state.stats.ocChargeRate);
    updateHudOverclock();
  }

  // Corpse Detonation & Chain Explosions!
  if (state.stats.corpseDetonate && enemy.type !== 'bomber') {
    const blastR = state.stats.corpseBlastRadius;
    const blastDmg = Math.max(12, enemy.maxHp * state.stats.corpseBlastPct * state.stats.corpseChainMult);
    addRing(enemy.x, enemy.y, 6, blastR, '#ff6a2b', 0.26, 2.5);
    for (const other of state.enemies) {
      if (other.id !== enemy.id && other.hp > 0 && dist(enemy.x, enemy.y, other.x, other.y) < blastR + other.r) {
        damageEnemy(other, blastDmg, false, '#ff6a2b', false);
      }
    }
  }

  const gained = Math.round(enemy.score * state.combo * (1 + getStyleRankBonus()));
  state.score += gained;
  const comboChipMult = 1 + Math.max(0, state.combo - 1) * (state.stats.comboChipBonus || 0);
  if (enemy.chips) {
    const amt = enemy.type === 'boss' ? enemy.chips * (state.stats.bossChipMult || 1) : enemy.chips;
    addChips(amt * comboChipMult);
  } else if (Math.random() < 0.16) {
    addChips(1 * comboChipMult);
  }

  const isBig = enemy.type === 'boss' || enemy.type === 'splitter' || enemy.isElite;
  sound.playExplosion(isBig);
  state.shake = Math.min(18, state.shake + (isBig ? 12 : 3.2));
  state.hitstop = Math.max(state.hitstop, isBig ? 0.045 : 0.01);
  state.gridPulse = Math.min(1, state.gridPulse + (isBig ? 0.9 : 0.16));

  spawnParticles(enemy.x, enemy.y, enemy.color, isBig ? 36 : 14, isBig ? 320 : 200);
  addRing(enemy.x, enemy.y, 4, enemy.r * (isBig ? 4.2 : 2.5), enemy.color, 0.28, isBig ? 3 : 2);

  if (enemy.type === 'bomber') {
    detonateBomber(enemy);
  }

  if (enemy.type === 'splitter') {
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + rand(-0.3, 0.3);
      spawnEnemy('swarmer', enemy.x + Math.cos(a) * 18, enemy.y + Math.sin(a) * 18, true);
    }
  } else if (enemy.type === 'abyssal_splitcore' && !enemy.isMiniSplit) {
    for (let i = 0; i < 2; i++) {
      const a = (i / 2) * Math.PI * 2 + rand(-0.4, 0.4);
      const child = spawnEnemy('phase_stalker', enemy.x + Math.cos(a) * 20, enemy.y + Math.sin(a) * 20, true);
      if (child) child.isMiniSplit = true;
    }
    addRing(enemy.x, enemy.y, 6, 62, '#d45cff', 0.3, 2.5);
  }

  // Track Combat Altar ambush completions -> reward Free Boss Vault Chest!
  if (enemy.ambushShrineUid) {
    const sh = state.activeShrines.find((s) => s.uid === enemy.ambushShrineUid);
    if (sh && sh.ambushActive) {
      sh.ambushIds = sh.ambushIds.filter((id) => id !== enemy.id);
      if (sh.ambushIds.length === 0) {
        sh.ambushActive = false;
        sh.claimed = true;
        sound.playShrineActivate(false);
        addRing(sh.x, sh.y, 12, 240, '#ffb830', 0.5, 4);
        addChips(65 + (state.stats.shrineBonusChips || 0));
        spawnMapChest(true, sh.x, sh.y);
        addFloatText(sh.x, sh.y - 26, 'ALTAR CLEARED! FREE VAULT CHEST', '#ffb830', 16);
      }
    }
  }

  // Cryo Core item: frost nova on kill
  if (state.stats.cryoNovaStacks > 0) {
    const nr = (85 + state.stats.cryoNovaStacks * 18) * state.stats.areaMult;
    addRing(enemy.x, enemy.y, 4, nr, '#70e8ff', 0.26, 2.5);
    for (const other of state.enemies) {
      if (other.id !== enemy.id && other.hp > 0 && dist(enemy.x, enemy.y, other.x, other.y) < nr + other.r) {
        other.chillTimer = Math.max(other.chillTimer, 2.6);
        damageEnemy(other, state.stats.damage * (0.45 * state.stats.cryoNovaStacks), false, '#70e8ff', false);
      }
    }
  }

  // Shrapnel Shell item: bouncing shrapnel on kill
  if (state.stats.shrapnelCount > 0) {
    const cnt = state.stats.shrapnelCount;
    const baseA = Math.random() * Math.PI * 2;
    for (let k = 0; k < cnt; k++) {
      const a = baseA + (k / cnt) * Math.PI * 2;
      state.bullets.push({
        x: enemy.x, y: enemy.y, vx: Math.cos(a) * 560, vy: Math.sin(a) * 560,
        r: 3.8, damage: state.stats.damage * 0.65, bouncesLeft: 1 + state.stats.baseBounces,
        bounceCount: 0, pierceLeft: 0, hitIds: new Set([enemy.id]), homing: 0,
        life: 0.9, color: '#ffb830', trail: [],
      });
    }
  }

  // Boss defeat -> Drop Free Boss Item Chest + Boss Vault Draft + Boss Cores + Permanent Boss Trophy!
  if (enemy.type === 'boss') {
    const anyBossLeft = state.enemies.some((e) => e.id !== enemy.id && e.type === 'boss' && e.hp > 0);
    if (!anyBossLeft) {
      bossBarWrap.classList.add('hidden');
      sound.setBossIntensity(false);
      const coresEarned = 1 + state.stats.bonusBossCores;
      addCores(coresEarned);
      spawnMapChest(true, enemy.x + 28, enemy.y);
      state.pickups.push({ x: enemy.x - 24, y: enemy.y, type: 'chest', life: 90 });

      const trophyKey =
        enemy.bossVariant === 'boss_helios'
          ? 'helios'
          : enemy.bossVariant === 'boss_carrier'
          ? 'carrier'
          : 'gemini';
      if (!meta.bossTrophies[trophyKey]) {
        meta.bossTrophies[trophyKey] = true;
        saveMeta(meta);
        recalcStats();
        showSwarmBanner(`TROPHY UNLOCKED // ${trophyKey.toUpperCase()} PASSIVE ACTIVE`, 4.0);
      }
      addFloatText(enemy.x, enemy.y - 26, `+${coresEarned} BOSS CORE // VAULT DROPPED`, '#ff2e97', 16);
    } else {
      updateBossHud();
    }
  }

  // Elite defeat -> Bonus world pickup + chance for Boss Core!
  if (enemy.isElite) {
    const roll = Math.random();
    const dropType = roll < 0.35 ? 'magnet' : roll < 0.65 ? 'nuke' : 'heal';
    state.pickups.push({ x: enemy.x + 14, y: enemy.y, type: dropType, life: 45 });
    if (Math.random() < state.stats.eliteCoreChance) {
      addCores(1);
      addFloatText(enemy.x, enemy.y - 22, 'ELITE DOWN // +1 BOSS CORE', '#ff2e97', 15);
    } else {
      addFloatText(enemy.x, enemy.y - 22, 'ELITE DOWN!', '#ffb830', 15);
    }
  }

  // Cluster Payload mod
  if (state.stats.clusterShards > 0) {
    const shards = state.stats.clusterShards;
    const baseA = Math.random() * Math.PI * 2;
    for (let i = 0; i < shards; i++) {
      const a = baseA + (i / shards) * Math.PI * 2;
      state.bullets.push({
        x: enemy.x,
        y: enemy.y,
        vx: Math.cos(a) * 580,
        vy: Math.sin(a) * 580,
        r: 4,
        damage: state.stats.damage * 0.6,
        bouncesLeft: state.stats.bounces,
        bounceCount: 0,
        pierceLeft: 0,
        hitIds: new Set([enemy.id]),
        homing: state.stats.homingStrength,
        life: 0.95,
        singularity: false,
        color: '#ffb830',
        trail: [],
      });
    }
  }

  // XP orb drops
  if (enemy.type === 'boss') {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      state.pickups.push({
        x: enemy.x + Math.cos(a) * 32,
        y: enemy.y + Math.sin(a) * 32,
        type: 'xp',
        value: Math.round(enemy.xp / 6),
        tier: 'big',
        life: 40,
      });
    }
  } else {
    const tier = enemy.xp >= 30 ? 'big' : enemy.xp >= 18 ? 'med' : 'small';
    state.pickups.push({
      x: enemy.x,
      y: enemy.y,
      type: 'xp',
      value: enemy.xp,
      tier,
      life: 32,
    });
  }

  // Occasional world pickups (Heal / Magnet / Nuke)
  const healChance = 0.03 + (state.stats.hpOnKill > 0 ? 0.04 : 0);
  if (Math.random() < healChance && state.player.hp < state.player.maxHp) {
    state.pickups.push({ x: enemy.x + rand(-14, 14), y: enemy.y + rand(-14, 14), type: 'heal', life: 28 });
  } else if (Math.random() < 0.008 * (state.stats.nukeDropMult || 1)) {
    state.pickups.push({ x: enemy.x, y: enemy.y, type: Math.random() < 0.6 ? 'magnet' : 'nuke', life: 36 });
  }

  updateHudScore();
}

function triggerEmpNuke(x, y) {
  sound.playExplosion(true);
  sound.playBossRoar();
  state.shake = 22;
  state.gridPulse = 1;
  addRing(x, y, 16, 920, '#3cf2ff', 0.65, 5);
  addRing(x, y, 8, 700, '#ffb830', 0.5, 3);
  addFloatText(x, y - 28, 'EMP NUKE DETONATED!', '#ffb830', 18);

  state.enemyBullets.length = 0;
  for (let i = state.enemies.length - 1; i >= 0; i--) {
    const e = state.enemies[i];
    if (dist(x, y, e.x, e.y) < 920) {
      const dmg = e.type === 'boss' ? e.maxHp * 0.22 : e.isElite ? e.maxHp * 0.55 : e.maxHp + 100;
      damageEnemy(e, dmg, false, '#ffb830', false);
    }
  }
}

function triggerXpMagnet() {
  sound.playWaveClear(false);
  addRing(state.player.x, state.player.y, 20, 480, '#3cf2ff', 0.45, 3);
  addFloatText(state.player.x, state.player.y - 26, 'XP MAGNET ACTIVATED!', '#3cf2ff', 16);
  for (const pk of state.pickups) {
    if (pk.type === 'xp') pk.magnetized = true;
  }
}

function damagePlayer(rawAmount = 20) {
  const p = state.player;
  if (p.invuln > 0) return;

  if (state.stats.dodgeChance > 0 && Math.random() < state.stats.dodgeChance) {
    addFloatText(p.x, p.y - 26, 'PHASE DODGE', '#3cf2ff', 13);
    p.invuln = 0.25;
    return;
  }

  const afterArmor = rawAmount * (1 - (state.stats.armorReduction || 0));
  const reduced = Math.max(1, Math.round(afterArmor - (state.stats.flatBlock || 0)));
  let remaining = reduced;

  p.invuln = 0.42 + (state.stats.invulnBonus || 0);
  p.shieldRegenDelay = state.stats.shieldDelay;
  state.combo = Math.max(1, +(state.combo * 0.7).toFixed(2));
  state.shake = Math.min(18, 8 + reduced * 0.25);
  state.hitstop = 0.04;

  // Shock Hull Thorns
  if (state.stats.thornsDmg > 0) {
    addRing(p.x, p.y, 10, 130, '#3cf2ff', 0.25, 2.5);
    for (const e of state.enemies) {
      if (dist(p.x, p.y, e.x, e.y) < 130 + e.r) {
        damageEnemy(e, state.stats.thornsDmg, false, '#3cf2ff', false);
      }
    }
  }

  const hadShield = p.shield > 0;
  if (p.shield > 0) {
    const absorbed = Math.min(p.shield, remaining);
    p.shield -= absorbed;
    remaining -= absorbed;
    addFloatText(p.x + rand(-10, 10), p.y - 24, `-${Math.round(absorbed)} SHD`, '#3cf2ff', 14);
  }

  // Aegis Discharge Shield-Break Nova
  if (hadShield && p.shield <= 0 && state.stats.shieldBreakNova > 0) {
    addRing(p.x, p.y, 12, 210, '#3cf2ff', 0.35, 3.5);
    for (const e of state.enemies) {
      const d = dist(p.x, p.y, e.x, e.y);
      if (d < 210 + e.r) {
        const a = angleBetween(p.x, p.y, e.x, e.y);
        e.vx += Math.cos(a) * 420;
        e.vy += Math.sin(a) * 420;
        damageEnemy(e, state.stats.shieldBreakNova, false, '#3cf2ff', false);
      }
    }
  }

  if (remaining > 0) {
    p.hp = Math.max(0, p.hp - remaining);
    addStyle(-130);
    addFloatText(p.x + rand(-10, 10), p.y - 38, `-${Math.round(remaining)}`, '#ff3355', 16);
  }

  sound.playPlayerHit();
  spawnParticles(p.x, p.y, remaining > 0 ? '#ff3355' : '#3cf2ff', 22, 240);
  addRing(p.x, p.y, 8, 110, remaining > 0 ? '#ff3355' : '#3cf2ff', 0.3, 3);
  updateHudHp();
  updateHudScore();

  if (p.hp <= 0) {
    if (state.stats.secondWind && !state.secondWindUsed) {
      state.secondWindUsed = true;
      p.hp = Math.round(p.maxHp * 0.6);
      p.shield = p.maxShield;
      p.invuln = 2.0;
      triggerEmpNuke(p.x, p.y);
      addFloatText(p.x, p.y - 44, 'PHOENIX PROTOCOL ACTIVATED!', '#4eff8f', 18);
      updateHudHp();
      return;
    }
    triggerGameOver();
  }
}

// ---------- VFX Helpers ----------
function spawnParticles(x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = rand(speed * 0.25, speed);
    state.particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      r: rand(1.8, 4.2),
      color,
      life: rand(0.2, 0.52),
      maxLife: 0.52,
    });
  }
}

function addRing(x, y, r, maxR, color, dur, width = 2) {
  state.rings.push({ x, y, r, maxR, color, life: dur, maxLife: dur, width });
}

function addLightningBolt(x1, y1, x2, y2, color) {
  const pts = [{ x: x1, y: y1 }];
  const segs = 5;
  for (let i = 1; i < segs; i++) {
    const t = i / segs;
    pts.push({
      x: x1 + (x2 - x1) * t + rand(-14, 14),
      y: y1 + (y2 - y1) * t + rand(-14, 14),
    });
  }
  pts.push({ x: x2, y: y2 });
  state.bolts.push({ pts, color, life: 0.16, maxLife: 0.16 });
}

function addFloatText(x, y, text, color, size = 13) {
  state.floatTexts.push({ x, y, vy: -48, text, color, size, life: 0.6, maxLife: 0.6 });
}

function spawnSingularity(x, y, area = 1, dmg = null) {
  const rad = 128 * area;
  state.singularities.push({
    x, y,
    r: rad,
    life: 2.5,
    maxLife: 2.5,
    tickTimer: 0.15,
    damage: dmg || state.stats.damage * 0.75,
  });
  addRing(x, y, 6, rad, '#b86bff', 0.35, 2.5);
  sound.playExplosion(false);
}

const bossHelpers = {
  addRing,
  spawnParticles,
  addFloatText,
  showSwarmBanner,
  showBossBanner,
  spawnEnemy,
  damagePlayer,
};

// ---------- HUD Updates ----------
function updateHudHp() {
  const p = state.player;
  const hpPct = clamp((p.hp / p.maxHp) * 100, 0, 100);
  hpBarFillEl.style.width = `${hpPct}%`;
  hpBarFillEl.classList.toggle('low', hpPct <= 30);
  hpTextEl.textContent = `${Math.ceil(p.hp)} / ${Math.round(p.maxHp)}`;

  lowHpVignetteEl.classList.toggle('hidden', state.mode !== 'playing' || hpPct > 30);

  if (p.maxShield > 0) {
    shieldRowEl.classList.remove('hidden');
    const shPct = clamp((p.shield / p.maxShield) * 100, 0, 100);
    shieldBarFillEl.style.width = `${shPct}%`;
    shieldTextEl.textContent = `${Math.ceil(p.shield)} / ${Math.round(p.maxShield)}`;
  } else {
    shieldRowEl.classList.add('hidden');
  }
}

function updateHudXp() {
  levelLabelEl.textContent = `LVL ${String(state.level).padStart(2, '0')}`;
  const pct = clamp((state.xp / state.xpToNext) * 100, 0, 100);
  xpFillEl.style.width = `${pct}%`;
}

function updateHudScore() {
  scoreValEl.textContent = state.score.toLocaleString();
  if (state.combo > 1.05) {
    comboBadgeEl.textContent = `×${state.combo.toFixed(1)}`;
    comboBadgeEl.classList.remove('hidden');
  } else {
    comboBadgeEl.classList.add('hidden');
  }
}

function updateHudMods() {
  // Render Stackable Unlimited Item Bar
  itemBarEl.innerHTML = '';
  for (const [id, count] of Object.entries(state.runItems)) {
    const it = ITEM_BY_ID[id];
    if (!it) continue;
    const el = document.createElement('div');
    el.className = `item-chip rarity-${it.rarity}`;
    el.title = `${it.name} (×${count}) — ${it.desc}`;
    el.innerHTML = `${iconSvg(it.icon, 16)}${count > 1 ? `<span class="item-chip-cnt">×${count}</span>` : ''}`;
    itemBarEl.appendChild(el);
  }

  // Render Weapon Slot Rack (2 -> 5 slots)
  weaponSlotsRackEl.innerHTML = '';
  const wMax = state.stats ? state.stats.weaponSlots : 2;
  for (let i = 0; i < wMax; i++) {
    const w = state.runWeapons[i];
    const box = document.createElement('div');
    if (w) {
      const def = WEAPON_DEF_BY_ID[w.id];
      box.className = `slot-box${w.fused ? ' fused' : ''}`;
      box.title = `${w.fused ? w.fusedName : def.name} (LV ${w.level})`;
      box.innerHTML = `${iconSvg(def.icon, 20)}<span class="slot-lvl">${w.level}</span>`;
    } else {
      box.className = 'slot-box empty';
      box.textContent = '+';
    }
    weaponSlotsRackEl.appendChild(box);
  }

  // Render Skill / Tome Slot Rack (2 -> 5 slots)
  skillSlotsRackEl.innerHTML = '';
  const sMax = state.stats ? state.stats.skillSlots : 2;
  for (let i = 0; i < sMax; i++) {
    const sk = state.runSkills[i];
    const box = document.createElement('div');
    if (sk) {
      const def = SKILL_DEF_BY_ID[sk.id];
      box.className = 'slot-box skill';
      box.title = `${def.name} (LV ${sk.level})`;
      box.innerHTML = `${iconSvg(def.icon, 20)}<span class="slot-lvl">${sk.level}</span>`;
    } else {
      box.className = 'slot-box skill empty';
      box.textContent = '+';
    }
    skillSlotsRackEl.appendChild(box);
  }
}

function updateHudOverclock() {
  if (!state.stats || !state.stats.activeOverclock) {
    ocRowEl.classList.add('hidden');
    return;
  }
  ocRowEl.classList.remove('hidden');
  const wrap = ocBarFillEl.parentElement;
  if (state.ocActiveTimer > 0) {
    const pct = clamp((state.ocActiveTimer / state.stats.ocDuration) * 100, 0, 100);
    ocBarFillEl.style.width = `${pct}%`;
    ocTextEl.textContent = `ACTIVE ${state.ocActiveTimer.toFixed(1)}S`;
    wrap.classList.add('ready');
  } else {
    const pct = clamp(state.ocCharge, 0, 100);
    ocBarFillEl.style.width = `${pct}%`;
    ocTextEl.textContent = pct >= 100 ? 'READY [Q/RMB]' : `${Math.floor(pct)}%`;
    wrap.classList.toggle('ready', pct >= 100);
  }
}

function updateHudAll() {
  updateHudHp();
  updateHudOverclock();
  updateHudStyle();
  updateHudXp();
  updateHudScore();
  updateHudMods();
  chipsLiveEl.innerHTML = `${iconSvg('chip', 14)}<span>${state.runChips.toLocaleString()}</span>`;
  coresLiveEl.innerHTML = `${iconSvg('boss_core', 14)}<span>${state.runCores}</span>`;
  timerLabelEl.textContent = formatTime(state.elapsed);
}

// ---------- Main Update ----------
function update(dt) {
  state.time += dt;

  if (state.mode === 'title') {
    updateTitleDemo(dt);
    return;
  }
  if (state.mode === 'hangar') {
    return;
  }

  if (state.mode !== 'playing') return;

  if (state.hitstop > 0) {
    state.hitstop -= dt;
    return;
  }

  state.elapsed += dt;
  timerLabelEl.textContent = formatTime(state.elapsed);
  state.overdriveTimer = Math.max(0, state.overdriveTimer - dt);
  state.dashCritTimer = Math.max(0, state.dashCritTimer - dt);
  state.thermalCooldownTimer = Math.max(0, state.thermalCooldownTimer - dt);
  state.phaseAnchorTimer = Math.max(0, state.phaseAnchorTimer - dt);
  syncWorldChunks();

  if (Math.floor(state.elapsed) > (meta.stats.bestTime || 0)) {
    meta.stats.bestTime = Math.floor(state.elapsed);
    if (meta.stats.bestTime === 120 || meta.stats.bestTime === 300) checkGoals();
  }
  if (state.level > (meta.stats.bestLevel || 1)) {
    meta.stats.bestLevel = state.level;
    if (state.level >= 10) checkGoals();
  }

  // Active Overclock Bullet-Time & Storm Bolts
  let enemyDt = dt;
  if (state.ocActiveTimer > 0) {
    state.ocActiveTimer = Math.max(0, state.ocActiveTimer - dt);
    enemyDt = dt * (state.stats.ocChrono ? 0.2 : 0.42);
    updateHudOverclock();

    if (state.stats.ocStormBolts > 0 && state.enemies.length > 0) {
      state.ocStormAccum += state.stats.ocStormBolts * dt;
      while (state.ocStormAccum >= 1) {
        state.ocStormAccum -= 1;
        const t = state.enemies[Math.floor(Math.random() * state.enemies.length)];
        if (t && t.hp > 0 && dist(state.player.x, state.player.y, t.x, t.y) < 520) {
          addLightningBolt(state.player.x, state.player.y, t.x, t.y, '#ffb830');
          sound.playZap();
          damageEnemy(t, state.stats.damage * 1.4, true, '#ffb830', false);
        }
      }
    }
  }

  // Passive Chip Miner drip
  if (state.stats.passiveChipsPerSec > 0) {
    state.passiveChipAccum += state.stats.passiveChipsPerSec * dt;
    if (state.passiveChipAccum >= 1) {
      const whole = Math.floor(state.passiveChipAccum);
      state.passiveChipAccum -= whole;
      addChips(whole);
    }
  }

  // Player Hull HP Regen & Energy Shield Recharge
  const p = state.player;
  let vitalsChanged = false;
  if (state.stats.hpRegen > 0 && p.hp > 0 && p.hp < p.maxHp) {
    p.hp = Math.min(p.maxHp, p.hp + state.stats.hpRegen * dt);
    vitalsChanged = true;
  }
  if (p.maxShield > 0 && p.shield < p.maxShield) {
    if (p.shieldRegenDelay > 0) {
      p.shieldRegenDelay -= dt;
    } else {
      p.shield = Math.min(p.maxShield, p.shield + state.stats.shieldRegenRate * dt);
      vitalsChanged = true;
    }
  }
  if (vitalsChanged) updateHudHp();

  state.shake = Math.max(0, state.shake - dt * 38);
  state.gridPulse = Math.max(0, state.gridPulse - dt * 1.9);

  if (state.bossBannerTimer > 0) {
    state.bossBannerTimer -= dt;
    if (state.bossBannerTimer <= 0) bossIntroBannerEl.classList.add('hidden');
  }

  // Gentle Style Rank decay so aggressive play keeps S / OVERCLOCK!
  if (state.stylePoints > 0) {
    const decay = 14 + state.styleRankIdx * 5;
    addStyle(-decay * dt);
  }

  if (state.swarmAlertTimer > 0) {
    state.swarmAlertTimer -= dt;
    if (state.swarmAlertTimer <= 0 && !state.swarmWarningActive) {
      swarmAlertEl.classList.add('hidden');
    }
  }

  if (state.comboTimer > 0) {
    state.comboTimer -= dt;
    if (state.comboTimer <= 0) {
      state.combo = 1;
      updateHudScore();
    }
  }

  updatePlayer(dt);
  updateOrbitals(dt);
  updateMinesAndTurrets(dt);
  updateSpawning(enemyDt);
  updateBullets(dt);
  updateEnemyBullets(enemyDt);
  updateHazards(enemyDt, state, bossHelpers);
  updateSingularities(dt);
  updateEnemies(enemyDt);
  updateSectorFeatures(dt);
  updateCratesAndShrines(dt);
  updatePickups(dt);
  updateVfx(dt);
}

function updatePlayer(dt) {
  const p = state.player;
  state.cameraZoom = W < 620 ? 0.72 : 1;
  const z = state.cameraZoom;

  // Dual Aiming: Touch Auto-Aim / Touch Twin-Stick / Desktop Mouse Cursor
  const autoAimAngle =
    touchCtrl.enabled && touchCtrl.aimMode === 'auto'
      ? touchCtrl.computeAutoAim(p, state.enemies, state.activeObstacles)
      : null;

  let desiredAngle = p.angle;
  if (touchCtrl.enabled) {
    if (touchCtrl.aimMode === 'twin') {
      if (touchCtrl.aimActive) {
        desiredAngle = touchCtrl.aimAngle;
      } else if (Math.hypot(touchCtrl.moveVec.x, touchCtrl.moveVec.y) > 0.15) {
        desiredAngle = Math.atan2(touchCtrl.moveVec.y, touchCtrl.moveVec.x);
      }
    } else if (autoAimAngle !== null) {
      desiredAngle = autoAimAngle;
    } else if (Math.hypot(touchCtrl.moveVec.x, touchCtrl.moveVec.y) > 0.15) {
      desiredAngle = Math.atan2(touchCtrl.moveVec.y, touchCtrl.moveVec.x);
    }
  } else {
    const mouseWorldX = state.camera.x + mouse.x / z;
    const mouseWorldY = state.camera.y + mouse.y / z;
    desiredAngle = angleBetween(p.x, p.y, mouseWorldX, mouseWorldY);
  }

  // Compute smooth wing banking into turns!
  const turnDelta = angleDiff(desiredAngle, p.angle);
  p.angle = desiredAngle;
  const targetBank = clamp(turnDelta * 2.2, -0.32, 0.32);
  p.bankAngle += (targetBank - p.bankAngle) * Math.min(1, 10 * dt);

  p.invuln = Math.max(0, p.invuln - dt);
  p.recoil = Math.max(0, p.recoil - dt * 34);
  p.muzzleFlash = Math.max(0, p.muzzleFlash - dt);
  p.dashCooldownTimer = Math.max(0, p.dashCooldownTimer - dt);

  const dashPct = clamp(1 - p.dashCooldownTimer / state.stats.dashCooldown, 0, 1);
  dashFillEl.style.width = `${dashPct * 100}%`;

  if (p.dashTimer > 0) {
    p.dashTimer -= dt;
    const dashSpeed = 880;
    p.vx = p.dashDirX * dashSpeed;
    p.vy = p.dashDirY * dashSpeed;
    state.afterimages.push({ x: p.x, y: p.y, angle: p.angle, life: 0.18, maxLife: 0.18 });
  } else {
    let ix = 0;
    let iy = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) iy -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) iy += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1;
    if (ix === 0 && iy === 0 && touchCtrl.enabled) {
      ix = touchCtrl.moveVec.x;
      iy = touchCtrl.moveVec.y;
    } else if (ix !== 0 || iy !== 0) {
      const len = Math.hypot(ix, iy);
      ix /= len;
      iy /= len;
    }

    const moveSpeed = state.stats.moveSpeed * (state.overdriveTimer > 0 ? 1.2 : 1);
    const accel = 16;
    p.vx += (ix * moveSpeed - p.vx) * Math.min(1, accel * dt);
    p.vy += (iy * moveSpeed - p.vy) * Math.min(1, accel * dt);
  }

  p.x += p.vx * dt;
  p.y += p.vy * dt;

  // Zero-snag smooth tangential slide around solid & destructible world cover
  for (const obs of state.activeObstacles) {
    resolveCircleObstacle(p, obs);
  }

  // Visible low-HP hull sparks & smoke trail (<35% HP)
  if (p.hp / p.maxHp < 0.35) {
    state.lowHpSmokeTimer -= dt;
    if (state.lowHpSmokeTimer <= 0) {
      state.lowHpSmokeTimer = 0.08;
      state.particles.push({
        x: p.x + rand(-8, 8),
        y: p.y + rand(-8, 8),
        vx: -p.vx * 0.15 + rand(-25, 25),
        vy: -p.vy * 0.15 + rand(-25, 25),
        color: Math.random() < 0.45 ? '#ffb830' : '#4a5a70',
        r: Math.random() < 0.45 ? 2.2 : 4.2,
        life: 0.42,
        maxLife: 0.42,
      });
    }
  }

  state.camera.x = p.x - W / (2 * z);
  state.camera.y = p.y - H / (2 * z);

  // Sync mobile HUD thumb action buttons (Dash CD, Overclock, contextual Interact)
  if (touchCtrl.enabled) {
    const nearby = findNearbyInteractable();
    touchCtrl.updateButtonStates({
      dashPct,
      ocUnlocked: Boolean(state.stats.activeOverclock),
      ocCharge: state.ocCharge,
      ocActive: state.ocActiveTimer > 0,
      interactLabel: nearby ? nearby.label : null,
    });
  }

  const ocRofBoost = state.ocActiveTimer > 0 ? (state.stats.ocChrono ? 3.0 : 2.3) : 1;
  const manualFireHeld = touchCtrl.enabled
    ? touchCtrl.autoFire
      ? state.enemies.length > 0 || touchCtrl.aimActive
      : touchCtrl.aimActive
    : mouse.down;

  // Update & fire all equipped weapons!
  for (const w of state.runWeapons) {
    const def = WEAPON_DEF_BY_ID[w.id];
    if (w.id === 'orbitals') continue; // Orbitals fire in updateOrbitals()
    w.cooldown -= dt;
    const shouldFire = def.mode === 'auto' ? state.enemies.length > 0 : manualFireHeld;
    if (shouldFire && w.cooldown <= 0) {
      fireWeapon(w);
      const effRof = def.base.rof * w.rofMult * state.stats.fireRateMult * ocRofBoost;
      w.cooldown = Math.max(0.045, 1 / effRof);
    }
  }
}

function updateOrbitals(dt) {
  const p = state.player;
  const orbitR = 54;
  for (const o of state.orbitals) {
    o.angle += dt * 2.7;
    o.x = p.x + Math.cos(o.angle) * orbitR;
    o.y = p.y + Math.sin(o.angle) * orbitR;
    o.fireTimer -= dt;

    if (o.fireTimer <= 0 && state.enemies.length > 0) {
      let nearest = null;
      let bestD = 400;
      for (const e of state.enemies) {
        const d = dist(o.x, o.y, e.x, e.y);
        if (d < bestD) {
          bestD = d;
          nearest = e;
        }
      }
      if (nearest) {
        const a = angleBetween(o.x, o.y, nearest.x, nearest.y);
        state.bullets.push({
          x: o.x,
          y: o.y,
          vx: Math.cos(a) * 700,
          vy: Math.sin(a) * 700,
          r: 3.6 * state.stats.areaMult,
          damage: state.stats.orbitalDmg,
          sourceW: 'orbitals',
          bouncesLeft: Math.min(1, state.stats.baseBounces),
          bounceCount: 0,
          pierceLeft: 0,
          hitIds: new Set(),
          homing: 3.5,
          life: 1.25,
          singularity: false,
          color: '#4eff8f',
          trail: [],
        });
        o.fireTimer = state.stats.orbitalFireInterval;
      }
    }
  }
}

function updateMinesAndTurrets(dt) {
  const p = state.player;

  // Proximity Mines
  if (state.stats.minesEnabled) {
    state.mineTimer -= dt;
    if (state.mineTimer <= 0 && state.mines.length < 14) {
      state.mineTimer = state.stats.mineInterval;
      state.mines.push({ x: p.x, y: p.y, r: 11, armTimer: 0.35, life: 22 });
    }
  }

  for (let i = state.mines.length - 1; i >= 0; i--) {
    const mn = state.mines[i];
    mn.life -= dt;
    mn.armTimer = Math.max(0, mn.armTimer - dt);
    if (mn.life <= 0) {
      state.mines.splice(i, 1);
      continue;
    }
    if (mn.armTimer > 0) continue;

    let triggered = false;
    for (const e of state.enemies) {
      if (e.hp > 0 && dist(mn.x, mn.y, e.x, e.y) < 42 + e.r) {
        triggered = true;
        break;
      }
    }
    if (triggered) {
      const blastR = 110 * Math.sqrt(state.stats.mineDmgMult);
      const dmg = state.stats.damage * 3.4 * state.stats.mineDmgMult;
      sound.playExplosion(false);
      addRing(mn.x, mn.y, 6, blastR, '#ff2e97', 0.3, 3);
      spawnParticles(mn.x, mn.y, '#ff2e97', 16, 220);
      for (const e of state.enemies) {
        if (e.hp > 0 && dist(mn.x, mn.y, e.x, e.y) < blastR + e.r) {
          damageEnemy(e, dmg, true, '#ff2e97');
        }
      }
      if (state.stats.mineCluster > 0) {
        for (let k = 0; k < state.stats.mineCluster; k++) {
          const a = (k / state.stats.mineCluster) * Math.PI * 2;
          state.bullets.push({
            x: mn.x, y: mn.y, vx: Math.cos(a) * 620, vy: Math.sin(a) * 620,
            r: 4, damage: state.stats.damage * 0.85, bouncesLeft: state.stats.baseBounces,
            bounceCount: 0, pierceLeft: 0, hitIds: new Set(), homing: 5,
            life: 1.0, singularity: false, color: '#ff2e97', trail: [],
          });
        }
      }
      state.mines.splice(i, 1);
    }
  }

  // Auto Shock Turrets
  if (state.stats.turretsEnabled) {
    state.turretTimer -= dt;
    if (state.turretTimer <= 0 && state.turrets.length < state.stats.maxTurrets) {
      state.turretTimer = 7.5;
      state.turrets.push({ x: p.x, y: p.y, fireTimer: 0.2, life: 15 });
      addRing(p.x, p.y, 6, 48, '#3cf2ff', 0.25, 2);
    }
  }

  for (let i = state.turrets.length - 1; i >= 0; i--) {
    const tu = state.turrets[i];
    tu.life -= dt;
    if (tu.life <= 0) {
      state.turrets.splice(i, 1);
      continue;
    }
    tu.fireTimer -= dt;
    if (tu.fireTimer <= 0 && state.enemies.length > 0) {
      let best = null;
      let bestD = 320;
      for (const e of state.enemies) {
        if (e.hp <= 0) continue;
        const d = dist(tu.x, tu.y, e.x, e.y);
        if (d < bestD) { bestD = d; best = e; }
      }
      if (best) {
        tu.fireTimer = Math.max(0.18, 0.55 / state.stats.turretDpsMult);
        addLightningBolt(tu.x, tu.y, best.x, best.y, '#3cf2ff');
        sound.playZap();
        damageEnemy(best, state.stats.damage * 1.15 * state.stats.turretDpsMult, true, '#3cf2ff', state.stats.turretChain);
      }
    }
  }
}

function updateSpawning(dt) {
  // Periodic Survivor.io Swarm & Boss warning
  if (!state.swarmWarningActive && state.elapsed >= state.nextSwarmTime - 3) {
    state.swarmWarningActive = true;
    const nextMode = (state.swarmCount + 1) % 3;
    const label =
      nextMode === 0
        ? 'BOSS SIGNAL DETECTED'
        : nextMode === 2
        ? 'ELITE HORDE APPROACHING'
        : 'SWARM SURGE INCOMING';
    showSwarmBanner(label, 3.2);
  }
  if (state.elapsed >= state.nextSwarmTime) {
    triggerSwarmEvent();
  }

  // Sector-Specific Mini-Boss Elites
  if (state.elapsed >= state.nextEliteTime) {
    state.nextEliteTime = state.elapsed + 28;
    const elitePool = getSectorElitePool(state.sector ? state.sector.id : 'standard');
    const pick = elitePool[Math.floor(Math.random() * elitePool.length)];
    spawnOutsideViewport(pick, null, 0, true);
    addFloatText(state.player.x, state.player.y - 36, 'ELITE INBOUND', '#ffb830', 14);
  }

  // Supply Crates
  if (state.elapsed >= state.nextCrateTime) {
    state.nextCrateTime = state.elapsed + Math.max(10, 26 / state.stats.eventRateMult);
    if (state.crates.length < 3) spawnSupplyCrate();
  }

  // Map Item Chests
  if (state.elapsed >= state.nextChestTime) {
    state.nextChestTime = state.elapsed + Math.max(10, 22 / state.stats.eventRateMult);
    if (state.chests.length < 4) spawnMapChest(false);
  }

  // Constant ambient enemy stream
  state.spawnTimer -= dt;
  const maxActive = Math.min(82, Math.floor((14 + state.elapsed * 0.32) * state.diff.spawnMult));
  if (state.spawnTimer <= 0 && state.enemies.length < maxActive) {
    const batch = state.elapsed > 85 ? 3 : state.elapsed > 30 ? 2 : 1;
    for (let i = 0; i < batch; i++) {
      spawnOutsideViewport(pickContinuousEnemyType());
    }
    state.spawnTimer = Math.max(0.2, (0.9 - state.elapsed * 0.0045) / state.diff.spawnMult);
  }
}

function shatterObstacle(obs) {
  obs.hp = 0;
  sound.playShatter();
  state.shake = Math.min(14, state.shake + 4.5);

  if (obs.kind === 'ore_boulder') {
    // Sector 01 Rich Ore Veins mutator: drops bonus Chips, XP, and chance for repair shard!
    spawnParticles(obs.x, obs.y, '#3cf2ff', 18, 220);
    addRing(obs.x, obs.y, 8, 72, '#3cf2ff', 0.3, 2.5);
    const chipDrop = Math.round(rand(7, 13));
    addChips(chipDrop);
    addFloatText(obs.x, obs.y - 16, `+${chipDrop} ORE CHIPS`, '#3cf2ff', 13);
    for (let k = 0; k < 3; k++) {
      state.pickups.push({ x: obs.x + rand(-18, 18), y: obs.y + rand(-18, 18), type: 'xp', value: 14, tier: 'med', life: 34 });
    }
    if (Math.random() < 0.25) {
      state.pickups.push({ x: obs.x, y: obs.y, type: 'heal', life: 30 });
    }
  } else if (obs.kind === 'slag_tank') {
    // Sector 02 Thermal Surge mutator: chain-detonates & scorches enemies (+20% crit dmg taken)!
    const blastR = 148;
    sound.playExplosion(true);
    spawnParticles(obs.x, obs.y, '#ff6a2b', 26, 280);
    addRing(obs.x, obs.y, 10, blastR, '#ff6a2b', 0.36, 3.5);
    addFloatText(obs.x, obs.y - 18, 'SLAG DETONATION!', '#ff8430', 14);
    for (const e of state.enemies) {
      if (e.hp > 0 && dist(obs.x, obs.y, e.x, e.y) < blastR + e.r) {
        e.scorchTimer = Math.max(e.scorchTimer || 0, 6.0);
        damageEnemy(e, Math.max(55, state.stats.damage * 2.8), false, '#ff8430', false);
      }
    }
    // Chain-detonate adjacent slag tanks!
    for (const other of state.activeObstacles) {
      if (other.id !== obs.id && other.destructible && other.hp > 0 && dist(obs.x, obs.y, other.x, other.y) < blastR + other.r) {
        other.hp -= 90;
        if (other.hp <= 0) shatterObstacle(other);
      }
    }
  } else if (obs.kind === 'prism_crystal') {
    // Sector 03 Fractured Prism: void shockwave pushing & damaging nearby foes + XP
    const blastR = 160;
    spawnParticles(obs.x, obs.y, '#d45cff', 24, 260);
    addRing(obs.x, obs.y, 8, blastR, '#d45cff', 0.35, 3);
    addFloatText(obs.x, obs.y - 18, 'PRISM SHATTER!', '#d45cff', 14);
    for (const e of state.enemies) {
      const d = dist(obs.x, obs.y, e.x, e.y);
      if (e.hp > 0 && d < blastR + e.r) {
        const a = angleBetween(obs.x, obs.y, e.x, e.y);
        e.vx += Math.cos(a) * 380;
        e.vy += Math.sin(a) * 380;
        damageEnemy(e, Math.max(45, state.stats.damage * 2.2), false, '#d45cff', false);
      }
    }
    addChips(9);
    state.pickups.push({ x: obs.x, y: obs.y, type: 'xp', value: 24, tier: 'big', life: 34 });
  }
}

function updateBullets(dt) {
  const z = state.cameraZoom || 1;
  const viewW = W / z;
  const viewH = H / z;
  const left = state.camera.x + BOUNCE_PAD;
  const right = state.camera.x + viewW - BOUNCE_PAD;
  const top = state.camera.y + BOUNCE_PAD;
  const bottom = state.camera.y + viewH - BOUNCE_PAD;
  const despawnMargin = 120;

  for (let i = state.bullets.length - 1; i >= 0; i--) {
    const b = state.bullets[i];
    b.life -= dt;
    if (b.life <= 0) {
      if (b.singularity) spawnSingularity(b.x, b.y);
      state.bullets.splice(i, 1);
      continue;
    }

    if (b.homing > 0 && state.enemies.length > 0) {
      let nearest = null;
      let bestD = 340;
      for (const e of state.enemies) {
        if (b.hitIds.has(e.id)) continue;
        const d = dist(b.x, b.y, e.x, e.y);
        if (d < bestD) {
          bestD = d;
          nearest = e;
        }
      }
      if (nearest) {
        const desired = angleBetween(b.x, b.y, nearest.x, nearest.y);
        const cur = Math.atan2(b.vy, b.vx);
        const speed = Math.hypot(b.vx, b.vy);
        const nextA = cur + clamp(angleDiff(desired, cur), -b.homing * dt, b.homing * dt);
        b.vx = Math.cos(nextA) * speed;
        b.vy = Math.sin(nextA) * speed;
      }
    }

    // Vector Glaive boomerang return curve
    if (b.boomerang) {
      b.spin += dt * 18;
      const toShip = angleBetween(b.x, b.y, state.player.x, state.player.y);
      b.vx += Math.cos(toShip) * 980 * dt;
      b.vy += Math.sin(toShip) * 980 * dt;
      if (b.life < b.maxLife * 0.65 && dist(b.x, b.y, state.player.x, state.player.y) < 26) {
        state.bullets.splice(i, 1);
        continue;
      }
      if (b.life < b.maxLife * 0.55 && !b.clearedForReturn) {
        b.clearedForReturn = true;
        b.hitIds.clear();
      }
    }

    b.trail.push({ x: b.x, y: b.y });
    if (b.trail.length > 6) b.trail.shift();

    b.x += b.vx * dt;
    b.y += b.vy * dt;

    // Bouncing bullets bounce off the visible screen edges!
    if (b.bouncesLeft > 0) {
      let bounced = false;
      if (b.x - b.r < left) {
        b.x = left + b.r;
        b.vx = Math.abs(b.vx);
        bounced = true;
      } else if (b.x + b.r > right) {
        b.x = right - b.r;
        b.vx = -Math.abs(b.vx);
        bounced = true;
      }
      if (b.y - b.r < top) {
        b.y = top + b.r;
        b.vy = Math.abs(b.vy);
        bounced = true;
      } else if (b.y + b.r > bottom) {
        b.y = bottom - b.r;
        b.vy = -Math.abs(b.vy);
        bounced = true;
      }
      if (bounced) {
        b.bouncesLeft -= 1;
        b.bounceCount += 1;
        b.damage *= 1.25;
        b.hitIds.clear();
        spawnParticles(b.x, b.y, '#ffb830', 5, 110);
      }
    } else if (
      b.x < left - despawnMargin ||
      b.x > right + despawnMargin ||
      b.y < top - despawnMargin ||
      b.y > bottom + despawnMargin
    ) {
      if (b.singularity) spawnSingularity(b.x, b.y);
      state.bullets.splice(i, 1);
      continue;
    }

    // World Cover Collision (solid blocks/bounces, destructible shatters for sector payoff!)
    let hitCover = false;
    for (const obs of state.activeObstacles) {
      if (obs.hp <= 0) continue;
      if (dist(b.x, b.y, obs.x, obs.y) < b.r + obs.r) {
        obs.hitFlash = 0.1;
        if (obs.destructible) {
          obs.hp -= b.damage;
          spawnParticles(b.x, b.y, '#eaf6ff', 4, 110);
          if (obs.hp <= 0) shatterObstacle(obs);
        } else {
          spawnParticles(b.x, b.y, '#8fa6bd', 4, 100);
        }
        if (b.bouncesLeft > 0 && !obs.destructible) {
          const nx = (b.x - obs.x) / Math.max(1, dist(b.x, b.y, obs.x, obs.y));
          const ny = (b.y - obs.y) / Math.max(1, dist(b.x, b.y, obs.x, obs.y));
          const dot = b.vx * nx + b.vy * ny;
          b.vx -= 2 * dot * nx;
          b.vy -= 2 * dot * ny;
          b.x = obs.x + nx * (obs.r + b.r + 1);
          b.y = obs.y + ny * (obs.r + b.r + 1);
          b.bouncesLeft -= 1;
        } else if (!b.boomerang) {
          if (b.singularity) spawnSingularity(b.x, b.y, b.singArea || 1, b.damage);
          state.bullets.splice(i, 1);
          hitCover = true;
        }
        break;
      }
    }
    if (hitCover) continue;

    // Supply Crate collision
    let hitCrate = false;
    for (let c = state.crates.length - 1; c >= 0; c--) {
      const cr = state.crates[c];
      if (dist(b.x, b.y, cr.x, cr.y) < b.r + cr.r) {
        cr.hp -= b.damage;
        spawnParticles(cr.x, cr.y, '#ffb830', 6, 130);
        if (cr.hp <= 0) {
          breakCrate(cr);
          state.crates.splice(c, 1);
        }
        if (b.pierceLeft <= 0) {
          state.bullets.splice(i, 1);
          hitCrate = true;
        }
        break;
      }
    }
    if (hitCrate) continue;

    // Enemy collision
    for (let j = state.enemies.length - 1; j >= 0; j--) {
      const e = state.enemies[j];
      if (e.hp <= 0 || b.hitIds.has(e.id)) continue;
      if (dist(b.x, b.y, e.x, e.y) < b.r + e.r) {
        b.hitIds.add(e.id);

        if (b.singularity) {
          spawnSingularity(b.x, b.y, b.singArea || 1, b.damage);
          damageEnemy(e, b.damage * 1.25, true, '#b86bff', true, null, b.critBonus || 0, b.cryo || 0, b.sourceW);
          state.bullets.splice(i, 1);
          break;
        }

        if (b.missile) {
          const br = b.blastR || 64;
          addRing(b.x, b.y, 4, br, '#ffb830', 0.24, 2.5);
          spawnParticles(b.x, b.y, '#ffb830', 10, 180);
          for (const other of state.enemies) {
            if (other.hp > 0 && dist(b.x, b.y, other.x, other.y) < br + other.r) {
              damageEnemy(other, b.damage, true, '#ffb830', false, null, b.critBonus || 0, b.cryo || 0, b.sourceW);
            }
          }
          state.bullets.splice(i, 1);
          break;
        }

        const pushA = Math.atan2(b.vy, b.vx);
        const kbFactor = e.type === 'boss' ? 0.1 : e.type === 'bruiser' || e.type === 'crucible_juggernaut' ? 0.3 : 1;
        e.vx += Math.cos(pushA) * 110 * state.stats.knockbackMult * kbFactor;
        e.vy += Math.sin(pushA) * 110 * state.stats.knockbackMult * kbFactor;

        damageEnemy(e, b.damage, true, b.color, true, pushA, b.critBonus || 0, b.cryo || 0, b.sourceW);

        if (b.pierceLeft > 0) {
          b.pierceLeft -= 1;
        } else {
          state.bullets.splice(i, 1);
          break;
        }
      }
    }
  }

  for (let i = state.enemies.length - 1; i >= 0; i--) {
    if (state.enemies[i].hp <= 0) state.enemies.splice(i, 1);
  }
}

function updateEnemyBullets(dt) {
  const p = state.player;
  const maxDist = Math.hypot(W, H) * 1.1;
  for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
    const b = state.enemyBullets[i];
    b.life -= dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;

    if (b.life <= 0 || dist(b.x, b.y, p.x, p.y) > maxDist) {
      state.enemyBullets.splice(i, 1);
      continue;
    }

    // Cover blocks enemy fire! (destructible cover absorbs hits too)
    let blocked = false;
    for (const obs of state.activeObstacles) {
      if (obs.hp <= 0) continue;
      if (dist(b.x, b.y, obs.x, obs.y) < b.r + obs.r) {
        obs.hitFlash = 0.08;
        spawnParticles(b.x, b.y, b.color || '#ffb830', 4, 90);
        if (obs.destructible) {
          obs.hp -= (b.damage || 16) * 0.65;
          if (obs.hp <= 0) shatterObstacle(obs);
        }
        state.enemyBullets.splice(i, 1);
        blocked = true;
        break;
      }
    }
    if (blocked) continue;

    if (dist(b.x, b.y, p.x, p.y) < b.r + p.r - 2) {
      state.enemyBullets.splice(i, 1);
      damagePlayer(b.damage || 16);
    }
  }
}

function updateSingularities(dt) {
  for (let i = state.singularities.length - 1; i >= 0; i--) {
    const s = state.singularities[i];
    s.life -= dt;
    s.tickTimer -= dt;

    for (const e of state.enemies) {
      const d = dist(s.x, s.y, e.x, e.y);
      if (d < s.r + e.r && d > 8) {
        const pull = (1 - d / (s.r + e.r)) * (e.type === 'boss' ? 140 : 640);
        const a = angleBetween(e.x, e.y, s.x, s.y);
        e.vx += Math.cos(a) * pull * dt * 4.5;
        e.vy += Math.sin(a) * pull * dt * 4.5;
      }
    }

    if (s.tickTimer <= 0) {
      s.tickTimer = 0.24;
      for (const e of state.enemies) {
        if (dist(s.x, s.y, e.x, e.y) < s.r * 0.85 + e.r) {
          damageEnemy(e, s.damage, false, '#b86bff', false);
        }
      }
    }

    if (s.life <= 0) {
      addRing(s.x, s.y, s.r * 0.5, 4, '#b86bff', 0.22, 2.5);
      // Event Horizon evolution: massive collapse shrapnel!
      if (state.stats.evoHorizon) {
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * Math.PI * 2;
          state.bullets.push({
            x: s.x, y: s.y,
            vx: Math.cos(a) * 640, vy: Math.sin(a) * 640,
            r: 5, damage: state.stats.damage * 0.9,
            bouncesLeft: state.stats.bounces, bounceCount: 0, pierceLeft: 1,
            hitIds: new Set(), homing: state.stats.homingStrength,
            life: 1.2, singularity: false, color: '#b86bff', trail: [],
          });
        }
      }
      state.singularities.splice(i, 1);
    }
  }
}

const enemyAIHelpers = {
  playWindup: (kind) => sound.playWindup(kind),
  playLaser: () => sound.playLaser(),
  addRing,
};

function updateEnemies(dt) {
  const p = state.player;
  const maxLeash = Math.hypot(W / 2, H / 2) / (state.cameraZoom || 1) + 520;

  for (let i = state.enemies.length - 1; i >= 0; i--) {
    const e = state.enemies[i];
    if (e.hp <= 0) {
      state.enemies.splice(i, 1);
      continue;
    }

    e.hitFlash = Math.max(0, e.hitFlash - dt);
    e.chillTimer = Math.max(0, e.chillTimer - dt);
    e.scorchTimer = Math.max(0, (e.scorchTimer || 0) - dt);
    const speedMult = e.chillTimer > 0 ? 0.58 : 1;

    const toPlayer = angleBetween(e.x, e.y, p.x, p.y);
    const dPlayer = dist(e.x, e.y, p.x, p.y);

    // Sector 03 Fractured Spacetime mutator: Elites periodically phase-blink when unanchored
    if (state.sector && state.sector.id === 'nightmare' && e.isElite && e.type !== 'boss' && state.phaseAnchorTimer <= 0) {
      e.eliteBlinkCd = (e.eliteBlinkCd || 3.5) - dt;
      if (e.eliteBlinkCd <= 0 && dPlayer > 180 && dPlayer < 560) {
        e.eliteBlinkCd = rand(3.6, 5.2);
        sound.playWindup('blink');
        addRing(e.x, e.y, 4, 34, '#d45cff', 0.25, 2);
        const blinkA = toPlayer + rand(-0.65, 0.65);
        e.x = p.x - Math.cos(blinkA) * 190;
        e.y = p.y - Math.sin(blinkA) * 190;
        addRing(e.x, e.y, 26, 4, '#ff2e97', 0.25, 2);
      }
    }

    if (e.type !== 'boss' && !e.ambushShrineUid && dPlayer > maxLeash) {
      const moveAngle = Math.hypot(p.vx, p.vy) > 25 ? Math.atan2(p.vy, p.vx) : Math.random() * Math.PI * 2;
      const a = moveAngle + rand(-1.1, 1.1);
      const wrapDist = Math.hypot(W / 2, H / 2) / (state.cameraZoom || 1) + rand(50, 140);
      e.x = p.x + Math.cos(a) * wrapDist;
      e.y = p.y + Math.sin(a) * wrapDist;
      continue;
    }

    if (e.type === 'boss') {
      updateBossBehavior(e, dt, speedMult, toPlayer, dPlayer, state, bossHelpers);
    } else if (updateSectorEnemyAI(e, dt, speedMult, toPlayer, dPlayer, state, enemyAIHelpers)) {
      // Handled by sector-exclusive AI policy in enemies.js
    } else if (e.type === 'swarmer' || e.type === 'splitter') {
      e.angle = toPlayer;
      e.vx += (Math.cos(toPlayer) * e.speed * speedMult - e.vx) * Math.min(1, 5 * dt);
      e.vy += (Math.sin(toPlayer) * e.speed * speedMult - e.vy) * Math.min(1, 5 * dt);
    } else if (e.type === 'bruiser') {
      e.angle = toPlayer;
      e.shieldAngle += clamp(angleDiff(toPlayer, e.shieldAngle), -2.4 * dt, 2.4 * dt);
      e.vx += (Math.cos(toPlayer) * e.speed * speedMult - e.vx) * Math.min(1, 4 * dt);
      e.vy += (Math.sin(toPlayer) * e.speed * speedMult - e.vy) * Math.min(1, 4 * dt);
    } else if (e.type === 'shooter') {
      e.angle = toPlayer;
      let moveA = toPlayer;
      if (dPlayer < 220) moveA = toPlayer + Math.PI;
      else if (dPlayer < 350) moveA = toPlayer + (Math.PI / 2) * e.strafeDir;
      e.vx += (Math.cos(moveA) * e.speed * speedMult - e.vx) * Math.min(1, 4.5 * dt);
      e.vy += (Math.sin(moveA) * e.speed * speedMult - e.vy) * Math.min(1, 4.5 * dt);

      e.fireTimer -= dt * speedMult;
      if (e.fireTimer <= 0 && dPlayer < Math.max(W, H) * 0.8) {
        e.fireTimer = Math.max(1.0, 1.9 - state.elapsed * 0.003);
        state.enemyBullets.push({
          x: e.x + Math.cos(toPlayer) * e.r,
          y: e.y + Math.sin(toPlayer) * e.r,
          vx: Math.cos(toPlayer) * 315,
          vy: Math.sin(toPlayer) * 315,
          r: 5.5, damage: e.bulletDamage || 16, color: '#ff9a3c', life: 3.2,
        });
      }
    } else if (e.type === 'charger') {
      e.stateTimer -= dt;
      if (e.chargeState === 'approach') {
        e.angle = toPlayer;
        e.vx += (Math.cos(toPlayer) * e.speed * speedMult - e.vx) * Math.min(1, 4 * dt);
        e.vy += (Math.sin(toPlayer) * e.speed * speedMult - e.vy) * Math.min(1, 4 * dt);
        if (e.stateTimer <= 0 && dPlayer < 460) {
          e.chargeState = 'aim';
          e.stateTimer = 0.56;
          e.dashAngle = toPlayer;
          e.vx *= 0.2;
          e.vy *= 0.2;
          sound.playWindup('sniper');
        }
      } else if (e.chargeState === 'aim') {
        e.vx *= 0.85;
        e.vy *= 0.85;
        e.angle = e.dashAngle;
        if (e.stateTimer <= 0) {
          e.chargeState = 'dash';
          e.stateTimer = 0.42;
          e.vx = Math.cos(e.dashAngle) * 560 * speedMult;
          e.vy = Math.sin(e.dashAngle) * 560 * speedMult;
        }
      } else if (e.chargeState === 'dash') {
        if (e.stateTimer <= 0) {
          e.chargeState = 'recover';
          e.stateTimer = 0.65;
        }
      } else {
        e.vx *= 0.88;
        e.vy *= 0.88;
        if (e.stateTimer <= 0) {
          e.chargeState = 'approach';
          e.stateTimer = rand(0.9, 1.4);
        }
      }
    }

    // Soft enemy separation
    for (let j = i - 1; j >= 0; j--) {
      const other = state.enemies[j];
      const dx = e.x - other.x;
      const dy = e.y - other.y;
      const d = Math.hypot(dx, dy);
      const minD = e.r + other.r + 3;
      if (d > 0 && d < minD) {
        const push = (minD - d) * 3.0 * dt;
        const nx = dx / d;
        const ny = dy / d;
        e.vx += nx * push * 55;
        e.vy += ny * push * 55;
        other.vx -= nx * push * 55;
        other.vy -= ny * push * 55;
      }
    }

    e.x += e.vx * dt;
    e.y += e.vy * dt;

    // World Cover collision for enemies (Drill Crawler smashes destructible cover while boring!)
    if (e.type !== 'boss') {
      for (const obs of state.activeObstacles) {
        if (obs.hp <= 0) continue;
        if (e.breaksCover && e.drillState === 'bore' && obs.destructible && dist(e.x, e.y, obs.x, obs.y) < e.r + obs.r + 4) {
          shatterObstacle(obs);
          continue;
        }
        resolveCircleObstacle(e, obs);
      }
    }

    if (dist(e.x, e.y, p.x, p.y) < e.r + p.r - 2) {
      const hitDmg =
        (e.type === 'charger' && e.chargeState === 'dash') || (e.type === 'drill_crawler' && e.drillState === 'bore')
          ? Math.round((e.damage || 24) * 1.35)
          : e.damage || 16;
      damagePlayer(hitDmg);
      const pushA = angleBetween(p.x, p.y, e.x, e.y);
      e.vx += Math.cos(pushA) * 260;
      e.vy += Math.sin(pushA) * 260;
    }
  }
}

function breakCrate(cr) {
  sound.playExplosion(false);
  spawnParticles(cr.x, cr.y, '#ffb830', 18, 220);
  addRing(cr.x, cr.y, 8, 72, '#ffb830', 0.3, 2.5);
  addChips(12);

  const r = Math.random();
  if (r < 0.36) state.pickups.push({ x: cr.x, y: cr.y, type: 'heal', life: 35 });
  else if (r < 0.68) state.pickups.push({ x: cr.x, y: cr.y, type: 'magnet', life: 35 });
  else state.pickups.push({ x: cr.x, y: cr.y, type: 'nuke', life: 35 });
}

// Interactive Sector Hazards (damage both enemies & player — ZERO boost pads!)
function updateSectorFeatures(dt) {
  const p = state.player;
  for (const o of state.activeObstacles) {
    if (o.hitFlash > 0) o.hitFlash = Math.max(0, o.hitFlash - dt);
  }

  for (const h of state.activeWorldHazards) {
    if (h.type === 'mining_laser') {
      h.phaseTimer = (h.phaseTimer + dt) % h.cycle;
      const nowActive = h.phaseTimer > h.cycle - 2.3;
      const nowWarn = !nowActive && h.phaseTimer > h.cycle - 3.6;
      if (nowWarn && !h.warned && dist(p.x, p.y, h.x, h.y) < 760) {
        h.warned = true;
        sound.playWindup('sniper');
      }
      if (!nowWarn && !nowActive) h.warned = false;
      h.active = nowActive;
      h.angle += (h.active ? 0.55 : 0.25) * h.sweepDir * dt;

      if (h.active) {
        h.tickTimer -= dt;
        if (h.tickTimer <= 0) {
          h.tickTimer = 0.18;
          const bx = h.x + Math.cos(h.angle) * h.beamLen;
          const by = h.y + Math.sin(h.angle) * h.beamLen;
          if (pointToSegmentDistWorld(p.x, p.y, h.x, h.y, bx, by) < p.r + 7) {
            damagePlayer(Math.round(14 * state.diff.dmgMult));
          }
          for (const e of state.enemies) {
            if (e.hp > 0 && pointToSegmentDistWorld(e.x, e.y, h.x, h.y, bx, by) < e.r + 9) {
              damageEnemy(e, 42, false, '#ffb830', false);
            }
          }
        }
      }
    } else if (h.type === 'magma_vent') {
      if (state.thermalCooldownTimer > 0) {
        h.active = false;
        h.warned = false;
        continue;
      }
      h.phaseTimer = (h.phaseTimer + dt) % h.cycle;
      const nowActive = h.phaseTimer > h.cycle - 2.1;
      const nowWarn = !nowActive && h.phaseTimer > h.cycle - 3.5;
      if (nowWarn && !h.warned && dist(p.x, p.y, h.x, h.y) < 680) {
        h.warned = true;
        sound.playWindup('vent');
      }
      if (!nowWarn && !nowActive) h.warned = false;
      h.active = nowActive;

      if (h.active) {
        h.tickTimer -= dt;
        if (h.tickTimer <= 0) {
          h.tickTimer = 0.28;
          if (dist(p.x, p.y, h.x, h.y) < h.r) {
            damagePlayer(Math.round(16 * state.diff.dmgMult));
          }
          for (const e of state.enemies) {
            if (e.hp > 0 && dist(e.x, e.y, h.x, h.y) < h.r + e.r) {
              e.scorchTimer = Math.max(e.scorchTimer || 0, 5.0);
              damageEnemy(e, 38, false, '#ff8430', false);
            }
          }
        }
      }
    } else if (h.type === 'reality_tear') {
      if (state.phaseAnchorTimer > 0) continue;
      const dp = dist(p.x, p.y, h.x, h.y);
      if (dp < h.r * 1.75 && dp > 14) {
        const a = angleBetween(p.x, p.y, h.x, h.y);
        p.vx += Math.cos(a) * 190 * dt;
        p.vy += Math.sin(a) * 190 * dt;
      }
      h.tickTimer -= dt;
      for (const e of state.enemies) {
        const de = dist(e.x, e.y, h.x, h.y);
        if (de < h.r * 1.9 && de > 12) {
          const a = angleBetween(e.x, e.y, h.x, h.y);
          e.vx += Math.cos(a) * 320 * dt;
          e.vy += Math.sin(a) * 320 * dt;
          if (h.tickTimer <= 0 && de < h.r * 0.88) {
            damageEnemy(e, 28, false, '#b86bff', false);
          }
        }
      }
      if (h.tickTimer <= 0) {
        h.tickTimer = 0.34;
        if (dp < h.r * 0.45) {
          damagePlayer(Math.round(14 * state.diff.dmgMult));
        }
      }
    }
  }
}

function openShrineChoiceModal(sh, eyebrow, title, sub, choices) {
  state.mode = 'shrine_choice';
  document.body.dataset.state = 'shrine_choice';
  state.activeShrineRef = sh;
  state.activeShrineChoices = choices;
  shrineEyebrowEl.textContent = eyebrow;
  shrineTitleEl.textContent = title;
  shrineTitleEl.style.color = sh.color;
  shrineSubEl.textContent = sub;
  shrineChoicesEl.innerHTML = '';

  choices.forEach((ch, idx) => {
    const card = document.createElement('button');
    card.className = 'shrine-choice-card';
    card.style.setProperty('--shrine-col', ch.color || sh.color);
    card.innerHTML = `
      <div class="shrine-choice-kicker">[${idx + 1}] ${ch.kicker}</div>
      <div class="shrine-choice-title">${ch.title}</div>
      <div class="shrine-choice-desc">${ch.desc}</div>
      <div class="shrine-choice-cost ${ch.safe ? 'safe' : ''}">${ch.costText}</div>
    `;
    card.addEventListener('click', () => ch.onPick());
    shrineChoicesEl.appendChild(card);
  });

  shrineOverlay.classList.remove('hidden');
}

function closeShrineChoice() {
  shrineOverlay.classList.add('hidden');
  if (state.activeShrineRef && !state.activeShrineRef.claimed) {
    state.activeShrineRef.progress = 0;
  }
  state.activeShrineRef = null;
  state.activeShrineChoices = null;
  if (state.mode === 'shrine_choice') {
    state.mode = 'playing';
    document.body.dataset.state = 'playing';
  }
}

function activateShrine(sh) {
  if (!sh || sh.claimed || sh.ambushActive) return;
  const p = state.player;
  const isAbyss = state.sector && state.sector.id === 'nightmare';
  const bonusChips = state.stats.shrineBonusChips || 0;

  // Choice-Modal Shrines (Cursed Shrine, Weapon Forge, Entropy Obelisk)
  if (sh.type === 'cursed_shrine') {
    const dmgPct = isAbyss ? 48 : 28;
    const chipsAmt = (isAbyss ? 220 : 120) + bonusChips;
    openShrineChoiceModal(
      sh,
      isAbyss ? 'QUANTUM ABYSS // AMPLIFIED CURSED SHRINE' : 'WORLD LOCATION // CURSED SHRINE',
      'CURSED OFFERING',
      'Accept high-risk overclock power or walk away untouched.',
      [
        {
          kicker: 'BLOOD OVERCLOCK',
          title: `+${dmgPct}% DAMAGE & +12% CRIT`,
          desc: 'Permanently supercharge weapon cores for the remainder of this sortie.',
          costText: 'COST: SACRIFICE 30% CURRENT HULL',
          color: '#ff2e97',
          onPick: () => {
            sh.claimed = true;
            closeShrineChoice();
            p.hp = Math.max(10, Math.round(p.hp * 0.7));
            state.shrineBuffs.dmgMult *= 1 + dmgPct / 100;
            state.shrineBuffs.critBonus += 0.12;
            recalcStats();
            updateHudHp();
            sound.playShrineActivate(true);
            addRing(sh.x, sh.y, 12, 220, '#ff2e97', 0.45, 3.5);
            addFloatText(p.x, p.y - 28, `CURSED POWER +${dmgPct}% DMG!`, '#ff2e97', 16);
          },
        },
        {
          kicker: 'GREED PACT',
          title: `+${chipsAmt} CHIPS & HIGH-TIER MOD`,
          desc: 'Extract a massive data bounty and draft an Overclocked module.',
          costText: 'RISK: SUMMONS 2 SECTOR ELITES',
          color: '#d45cff',
          onPick: () => {
            sh.claimed = true;
            closeShrineChoice();
            addChips(chipsAmt);
            const pool = getSectorElitePool(state.sector.id);
            for (let k = 0; k < 2; k++) {
              const a = (k / 2) * Math.PI * 2 + Math.random();
              spawnEnemy(pool[k % pool.length], sh.x + Math.cos(a) * 165, sh.y + Math.sin(a) * 165, false, true);
            }
            sound.playShrineActivate(true);
            addRing(sh.x, sh.y, 12, 240, '#d45cff', 0.45, 3.5);
            queueModDraft({
              eyebrow: 'CURSED PACT REWARD',
              title: 'CURSED OVERCLOCK MODULE',
              sub: 'High-tier module extracted from the Cursed Shrine',
              highTier: true,
            });
            processDraftQueue();
          },
        },
      ]
    );
    return;
  }

  if (sh.type === 'weapon_forge') {
    const primary = state.runWeapons[0];
    const pName = primary ? (WEAPON_DEF_BY_ID[primary.id]?.name || primary.id).toUpperCase() : 'WEAPON';
    openShrineChoiceModal(
      sh,
      'WORLD LOCATION // WEAPON FORGE',
      'ORBITAL WEAPON FORGE',
      'Refit your equipped armaments directly on the hull.',
      [
        {
          kicker: 'TEMPER BARRELS',
          title: `UPGRADE ${pName} +1 LVL`,
          desc: 'Reinforces your primary weapon with +1 Level and +18% base Damage.',
          costText: 'NO PENALTY // INSTANT REFIT',
          safe: true,
          color: '#ffb830',
          onPick: () => {
            sh.claimed = true;
            closeShrineChoice();
            if (primary) {
              primary.level += 1;
              primary.dmgMult *= 1.18;
            }
            recalcStats();
            updateHudLoadout();
            sound.playShrineActivate(false);
            addRing(sh.x, sh.y, 10, 190, '#ffb830', 0.4, 3);
            addFloatText(p.x, p.y - 28, `${pName} TEMPERED!`, '#ffb830', 16);
          },
        },
        {
          kicker: 'OVERCLOCK REFORGE',
          title: 'IMBUE BONUS WEAPON TRAIT',
          desc: 'Installs +1 Projectile & +16% Fire Rate on a random equipped weapon.',
          costText: 'NO PENALTY // INSTANT REFIT',
          safe: true,
          color: '#3cf2ff',
          onPick: () => {
            sh.claimed = true;
            closeShrineChoice();
            const pick = state.runWeapons[Math.floor(Math.random() * state.runWeapons.length)];
            if (pick) {
              pick.projBonus = (pick.projBonus || 0) + 1;
              pick.rofMult *= 1.16;
            }
            recalcStats();
            syncOrbitals();
            updateHudLoadout();
            sound.playShrineActivate(false);
            addRing(sh.x, sh.y, 10, 190, '#3cf2ff', 0.4, 3);
            addFloatText(p.x, p.y - 28, 'WEAPON TRAIT IMBUED!', '#3cf2ff', 16);
          },
        },
      ]
    );
    return;
  }

  if (sh.type === 'entropy_obelisk') {
    openShrineChoiceModal(
      sh,
      'QUANTUM ABYSS // ENTROPY OBELISK',
      'ENTROPY GAMBLE',
      'Bend spacetime for immediate quantum rewards.',
      [
        {
          kicker: 'QUANTUM SURGE',
          title: 'INSTANT HIGH-TIER DRAFT',
          desc: 'Draft an Overclocked module immediately and gain +18% Fire Rate.',
          costText: 'RISK: SUMMONS PHASE STALKERS',
          color: '#ff2e97',
          onPick: () => {
            sh.claimed = true;
            closeShrineChoice();
            state.shrineBuffs.rofMult *= 1.18;
            recalcStats();
            for (let k = 0; k < 3; k++) {
              const a = (k / 3) * Math.PI * 2;
              spawnEnemy('phase_stalker', sh.x + Math.cos(a) * 180, sh.y + Math.sin(a) * 180);
            }
            sound.playShrineActivate(true);
            queueModDraft({
              eyebrow: 'ENTROPY OBELISK',
              title: 'QUANTUM MODULE DRAFT',
              sub: 'Pulled across parallel timelines',
              highTier: true,
            });
            processDraftQueue();
          },
        },
        {
          kicker: 'VOID HARVEST',
          title: '+1 BOSS CORE & +110 CHIPS',
          desc: 'Siphon crystallized prestige energy straight from the Abyss.',
          costText: 'COST: -25% CURRENT HULL',
          color: '#d45cff',
          onPick: () => {
            sh.claimed = true;
            closeShrineChoice();
            p.hp = Math.max(10, Math.round(p.hp * 0.75));
            addCores(1);
            addChips(110 + bonusChips);
            updateHudHp();
            sound.playShrineActivate(true);
            addRing(sh.x, sh.y, 12, 220, '#d45cff', 0.45, 3.5);
            addFloatText(p.x, p.y - 28, '+1 BOSS CORE & +110 CHIPS!', '#d45cff', 16);
          },
        },
      ]
    );
    return;
  }

  // Direct-Activation Shrines (Hold in zone OR tap E / INTERACT)
  if (sh.type === 'combat_altar') {
    sh.ambushActive = true;
    sh.ambushIds = [];
    const pool = getSectorElitePool(state.sector.id);
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + Math.random() * 0.5;
      const e = spawnEnemy(pool[k % pool.length], sh.x + Math.cos(a) * 175, sh.y + Math.sin(a) * 175, false, true);
      if (e) {
        e.ambushShrineUid = sh.uid;
        sh.ambushIds.push(e.id);
      }
    }
    sound.playShrineActivate(true);
    addRing(sh.x, sh.y, 14, 240, '#ff3b5c', 0.45, 3.5);
    showSwarmBanner('COMBAT ALTAR // ELIMINATE ELITE SQUAD', 3.0);
    return;
  }

  sh.claimed = true;
  sound.playShrineActivate(false);
  addRing(sh.x, sh.y, 12, 220, sh.color, 0.42, 3.5);

  if (sh.type === 'overcharge_beacon') {
    const roll = Math.floor(Math.random() * 4);
    let msg = '+15% DAMAGE';
    if (roll === 0) { state.shrineBuffs.dmgMult *= 1.15; msg = 'BEACON: +15% DAMAGE'; }
    else if (roll === 1) { state.shrineBuffs.rofMult *= 1.15; msg = 'BEACON: +15% FIRE RATE'; }
    else if (roll === 2) { state.shrineBuffs.critBonus += 0.08; msg = 'BEACON: +8% CRIT CHANCE'; }
    else { state.shrineBuffs.speedMult *= 1.12; msg = 'BEACON: +12% SPEED'; }
    recalcStats();
    addChips(30 + bonusChips);
    addFloatText(sh.x, sh.y - 24, msg, '#3cf2ff', 16);
  } else if (sh.type === 'repair_dock') {
    const heal = Math.round(p.maxHp * 0.45 * state.stats.healMult);
    p.hp = Math.min(p.maxHp, p.hp + heal);
    p.shield = p.maxShield;
    updateHudHp();
    addFloatText(sh.x, sh.y - 24, `REPAIRED +${heal} HULL`, '#4eff8f', 16);
  } else if (sh.type === 'ore_refinery') {
    const gain = 95 + bonusChips;
    addChips(gain);
    state.turrets.push({ x: sh.x, y: sh.y, fireTimer: 0.15, life: 28 });
    addFloatText(sh.x, sh.y - 24, `REFINERY: +${gain} CHIPS & TURRET`, '#3cf2ff', 16);
  } else if (sh.type === 'salvage_beacon') {
    addChips(45 + bonusChips);
    state.pickups.push({ x: sh.x - 22, y: sh.y, type: 'heal', life: 40 });
    state.pickups.push({ x: sh.x + 22, y: sh.y, type: 'magnet', life: 40 });
    for (let k = 0; k < 4; k++) {
      state.pickups.push({ x: sh.x + rand(-28, 28), y: sh.y + rand(-28, 28), type: 'xp', value: 18, tier: 'med', life: 40 });
    }
    addFloatText(sh.x, sh.y - 24, 'SALVAGE DROP DEPLOYED!', '#7df9ff', 16);
  } else if (sh.type === 'cooling_valve') {
    state.thermalCooldownTimer = 18;
    addRing(sh.x, sh.y, 12, 320, '#70e8ff', 0.45, 4);
    for (const e of state.enemies) {
      if (e.hp > 0 && dist(sh.x, sh.y, e.x, e.y) < 320) {
        e.chillTimer = Math.max(e.chillTimer, 5.0);
        damageEnemy(e, state.stats.damage * 2.2, false, '#70e8ff', false);
      }
    }
    addFloatText(sh.x, sh.y - 24, 'FOUNDRY COOLED // VENTS SILENCED', '#70e8ff', 16);
  } else if (sh.type === 'crucible_anvil') {
    state.shrineBuffs.dmgMult *= 1.16;
    recalcStats();
    for (const e of state.enemies) {
      if (e.hp > 0 && dist(sh.x, sh.y, e.x, e.y) < 280) {
        e.scorchTimer = Math.max(e.scorchTimer || 0, 8.0);
        damageEnemy(e, state.stats.damage * 1.8, false, '#ff6a2b', false);
      }
    }
    addFloatText(sh.x, sh.y - 24, 'WEAPONS SUPERHEATED +16% DMG!', '#ff6a2b', 16);
  } else if (sh.type === 'phase_anchor') {
    state.phaseAnchorTimer = 20;
    if (state.stats.activeOverclock) {
      state.ocCharge = Math.min(100, state.ocCharge + 50);
      updateHudOverclock();
    }
    addFloatText(sh.x, sh.y - 24, 'SPACETIME ANCHORED (20S)', '#7df9ff', 16);
  }

  // Gentle shockwave clearing immediate enemies on shrine completion
  for (const e of state.enemies) {
    const d = dist(sh.x, sh.y, e.x, e.y);
    if (d < 230) {
      const a = angleBetween(sh.x, sh.y, e.x, e.y);
      e.vx += Math.cos(a) * 440;
      e.vy += Math.sin(a) * 440;
    }
  }
}

function updateCratesAndShrines(dt) {
  const p = state.player;

  for (let i = state.crates.length - 1; i >= 0; i--) {
    const cr = state.crates[i];
    if (dist(p.x, p.y, cr.x, cr.y) < p.r + cr.r + 4) {
      breakCrate(cr);
      state.crates.splice(i, 1);
    }
  }

  // Update active procedural chunk shrines (hold inside ring to charge, OR tap E / INTERACT!)
  const speedMult = state.stats.shrineSpeedMult || 1;
  for (const sh of state.activeShrines) {
    if (sh.claimed || sh.ambushActive) continue;
    const inside = dist(p.x, p.y, sh.x, sh.y) < sh.r;
    if (inside) {
      sh.progress += dt * speedMult;
      if (sh.progress >= sh.duration) {
        activateShrine(sh);
        return;
      }
    } else if (sh.progress > 0) {
      sh.progress = Math.max(0, sh.progress - dt * 0.45);
    }
  }
}

function updatePickups(dt) {
  const p = state.player;
  const magnetRadius = state.stats.magnetRadius;

  for (let i = state.pickups.length - 1; i >= 0; i--) {
    const pk = state.pickups[i];
    pk.life -= dt;
    if (pk.life <= 0) {
      state.pickups.splice(i, 1);
      continue;
    }

    const d = dist(pk.x, pk.y, p.x, p.y);
    if (pk.magnetized) {
      const a = angleBetween(pk.x, pk.y, p.x, p.y);
      pk.x += Math.cos(a) * 860 * dt;
      pk.y += Math.sin(a) * 860 * dt;
    } else if (pk.type === 'xp' && d < magnetRadius) {
      const a = angleBetween(pk.x, pk.y, p.x, p.y);
      const pull = (1 - d / magnetRadius) * 600 + 200;
      pk.x += Math.cos(a) * pull * dt;
      pk.y += Math.sin(a) * pull * dt;
    }

    const touchR = pk.type === 'chest' ? p.r + 22 : p.r + 14;
    if (d < touchR) {
      state.pickups.splice(i, 1);
      if (pk.type === 'heal') {
        const healAmt = Math.round(p.maxHp * 0.3);
        p.hp = Math.min(p.maxHp, p.hp + healAmt);
        updateHudHp();
        addFloatText(p.x, p.y - 20, `+${healAmt} HULL HP`, '#4eff8f', 14);
        sound.playPickup(true);
      } else if (pk.type === 'magnet') {
        triggerXpMagnet();
      } else if (pk.type === 'nuke') {
        triggerEmpNuke(p.x, p.y);
      } else if (pk.type === 'chest') {
        const healAmt = Math.round(p.maxHp * 0.45);
        p.hp = Math.min(p.maxHp, p.hp + healAmt);
        p.shield = p.maxShield;
        addChips(80);
        updateHudHp();
        const picks = state.stats.vaultPicks || 2;
        for (let k = 1; k <= picks; k++) {
          queueModDraft({
            eyebrow: `BOSS VAULT REWARD // ${k} OF ${picks}`,
            title: 'JACKPOT OVERCLOCK',
            sub: 'Guaranteed High-Tier or Evolution Upgrade',
            highTier: true,
          });
        }
        processDraftQueue();
        return;
      } else {
        state.score += Math.round(pk.value * 2 * state.combo);
        state.comboTimer = Math.min(3.2, state.comboTimer + 0.45);
        updateHudScore();
        sound.playPickup(false);
        gainXp(pk.value);
        if (state.mode !== 'playing') return;
      }
    }
  }
}

function updateVfx(dt) {
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.life -= dt;
    if (pt.life <= 0) {
      state.particles.splice(i, 1);
      continue;
    }
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vx *= 0.94;
    pt.vy *= 0.94;
  }

  for (let i = state.rings.length - 1; i >= 0; i--) {
    state.rings[i].life -= dt;
    if (state.rings[i].life <= 0) state.rings.splice(i, 1);
  }

  for (let i = state.bolts.length - 1; i >= 0; i--) {
    state.bolts[i].life -= dt;
    if (state.bolts[i].life <= 0) state.bolts.splice(i, 1);
  }

  for (let i = state.floatTexts.length - 1; i >= 0; i--) {
    const ft = state.floatTexts[i];
    ft.life -= dt;
    ft.y += ft.vy * dt;
    if (ft.life <= 0) state.floatTexts.splice(i, 1);
  }

  for (let i = state.afterimages.length - 1; i >= 0; i--) {
    state.afterimages[i].life -= dt;
    if (state.afterimages[i].life <= 0) state.afterimages.splice(i, 1);
  }

  for (let i = state.playerBeams.length - 1; i >= 0; i--) {
    state.playerBeams[i].life -= dt;
    if (state.playerBeams[i].life <= 0) state.playerBeams.splice(i, 1);
  }
}

// ---------- Rendering ----------
function render() {
  ctx.fillStyle = state.mode === 'title' ? '#05070c' : state.sector.bg;
  ctx.fillRect(0, 0, W, H);

  if (state.mode === 'tech' || state.mode === 'goals') {
    return;
  }
  if (state.mode === 'title') {
    renderTitleDemo();
    return;
  }
  if (state.mode === 'hangar') {
    renderHangarPreview();
    return;
  }

  const isPlaying = state.mode === 'playing';
  const shakeX = isPlaying && state.shake > 0.2 ? rand(-state.shake, state.shake) : 0;
  const shakeY = isPlaying && state.shake > 0.2 ? rand(-state.shake, state.shake) : 0;
  const z = state.cameraZoom || 1;
  const secId = state.sector ? state.sector.id : 'standard';

  // Multi-layer parallax sector backdrop (megastructures, lava rivers, ruins beneath combat plane!)
  ctx.save();
  ctx.translate(shakeX, shakeY);
  drawSectorBackdrop(ctx, secId, state.camera.x * z, state.camera.y * z, W, H, state.time, state.gridPulse);
  ctx.restore();

  // World-space combat plane (supports adaptive Portrait zoom)
  ctx.save();
  ctx.translate(shakeX, shakeY);
  ctx.scale(z, z);
  ctx.translate(-state.camera.x, -state.camera.y);

  drawWorldHazards(ctx, state.activeWorldHazards, state.time);
  drawWorldShrines(ctx, state.activeShrines, state.player, state.time, touchCtrl.enabled);
  drawWorldObstacles(ctx, state.activeObstacles, state.time);
  drawSingularities();
  drawMinesAndTurrets();
  drawCrates();
  drawChests();
  drawPickups();
  drawRings();
  drawHazards(ctx, state);
  drawAfterimages();
  drawBullets();
  drawEnemyBullets();
  drawEnemies();
  drawOrbitals();
  drawPlayer();
  drawBolts();
  drawParticles();
  drawFloatTexts();

  ctx.restore();

  // Subtle screen-edge frame when ricochet bounce is active
  const hasBounce = state.stats.baseBounces > 0 || state.runWeapons.some((w) => w.bounceBonus > 0);
  ctx.strokeStyle = hasBounce
    ? `rgba(255, 184, 48, ${0.32 + state.gridPulse * 0.35})`
    : `rgba(60, 242, 255, ${0.12 + state.gridPulse * 0.18})`;
  ctx.lineWidth = hasBounce ? 2.5 : 1.5;
  ctx.strokeRect(BOUNCE_PAD, BOUNCE_PAD, W - BOUNCE_PAD * 2, H - BOUNCE_PAD * 2);

  // Edge-of-screen directional pointers ONLY (no corner minimap!)
  drawOffscreenRadar();

  // Floating touch joysticks & auto-aim lock indicator
  touchCtrl.drawOverlay(ctx, state.camera.x, state.camera.y, z);
}

function drawTitleGrid() {
  const spacing = 48;
  ctx.strokeStyle = 'rgba(60, 242, 255, 0.065)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= W; x += spacing) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
  }
  for (let y = 0; y <= H; y += spacing) {
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
  }
  ctx.stroke();
}

function drawInfiniteGrid() {
  const sec = state.sector || SECTORS.standard;
  const spacing = 52;
  const offX = ((-state.camera.x % spacing) + spacing) % spacing;
  const offY = ((-state.camera.y % spacing) + spacing) % spacing;

  const alpha = 0.07 + state.gridPulse * 0.085;
  ctx.strokeStyle = `${sec.gridColor} ${alpha})`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = offX; x <= W; x += spacing) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
  }
  for (let y = offY; y <= H; y += spacing) {
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
  }
  if (sec.gridStyle === 'hex') {
    // Foundry diagonal industrial struts
    for (let x = offX - H; x <= W + H; x += spacing * 2) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x + H, H);
    }
  } else if (sec.gridStyle === 'fractured') {
    // Null Void offset secondary glitch lines
    for (let x = offX + 18; x <= W; x += spacing * 3) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
    }
  }
  ctx.stroke();

  const major = spacing * 4;
  const mOffX = ((-state.camera.x % major) + major) % major;
  const mOffY = ((-state.camera.y % major) + major) % major;
  ctx.fillStyle = `${sec.dotColor} ${0.24 + state.gridPulse * 0.25})`;
  for (let x = mOffX; x <= W; x += major) {
    for (let y = mOffY; y <= H; y += major) {
      ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
    }
  }
}

function drawSectorFeatures() {
  for (const f of state.sectorFeatures) {
    ctx.save();
    ctx.translate(f.x, f.y);
    if (f.type === 'boost') {
      ctx.strokeStyle = 'rgba(60, 242, 255, 0.55)';
      ctx.fillStyle = 'rgba(60, 242, 255, 0.09)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, f.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Animated chevrons
      ctx.strokeStyle = '#3cf2ff';
      for (const oy of [-10, 2, 14]) {
        ctx.beginPath();
        ctx.moveTo(-12, oy);
        ctx.lineTo(0, oy - 10);
        ctx.lineTo(12, oy);
        ctx.stroke();
      }
    } else if (f.type === 'vent') {
      const warn = f.phaseTimer > 3.0 && !f.erupting;
      ctx.fillStyle = f.erupting
        ? 'rgba(255, 100, 30, 0.42)'
        : warn
        ? 'rgba(255, 184, 48, 0.22)'
        : 'rgba(255, 132, 48, 0.08)';
      ctx.strokeStyle = f.erupting ? '#ff4422' : warn ? '#ffb830' : 'rgba(255, 132, 48, 0.4)';
      ctx.lineWidth = f.erupting ? 3 : 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, f.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (f.type === 'rift') {
      ctx.fillStyle = 'rgba(184, 107, 255, 0.12)';
      ctx.strokeStyle = 'rgba(255, 46, 151, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, f.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.rotate(state.time * 2.5);
      ctx.strokeStyle = '#b86bff';
      ctx.beginPath();
      ctx.arc(0, 0, f.r * 0.5, 0, Math.PI * 1.2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawMinesAndTurrets() {
  for (const mn of state.mines) {
    const pulse = 1 + Math.sin(state.time * 16) * 0.15;
    ctx.save();
    ctx.translate(mn.x, mn.y);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#090d18';
    ctx.strokeStyle = '#ff2e97';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, mn.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffb830';
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const tu of state.turrets) {
    ctx.save();
    ctx.translate(tu.x, tu.y);
    ctx.rotate(state.time * 2.2);
    ctx.fillStyle = '#090d18';
    ctx.strokeStyle = '#3cf2ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(13, 0);
    ctx.lineTo(0, 13);
    ctx.lineTo(-13, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawShrines() {
  for (const sh of state.shrines) {
    const pct = clamp(sh.progress / sh.duration, 0, 1);
    ctx.save();
    ctx.translate(sh.x, sh.y);

    ctx.fillStyle = `rgba(60, 242, 255, ${0.08 + pct * 0.16})`;
    ctx.beginPath();
    ctx.arc(0, 0, sh.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(60, 242, 255, 0.55)';
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, sh.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    if (pct > 0) {
      ctx.strokeStyle = '#4eff8f';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, sh.r, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = '#3cf2ff';
    ctx.font = '800 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(pct > 0 ? `HACKING ${Math.round(pct * 100)}%` : 'HACK SHRINE', 0, -sh.r - 10);
    ctx.restore();
  }
}

function drawChests() {
  const p = state.player;
  const curCost = getChestCost(state.chestsOpened, state.stats.chestDiscount);

  for (const ch of state.chests) {
    const pulse = 1 + Math.sin(state.time * 7) * 0.08;
    const col = ch.isBoss ? '#ff2e97' : '#ffb830';
    ctx.save();
    ctx.translate(ch.x, ch.y);
    ctx.scale(pulse, pulse);

    ctx.fillStyle = '#0a0f1d';
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.4;
    ctx.fillRect(-16, -12, 32, 24);
    ctx.strokeRect(-16, -12, 32, 24);

    // Chest lid stripe & lock clasp
    ctx.fillStyle = col;
    ctx.fillRect(-16, -3, 32, 3);
    ctx.fillRect(-3.5, -5, 7, 8);
    ctx.restore();

    // On-world [E] prompt when player is nearby!
    if (p && dist(p.x, p.y, ch.x, ch.y) < 110) {
      const cost = ch.isBoss ? 0 : curCost;
      const canAfford = state.runChips >= cost;
      const label = ch.isBoss ? '[E] BOSS CHEST // FREE' : `[E] OPEN CHEST // ${cost} CHIPS`;

      ctx.save();
      ctx.font = '800 11px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      const tw = ctx.measureText(label).width + 16;
      ctx.fillStyle = 'rgba(5, 8, 16, 0.9)';
      ctx.strokeStyle = ch.isBoss ? '#ff2e97' : canAfford ? '#ffb830' : '#ff3355';
      ctx.lineWidth = 1.5;
      ctx.fillRect(ch.x - tw / 2, ch.y - 42, tw, 20);
      ctx.strokeRect(ch.x - tw / 2, ch.y - 42, tw, 20);
      ctx.fillStyle = ch.isBoss ? '#ff8bc8' : canAfford ? '#ffb830' : '#ff5570';
      ctx.fillText(label, ch.x, ch.y - 28);
      ctx.restore();
    }
  }
}

function drawCrates() {
  for (const cr of state.crates) {
    ctx.save();
    ctx.translate(cr.x, cr.y);
    ctx.fillStyle = '#ffb830';
    ctx.fillRect(-14, -14, 28, 28);
    ctx.fillStyle = '#181208';
    ctx.fillRect(-9, -9, 18, 18);
    ctx.fillStyle = '#ffb830';
    ctx.fillRect(-6, -2, 12, 4);
    ctx.fillRect(-2, -6, 4, 12);
    ctx.restore();
  }
}

function drawSingularities() {
  for (const s of state.singularities) {
    const t = s.life / s.maxLife;
    const grad = ctx.createRadialGradient(s.x, s.y, 4, s.x, s.y, s.r);
    grad.addColorStop(0, `rgba(184, 107, 255, ${0.65 * t})`);
    grad.addColorStop(0.5, `rgba(120, 40, 220, ${0.22 * t})`);
    grad.addColorStop(1, 'rgba(184, 107, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(220, 170, 255, ${0.75 * t})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 16 + Math.sin(state.time * 12) * 3, state.time * 6, state.time * 6 + Math.PI * 1.4);
    ctx.stroke();
  }
}

function drawPickups() {
  for (const pk of state.pickups) {
    const pulse = 1 + Math.sin(state.time * 9) * 0.16;
    ctx.save();
    ctx.translate(pk.x, pk.y);
    ctx.scale(pulse, pulse);

    if (pk.type === 'heal') {
      ctx.fillStyle = '#4eff8f';
      ctx.fillRect(-7, -2.5, 14, 5);
      ctx.fillRect(-2.5, -7, 5, 14);
    } else if (pk.type === 'magnet') {
      ctx.strokeStyle = '#3cf2ff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (pk.type === 'nuke') {
      ctx.fillStyle = '#ffb830';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#07090f';
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (pk.type === 'chest') {
      ctx.fillStyle = '#ffb830';
      ctx.fillRect(-16, -12, 32, 24);
      ctx.fillStyle = '#fff4c2';
      ctx.fillRect(-16, -3, 32, 5);
      ctx.fillStyle = '#07090f';
      ctx.fillRect(-4, -5, 8, 9);
    } else {
      ctx.rotate(Math.PI / 4);
      const color = pk.tier === 'big' ? '#b86bff' : pk.tier === 'med' ? '#ffb830' : '#3cf2ff';
      const sz = pk.tier === 'big' ? 11 : pk.tier === 'med' ? 9 : 7.5;
      ctx.fillStyle = color;
      ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
    }
    ctx.restore();
  }
}

function drawOffscreenRadar() {
  const p = state.player;
  if (!p) return;
  const z = state.cameraZoom || 1;
  const targets = [];

  for (const e of state.enemies) {
    if (e.type === 'boss') targets.push({ x: e.x, y: e.y, color: '#ff2e97', label: 'BOSS', prio: 0 });
    else if (e.isElite) targets.push({ x: e.x, y: e.y, color: '#ffb830', label: 'ELITE', prio: 1 });
  }
  for (const pk of state.pickups) {
    if (pk.type === 'chest') targets.push({ x: pk.x, y: pk.y, color: '#ffb830', label: 'VAULT', prio: 1 });
    else if (pk.type === 'heal' && p.hp < p.maxHp * 0.7) {
      targets.push({ x: pk.x, y: pk.y, color: '#4eff8f', label: '+HP', prio: 2 });
    }
  }
  for (const ch of state.chests) {
    targets.push({ x: ch.x, y: ch.y, color: ch.isBoss ? '#ff2e97' : '#ffb830', label: ch.isBoss ? 'VAULT' : 'CHEST', prio: 1 });
  }
  for (const cr of state.crates) {
    targets.push({ x: cr.x, y: cr.y, color: '#ffb830', label: 'CRATE', prio: 2 });
  }

  // Keep up to 4 nearest off-screen shrines so perimeter stays crisp & readable
  const shrineTargets = state.activeShrines
    .filter((sh) => !sh.claimed)
    .map((sh) => ({ x: sh.x, y: sh.y, color: sh.color, label: sh.shortLabel, prio: 3, d: dist(p.x, p.y, sh.x, sh.y) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 4);
  targets.push(...shrineTargets);

  targets.sort((a, b) => (a.prio ?? 2) - (b.prio ?? 2));

  const margin = W < 640 ? 36 : 48;
  const topPad = W < 640 ? 96 : 114;
  const botPad = touchCtrl.enabled ? 118 : 88;
  const placed = [];

  for (const t of targets) {
    const sx = (t.x - state.camera.x) * z;
    const sy = (t.y - state.camera.y) * z;
    if (sx > 18 && sx < W - 18 && sy > 18 && sy < H - 18) continue;

    const a = Math.atan2(sy - H / 2, sx - W / 2);
    let ix = clamp(sx, margin, W - margin);
    let iy = clamp(sy, topPad, H - botPad);

    // Prevent label collisions in screen corners or along the same edge
    let tries = 0;
    while (tries < 6 && placed.some((o) => Math.abs(o.x - ix) < 74 && Math.abs(o.y - iy) < 28)) {
      if (iy <= topPad + 6 || iy >= H - botPad - 6) {
        ix = clamp(ix + (ix < W / 2 ? 78 : -78), margin, W - margin);
      } else {
        iy = clamp(iy + (iy < H / 2 ? 32 : -32), topPad, H - botPad);
      }
      tries++;
    }
    placed.push({ x: ix, y: iy });

    const meters = Math.round(dist(p.x, p.y, t.x, t.y) / 14);

    ctx.save();
    ctx.translate(ix, iy);
    ctx.rotate(a);
    ctx.fillStyle = t.color;
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(-6.5, -6);
    ctx.lineTo(-3.5, 0);
    ctx.lineTo(-6.5, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.fillStyle = t.color;
    ctx.font = '800 9px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${t.label} ${meters}m`, ix, iy + 15);
    ctx.restore();
  }
}

function drawRings() {
  for (const rg of state.rings) {
    const t = 1 - rg.life / rg.maxLife;
    const curR = rg.r + (rg.maxR - rg.r) * t;
    ctx.save();
    ctx.globalAlpha = 1 - t;
    ctx.strokeStyle = rg.color;
    ctx.lineWidth = rg.width;
    ctx.beginPath();
    ctx.arc(rg.x, rg.y, curR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawAfterimages() {
  for (const ai of state.afterimages) {
    const alpha = (ai.life / ai.maxLife) * 0.42;
    ctx.save();
    ctx.translate(ai.x, ai.y);
    ctx.rotate(ai.angle);
    ctx.fillStyle = `rgba(60, 242, 255, ${alpha})`;
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(-12, -11);
    ctx.lineTo(-7, 0);
    ctx.lineTo(-12, 11);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawBullets() {
  // Thermal Lance player laser beams
  for (const bm of state.playerBeams) {
    const t = bm.life / bm.maxLife;
    ctx.save();
    ctx.globalAlpha = t;
    ctx.lineCap = 'round';
    ctx.strokeStyle = bm.color;
    ctx.lineWidth = bm.width * t;
    ctx.beginPath();
    ctx.moveTo(bm.x1, bm.y1);
    ctx.lineTo(bm.x2, bm.y2);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = bm.width * 0.35 * t;
    ctx.beginPath();
    ctx.moveTo(bm.x1, bm.y1);
    ctx.lineTo(bm.x2, bm.y2);
    ctx.stroke();
    ctx.restore();
  }

  for (const b of state.bullets) {
    if (b.boomerang) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.spin || 0);
      ctx.strokeStyle = '#4eff8f';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(b.r, 0);
      ctx.lineTo(-b.r * 0.6, -b.r);
      ctx.lineTo(-b.r * 0.2, 0);
      ctx.lineTo(-b.r * 0.6, b.r);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
      continue;
    }

    if (b.trail.length > 1) {
      ctx.strokeStyle = b.color;
      ctx.lineWidth = b.r * 1.1;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.moveTo(b.trail[0].x, b.trail[0].y);
      for (let k = 1; k < b.trail.length; k++) {
        ctx.lineTo(b.trail[k].x, b.trail[k].y);
      }
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    ctx.save();
    if (b.fused) {
      // Fused weapons fire distinct elongated phosphor diamond bolts!
      const ba = Math.atan2(b.vy, b.vx);
      ctx.translate(b.x, b.y);
      ctx.rotate(ba);
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.moveTo(b.r * 2.1, 0);
      ctx.lineTo(0, -b.r * 0.95);
      ctx.lineTo(-b.r * 1.4, 0);
      ctx.lineTo(0, b.r * 0.95);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, b.r * 0.45, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawEnemyBullets() {
  for (const b of state.enemyBullets) {
    ctx.save();
    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawEnemies() {
  for (const e of state.enemies) {
    if (e.type === 'boss') {
      drawBossEntity(ctx, e, state);
      continue;
    }
    drawEnemyEntity(ctx, e, state);
  }
}

function drawOrbitals() {
  const col = '#4eff8f';
  for (const o of state.orbitals) {
    ctx.save();
    ctx.translate(o.x, o.y);
    ctx.rotate(o.angle + Math.PI / 2);
    // Crisp multi-part autonomous interceptor drone orbiting around the ship
    ctx.fillStyle = '#090d18';
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(2, -4);
    ctx.lineTo(-7, -7);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-7, 7);
    ctx.lineTo(2, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Micro thruster glow & sensor eye
    ctx.fillStyle = '#3cf2ff';
    ctx.fillRect(-8, -1.5, 3, 3);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(2, 0, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawPlayer() {
  const p = state.player;
  if (!p) return;

  const blink = p.invuln > 0 && Math.floor(state.time * 24) % 2 === 0;
  const speedRatio = clamp(Math.hypot(p.vx, p.vy) / 340, 0.25, 1.6);

  const rig = buildShipVisualRig({
    shipId: state.ship ? state.ship.id : 'ship_interceptor',
    shipColor: state.ship ? state.ship.color : '#3cf2ff',
    starterWeaponId: state.weapon ? state.weapon.id : 'pulse',
    runWeapons: state.runWeapons,
    runSkills: state.runSkills,
    hpRatio: p.maxHp > 0 ? p.hp / p.maxHp : 1,
    shield: p.shield,
    maxShield: p.maxShield,
    ocActive: state.ocActiveTimer > 0,
    dashActive: p.dashTimer > 0,
    recoil: p.recoil,
    muzzleFlash: p.muzzleFlash,
    bankAngle: p.bankAngle || 0,
    speedRatio,
  });

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  if (blink) ctx.globalAlpha = 0.45;
  drawModularShip(ctx, rig, state.time);
  ctx.restore();
}

function drawBolts() {
  for (const b of state.bolts) {
    ctx.save();
    ctx.globalAlpha = b.life / b.maxLife;
    ctx.strokeStyle = b.color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(b.pts[0].x, b.pts[0].y);
    for (let i = 1; i < b.pts.length; i++) {
      ctx.lineTo(b.pts[i].x, b.pts[i].y);
    }
    ctx.stroke();
    ctx.restore();
  }
}

function drawParticles() {
  for (const pt of state.particles) {
    ctx.save();
    ctx.globalAlpha = clamp(pt.life / pt.maxLife, 0, 1);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawFloatTexts() {
  ctx.textAlign = 'center';
  for (const ft of state.floatTexts) {
    ctx.save();
    ctx.globalAlpha = clamp(ft.life / ft.maxLife, 0, 1);
    ctx.font = `800 ${ft.size}px Inter, sans-serif`;
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }
}

// ---------- UI Button Wiring ----------
startBtn.addEventListener('click', openHangar);
hangarLaunchBtn.addEventListener('click', startNewRun);
hangarBackBtn.addEventListener('click', closeHangar);
hangarTechBtn.addEventListener('click', () => {
  hangarOverlay.classList.add('hidden');
  openTechTree();
});
dtabShipBtn.addEventListener('click', () => setHangarTab('ship'));
dtabWeaponBtn.addEventListener('click', () => setHangarTab('weapon'));
dtabSectorBtn.addEventListener('click', () => setHangarTab('sector'));
techBtn.addEventListener('click', openTechTree);
goalsBtn.addEventListener('click', openGoals);
goalsCloseBtn.addEventListener('click', closeGoals);
techCloseBtn.addEventListener('click', closeTechTree);
gameoverTechBtn.addEventListener('click', openTechTree);
treeCenterBtn.addEventListener('click', () => techTreeUI.centerView());
prestigeRebootBtn.addEventListener('click', triggerPrestigeReboot);
rerollBtn.addEventListener('click', rerollCurrentDraft);

tabMainTreeBtn.addEventListener('click', () => {
  tabMainTreeBtn.classList.add('active');
  tabPrestigeTreeBtn.classList.remove('active');
  techTreeUI.setTab('main');
});

tabPrestigeTreeBtn.addEventListener('click', () => {
  tabPrestigeTreeBtn.classList.add('active');
  tabMainTreeBtn.classList.remove('active');
  techTreeUI.setTab('prestige');
});

resumeBtn.addEventListener('click', () => setPaused(false));
restartPauseBtn.addEventListener('click', startNewRun);
menuPauseBtn.addEventListener('click', returnToMenu);
retryBtn.addEventListener('click', startNewRun);
musicBtn.addEventListener('click', toggleMusic);
muteBtn.addEventListener('click', toggleMute);
pauseBtn.addEventListener('click', () => {
  if (state.mode === 'playing') setPaused(true);
  else if (state.mode === 'paused') setPaused(false);
});

shrineLeaveBtn.addEventListener('click', closeShrineChoice);

// Initialize static SVG button icons & title menu UI
initStaticButtonIcons();
renderTitleMenu();

// Optional URL query params for instant testing / direct sector launch (?autostart=1&sector=overclocked)
const urlParams = new URLSearchParams(window.location.search);
const reqSector = urlParams.get('sector');
if (reqSector && SECTORS[reqSector]) {
  const idx = DIFFICULTIES.findIndex((d) => d.id === reqSector);
  if (idx >= 0) selectedDiffIdx = idx;
}
if (urlParams.get('autostart') === '1') {
  const secOverride = reqSector && SECTORS[reqSector] ? reqSector : null;
  startNewRun(secOverride);
}

// ---------- Loop ----------
let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.04, (now - lastTime) / 1000);
  lastTime = now;

  if (document.body.dataset.state !== state.mode) {
    document.body.dataset.state = state.mode;
  }
  update(dt);
  render();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
