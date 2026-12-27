// Stackable weapon mods + 6 Ultimate Weapon Evolutions

export const MOD_POOL = [
  {
    id: 'split_barrel',
    name: 'Split Barrel',
    icon: 'split_barrel',
    rarity: 'rare',
    weight: 10,
    desc: '+2 projectiles per shot in a fan spread. Stacks additively for massive bullet curtains.',
  },
  {
    id: 'ricochet',
    name: 'Ricochet Core',
    icon: 'ricochet',
    rarity: 'common',
    weight: 14,
    desc: 'Bullets bounce off screen edges (+2 bounces) and gain +25% damage per bounce.',
  },
  {
    id: 'chain_lightning',
    name: 'Arc Conduit',
    icon: 'chain_lightning',
    rarity: 'rare',
    weight: 10,
    desc: 'Hits arc chain lightning to 2 nearby enemies for 65% damage. Stacks add +2 arcs & range.',
  },
  {
    id: 'homing',
    name: 'Seeker Guidance',
    icon: 'homing',
    rarity: 'rare',
    weight: 10,
    desc: 'Projectiles curve aggressively toward nearby enemies. Stacks tighten turn radius.',
  },
  {
    id: 'piercer',
    name: 'Rail Piercer',
    icon: 'piercer',
    rarity: 'common',
    weight: 13,
    desc: 'Bullets pierce +2 enemies and gain +22% velocity.',
  },
  {
    id: 'cluster',
    name: 'Cluster Payload',
    icon: 'cluster',
    rarity: 'overclocked',
    weight: 7,
    desc: 'Eliminated enemies erupt into 5 shrapnel rounds that inherit Ricochet & Homing.',
  },
  {
    id: 'singularity',
    name: 'Singularity Rounds',
    icon: 'singularity',
    rarity: 'overclocked',
    weight: 6,
    desc: 'Every 6th shot fires a gravity well that pulls enemies inward and deals ticking void damage.',
  },
  {
    id: 'rapid_overclock',
    name: 'Rapid Overclock',
    icon: 'rapid_overclock',
    rarity: 'common',
    weight: 15,
    desc: '+32% fire rate and +10% projectile speed.',
  },
  {
    id: 'heavy_caliber',
    name: 'Heavy Caliber',
    icon: 'heavy_caliber',
    rarity: 'common',
    weight: 14,
    desc: '+48% bullet damage, larger impact radius, and heavier knockback.',
  },
  {
    id: 'crit_overdrive',
    name: 'Crit Overdrive',
    icon: 'crit_overdrive',
    rarity: 'common',
    weight: 13,
    desc: '+22% Critical Hit chance for 2.5× damage and shockwave sparks.',
  },
  {
    id: 'cryo_rounds',
    name: 'Cryo Rounds',
    icon: 'cryo_rounds',
    rarity: 'common',
    weight: 12,
    desc: 'Bullets chill enemies, slowing their movement by 42% for 2.5 seconds.',
  },
  {
    id: 'vampire',
    name: 'Vampire Siphon',
    icon: 'vampire',
    rarity: 'rare',
    weight: 9,
    desc: '+35 Max Hull HP immediately, +3 HP healed on every kill, and higher Repair Core drop rate.',
  },
  {
    id: 'nova_dash',
    name: 'Plasma Nova Dash',
    icon: 'nova_dash',
    rarity: 'rare',
    weight: 9,
    desc: 'Dashing unleashes a shockwave ring + 8 radial plasma bolts, and cuts dash cooldown by 22%.',
  },
  {
    id: 'orbitals',
    name: 'Orbital Drones',
    icon: 'orbitals',
    rarity: 'overclocked',
    weight: 7,
    desc: 'Deploys +2 autonomous drones that orbit your chassis and auto-fire at nearby threats.',
  },
  {
    id: 'burst_core',
    name: 'Hyper-Burst Core',
    icon: 'burst_core',
    rarity: 'overclocked',
    weight: 6,
    desc: 'Each trigger pull unleashes an extra rapid follow-up shot (+1 burst round per stack).',
  },
];

