// Starter Weapons, Difficulty Modes, and Incremental Persistence (Chips, Boss Cores, Prestige Tokens, Tech Trees)
import { computeTechBonuses } from './techtree.js';

export const STARTER_WEAPONS = [
  {
    id: 'pulse',
    name: 'Pulse Rifle',
    icon: 'pulse',
    tag: 'BALANCED',
    desc: 'Versatile auto-rifle with crisp fire rate and tight accuracy.',
    stats: {
      projectiles: 1,
      fireInterval: 0.2,
      damage: 24,
      bulletSpeed: 760,
      bulletRadius: 4.5,
      spread: 0.02,
      pierce: 0,
      critBonus: 0,
      knockback: 110,
      moveBonus: 1,
      soundStyle: 'pulse',
    },
  },
  {
    id: 'shotgun',
    name: 'Scattergun',
    icon: 'shotgun',
    tag: 'BURST',
    desc: '5-pellet wide spread with heavy knockback that shreds close swarms.',
    stats: {
      projectiles: 5,
      fireInterval: 0.56,
      damage: 16,
      bulletSpeed: 680,
      bulletRadius: 4.2,
      spread: 0.36,
      pierce: 0,
      critBonus: 0.05,
      knockback: 185,
      moveBonus: 0.96,
      soundStyle: 'shotgun',
    },
  },
  {
    id: 'rail',
    name: 'Rail Sniper',
    icon: 'rail',
    tag: 'PIERCE',
    desc: 'Hyper-velocity slug that pierces 3 enemies with massive crit power.',
    stats: {
      projectiles: 1,
      fireInterval: 0.52,
      damage: 68,
      bulletSpeed: 1220,
      bulletRadius: 5.5,
      spread: 0.005,
      pierce: 3,
      critBonus: 0.18,
      knockback: 210,
      moveBonus: 0.98,
      soundStyle: 'rail',
    },
  },
  {
    id: 'smg',
    name: 'Plasma SMG',
    icon: 'smg',
    tag: 'RAPID',
    desc: 'Blistering fire rate and +10% movement speed for non-stop kiting.',
    stats: {
      projectiles: 1,
      fireInterval: 0.095,
      damage: 14,
      bulletSpeed: 790,
      bulletRadius: 3.6,
      spread: 0.09,
      pierce: 0,
      critBonus: 0,
      knockback: 65,
      moveBonus: 1.1,
      soundStyle: 'smg',
    },
  },
];

export const WEAPON_BY_ID = Object.fromEntries(STARTER_WEAPONS.map((w) => [w.id, w]));

export const DIFFICULTIES = [
  {
    id: 'standard',
    name: 'Standard',
    hpMult: 1.0,
    dmgMult: 1.0,
    speedMult: 1.0,
    spawnMult: 1.0,
    chipMult: 1.0,
    desc: 'Baseline threat • 1.0× Chips',
  },
  {
    id: 'overclocked',
    name: 'Overclocked',
    hpMult: 1.5,
    dmgMult: 1.35,
    speedMult: 1.14,
    spawnMult: 1.28,
    chipMult: 1.75,
    desc: 'Deadlier swarms • 1.75× Chips',
  },
  {
    id: 'nightmare',
    name: 'Nightmare',
    hpMult: 2.25,
    dmgMult: 1.75,
    speedMult: 1.24,
    spawnMult: 1.55,
    chipMult: 2.75,
    desc: 'Brutal bosses • 2.75× Chips',
  },
];

export const DIFF_BY_ID = Object.fromEntries(DIFFICULTIES.map((d) => [d.id, d]));

const STORAGE_KEY = 'overclock_incremental_v4';

export function loadMeta() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        chips: Number(parsed.chips || 0),
        cores: Number(parsed.cores || 0),
        tokens: Number(parsed.tokens || 0),
        cycleChips: Number(parsed.cycleChips || 0),
        reboots: Number(parsed.reboots || 0),
        mainTree: { nexus: 1, ...(parsed.mainTree || {}) },
        prestigeTree: parsed.prestigeTree || {},
        bossTrophies: parsed.bossTrophies || {},
        everUnlocked: parsed.everUnlocked || {},
        completedGoals: parsed.completedGoals || {},
        stats: {
          totalKills: 0,
          totalChests: 0,
          bestTime: 0,
          bestLevel: 1,
          bossesKilled: 0,
          totalFusions: 0,
          ...(parsed.stats || {}),
        },
        ship: parsed.ship || 'ship_interceptor',
        weapon: parsed.weapon || 'pulse',
        difficulty: parsed.difficulty || 'standard',
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    chips: 0,
    cores: 0,
    tokens: 0,
    cycleChips: 0,
    reboots: 0,
    mainTree: { nexus: 1 },
    prestigeTree: {},
    bossTrophies: {},
    everUnlocked: {},
    completedGoals: {},
    stats: {
      totalKills: 0,
      totalChests: 0,
      bestTime: 0,
      bestLevel: 1,
      bossesKilled: 0,
      totalFusions: 0,
    },
    ship: 'ship_interceptor',
    weapon: 'pulse',
    difficulty: 'standard',
  };
}

export function saveMeta(meta) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // ignore
  }
}

export function getMetaBonuses(meta) {
  return computeTechBonuses(meta);
}
