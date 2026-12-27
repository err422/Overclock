// 10 Weapons + 10 Skills (Tomes) + Strict 5-Tier Rarity Gating + Weapon+Skill Fusions (LVL 1-99)
import { WEAPON_FUSIONS } from './content.js';

export const MAX_ITEM_LEVEL = 99;

export const RARITIES = {
  common:    { id: 'common',    label: 'COMMON',    mult: 1.0,  bonusTraits: 0, color: '#9ab0c7' },
  uncommon:  { id: 'uncommon',  label: 'UNCOMMON',  mult: 1.55, bonusTraits: 0, color: '#4eff8f' },
  rare:      { id: 'rare',      label: 'RARE',      mult: 2.35, bonusTraits: 1, color: '#3cf2ff' },
  epic:      { id: 'epic',      label: 'EPIC',      mult: 3.7,  bonusTraits: 2, color: '#c47dff' },
  legendary: { id: 'legendary', label: 'LEGENDARY', mult: 6.0,  bonusTraits: 3, color: '#ffb830' },
  fusion:    { id: 'fusion',    label: 'FUSION EVOLUTION', mult: 7.5, bonusTraits: 3, color: '#ff2e97' },
};

// Strict Rarity Gating:
// Fresh save Lv1 (luck = 0): ~82% Common, ~16% Uncommon, ~2% Rare, 0% Epic, 0% Legendary!
export function rollRarity(runLevel = 1, totalLuck = 0, highTierChest = false) {
  if (highTierChest) {
    const legChance = Math.min(0.45, 0.1 + totalLuck * 0.22 + runLevel * 0.008);
    const epicChance = Math.min(0.5, 0.35 + totalLuck * 0.18);
    const r = Math.random();
    if (r < legChance) return RARITIES.legendary;
    if (r < legChance + epicChance) return RARITIES.epic;
    return RARITIES.rare;
  }

  // Strict unlock gates for Epic & Legendary
  const epicUnlocked = runLevel >= 6 || totalLuck >= 0.35;
  const legUnlocked = runLevel >= 12 || totalLuck >= 0.75;

  const legW = legUnlocked ? Math.min(18, 0.6 + Math.max(0, runLevel - 11) * 0.25 + totalLuck * 6.5) : 0;
  const epicW = epicUnlocked ? Math.min(28, 2.2 + Math.max(0, runLevel - 5) * 0.45 + totalLuck * 11) : 0;
  const rareW = Math.min(34, 2.0 + Math.max(0, runLevel - 1) * 0.65 + totalLuck * 16);
  const uncW = Math.min(38, 16.0 + Math.max(0, runLevel - 1) * 0.9 + totalLuck * 14);
  const comW = Math.max(12, 82.0 - totalLuck * 24 - Math.max(0, runLevel - 1) * 1.1);

  const total = comW + uncW + rareW + epicW + legW;
  let r = Math.random() * total;
  if ((r -= legW) <= 0) return RARITIES.legendary;
  if ((r -= epicW) <= 0) return RARITIES.epic;
  if ((r -= rareW) <= 0) return RARITIES.rare;
  if ((r -= uncW) <= 0) return RARITIES.uncommon;
  return RARITIES.common;
}