export const EVOLUTIONS = [
  {
    id: 'evo_stormbreaker',
    name: 'STORMBREAKER',
    icon: 'evo_stormbreaker',
    rarity: 'evolution',
    requires: ['chain_lightning', 'split_barrel'],
    desc: 'EVOLUTION: +3 chain lightning arcs, +100 arc range, and lightning strikes chain for 95% damage!',
  },
  {
    id: 'evo_pinball',
    name: 'PINBALL ANNIHILATOR',
    icon: 'evo_pinball',
    rarity: 'evolution',
    requires: ['ricochet', 'piercer'],
    desc: 'EVOLUTION: +4 screen bounces, +4 pierce, and bounced shots gain +45% damage per bounce!',
  },
  {
    id: 'evo_horizon',
    name: 'EVENT HORIZON',
    icon: 'evo_horizon',
    rarity: 'evolution',
    requires: ['singularity', 'cluster'],
    desc: 'EVOLUTION: Singularities grow 50% larger, fire twice as often, and erupt into 10 shrapnel rounds on collapse!',
  },
  {
    id: 'evo_cryohive',
    name: 'CRYO-SWARM HIVE',
    icon: 'evo_cryohive',
    rarity: 'evolution',
    requires: ['homing', 'orbitals'],
    desc: 'EVOLUTION: +3 overclocked drones that fire rapid homing cryo-bolts at double speed!',
  },
  {
    id: 'evo_phantom',
    name: 'PHANTOM OVERDRIVE',
    icon: 'evo_phantom',
    rarity: 'evolution',
    requires: ['nova_dash', 'burst_core'],
    desc: 'EVOLUTION: Dashing blasts 18 piercing nova bolts and grants 2.5s of 2× Hyper-Fire Overdrive!',
  },
  {
    id: 'evo_bloodrail',
    name: 'BLOODTHIRST RAIL',
    icon: 'evo_bloodrail',
    rarity: 'evolution',
    requires: ['vampire', 'crit_overdrive'],
    desc: 'EVOLUTION: +25% Crit Chance, 3.2× Crit Damage, and every 5 crits restores +14 Hull HP!',
  },
];

export const MOD_BY_ID = Object.fromEntries([...MOD_POOL, ...EVOLUTIONS].map((m) => [m.id, m]));

export function getAvailableEvolutions(mods, evolutions) {
  return EVOLUTIONS.filter(
    (evo) => !evolutions.has(evo.id) && evo.requires.every((req) => (mods[req] || 0) > 0)
  );
}

export function rollModChoices(
  count = 3,
  level = 1,
  mods = {},
  evolutions = new Set(),
  highTierOnly = false,
  luckBonus = 0
) {
  const picked = [];

  // Guarantee an eligible Evolution if one is unlocked!
  const availEvos = getAvailableEvolutions(mods, evolutions);
  if (availEvos.length > 0) {
    const evo = availEvos[Math.floor(Math.random() * availEvos.length)];
    picked.push(evo);
  }

  const baseList = highTierOnly
    ? MOD_POOL.filter((m) => m.rarity === 'rare' || m.rarity === 'overclocked')
    : MOD_POOL;

  const pool = baseList.map((mod) => {
    let w = mod.weight;
    if (mod.rarity === 'overclocked') w = (w + Math.min(10, Math.floor(level * 0.9))) * (1 + luckBonus);
    if (mod.rarity === 'rare') w = (w + Math.min(6, Math.floor(level * 0.5))) * (1 + luckBonus * 0.6);
    return { mod, w };
  });

  while (picked.length < count && pool.length > 0) {
    const total = pool.reduce((sum, item) => sum + item.w, 0);
    let r = Math.random() * total;
    let idx = 0;
    for (let i = 0; i < pool.length; i++) {
      r -= pool[i].w;
      if (r <= 0) {
        idx = i;
        break;
      }
    }
    picked.push(pool[idx].mod);
    pool.splice(idx, 1);
  }
  return picked;
}