// ================= 10 WEAPONS =================
// mode: 'aimed' (fires at cursor on LMB) | 'auto' (auto-targets on own cooldown)
export const WEAPON_CATALOG = [
  {
    id: 'pulse',
    name: 'Pulse Rifle',
    icon: 'pulse',
    mode: 'aimed',
    desc: 'Crisp twin-rail plasma rifle fired toward your cursor.',
    base: { dmg: 22, rof: 4.8, proj: 1, speed: 780, pierce: 0, bounce: 0, spread: 0.03, area: 1, crit: 0, cryo: 0 },
  },
  {
    id: 'shotgun',
    name: 'Scattergun',
    icon: 'shotgun',
    mode: 'aimed',
    desc: 'Heavy 5-pellet scatter cannon with high knockback.',
    base: { dmg: 15, rof: 1.8, proj: 5, speed: 690, pierce: 0, bounce: 0, spread: 0.38, area: 1, crit: 0.04, cryo: 0 },
  },
  {
    id: 'rail',
    name: 'Rail Sniper',
    icon: 'rail',
    mode: 'aimed',
    desc: 'Hyper-velocity piercing accelerator slug with huge crit power.',
    base: { dmg: 64, rof: 1.85, proj: 1, speed: 1240, pierce: 3, bounce: 0, spread: 0.006, area: 1, crit: 0.16, cryo: 0 },
  },
  {
    id: 'smg',
    name: 'Plasma SMG',
    icon: 'smg',
    mode: 'aimed',
    desc: 'Blistering rapid-fire rotary plasma barrels.',
    base: { dmg: 13, rof: 10.2, proj: 1, speed: 800, pierce: 0, bounce: 0, spread: 0.1, area: 1, crit: 0, cryo: 0 },
  },
  {
    id: 'boomerang',
    name: 'Vector Glaive',
    icon: 'boomerang',
    mode: 'aimed',
    desc: 'Spinning phosphor boomerang that slices through enemies and returns.',
    base: { dmg: 32, rof: 1.35, proj: 1, speed: 620, pierce: 99, bounce: 0, spread: 0.18, area: 1, crit: 0.06, cryo: 0 },
  },
  {
    id: 'beam',
    name: 'Thermal Lance',
    icon: 'beam',
    mode: 'aimed',
    desc: 'Fires an instant piercing phosphor laser beam straight through your aim line.',
    base: { dmg: 46, rof: 1.15, proj: 1, speed: 0, pierce: 99, bounce: 0, spread: 0.08, area: 1, crit: 0.1, cryo: 0 },
  },
  {
    id: 'tesla',
    name: 'Arc Tesla',
    icon: 'tesla',
    mode: 'auto',
    desc: 'AUTO: Zaps nearby enemies with branching chain lightning.',
    base: { dmg: 28, rof: 1.25, proj: 2, speed: 0, pierce: 0, bounce: 0, spread: 0, area: 1, crit: 0.05, cryo: 0 },
  },
  {
    id: 'missiles',
    name: 'Seeker Swarm',
    icon: 'missiles',
    mode: 'auto',
    desc: 'AUTO: Launches homing micro-missiles that detonate in AoE blasts.',
    base: { dmg: 34, rof: 0.95, proj: 2, speed: 540, pierce: 0, bounce: 0, spread: 0.5, area: 1, crit: 0, cryo: 0 },
  },
  {
    id: 'singularity',
    name: 'Void Singularity',
    icon: 'singularity',
    mode: 'auto',
    desc: 'AUTO: Fires gravity wells that pull swarms inward and crush them.',
    base: { dmg: 18, rof: 0.34, proj: 1, speed: 420, pierce: 0, bounce: 0, spread: 0, area: 1, crit: 0, cryo: 0 },
  },
  {
    id: 'orbitals',
    name: 'Orbital Drones',
    icon: 'orbitals',
    mode: 'auto',
    desc: 'AUTO: Deploys chevron interceptor drones that orbit and shoot threats.',
    base: { dmg: 18, rof: 2.1, proj: 2, speed: 700, pierce: 0, bounce: 0, spread: 0, area: 1, crit: 0, cryo: 0 },
  },
];

export const WEAPON_DEF_BY_ID = Object.fromEntries(WEAPON_CATALOG.map((w) => [w.id, w]));

// ================= 10 SKILLS (TOMES) =================
export const SKILL_CATALOG = [
  { id: 'sk_power',    name: 'Power Core',     icon: 'heavy_caliber', stat: 'dmgMult',    baseStep: 0.07,  unit: '%', label: 'All Weapon Dmg',   desc: 'Amplifies damage across every equipped weapon.' },
  { id: 'sk_haste',    name: 'Haste Drive',    icon: 'rapid_overclock', stat: 'rofMult',  baseStep: 0.06,  unit: '%', label: 'Attack Speed',     desc: 'Boosts fire rate & auto-cooldowns of all weapons.' },
  { id: 'sk_crit',     name: 'Optic Crit',     icon: 'crit_overdrive', stat: 'critBonus', baseStep: 0.035, unit: '%', label: 'Crit Chance',      desc: 'Increases critical hit chance & crit damage.' },
  { id: 'sk_quantity', name: 'Multi-Array',    icon: 'split_barrel',  stat: 'projBonus',  baseStep: 0.35,  unit: '+', label: 'Bonus Projectiles', desc: 'Adds extra projectiles / targets to all weapons.' },
  { id: 'sk_area',     name: 'Blast Matrix',   icon: 'sk_area',       stat: 'areaMult',   baseStep: 0.08,  unit: '%', label: 'Area & Size',      desc: 'Expands blast radii, beam width, and projectile size.' },
  { id: 'sk_armor',    name: 'Aegis Plating',  icon: 'shield',        stat: 'hullArmor',  baseStep: 14,    unit: 'hp', label: 'Max HP & Armor',  desc: 'Increases Max Hull HP, Shield, and Armor.' },
  { id: 'sk_siphon',   name: 'Blood Siphon',   icon: 'vampire',       stat: 'siphon',     baseStep: 1.0,   unit: 'hp', label: 'HP Regen & Leech', desc: 'Boosts HP/sec regen and HP restored per kill.' },
  { id: 'sk_greed',    name: 'Greed Ledger',   icon: 'greed',         stat: 'chipMult',   baseStep: 0.09,  unit: '%', label: 'Data Chip Gain',   desc: 'Multiplies Data Chips earned during this run.' },
  { id: 'sk_wisdom',   name: 'Wisdom Bus',     icon: 'xp_boost',      stat: 'xpMult',     baseStep: 0.08,  unit: '%', label: 'XP & Vacuum',      desc: 'Increases XP gained and orb magnet pull radius.' },
  { id: 'sk_luck',     name: 'Fortune Matrix', icon: 'sk_luck',       stat: 'luckBonus',  baseStep: 0.08,  unit: '%', label: 'Upgrade Luck',     desc: 'Dramatically raises Rare, Epic, and Legendary roll odds!' },
];

export const SKILL_DEF_BY_ID = Object.fromEntries(SKILL_CATALOG.map((s) => [s.id, s]));

// Create runtime instance for an equipped weapon
export function createWeaponInstance(weaponId) {
  return {
    id: weaponId,
    level: 1,
    fused: false,
    fusedName: null,
    totalDamage: 0,
    dmgMult: 1,
    rofMult: 1,
    projBonus: 0,
    pierceBonus: 0,
    bounceBonus: 0,
    areaMult: 1,
    critBonus: 0,
    cryoBonus: 0,
    homingBonus: 0,
    cooldown: 0,
  };
}

export function generateFusionCard(weaponInst) {
  const def = WEAPON_DEF_BY_ID[weaponInst.id];
  const fus = WEAPON_FUSIONS[weaponInst.id];
  const skDef = SKILL_DEF_BY_ID[fus.skillId];
  return {
    kind: 'fusion',
    isNew: false,
    id: weaponInst.id,
    name: fus.name,
    icon: def.icon,
    mode: def.mode,
    rarity: RARITIES.fusion,
    nextLevel: weaponInst.level + 1,
    lines: [fus.desc, `SYNERGY: ${def.name} + ${skDef.name}`],
    apply() {
      weaponInst.fused = true;
      weaponInst.fusedName = fus.name;
      weaponInst.level = Math.min(MAX_ITEM_LEVEL, weaponInst.level + 1);
      if (weaponInst.id === 'pulse') { weaponInst.rofMult *= 1.9; weaponInst.projBonus += 2; weaponInst.dmgMult += 0.35; }
      else if (weaponInst.id === 'shotgun') { weaponInst.projBonus += 4; weaponInst.bounceBonus += 3; weaponInst.dmgMult += 0.35; }
      else if (weaponInst.id === 'rail') { weaponInst.dmgMult += 0.65; weaponInst.critBonus += 0.25; weaponInst.pierceBonus += 5; }
      else if (weaponInst.id === 'smg') { weaponInst.dmgMult += 0.45; weaponInst.projBonus += 2; weaponInst.rofMult *= 1.4; }
      else if (weaponInst.id === 'boomerang') { weaponInst.areaMult += 0.55; weaponInst.projBonus += 2; weaponInst.dmgMult += 0.5; }
      else if (weaponInst.id === 'beam') { weaponInst.areaMult += 0.75; weaponInst.dmgMult += 0.85; }
      else if (weaponInst.id === 'tesla') { weaponInst.projBonus += 4; weaponInst.areaMult += 0.55; weaponInst.dmgMult += 0.55; }
      else if (weaponInst.id === 'missiles') { weaponInst.projBonus += 3; weaponInst.areaMult += 0.45; weaponInst.dmgMult += 0.45; }
      else if (weaponInst.id === 'singularity') { weaponInst.areaMult += 0.5; weaponInst.dmgMult += 0.7; weaponInst.projBonus += 1; }
      else if (weaponInst.id === 'orbitals') { weaponInst.projBonus += 3; weaponInst.rofMult *= 1.65; weaponInst.cryoBonus += 1; }
    },
  };
}