export function computeBuildStats(mods, evolutions, weaponStats, tech) {
  const get = (id) => mods[id] || 0;
  const hasEvo = (id) => evolutions.has(id);

  const fireRateMult = Math.pow(1.3, get('rapid_overclock')) * tech.fireRateMult;
  const baseSingularity = get('singularity') > 0 ? Math.max(3, 7 - get('singularity')) : 0;

  return {
    projectiles: weaponStats.projectiles + tech.baseProjectiles + get('split_barrel') * 2,
    spreadBase: weaponStats.spread,
    soundStyle: weaponStats.soundStyle,
    bounces: tech.baseBounces + get('ricochet') * 2 + (hasEvo('evo_pinball') ? 4 : 0),
    bounceDmgBonus: 0.25 * Math.min(3, get('ricochet')) + (hasEvo('evo_pinball') ? 0.2 : 0),
    chainCount: get('chain_lightning') * 2 + (hasEvo('evo_stormbreaker') ? 3 : 0),
    chainRange: 170 + get('chain_lightning') * 45 + (hasEvo('evo_stormbreaker') ? 100 : 0),
    chainDmgMult: hasEvo('evo_stormbreaker') ? 0.95 : 0.65,
    homingStrength: get('homing') * 4.8 + (hasEvo('evo_cryohive') ? 3.0 : 0),
    pierce: weaponStats.pierce + tech.basePierce + get('piercer') * 2 + (hasEvo('evo_pinball') ? 4 : 0),
    clusterShards: get('cluster') > 0 ? 4 + get('cluster') * 2 : 0,
    singularityEvery: hasEvo('evo_horizon')
      ? Math.max(2, Math.floor((baseSingularity || 4) / 2))
      : baseSingularity,
    singularityPower: get('singularity') + (hasEvo('evo_horizon') ? 2 : 0),
    evoHorizon: hasEvo('evo_horizon'),
    fireInterval: Math.max(0.036, weaponStats.fireInterval / fireRateMult),
    bulletSpeed:
      weaponStats.bulletSpeed *
      tech.bulletSpeedMult *
      (1 + get('piercer') * 0.22 + get('rapid_overclock') * 0.1),
    damage: weaponStats.damage * tech.damageMult * (1 + get('heavy_caliber') * 0.48),
    bossDamageMult: tech.bossDamageMult,
    executeBonus: tech.executeBonus,
    critArcs: tech.critArcs,
    critSplash: tech.critSplash,
    corpseDetonate: tech.corpseDetonate,
    corpseBlastRadius: tech.corpseBlastRadius,
    corpseBlastPct: tech.corpseBlastPct,
    corpseChainMult: tech.corpseChainMult,
    bulletRadius: weaponStats.bulletRadius + get('heavy_caliber') * 1.5,
    knockback: weaponStats.knockback * tech.knockbackMult + get('heavy_caliber') * 85,
    critChance: Math.min(
      0.95,
      0.05 +
        weaponStats.critBonus +
        tech.critChanceBonus +
        get('crit_overdrive') * 0.22 +
        (hasEvo('evo_bloodrail') ? 0.25 : 0)
    ),
    critMult: (hasEvo('evo_bloodrail') ? 3.2 : 2.5) + tech.critMultBonus,
    evoBloodrail: hasEvo('evo_bloodrail'),
    cryoStacks: get('cryo_rounds') + (hasEvo('evo_cryohive') ? 1 : 0),
    vampireStacks: get('vampire'),
    hpOnKill: tech.hpOnKill + get('vampire') * 3,
    hpRegen: tech.hpRegen,
    healMult: tech.healMult,
    armorReduction: tech.armorReduction,
    flatBlock: tech.flatBlock,
    thornsDmg: tech.thornsDmg,
    invulnBonus: tech.invulnBonus,
    dodgeChance: tech.dodgeChance,
    maxShield: tech.maxShield,
    shieldRegenRate: tech.shieldRegenRate,
    shieldDelay: tech.shieldDelay,
    shieldBreakNova: tech.shieldBreakNova,
    dashWakeDmg: tech.dashWakeDmg,
    secondWind: tech.secondWind,
    novaDashStacks: get('nova_dash'),
    evoPhantom: hasEvo('evo_phantom'),
    dashCooldown: Math.max(0.38, 1.35 * tech.dashCdMult * Math.pow(0.78, get('nova_dash'))),
    orbitalCount: tech.starterDrones + get('orbitals') * 2 + (hasEvo('evo_cryohive') ? 3 : 0),
    orbitalFireInterval: (hasEvo('evo_cryohive') ? 0.24 : 0.48) / (tech.droneSpeedMult || 1),
    burstCount: 1 + get('burst_core'),
    moveSpeed: 320 * weaponStats.moveBonus * tech.speedMult,
    magnetRadius: 195 * tech.magnetMult,
    xpMult: tech.xpMult,
    chipMult: tech.chipMult,
    goldenChance: tech.goldenChance,
    goldenMult: tech.goldenMult,
    eventRateMult: tech.eventRateMult,
    shrineSpeedMult: tech.shrineSpeedMult,
    crateBonusMult: tech.crateBonusMult,
    shrineBonusChips: tech.shrineBonusChips,
    nukeDropMult: tech.nukeDropMult,
    bossChipMult: tech.bossChipMult,
    comboChipBonus: tech.comboChipBonus,
    passiveChipsPerSec: tech.passiveChipsPerSec,
    bonusBossCores: tech.bonusBossCores,
    eliteCoreChance: tech.eliteCoreChance,
    luckBonus: tech.luckBonus,
    draftChoices: tech.draftChoices,
    startFreeMods: tech.startFreeMods,
    vaultPicks: tech.vaultPicks,
    rerollsPerRun: tech.rerollsPerRun,
    activeOverclock: tech.activeOverclock,
    ocChargeRate: tech.ocChargeRate,
    ocDuration: tech.ocDuration,
    ocNovaDmg: tech.ocNovaDmg,
    ocStormBolts: tech.ocStormBolts,
    ocChrono: tech.ocChrono,
    minesEnabled: tech.minesEnabled,
    mineInterval: tech.mineInterval,
    mineDmgMult: tech.mineDmgMult,
    mineCluster: tech.mineCluster,
    turretsEnabled: tech.turretsEnabled,
    turretDpsMult: tech.turretDpsMult,
    maxTurrets: tech.maxTurrets,
    turretChain: tech.turretChain,
  };
}