// Create runtime instance for an equipped skill (tome)
export function createSkillInstance(skillId) {
  return {
    id: skillId,
    level: 1,
    power: 1, // accumulated rarity-weighted strength
    bonusCritDmg: 0,
    bonusArmor: 0,
    bonusMagnet: 0,
  };
}

// Bonus traits rolled on Rare (1), Epic (2), Legendary (3) weapon upgrade cards!
const WEAPON_BONUS_TRAITS = [
  { key: 'projBonus',   label: (v) => `+${v} Projectile${v > 1 ? 's' : ''}`, roll: (rar) => (rar.id === 'legendary' ? 2 : 1) },
  { key: 'pierceBonus', label: (v) => `+${v} Pierce`,                        roll: (rar) => (rar.id === 'legendary' ? 3 : rar.id === 'epic' ? 2 : 1) },
  { key: 'bounceBonus', label: (v) => `+${v} Screen Bounce`,                 roll: (rar) => (rar.id === 'legendary' ? 3 : rar.id === 'epic' ? 2 : 1) },
  { key: 'critBonus',   label: (v) => `+${Math.round(v * 100)}% Crit`,       roll: (rar) => (rar.id === 'legendary' ? 0.16 : rar.id === 'epic' ? 0.1 : 0.06) },
  { key: 'areaMult',    label: (v) => `+${Math.round(v * 100)}% Area/Size`,  roll: (rar) => (rar.id === 'legendary' ? 0.35 : rar.id === 'epic' ? 0.22 : 0.14) },
  { key: 'cryoBonus',   label: () => 'Cryo Chill Rounds',                    roll: () => 1 },
  { key: 'homingBonus', label: () => 'Seeker Homing Curve',                  roll: () => 3.5 },
];

export function generateWeaponCard(weaponId, existingInst, rarity) {
  const def = WEAPON_DEF_BY_ID[weaponId];
  if (!existingInst) {
    return {
      kind: 'weapon',
      isNew: true,
      id: weaponId,
      name: def.name,
      icon: def.icon,
      mode: def.mode,
      rarity,
      nextLevel: 1,
      lines: [def.desc, rarity.mult > 1 ? `Starts with +${Math.round((rarity.mult - 1) * 18)}% Bonus Power` : 'Base Mk.I Module'],
      apply(runWeapons) {
        const inst = createWeaponInstance(weaponId);
        if (rarity.mult > 1) inst.dmgMult += (rarity.mult - 1) * 0.18;
        runWeapons.push(inst);
      },
    };
  }

  // Hybrid: Base damage/RoF scaled by rarity + bonus random traits on Rare/Epic/Legendary!
  const dmgGain = +(0.07 * rarity.mult * (0.85 + Math.random() * 0.3)).toFixed(3);
  const rofGain = rarity.id === 'common' && Math.random() < 0.55 ? 0 : +(0.05 * rarity.mult * (0.8 + Math.random() * 0.35)).toFixed(3);

  const lines = [`+${Math.round(dmgGain * 100)}% Damage`];
  if (rofGain > 0) lines.push(`+${Math.round(rofGain * 100)}% Fire Rate`);

  const traitPool = [...WEAPON_BONUS_TRAITS];
  const chosenTraits = [];
  for (let i = 0; i < rarity.bonusTraits && traitPool.length > 0; i++) {
    const idx = Math.floor(Math.random() * traitPool.length);
    const tr = traitPool.splice(idx, 1)[0];
    const val = tr.roll(rarity);
    chosenTraits.push({ key: tr.key, val });
    lines.push(tr.label(val));
  }

  return {
    kind: 'weapon',
    isNew: false,
    id: weaponId,
    name: def.name,
    icon: def.icon,
    mode: def.mode,
    rarity,
    nextLevel: existingInst.level + 1,
    lines,
    apply() {
      existingInst.level = Math.min(MAX_ITEM_LEVEL, existingInst.level + 1);
      existingInst.dmgMult += dmgGain;
      existingInst.rofMult += rofGain;
      for (const t of chosenTraits) {
        existingInst[t.key] = (existingInst[t.key] || 0) + t.val;
      }
    },
  };
}

export function generateSkillCard(skillId, existingInst, rarity) {
  const def = SKILL_DEF_BY_ID[skillId];
  const powerGain = rarity.mult * (0.88 + Math.random() * 0.24);
  const stepVal = def.baseStep * powerGain;

  const formatGain = () => {
    if (def.unit === '%') return `+${Math.round(stepVal * 100)}% ${def.label}`;
    if (def.unit === '+') return `+${stepVal.toFixed(1)} ${def.label}`;
    return `+${Math.round(stepVal)} ${def.label}`;
  };

  const lines = existingInst ? [formatGain()] : [def.desc, formatGain()];

  // Bonus secondary perk on Rare/Epic/Legendary Skill rolls
  let bonusCritDmg = 0;
  let bonusArmor = 0;
  let bonusMagnet = 0;
  if (rarity.bonusTraits >= 1) {
    if (skillId === 'sk_crit') {
      bonusCritDmg = +(0.12 * rarity.bonusTraits).toFixed(2);
      lines.push(`+${bonusCritDmg}× Crit Damage`);
    } else if (skillId === 'sk_armor') {
      bonusArmor = +(0.025 * rarity.bonusTraits).toFixed(3);
      lines.push(`+${Math.round(bonusArmor * 100)}% Armor Reduction`);
    } else if (skillId === 'sk_wisdom') {
      bonusMagnet = +(0.15 * rarity.bonusTraits).toFixed(2);
      lines.push(`+${Math.round(bonusMagnet * 100)}% Magnet Range`);
    } else if (rarity.bonusTraits >= 2) {
      lines.push(`OVERCLOCKED TIER (${rarity.label})`);
    }
  }

  return {
    kind: 'skill',
    isNew: !existingInst,
    id: skillId,
    name: def.name,
    icon: def.icon,
    rarity,
    nextLevel: existingInst ? existingInst.level + 1 : 1,
    lines,
    apply(runSkills, player) {
      let inst = existingInst;
      if (!inst) {
        inst = createSkillInstance(skillId);
        inst.power = powerGain;
        runSkills.push(inst);
      } else {
        inst.level = Math.min(MAX_ITEM_LEVEL, inst.level + 1);
        inst.power += powerGain;
      }
      inst.bonusCritDmg += bonusCritDmg;
      inst.bonusArmor += bonusArmor;
      inst.bonusMagnet += bonusMagnet;

      // Immediate Max HP / Shield bump for Aegis Plating
      if (skillId === 'sk_armor' && player) {
        const hpAdd = Math.round(stepVal);
        player.maxHp += hpAdd;
        player.hp = Math.min(player.maxHp, player.hp + hpAdd);
        if (player.maxShield > 0) {
          const shAdd = Math.round(stepVal * 0.5);
          player.maxShield += shAdd;
          player.shield = Math.min(player.maxShield, player.shield + shAdd);
        }
      }
    },
  };
}

export function rollDraftCards({
  count = 3,
  runLevel = 1,
  totalLuck = 0,
  highTier = false,
  runWeapons = [],
  runSkills = [],
  maxWeaponSlots = 2,
  maxSkillSlots = 2,
  banished = new Set(),
}) {
  const candidates = [];

  const equippedWIds = new Set(runWeapons.map((w) => w.id));
  const equippedSIds = new Set(runSkills.map((s) => s.id));

  const picked = [];

  // Check for eligible Weapon + Skill Fusions (Weapon >= LV 5 + paired Skill equipped!)
  const eligibleFusions = runWeapons.filter((w) => {
    const fus = WEAPON_FUSIONS[w.id];
    return !w.fused && w.level >= 5 && fus && equippedSIds.has(fus.skillId);
  });
  if (eligibleFusions.length > 0) {
    const fTarget = eligibleFusions[Math.floor(Math.random() * eligibleFusions.length)];
    picked.push(generateFusionCard(fTarget));
  }

  // Existing weapons below LVL 99
  for (const w of runWeapons) {
    if (w.level < MAX_ITEM_LEVEL) {
      candidates.push({ kind: 'weapon', id: w.id, inst: w, weight: 14 });
    }
  }
  // New weapons if we have open weapon slots!
  if (runWeapons.length < maxWeaponSlots) {
    for (const def of WEAPON_CATALOG) {
      if (!equippedWIds.has(def.id) && !banished.has(`w:${def.id}`)) {
        candidates.push({ kind: 'weapon', id: def.id, inst: null, weight: 10 });
      }
    }
  }

  // Existing skills below LVL 99
  for (const s of runSkills) {
    if (s.level < MAX_ITEM_LEVEL) {
      candidates.push({ kind: 'skill', id: s.id, inst: s, weight: 14 });
    }
  }
  // New skills if we have open skill slots!
  if (runSkills.length < maxSkillSlots) {
    for (const def of SKILL_CATALOG) {
      if (!equippedSIds.has(def.id) && !banished.has(`s:${def.id}`)) {
        candidates.push({ kind: 'skill', id: def.id, inst: null, weight: 11 });
      }
    }
  }

  const pool = [...candidates];
  while (picked.length < count && pool.length > 0) {
    const total = pool.reduce((sum, c) => sum + c.weight, 0);
    let r = Math.random() * total;
    let idx = 0;
    for (let i = 0; i < pool.length; i++) {
      r -= pool[i].weight;
      if (r <= 0) {
        idx = i;
        break;
      }
    }
    const chosen = pool.splice(idx, 1)[0];
    const rarity = rollRarity(runLevel, totalLuck, highTier);
    const card =
      chosen.kind === 'weapon'
        ? generateWeaponCard(chosen.id, chosen.inst, rarity)
        : generateSkillCard(chosen.id, chosen.inst, rarity);
    picked.push(card);
  }
  return picked;
}

export function aggregateSkillBonuses(runSkills) {
  const get = (id) => runSkills.find((s) => s.id === id);
  const pwr = (id) => {
    const inst = get(id);
    return inst ? inst.power : 0;
  };

  const critInst = get('sk_crit');
  const armorInst = get('sk_armor');
  const wisInst = get('sk_wisdom');

  return {
    dmgMult: 1 + pwr('sk_power') * 0.07,
    rofMult: 1 + pwr('sk_haste') * 0.06,
    critBonus: pwr('sk_crit') * 0.035,
    critDmgBonus: (critInst ? critInst.bonusCritDmg : 0) + pwr('sk_crit') * 0.05,
    projBonus: Math.floor(pwr('sk_quantity') * 0.35),
    areaMult: 1 + pwr('sk_area') * 0.08,
    armorBonus: (armorInst ? armorInst.bonusArmor : 0) + pwr('sk_armor') * 0.012,
    hpRegenBonus: pwr('sk_siphon') * 0.9,
    hpOnKillBonus: pwr('sk_siphon') * 1.1,
    chipMult: 1 + pwr('sk_greed') * 0.09,
    xpMult: 1 + pwr('sk_wisdom') * 0.08,
    magnetMult: 1 + (wisInst ? wisInst.bonusMagnet : 0) + pwr('sk_wisdom') * 0.1,
    luckBonus: pwr('sk_luck') * 0.08,
  };
}
