// 105+ Node Main Branching Tech Tree + 20-Node Prestige Matrix + Fog-of-War Pan/Zoom Graph
import { iconSvg } from './icons.js';

export const BRANCH_COLORS = {
  core: '#eaf6ff',
  offense: '#3cf2ff',
  defense: '#4eff8f',
  economy: '#ffb830',
  overclock: '#ff2e97',
  prestige: '#b86bff',
};

// Helper to keep node definitions super crisp & readable
function n(id, branch, name, shortName, icon, x, y, maxRank, currency, baseCost, costMult, parents, desc, effect, opts = {}) {
  return { id, branch, name, shortName, icon, x, y, maxRank, currency, baseCost, costMult, parents, desc, effect, ...opts };
}

export const MAIN_TREE_NODES = [
  // ================= CENTER CORE =================
  n('nexus', 'core', 'CORE NEXUS', 'NEXUS', 'core', 0, 0, 1, 'chips', 0, 1, [],
    'Central neural bus. Unlocks the 4 primary hardware branches.', () => '+5% All Base Stats', { keystone: true }),

  // ================= NORTH: OFFENSE (27 NODES) =================
  // Stem
  n('off_dmg_1', 'offense', 'OVERLOAD CAPACITORS', 'DMG I', 'heavy_caliber', 0, -110, 5, 'chips', 15, 1.55, ['nexus'],
    'Boosts base weapon damage across all mounts.', (r) => `+${r * 10}% Base Dmg`),
  n('off_rof_1', 'offense', 'CYCLIC ACCELERATOR', 'ROF I', 'rapid_overclock', -120, -200, 5, 'chips', 25, 1.65, ['off_dmg_1'],
    'Increases weapon cyclic fire rate.', (r) => `+${r * 8}% Fire Rate`),
  n('off_crit_1', 'offense', 'OPTIC TARGETING', 'CRIT I', 'crit_overdrive', 120, -200, 5, 'chips', 25, 1.65, ['off_dmg_1'],
    'Raises baseline critical hit chance.', (r) => `+${r * 4}% Crit Chance`),
  n('off_dmg_2', 'offense', 'PLASMA AMPLIFIER', 'DMG II', 'core', 0, -290, 5, 'chips', 65, 1.7, ['off_rof_1', 'off_crit_1'],
    'Heavy multiplicative weapon damage boost.', (r) => `+${r * 15}% Weapon Dmg`),

  // North-West Sub-Branch: BALLISTICS & SCATTERGUN
  n('off_vel', 'offense', 'MAG-RAIL BARRELS', 'VEL I', 'rail', -240, -280, 4, 'chips', 45, 1.7, ['off_rof_1'],
    'Increases projectile velocity and knockback.', (r) => `+${r * 10}% Bullet Spd`),
  n('off_unlock_shotgun', 'offense', 'UNLOCK: SCATTERGUN', 'SHOTGUN', 'shotgun', -360, -350, 1, 'chips', 140, 1, ['off_vel'],
    'MILESTONE: Unlocks the 5-pellet Scattergun starter weapon in the Hangar!', (r) => (r ? 'UNLOCKED' : 'LOCKED'), { keystone: true }),
  n('off_kb', 'offense', 'KINETIC IMPACTORS', 'KNOCKBK', 'heavy_caliber', -250, -400, 4, 'chips', 85, 1.75, ['off_vel'],
    'Massive knockback & slightly larger bullet hitboxes.', (r) => `+${r * 22}% Knockback`),
  n('off_bounce_1', 'offense', 'VECTOR DEFLECTORS', 'BOUNCE', 'ricochet', -470, -430, 2, 'chips', 190, 2.2, ['off_unlock_shotgun'],
    'All shots permanently bounce off screen edges.', (r) => `+${r} Base Bounce`),
  n('off_rof_2', 'offense', 'HYPER-FEED SERVOS', 'ROF II', 'rapid_overclock', -350, -490, 5, 'chips', 160, 1.8, ['off_unlock_shotgun', 'off_kb'],
    'Pushes weapon fire rate even higher.', (r) => `+${r * 10}% Fire Rate`),
  n('off_multishot_1', 'offense', 'TWIN-LINKED ARRAY', 'MULTI I', 'split_barrel', -460, -560, 1, 'cores', 2, 2, ['off_bounce_1', 'off_rof_2'],
    'KEYSTONE: Permanently adds +1 projectile to every volley.', (r) => `+${r} Projectile`, { keystone: true }),
  n('off_dmg_3', 'offense', 'THERMAL OVERBORE', 'DMG III', 'heavy_caliber', -240, -560, 5, 'chips', 260, 1.85, ['off_rof_2'],
    'Superheats rounds for huge raw damage.', (r) => `+${r * 20}% Weapon Dmg`),
  n('off_multishot_2', 'offense', 'TRI-LINKED BATTERY', 'MULTI II', 'split_barrel', -360, -680, 1, 'cores', 4, 2, ['off_multishot_1', 'off_dmg_3'],
    'KEYSTONE: Adds another +1 permanent projectile to every volley!', (r) => `+${r} Projectile`, { keystone: true }),

  // North-East Sub-Branch: PRECISION & RAIL SNIPER
  n('off_crit_dmg', 'offense', 'LETHAL VECTORS', 'CRIT DMG', 'evo_bloodrail', 240, -280, 5, 'chips', 50, 1.75, ['off_crit_1'],
    'Boosts critical hit damage multiplier.', (r) => `+${(r * 0.25).toFixed(2)}× Crit Mult`),
  n('off_unlock_rail', 'offense', 'UNLOCK: RAIL SNIPER', 'RAILGUN', 'rail', 360, -350, 1, 'chips', 180, 1, ['off_crit_dmg'],
    'MILESTONE: Unlocks the hyper-velocity piercing Rail Sniper in the Hangar!', (r) => (r ? 'UNLOCKED' : 'LOCKED'), { keystone: true }),
  n('off_boss_1', 'offense', 'TITAN BREAKER', 'BOSS I', 'boss_core', 250, -400, 4, 'chips', 110, 1.8, ['off_crit_dmg'],
    'Deal bonus damage to Bosses and Mini-Boss Elites.', (r) => `+${r * 16}% Boss/Elite`),
  n('off_pierce_1', 'offense', 'TUNGSTEN CORES', 'PIERCE I', 'piercer', 470, -430, 2, 'cores', 1, 2.5, ['off_unlock_rail'],
    'KEYSTONE: All shots permanently pierce through enemies.', (r) => `+${r} Base Pierce`, { keystone: true }),
  n('off_crit_2', 'offense', 'NEURAL AIMBOT', 'CRIT II', 'homing', 350, -490, 5, 'chips', 175, 1.8, ['off_unlock_rail', 'off_boss_1'],
    'Further amplifies critical strike probability.', (r) => `+${r * 5}% Crit Chance`),
  n('off_exec', 'offense', 'EXECUTION PROTOCOL', 'EXECUTE', 'evo_bloodrail', 460, -560, 4, 'chips', 280, 1.9, ['off_pierce_1', 'off_crit_2'],
    'Deal heavy bonus damage to enemies below 40% HP.', (r) => `+${r * 20}% Execute Dmg`),
  n('off_boss_2', 'offense', 'GODSLAYER CALIBRATION', 'BOSS II', 'boss_core', 240, -560, 4, 'chips', 300, 1.9, ['off_crit_2', 'off_boss_1'],
    'Massive damage multiplier vs Bosses & Elites.', (r) => `+${r * 24}% Boss/Elite`),
  n('off_pierce_2', 'offense', 'PHASE-PENETRATOR', 'PIERCE II', 'piercer', 360, -680, 2, 'cores', 3, 2.2, ['off_exec', 'off_boss_2'],
    'KEYSTONE: +2 more base pierce and +20% bullet velocity.', (r) => `+${r * 2} Pierce`, { keystone: true }),

  // North-Center Sub-Branch: CORPSE DETONATION & CHAIN EXPLOSIONS
  n('off_det_unlock', 'offense', 'CORPSE DETONATION', 'DETONATE', 'cluster', 0, -410, 1, 'chips', 115, 1, ['off_dmg_2'],
    'MECHANIC UNLOCK: Eliminated enemies explode in an AoE plasma blast!', (r) => (r ? '15% Enemy HP AoE' : 'LOCKED'), { keystone: true }),
  n('off_det_rad', 'offense', 'VOLATILE SHRAPNEL', 'BLAST R', 'cluster', -110, -500, 4, 'chips', 130, 1.8, ['off_det_unlock'],
    'Expands Corpse Detonation blast radius.', (r) => `+${r * 18}px Blast Rad`),
  n('off_det_dmg', 'offense', 'PLASMA CORES', 'BLAST %', 'heavy_caliber', 110, -500, 5, 'chips', 140, 1.8, ['off_det_unlock'],
    'Increases Corpse Detonation damage (% of enemy Max HP).', (r) => `+${r * 7}% Max HP Dmg`),
  n('off_det_chain', 'offense', 'CHAIN REACTION', 'CHAIN', 'evo_stormbreaker', 0, -600, 3, 'cores', 2, 2.2, ['off_det_rad', 'off_det_dmg'],
    'KEYSTONE: Corpse Detonations trigger secondary chain explosions at boosted power!', (r) => `×${(1 + r * 0.35).toFixed(2)} Chain Blast`, { keystone: true }),
  n('off_chain_arc', 'offense', 'ARC OVERLOAD', 'ARC AMP', 'chain_lightning', -110, -700, 4, 'chips', 380, 1.9, ['off_det_chain', 'off_dmg_3'],
    'Adds +1 permanent chain lightning arc on crits.', (r) => `+${r} Crit Arc`),
  n('off_crit_burst', 'offense', 'SUPERNOVA CRITS', 'CRIT AOE', 'crit_overdrive', 110, -700, 4, 'chips', 380, 1.9, ['off_det_chain', 'off_boss_2'],
    'Critical hits trigger a mini shockwave splash.', (r) => `${r * 25}% Crit Splash`),
  n('off_apex', 'offense', 'APEX ANNIHILATION', 'APEX', 'evo_stormbreaker', 0, -810, 3, 'cores', 5, 2.2, ['off_chain_arc', 'off_crit_burst', 'off_multishot_2', 'off_pierce_2'],
    'APEX KEYSTONE: Exponentially multiplies total weapon output.', (r) => `×${(1 + r * 0.5).toFixed(2)} Total Dmg`, { keystone: true }),

  // ================= SOUTH: DEFENSE (26 NODES) =================
  // Stem
  n('def_hp_1', 'defense', 'COMPOSITE PLATING', 'HULL I', 'hull', 0, 110, 5, 'chips', 15, 1.55, ['nexus'],
    'Reinforces chassis structure with extra Max Hull HP.', (r) => `+${r * 25} Max HP`),
  n('def_armor_1', 'defense', 'REACTIVE ARMOR', 'ARMOR I', 'shield', -120, 200, 5, 'chips', 25, 1.65, ['def_hp_1'],
    'Reduces all incoming enemy damage.', (r) => `-${r * 5}% Dmg Taken`),
  n('def_regen_1', 'defense', 'NANO-REPAIR BOTS', 'REGEN I', 'vampire', 120, 200, 5, 'chips', 25, 1.65, ['def_hp_1'],
    'Continuously repairs Hull HP every second.', (r) => `+${(r * 1.2).toFixed(1)} HP/s`),
  n('def_hp_2', 'defense', 'TITANIUM BULKHEAD', 'HULL II', 'hull', 0, 290, 5, 'chips', 70, 1.7, ['def_armor_1', 'def_regen_1'],
    'Major structural Hull HP expansion.', (r) => `+${r * 55} Max HP`),

  // South-West Sub-Branch: FORTRESS & FLAT MITIGATION
  n('def_block', 'defense', 'ABLATIVE PLATES', 'FLAT BLK', 'armory', -240, 280, 5, 'chips', 55, 1.75, ['def_armor_1'],
    'Subtracts flat damage from every hit after armor.', (r) => `-${r * 2} Flat Dmg`),
  n('def_hp_3', 'defense', 'DREADNOUGHT FRAME', 'HULL III', 'hull', -360, 360, 5, 'chips', 150, 1.8, ['def_block'],
    'Massive Max Hull HP boost for late-game swarms.', (r) => `+${r * 95} Max HP`),
  n('def_armor_2', 'defense', 'CARBON-MESH WEAVE', 'ARMOR II', 'shield', -240, 410, 5, 'chips', 130, 1.8, ['def_block'],
    'Further reduces all incoming damage.', (r) => `-${r * 5}% Dmg Taken`),
  n('def_thorns', 'defense', 'SHOCK HULL', 'THORNS', 'chain_lightning', -460, 450, 4, 'chips', 210, 1.85, ['def_hp_3'],
    'Taking damage unleashes a shockwave that blasts nearby attackers.', (r) => `${r * 65} Thorn Dmg`),
  n('def_invuln', 'defense', 'PHASE BUFFER', 'I-FRAME', 'nova_dash', -340, 510, 4, 'chips', 190, 1.85, ['def_hp_3', 'def_armor_2'],
    'Extends brief invulnerability window after taking a hit.', (r) => `+${(r * 0.12).toFixed(2)}s I-Frame`),
  n('def_fortress', 'defense', 'BASTION CORE', 'BASTION', 'armory', -240, 600, 3, 'cores', 2, 2.2, ['def_invuln', 'def_armor_2'],
    'KEYSTONE: +25% Total Max HP multiplier per rank.', (r) => `×${(1 + r * 0.25).toFixed(2)} Max HP`, { keystone: true }),

  // South-Center Sub-Branch: AEGIS ENERGY SHIELD
  n('def_shield_unlock', 'defense', 'AEGIS ENERGY SHIELD', 'SHIELD I', 'shield', 0, 410, 1, 'chips', 95, 1, ['def_hp_2'],
    'MECHANIC UNLOCK: Installs a rechargeable Energy Shield over your Hull HP!', (r) => (r ? '+50 Base Shield' : 'LOCKED'), { keystone: true }),
  n('def_shield_cap', 'defense', 'SHIELD CAPACITORS', 'SHD CAP', 'armory', -110, 510, 5, 'chips', 125, 1.8, ['def_shield_unlock'],
    'Expands maximum Energy Shield capacity.', (r) => `+${r * 40} Max Shield`),
  n('def_shield_rate', 'defense', 'FAST-CHARGE COILS', 'SHD REGN', 'chain_lightning', 110, 510, 5, 'chips', 125, 1.8, ['def_shield_unlock'],
    'Boosts shield recharge speed & cuts recharge delay.', (r) => `+${r * 25}% Shd Regen`),
  n('def_shield_nova', 'defense', 'AEGIS DISCHARGE', 'SHD NOVA', 'nova_dash', 0, 610, 3, 'cores', 2, 2.2, ['def_shield_cap', 'def_shield_rate'],
    'KEYSTONE: When your Shield breaks, unleash an EMP ring that pushes & blasts enemies!', (r) => `${r * 120} Break Nova`, { keystone: true }),
  n('def_shield_cap2', 'defense', 'PRISM BARRIER', 'SHD II', 'shield', -110, 710, 5, 'chips', 320, 1.9, ['def_shield_nova', 'def_fortress'],
    'Huge Energy Shield capacity expansion.', (r) => `+${r * 80} Max Shield`),

  // South-East Sub-Branch: SIPHON, MOBILITY & DASH
  n('def_speed_1', 'defense', 'ION THRUSTERS', 'SPEED I', 'thrusters', 240, 280, 5, 'chips', 45, 1.7, ['def_regen_1'],
    'Increases starfighter flight speed.', (r) => `+${r * 6}% Speed`),
  n('def_leech_1', 'defense', 'SIPHON MATRIX', 'LEECH I', 'vampire', 240, 410, 5, 'chips', 110, 1.8, ['def_speed_1'],
    'Restores Hull HP on every enemy elimination.', (r) => `+${(r * 1.1).toFixed(1)} HP/Kill`),
  n('def_dash_1', 'defense', 'THRUSTER CAPACITOR', 'DASH CD', 'thrusters', 360, 360, 5, 'chips', 95, 1.8, ['def_speed_1'],
    'Reduces Dash cooldown.', (r) => `-${r * 8}% Dash CD`),
  n('def_heal_boost', 'defense', 'REPAIR EFFICIENCY', 'HEAL+', 'vampire', 340, 510, 4, 'chips', 180, 1.85, ['def_leech_1', 'def_dash_1'],
    'Boosts HP restored from Repair Cores and Regen.', (r) => `+${r * 20}% Healing`),
  n('def_dash_shock', 'defense', 'AFTERSHOCK THRUST', 'DASH AOE', 'nova_dash', 460, 450, 4, 'chips', 210, 1.85, ['def_dash_1'],
    'Dashing leaves a damaging plasma wake.', (r) => `${r * 45} Wake Dmg`),
  n('def_regen_2', 'defense', 'AUTONOMOUS NANO-HIVE', 'REGEN II', 'vampire', 240, 600, 5, 'chips', 260, 1.9, ['def_heal_boost', 'def_leech_1'],
    'Rapid continuous Hull HP regeneration.', (r) => `+${(r * 2.5).toFixed(1)} HP/s`),
  n('def_speed_2', 'defense', 'VECTOR OVERDRIVE', 'SPEED II', 'thrusters', 360, 620, 4, 'chips', 290, 1.9, ['def_dash_shock', 'def_heal_boost'],
    'Elite flight speed & dash distance.', (r) => `+${r * 7}% Speed`),
  n('def_leech_2', 'defense', 'CRIMSON HARVEST', 'LEECH II', 'vampire', 110, 710, 4, 'chips', 340, 1.9, ['def_shield_nova', 'def_regen_2'],
    'Stronger HP leech on kill + shield siphon.', (r) => `+${(r * 1.8).toFixed(1)} HP/Kill`),
  n('def_second_wind', 'defense', 'PHOENIX PROTOCOL', 'PHOENIX', 'nova_dash', 0, 820, 1, 'cores', 3, 2, ['def_shield_cap2', 'def_leech_2', 'def_speed_2'],
    'APEX KEYSTONE: Once per run, cheat death at 65% HP with a screen-clearing EMP blast!', (r) => (r ? '1 Revive / Run' : 'LOCKED'), { keystone: true }),
  n('def_immortal', 'defense', 'AEGIS OVERLOAD', 'SHD MAX', 'armory', -240, 740, 3, 'cores', 3, 2.2, ['def_fortress', 'def_shield_cap2'],
    'KEYSTONE: +35% Total Max Shield multiplier.', (r) => `×${(1 + r * 0.35).toFixed(2)} Shield`, { keystone: true }),
  n('def_evasion', 'defense', 'GLITCH EVASION', 'DODGE', 'evo_phantom', 240, 740, 4, 'chips', 380, 1.95, ['def_regen_2', 'def_speed_2'],
    'Chance to phase-dodge an incoming hit completely.', (r) => `${r * 5}% Dodge`),

  // ================= EAST: ECONOMY (26 NODES) =================
  // Stem
  n('eco_chips_1', 'economy', 'CHIP HARVESTER', 'CHIPS I', 'greed', 120, 0, 5, 'chips', 18, 1.6, ['nexus'],
    'Increases Data Chips earned from all sources.', (r) => `+${r * 16}% Chips`),
  n('eco_xp_1', 'economy', 'NEURAL SIPHON', 'XP I', 'xp_boost', 220, -110, 5, 'chips', 25, 1.65, ['eco_chips_1'],
    'Boosts XP gained from orbs for faster in-run levels.', (r) => `+${r * 12}% XP Gain`),
  n('eco_magnet_1', 'economy', 'MAGNET ARRAY', 'MAGNET I', 'magnet', 220, 110, 5, 'chips', 22, 1.65, ['eco_chips_1'],
    'Expands XP orb vacuum range.', (r) => `+${r * 22}% Vacuum`),
  n('eco_chips_2', 'economy', 'DATA OVERFLOW', 'CHIPS II', 'greed', 330, 0, 5, 'chips', 85, 1.75, ['eco_xp_1', 'eco_magnet_1'],
    'Multiplicative Data Chip amplifier.', (r) => `+${r * 24}% Chips`),

  // East-North Sub-Branch: GOLDEN JACKPOTS & BOUNTIES
  n('eco_golden_unlock', 'economy', 'GOLDEN TARGETS', 'GOLDEN', 'chip', 340, -210, 1, 'chips', 110, 1, ['eco_xp_1'],
    'MECHANIC UNLOCK: Enemies can spawn GOLDEN, dropping 8× Data Chips!', (r) => (r ? '4% Golden Spawn' : 'LOCKED'), { keystone: true }),
  n('eco_golden_rate', 'economy', 'MIDAS SCANNER', 'GOLD %', 'chip', 460, -290, 4, 'chips', 140, 1.85, ['eco_golden_unlock'],
    'Increases Golden Jackpot enemy spawn rate.', (r) => `+${r * 2.5}% Gold Rate`),
  n('eco_golden_mult', 'economy', 'JACKPOT PAYLOAD', 'GOLD ×', 'greed', 460, -170, 4, 'chips', 170, 1.85, ['eco_golden_unlock', 'eco_chips_2'],
    'Multiplies Data Chips dropped by Golden enemies.', (r) => `+${r * 3}× Gold Chips`),
  n('eco_xp_2', 'economy', 'SYNAPSE BOOST', 'XP II', 'xp_boost', 580, -250, 5, 'chips', 230, 1.9, ['eco_golden_rate', 'eco_golden_mult'],
    'Heavy XP multiplier for rapid mid-run scaling.', (r) => `+${r * 18}% XP Gain`),
  n('eco_unlock_oc_diff', 'economy', 'UNLOCK: OVERCLOCKED', 'DIFF: OC', 'alert', 580, -130, 1, 'cores', 1, 1, ['eco_golden_mult'],
    'MILESTONE: Unlocks OVERCLOCKED difficulty (tougher swarms, 1.75× Chips)!', (r) => (r ? 'UNLOCKED' : 'LOCKED'), { keystone: true }),
  n('eco_unlock_nm_diff', 'economy', 'UNLOCK: NIGHTMARE', 'DIFF: NM', 'boss_core', 710, -190, 1, 'cores', 3, 1, ['eco_unlock_oc_diff', 'eco_xp_2'],
    'MILESTONE: Unlocks NIGHTMARE difficulty (brutal bosses, 2.75× Chips)!', (r) => (r ? 'UNLOCKED' : 'LOCKED'), { keystone: true }),
  n('eco_combo_chip', 'economy', 'STREAK DIVIDENDS', 'COMBO $', 'greed', 710, -60, 4, 'chips', 340, 1.9, ['eco_unlock_oc_diff'],
    'High kill combos boost Data Chip drops.', (r) => `+${r * 12}% Combo $`),

  // East-Center Sub-Branch: PASSIVE MINING & CORES
  n('eco_drip_1', 'economy', 'PASSIVE MINER', 'MINER I', 'chip', 460, 0, 5, 'chips', 120, 1.8, ['eco_chips_2'],
    'Passively generates Data Chips every second in combat.', (r) => `+${r * 1.5} Chips/s`),
  n('eco_core_1', 'economy', 'CORE EXTRACTOR', 'CORES I', 'boss_core', 580, 0, 2, 'cores', 2, 2.5, ['eco_drip_1'],
    'KEYSTONE: Bosses drop extra Boss Cores on defeat!', (r) => `+${r} Boss Core`, { keystone: true }),
  n('eco_elite_core', 'economy', 'ELITE SALVAGE', 'ELT CORE', 'boss_core', 580, 110, 4, 'chips', 240, 1.9, ['eco_drip_1'],
    'Raises chance for Mini-Boss Elites to drop a Boss Core.', (r) => `+${r * 12}% Core Drop`),
  n('eco_drip_2', 'economy', 'QUANTUM FARM', 'MINER II', 'greed', 710, 60, 5, 'chips', 390, 1.95, ['eco_core_1', 'eco_elite_core'],
    'High-yield passive Data Chip generation.', (r) => `+${r * 4} Chips/s`),
  n('eco_chips_3', 'economy', 'EXPONENTIAL LEDGER', 'CHIPS III', 'greed', 830, 0, 4, 'cores', 3, 2.2, ['eco_combo_chip', 'eco_drip_2', 'eco_unlock_nm_diff'],
    'APEX KEYSTONE: Huge global Data Chip multiplier!', (r) => `×${(1 + r * 0.45).toFixed(2)} Chips`, { keystone: true }),

  // East-South Sub-Branch: WORLD EVENTS, CRATES & SHRINES
  n('eco_crates_1', 'economy', 'SUPPLY BEACON', 'CRATES I', 'cluster', 340, 210, 4, 'chips', 75, 1.8, ['eco_magnet_1'],
    'Supply Crates, Item Chests & Hack Shrines spawn more frequently.', (r) => `+${r * 22}% Chests/Events`),
  n('eco_chest_disc', 'economy', 'BLACK-MARKET KEY', 'CHEST -$', 'chip', 220, 230, 4, 'chips', 65, 1.85, ['eco_magnet_1'],
    'Reduces the run-Chip cost of opening Item Chests on the map.', (r) => `-${r * 10}% Chest Cost`),
  n('eco_magnet_2', 'economy', 'GRAV-WELL VACUUM', 'MAGNET II', 'magnet', 460, 170, 5, 'chips', 145, 1.8, ['eco_crates_1', 'eco_chips_2'],
    'Massive XP orb pull radius.', (r) => `+${r * 30}% Vacuum`),
  n('eco_shrine_spd', 'economy', 'FAST DECRYPTION', 'HACK SPD', 'xp_boost', 460, 290, 4, 'chips', 160, 1.85, ['eco_crates_1'],
    'Hack Shrines complete faster when standing inside.', (r) => `+${r * 18}% Hack Spd`),
  n('eco_crate_loot', 'economy', 'CARGO JACKPOT', 'CRATE $', 'chip', 580, 230, 4, 'chips', 250, 1.9, ['eco_magnet_2', 'eco_shrine_spd'],
    'Supply Crates grant extra Chips & higher Magnet/Nuke odds.', (r) => `+${r * 35}% Crate $`),
  n('eco_shrine_pay', 'economy', 'SHRINE OVERFLOW', 'SHRINE $', 'greed', 710, 210, 4, 'chips', 330, 1.9, ['eco_crate_loot', 'eco_elite_core'],
    'Completing a Hack Shrine grants massive bonus Chips.', (r) => `+${r * 45} Shrine $`),
  n('eco_nuke_drop', 'economy', 'EMP SALVAGE', 'NUKE %', 'nova_dash', 580, 340, 3, 'chips', 280, 1.95, ['eco_shrine_spd'],
    'Increases random EMP Nuke & XP Magnet drops from enemies.', (r) => `+${r * 40}% Drop Rate`),
  n('eco_boss_chip', 'economy', 'TYCOON BOUNTY', 'BOSS $', 'chip', 710, 320, 4, 'chips', 360, 1.95, ['eco_shrine_pay', 'eco_nuke_drop'],
    'Bosses explode into massive Data Chip payouts.', (r) => `+${r * 50}% Boss $`),
  n('eco_core_2', 'economy', 'SINGULARITY REFINERY', 'CORES II', 'boss_core', 830, 150, 2, 'cores', 4, 2.3, ['eco_drip_2', 'eco_shrine_pay'],
    'KEYSTONE: Bosses drop +2 additional Boss Cores!', (r) => `+${r * 2} Boss Cores`, { keystone: true }),
  n('eco_xp_3', 'economy', 'OMNI-SIPHON', 'XP III', 'xp_boost', 830, -140, 4, 'chips', 480, 2.0, ['eco_unlock_nm_diff', 'eco_combo_chip'],
    'Accelerates in-run leveling into overdrive.', (r) => `+${r * 25}% XP Gain`),
  n('eco_magnet_3', 'economy', 'GLOBAL ATTRACTOR', 'MAG MAX', 'magnet', 830, 280, 3, 'chips', 460, 2.0, ['eco_boss_chip'],
    'Enormous screen-wide XP pull.', (r) => `+${r * 45}% Vacuum`),

  // ================= WEST: OVERCLOCK & DEPLOYABLES (26 NODES) =================
  // Stem
  n('oc_reroll_1', 'overclock', 'MOD REROLL BUFFER', 'REROLL I', 'reroll', -120, 0, 3, 'chips', 25, 1.8, ['nexus'],
    'Grants in-run Reroll charges during Mod Drafts.', (r) => `+${r} Rerolls`),
  n('oc_luck_1', 'overclock', 'OVERCLOCKED ODDS', 'LUCK I', 'crit_overdrive', -220, -110, 5, 'chips', 35, 1.7, ['oc_reroll_1'],
    'Increases chance of rolling Rare & Overclocked mods.', (r) => `+${r * 16}% Rare Odds`),
  n('oc_dash_1', 'overclock', 'PHASE CAPACITOR', 'PHASE I', 'nova_dash', -220, 110, 4, 'chips', 35, 1.7, ['oc_reroll_1'],
    'Cuts Dash cooldown and boosts Dash responsiveness.', (r) => `-${r * 8}% Dash CD`),
  n('oc_active_unlock', 'overclock', 'ACTIVE OVERCLOCK [Q]', 'OVERCLK', 'evo_phantom', -330, 0, 1, 'chips', 120, 1, ['oc_luck_1', 'oc_dash_1'],
    'MECHANIC UNLOCK: Kill enemies to charge OVERCLOCK, then press [Q] or [RIGHT-CLICK] for Bullet-Time + 2.5× Hyper-Fire!', (r) => (r ? 'ACTIVE [Q/RMB]' : 'LOCKED'), { keystone: true }),

  // West-North Sub-Branch: HARDWARE DRAFTS, WEAPON/SKILL SLOTS & PLASMA SMG
  n('oc_wpn_slot', 'overclock', 'WEAPON BAY EXPANSION', 'WPN SLOT', 'slot_add', -220, -240, 3, 'chips', 95, 2.4, ['oc_luck_1'],
    'KEYSTONE: Adds +1 active Weapon Slot per rank (Start 2 -> Max 5)!', (r) => `${2 + r} Weapon Slots`, { keystone: true }),
  n('oc_skl_slot', 'overclock', 'TOME BUS EXPANSION', 'SKL SLOT', 'slot_add', -220, 240, 3, 'chips', 95, 2.4, ['oc_dash_1'],
    'KEYSTONE: Adds +1 active Skill/Tome Slot per rank (Start 2 -> Max 5)!', (r) => `${2 + r} Skill Slots`, { keystone: true }),
  n('oc_banish', 'overclock', 'BANISH PROTOCOL', 'BANISH', 'banish', -120, -140, 3, 'chips', 65, 1.9, ['oc_reroll_1'],
    'Grants in-run Banish charges to remove unwanted Weapons/Skills from drafts.', (r) => `+${r} Banishes`),
  n('oc_unlock_smg', 'overclock', 'UNLOCK: PLASMA SMG', 'PLSM SMG', 'smg', -340, -210, 1, 'chips', 150, 1, ['oc_luck_1'],
    'MILESTONE: Unlocks the rapid-fire Plasma SMG starter weapon in the Hangar!', (r) => (r ? 'UNLOCKED' : 'LOCKED'), { keystone: true }),
  n('oc_four_cards', 'overclock', 'QUAD-BUS DRAFT', '4 CARDS', 'burst_core', -460, -290, 1, 'cores', 1, 1, ['oc_unlock_smg'],
    'KEYSTONE: Choose from 4 Mod Cards instead of 3 on every level-up!', (r) => (r ? '4 Draft Cards' : 'LOCKED'), { keystone: true }),
  n('oc_start_mod_1', 'overclock', 'PRE-LOADED MODULE', 'START I', 'orbitals', -460, -170, 1, 'cores', 2, 2, ['oc_unlock_smg', 'oc_active_unlock'],
    'KEYSTONE: Begin every sortie with 1 free Mod Draft immediately!', (r) => `+${r} Start Mod`, { keystone: true }),
  n('oc_reroll_2', 'overclock', 'DEEP CACHE BUFFER', 'REROLL II', 'reroll', -580, -250, 4, 'chips', 210, 1.85, ['oc_four_cards', 'oc_start_mod_1'],
    'Adds more in-run Mod Draft Rerolls.', (r) => `+${r} Rerolls`),
  n('oc_vault_plus', 'overclock', 'VAULT OVERFLOW', 'VAULT +', 'boss_core', -580, -130, 1, 'cores', 3, 1, ['oc_start_mod_1'],
    'KEYSTONE: Boss Vault Chests award 3 High-Tier Mod Drafts instead of 2!', (r) => (r ? '3 Vault Picks' : 'LOCKED'), { keystone: true }),
  n('oc_luck_2', 'overclock', 'MYTHIC CALIBRATION', 'LUCK II', 'evo_pinball', -710, -200, 4, 'chips', 340, 1.9, ['oc_reroll_2', 'oc_vault_plus'],
    'Dramatically raises Overclocked mod drop weight.', (r) => `+${r * 25}% OC Odds`),
  n('oc_start_mod_2', 'overclock', 'DUAL PRE-LOAD', 'START II', 'orbitals', -710, -80, 1, 'cores', 4, 2, ['oc_vault_plus'],
    'KEYSTONE: Start every sortie with ANOTHER free Mod Draft!', (r) => `+${r} Start Mod`, { keystone: true }),

  // West-Center Sub-Branch: ACTIVE OVERCLOCK ABILITY UPGRADES
  n('oc_charge', 'overclock', 'KINETIC SIPHON', 'OC CHRG', 'rapid_overclock', -460, 0, 5, 'chips', 130, 1.8, ['oc_active_unlock'],
    'Kills charge your Active Overclock meter faster.', (r) => `+${r * 20}% Charge`),
  n('oc_dur', 'overclock', 'TIME DILATION COIL', 'OC DUR', 'singularity', -580, 0, 5, 'chips', 175, 1.85, ['oc_charge'],
    'Extends Active Overclock bullet-time duration.', (r) => `+${(r * 0.9).toFixed(1)}s Duration`),
  n('oc_nova', 'overclock', 'SURGE SHOCKWAVE', 'OC NOVA', 'nova_dash', -580, 100, 4, 'chips', 220, 1.85, ['oc_charge'],
    'Activating Overclock blasts a massive shockwave ring around you.', (r) => `${r * 140} Surge Dmg`),
  n('oc_storm', 'overclock', 'OVERCLOCK STORM', 'OC STORM', 'evo_stormbreaker', -710, 40, 3, 'cores', 2, 2.2, ['oc_dur', 'oc_nova'],
    'KEYSTONE: While Overclock is active, lightning bolts constantly strike nearby enemies!', (r) => `${r * 3} Bolts/sec`, { keystone: true }),
  n('oc_apex', 'overclock', 'CHRONO SINGULARITY', 'CHRONO', 'evo_horizon', -830, 0, 2, 'cores', 4, 2.4, ['oc_storm', 'oc_start_mod_2', 'oc_luck_2'],
    'APEX KEYSTONE: Overclock slows enemies to 20% speed & triples weapon fire rate!', (r) => (r ? '3× RoF • 80% Slow' : 'LOCKED'), { keystone: true }),

  // West-South Sub-Branch: PROXIMITY MINES, SHOCK TURRETS & DRONES
  n('oc_mines_unlock', 'overclock', 'PROXIMITY MINES', 'MINES', 'cluster', -340, 210, 1, 'chips', 105, 1, ['oc_dash_1'],
    'MECHANIC UNLOCK: Periodically drop vector Proximity Mines as you fly!', (r) => (r ? 'Auto-Drop Mines' : 'LOCKED'), { keystone: true }),
  n('oc_mine_rate', 'overclock', 'MINE FABRICATOR', 'MINE SPD', 'rapid_overclock', -460, 170, 4, 'chips', 135, 1.8, ['oc_mines_unlock', 'oc_active_unlock'],
    'Deploys Proximity Mines much more frequently.', (r) => `-${r * 14}% Mine CD`),
  n('oc_mine_dmg', 'overclock', 'PLASMA WARHEADS', 'MINE DMG', 'heavy_caliber', -460, 290, 5, 'chips', 145, 1.8, ['oc_mines_unlock'],
    'Increases Proximity Mine blast radius and damage.', (r) => `+${r * 35}% Mine Dmg`),
  n('oc_turret_unlock', 'overclock', 'SHOCK TURRETS', 'TURRETS', 'orbitals', -580, 230, 1, 'cores', 1, 1, ['oc_mine_rate', 'oc_mine_dmg'],
    'MECHANIC UNLOCK: Periodically deploy stationary Shock Turrets that zap nearby threats!', (r) => (r ? 'Auto-Turrets' : 'LOCKED'), { keystone: true }),
  n('oc_turret_rate', 'overclock', 'TESLA TURRET COILS', 'TURR ROF', 'chain_lightning', -710, 200, 4, 'chips', 260, 1.9, ['oc_turret_unlock'],
    'Shock Turrets fire faster and stay active longer.', (r) => `+${r * 22}% Turret DPS`),
  n('oc_drone_1', 'overclock', 'ESCORT WINGMAN', 'DRONE I', 'evo_cryohive', -580, 340, 2, 'chips', 210, 2.1, ['oc_mine_dmg'],
    'Start every run with permanent autonomous Orbital Drones.', (r) => `+${r} Starter Drone`),
  n('oc_drone_2', 'overclock', 'SWARM COMMAND', 'DRONE II', 'evo_cryohive', -710, 320, 2, 'cores', 2, 2.3, ['oc_drone_1', 'oc_turret_unlock'],
    'KEYSTONE: +2 more Starter Drones & +35% Drone Fire Rate!', (r) => `+${r * 2} Drones`, { keystone: true }),
  n('oc_turret_cap', 'overclock', 'FORTRESS NETWORK', 'TURR MAX', 'armory', -830, 150, 2, 'cores', 3, 2.2, ['oc_turret_rate', 'oc_storm'],
    'KEYSTONE: Doubles active Shock Turret limit & turrets chain lightning!', (r) => `+${r * 2} Max Turrets`, { keystone: true }),
  n('oc_chaos_bounce', 'overclock', 'CHAOS AMPLIFIER', 'CHAOS', 'ricochet', -830, -140, 3, 'chips', 420, 1.95, ['oc_luck_2'],
    'Adds +1 Base Bounce and boosts Cluster/Chain power.', (r) => `+${r} Bounce`),
  n('oc_mine_cluster', 'overclock', 'CLUSTER MINES', 'MINE AOE', 'cluster', -830, 280, 3, 'chips', 420, 1.95, ['oc_drone_2', 'oc_turret_rate'],
    'Proximity Mines burst into 6 homing shrapnel rounds on detonation!', (r) => `${r * 4} Shrapnel`, { keystone: true }),
];

// ================= PRESTIGE MATRIX (20 NODES — PRESTIGE TOKENS) =================
export const PRESTIGE_TREE_NODES = [
  n('p_root', 'prestige', 'REBOOT SINGULARITY', 'SINGULAR', 'prestige', 0, 0, 5, 'tokens', 1, 1.75, [],
    'Permanent global multiplier to BOTH Weapon Damage & Data Chips!', (r) => `×${(1 + r * 0.45).toFixed(2)} Dmg & $`, { keystone: true }),

  // North Prestige: Permanent Combat Power
  n('p_dmg', 'prestige', 'ETERNAL OVERLOAD', 'P-DMG', 'heavy_caliber', 0, -130, 5, 'tokens', 1, 1.85, ['p_root'],
    'Permanent weapon damage multiplier across all reboots.', (r) => `×${(1 + r * 0.4).toFixed(1)} Damage`),
  n('p_crit', 'prestige', 'QUANTUM OPTICS', 'P-CRIT', 'crit_overdrive', -140, -230, 4, 'tokens', 2, 1.9, ['p_dmg'],
    'Permanent +8% Crit Chance & +0.4× Crit Damage.', (r) => `+${r * 8}% Crit`),
  n('p_rof', 'prestige', 'HYPER-CLOCKED FIRE', 'P-ROF', 'rapid_overclock', 140, -230, 4, 'tokens', 2, 1.9, ['p_dmg'],
    'Permanent Fire Rate and Bullet Velocity multiplier.', (r) => `+${r * 14}% RoF`),
  n('p_proj', 'prestige', 'PHANTOM BARRELS', 'P-MULTI', 'split_barrel', 0, -340, 2, 'tokens', 4, 2.4, ['p_crit', 'p_rof'],
    'KEYSTONE: Permanently start with +1 extra projectile!', (r) => `+${r} Projectile`, { keystone: true }),

  // South Prestige: Permanent Survivability
  n('p_hull', 'prestige', 'ETERNAL CHASSIS', 'P-HULL', 'hull', 0, 130, 5, 'tokens', 1, 1.85, ['p_root'],
    'Permanent Max Hull HP & Max Energy Shield across all reboots.', (r) => `+${r * 75} HP • +${r * 45} SHD`),
  n('p_armor', 'prestige', 'QUANTUM PLATING', 'P-ARMOR', 'shield', -140, 230, 4, 'tokens', 2, 1.9, ['p_hull'],
    'Permanent +6% Armor Reduction & +2 HP/s Regen.', (r) => `-${r * 6}% Dmg Taken`),
  n('p_speed', 'prestige', 'WARP THRUSTERS', 'P-SPEED', 'thrusters', 140, 230, 4, 'tokens', 2, 1.9, ['p_hull'],
    'Permanent Flight Speed & Dash Cooldown reduction.', (r) => `+${r * 8}% Speed`),
  n('p_phoenix', 'prestige', 'IMMORTAL CORE', 'P-REVIVE', 'nova_dash', 0, 340, 1, 'tokens', 5, 2, ['p_armor', 'p_speed'],
    'KEYSTONE: Permanently keep Phoenix Protocol unlocked even right after Reboot!', (r) => (r ? 'Always Active' : 'LOCKED'), { keystone: true }),

  // East Prestige: Permanent Economy
  n('p_chips', 'prestige', 'EXPONENTIAL MINT', 'P-CHIPS', 'greed', 150, 0, 5, 'tokens', 1, 1.85, ['p_root'],
    'Massively multiplies all Data Chips earned.', (r) => `×${(1 + r * 0.75).toFixed(2)} Chips`),
  n('p_seed', 'prestige', 'COLD STORAGE VAULT', 'SEED $', 'chip', 280, -110, 4, 'tokens', 2, 1.9, ['p_chips'],
    'Start every Reboot with seed Data Chips to rebuild fast.', (r) => `${r * 250} Seed Chips`),
  n('p_cores', 'prestige', 'CORE RESONANCE', 'P-CORES', 'boss_core', 280, 110, 3, 'tokens', 2, 2.2, ['p_chips'],
    'Bosses drop extra Boss Cores & Elites drop Cores more often.', (r) => `+${r} Boss Cores`),
  n('p_xp', 'prestige', 'NEURAL ACCELERATOR', 'P-XP', 'xp_boost', 410, 0, 4, 'tokens', 3, 2.0, ['p_seed', 'p_cores'],
    'Permanent massive XP multiplier for insane in-run levels.', (r) => `+${r * 25}% XP Gain`),
  n('p_token_mult', 'prestige', 'PRESTIGE AMPLIFIER', 'TOKEN ×', 'prestige', 540, 0, 3, 'tokens', 5, 2.4, ['p_xp'],
    'KEYSTONE: Multiplies Prestige Tokens earned on future Reboots!', (r) => `×${(1 + r * 0.5).toFixed(1)} Tokens`, { keystone: true }),

  // West Prestige: Permanent Chaos & QoL
  n('p_rerolls', 'prestige', 'QUANTUM MEMORY', 'P-REROLL', 'reroll', -150, 0, 4, 'tokens', 1, 1.9, ['p_root'],
    'Permanent bonus Mod Draft Rerolls every run.', (r) => `+${r * 2} Rerolls`),
  n('p_start_mod', 'prestige', 'HEADSTART MATRIX', 'P-START', 'orbitals', -280, -110, 3, 'tokens', 3, 2.2, ['p_rerolls'],
    'Permanently start every sortie with free Mod Drafts.', (r) => `+${r} Start Mod`),
  n('p_keep_weapons', 'prestige', 'BLUEPRINT ARCHIVE', 'KEEP WPN', 'shotgun', -280, 110, 1, 'tokens', 3, 1, ['p_rerolls'],
    'KEYSTONE: Keep all unlocked Starter Weapons & Difficulties permanently across Reboots!', (r) => (r ? 'Preserved' : 'LOCKED'), { keystone: true }),
  n('p_oc', 'prestige', 'PERPETUAL OVERCLOCK', 'P-OC', 'evo_phantom', -410, 0, 4, 'tokens', 3, 2.0, ['p_start_mod', 'p_keep_weapons'],
    'Permanent +30% Overclock charge rate & +1.2s duration.', (r) => `+${r * 30}% OC Power`),
  n('p_ascension', 'prestige', 'VECTOR ASCENSION', 'ASCEND', 'evo_stormbreaker', -540, 0, 3, 'tokens', 6, 2.5, ['p_oc'],
    'ULTIMATE PRESTIGE: +1 Base Projectile, +20% Crit, and ×1.8 Total Damage per rank!', (r) => `+${r} Proj • ×${(1 + r * 0.8).toFixed(1)} Dmg`, { keystone: true }),
  n('p_omni', 'prestige', 'ARCHITECT CORE', 'OMNI', 'prestige', 0, -470, 2, 'tokens', 8, 2.6, ['p_proj'],
    'ULTIMATE: All Tech Tree & Prestige bonuses gain +35% effectiveness!', (r) => `×${(1 + r * 0.35).toFixed(2)} Global`, { keystone: true }),
];

export const MAIN_NODE_BY_ID = Object.fromEntries(MAIN_TREE_NODES.map((n) => [n.id, n]));
export const PRESTIGE_NODE_BY_ID = Object.fromEntries(PRESTIGE_TREE_NODES.map((n) => [n.id, n]));

export function getNodeCost(node, rank) {
  if (rank >= node.maxRank) return Infinity;
  return Math.max(1, Math.round(node.baseCost * Math.pow(node.costMult, rank)));
}

export function isNodeUnlocked(node, treeState) {
  if (!node.parents || node.parents.length === 0) return true;
  return node.parents.some((pid) => (treeState[pid] || 0) > 0);
}

// Fog-of-War: Visible if owned OR directly unlocked (parent owned) OR 1 hop beyond an unlocked node as a dim silhouette?
// User requested: "only nodes next to unlocked ones are visible — the tree physically expands as you progress!"
export function isNodeVisible(node, treeState) {
  if ((treeState[node.id] || 0) > 0) return true;
  return isNodeUnlocked(node, treeState);
}

export function calcPrestigeGain(meta) {
  const earned = meta.cycleChips || 0;
  if (earned < 500) return 0;
  const pMult = 1 + ((meta.prestigeTree && meta.prestigeTree.p_token_mult) || 0) * 0.5;
  return Math.max(1, Math.floor(Math.pow(earned / 420, 0.62) * pMult));
}

export function computeTechBonuses(meta) {
  const m = (id) => (meta.mainTree && meta.mainTree[id]) || 0;
  const p = (id) => (meta.prestigeTree && meta.prestigeTree[id]) || 0;
  const tr = meta.bossTrophies || {};

  const nexusBonus = m('nexus') > 0 ? 1.05 : 1.0;
  const pGlobal = (1 + p('p_root') * 0.45) * (1 + p('p_omni') * 0.35);

  const keepBlueprints = p('p_keep_weapons') > 0;
  const unlockedWeapons = new Set(['pulse']);
  if (m('off_unlock_shotgun') > 0 || (keepBlueprints && meta.everUnlocked && meta.everUnlocked.shotgun)) unlockedWeapons.add('shotgun');
  if (m('off_unlock_rail') > 0 || (keepBlueprints && meta.everUnlocked && meta.everUnlocked.rail)) unlockedWeapons.add('rail');
  if (m('oc_unlock_smg') > 0 || (keepBlueprints && meta.everUnlocked && meta.everUnlocked.smg)) unlockedWeapons.add('smg');

  const unlockedDiffs = new Set(['standard']);
  if (m('eco_unlock_oc_diff') > 0 || (keepBlueprints && meta.everUnlocked && meta.everUnlocked.overclocked)) unlockedDiffs.add('overclocked');
  if (m('eco_unlock_nm_diff') > 0 || (keepBlueprints && meta.everUnlocked && meta.everUnlocked.nightmare)) unlockedDiffs.add('nightmare');

  return {
    unlockedWeapons,
    unlockedDiffs,

    // Offense
    damageMult:
      nexusBonus *
      (1 + m('off_dmg_1') * 0.1) *
      (1 + m('off_dmg_2') * 0.15) *
      (1 + m('off_dmg_3') * 0.2) *
      (1 + m('off_apex') * 0.5) *
      (1 + p('p_dmg') * 0.4) *
      (1 + p('p_ascension') * 0.8) *
      pGlobal,
    fireRateMult:
      (1 + m('off_rof_1') * 0.08) *
      (1 + m('off_rof_2') * 0.1) *
      (1 + p('p_rof') * 0.14) *
      (tr.gemini ? 1.15 : 1),
    critChanceBonus: m('off_crit_1') * 0.04 + m('off_crit_2') * 0.05 + p('p_crit') * 0.08 + p('p_ascension') * 0.2,
    critMultBonus: m('off_crit_dmg') * 0.25 + p('p_crit') * 0.4 + (tr.helios ? 0.2 : 0),
    bulletSpeedMult: 1 + m('off_vel') * 0.1 + m('off_pierce_2') * 0.1 + p('p_rof') * 0.08,
    knockbackMult: 1 + m('off_kb') * 0.22,
    basePierce: m('off_pierce_1') + m('off_pierce_2') * 2,
    bossDamageMult: (1 + m('off_boss_1') * 0.16) * (1 + m('off_boss_2') * 0.24),
    executeBonus: m('off_exec') * 0.2,
    baseProjectiles: m('off_multishot_1') + m('off_multishot_2') + p('p_proj') + p('p_ascension'),
    critArcs: m('off_chain_arc'),
    critSplash: m('off_crit_burst') * 0.25,

    // Corpse Detonation
    corpseDetonate: m('off_det_unlock') > 0,
    corpseBlastRadius: 78 + m('off_det_rad') * 18,
    corpseBlastPct: 0.15 + m('off_det_dmg') * 0.07,
    corpseChainMult: 1 + m('off_det_chain') * 0.35,

    // Defense
    bonusMaxHp: Math.round(
      (m('def_hp_1') * 25 + m('def_hp_2') * 55 + m('def_hp_3') * 95 + p('p_hull') * 75) *
        (1 + m('def_fortress') * 0.25)
    ),
    hpRegen: (m('def_regen_1') * 1.2 + m('def_regen_2') * 2.5 + p('p_armor') * 2) * (1 + m('def_heal_boost') * 0.2),
    armorReduction: Math.min(0.7, m('def_armor_1') * 0.05 + m('def_armor_2') * 0.05 + p('p_armor') * 0.06),
    flatBlock: m('def_block') * 2,
    thornsDmg: m('def_thorns') * 65,
    invulnBonus: m('def_invuln') * 0.12,
    dodgeChance: Math.min(0.4, m('def_evasion') * 0.05),
    maxShield: Math.round(
      ((m('def_shield_unlock') > 0 ? 50 : 0) + m('def_shield_cap') * 40 + m('def_shield_cap2') * 80 + p('p_hull') * 45) *
        (1 + m('def_immortal') * 0.35) *
        (tr.carrier ? 1.25 : 1)
    ),
    shieldRegenRate: 11 * (1 + m('def_shield_rate') * 0.25),
    shieldDelay: Math.max(1.6, 3.8 - m('def_shield_rate') * 0.35),
    shieldBreakNova: m('def_shield_nova') * 120,
    hpOnKill: m('def_leech_1') * 1.1 + m('def_leech_2') * 1.8,
    healMult: 1 + m('def_heal_boost') * 0.2,
    speedMult: nexusBonus * (1 + m('def_speed_1') * 0.06) * (1 + m('def_speed_2') * 0.07) * (1 + p('p_speed') * 0.08),
    dashCdMult: Math.pow(0.92, m('def_dash_1')) * Math.pow(0.92, m('oc_dash_1')) * Math.pow(0.93, p('p_speed')),
    dashWakeDmg: m('def_dash_shock') * 45 + (tr.gemini ? 40 : 0),
    secondWind: m('def_second_wind') > 0 || p('p_phoenix') > 0,

    // Economy
    chipMult:
      nexusBonus *
      (1 + m('eco_chips_1') * 0.16) *
      (1 + m('eco_chips_2') * 0.24) *
      (1 + m('eco_chips_3') * 0.45) *
      (1 + p('p_chips') * 0.75) *
      pGlobal,
    xpMult: nexusBonus * (1 + m('eco_xp_1') * 0.12) * (1 + m('eco_xp_2') * 0.18) * (1 + m('eco_xp_3') * 0.25) * (1 + p('p_xp') * 0.25),
    magnetMult: 1 + m('eco_magnet_1') * 0.22 + m('eco_magnet_2') * 0.3 + m('eco_magnet_3') * 0.45,
    goldenChance: (m('eco_golden_unlock') > 0 ? 0.04 : 0) + m('eco_golden_rate') * 0.025,
    goldenMult: 8 + m('eco_golden_mult') * 3,
    eventRateMult: 1 + m('eco_crates_1') * 0.22,
    chestDiscount: Math.min(0.5, m('eco_chest_disc') * 0.1),
    shrineSpeedMult: 1 + m('eco_shrine_spd') * 0.18,
    crateBonusMult: 1 + m('eco_crate_loot') * 0.35,
    shrineBonusChips: m('eco_shrine_pay') * 45,
    nukeDropMult: 1 + m('eco_nuke_drop') * 0.4,
    bossChipMult: 1 + m('eco_boss_chip') * 0.5,
    comboChipBonus: m('eco_combo_chip') * 0.12,
    passiveChipsPerSec: m('eco_drip_1') * 1.5 + m('eco_drip_2') * 4,
    bonusBossCores: m('eco_core_1') + m('eco_core_2') * 2 + p('p_cores'),
    eliteCoreChance: Math.min(0.95, 0.18 + m('eco_elite_core') * 0.12 + p('p_cores') * 0.15),

    // Overclock & Deployables
    weaponSlots: Math.min(5, 2 + m('oc_wpn_slot')),
    skillSlots: Math.min(5, 2 + m('oc_skl_slot')),
    banishesPerRun: 1 + m('oc_banish'),
    rerollsPerRun: m('oc_reroll_1') + m('oc_reroll_2') + p('p_rerolls') * 2,
    luckBonus: m('oc_luck_1') * 0.16 + m('oc_luck_2') * 0.25,
    draftChoices: m('oc_four_cards') > 0 ? 4 : 3,
    startFreeMods: m('oc_start_mod_1') + m('oc_start_mod_2') + p('p_start_mod'),
    vaultPicks: m('oc_vault_plus') > 0 ? 3 : 2,
    baseBounces: m('off_bounce_1') + m('oc_chaos_bounce'),
    starterDrones: m('oc_drone_1') + m('oc_drone_2') * 2 + (tr.carrier ? 1 : 0),
    droneSpeedMult: 1 + m('oc_drone_2') * 0.35,

    // Active Overclock Skill [Q / Right-Click]
    activeOverclock: m('oc_active_unlock') > 0,
    ocChargeRate: (1 + m('oc_charge') * 0.2 + p('p_oc') * 0.3) * (tr.helios ? 1.15 : 1),
    ocDuration: 4.5 + m('oc_dur') * 0.9 + p('p_oc') * 1.2,
    ocNovaDmg: m('oc_nova') * 140,
    ocStormBolts: m('oc_storm') * 3,
    ocChrono: m('oc_apex') > 0,

    // Mines & Shock Turrets
    minesEnabled: m('oc_mines_unlock') > 0,
    mineInterval: Math.max(1.1, 3.6 * Math.pow(0.86, m('oc_mine_rate'))),
    mineDmgMult: 1 + m('oc_mine_dmg') * 0.35,
    mineCluster: m('oc_mine_cluster') * 4,
    turretsEnabled: m('oc_turret_unlock') > 0,
    turretDpsMult: 1 + m('oc_turret_rate') * 0.22,
    maxTurrets: 2 + m('oc_turret_cap') * 2,
    turretChain: m('oc_turret_cap') > 0,

    seedChipsOnReboot: p('p_seed') * 250,
  };
}

// ---------- Pure Helpers for Status Classification, Single-Rank Purchase & Floating Card Geometry ----------

export function hasNodeCurrency(meta, currency, cost) {
  if (!meta) return false;
  if (currency === 'cores') return (meta.cores || 0) >= cost;
  if (currency === 'tokens') return (meta.tokens || 0) >= cost;
  return (meta.chips || 0) >= cost;
}

export function getNodeVisualStatus(node, treeState, meta) {
  const rank = (treeState && treeState[node.id]) || 0;
  if (rank >= node.maxRank) return 'maxed';
  if (!isNodeUnlocked(node, treeState || {})) return 'locked';
  const cost = getNodeCost(node, rank);
  if (hasNodeCurrency(meta, node.currency, cost)) return 'affordable';
  return rank > 0 ? 'owned' : 'unaffordable';
}

// Strict single-rank purchase transaction (guarantees +1 level max per invocation)
export function purchaseSingleNodeRank(node, treeState, meta) {
  if (!node || !treeState || !meta) return { bought: false, newRank: 0, spent: 0 };
  const rank = treeState[node.id] || 0;
  if (!isNodeUnlocked(node, treeState) || rank >= node.maxRank) {
    return { bought: false, newRank: rank, spent: 0 };
  }
  const cost = getNodeCost(node, rank);
  if (!hasNodeCurrency(meta, node.currency, cost)) {
    return { bought: false, newRank: rank, spent: 0 };
  }

  if (node.currency === 'cores') meta.cores -= cost;
  else if (node.currency === 'tokens') meta.tokens -= cost;
  else meta.chips -= cost;

  const newRank = rank + 1;
  treeState[node.id] = newRank;

  // Track permanent blueprint unlocks for Blueprint Archive prestige perk
  if (!meta.everUnlocked) meta.everUnlocked = {};
  if (node.id === 'off_unlock_shotgun') meta.everUnlocked.shotgun = true;
  if (node.id === 'off_unlock_rail') meta.everUnlocked.rail = true;
  if (node.id === 'oc_unlock_smg') meta.everUnlocked.smg = true;
  if (node.id === 'eco_unlock_oc_diff') meta.everUnlocked.overclocked = true;
  if (node.id === 'eco_unlock_nm_diff') meta.everUnlocked.nightmare = true;

  return { bought: true, newRank, spent: cost };
}

// Computes viewport-clamped floating card position directly above (or below) the inspected node
export function computeFloatingCardPosition({
  nodeScreenX,
  nodeScreenY,
  nodeHalfH = 34,
  viewportW = 1200,
  viewportH = 800,
  cardW = 286,
  cardH = 210,
  pad = 12,
  gap = 14,
  belowExtraGap = 14,
}) {
  const safeCardW = Math.min(cardW, Math.max(200, viewportW - pad * 2));
  const aboveTop = nodeScreenY - nodeHalfH - gap - cardH;
  const belowTop = nodeScreenY + nodeHalfH + gap + belowExtraGap;

  let placement = 'above';
  let top = aboveTop;
  if (aboveTop < pad && belowTop + cardH <= viewportH - pad) {
    placement = 'below';
    top = belowTop;
  } else if (aboveTop < pad) {
    placement = belowTop < viewportH - aboveTop ? 'below' : 'above';
    top = Math.max(pad, Math.min(viewportH - cardH - pad, placement === 'below' ? belowTop : aboveTop));
  }

  const left = Math.max(pad, Math.min(viewportW - safeCardW - pad, nodeScreenX - safeCardW / 2));
  const caretX = Math.max(22, Math.min(safeCardW - 22, nodeScreenX - left));

  return {
    left: Math.round(left),
    top: Math.round(top),
    placement,
    caretX: Math.round(caretX),
  };
}

// ---------- Interactive Full-Bleed Pan/Zoom Node Graph + Floating Schematic Card ----------
export class TechTreeUI {
  constructor({ viewportEl, worldEl, linesSvgEl, nodesLayerEl, floatCardEl, progressEl, onMutate }) {
    this.viewportEl = viewportEl;
    this.worldEl = worldEl;
    this.linesSvgEl = linesSvgEl;
    this.nodesLayerEl = nodesLayerEl;
    this.floatCardEl = floatCardEl;
    this.progressEl = progressEl;
    this.onMutate = onMutate;

    this.activeTab = 'main';
    this.activeNodeId = null;
    this.pinnedOnTouch = false;
    this.panX = 0;
    this.panY = 0;
    this.zoom = 0.78;
    this.dragging = false;
    this.dragMoved = false;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.meta = null;

    this._hideTimer = null;
    this._lastTouchAt = 0;
    this._lastBuyAt = 0;
    this._touchTapNodeId = null;
    this._touchStartPos = { x: 0, y: 0 };

    this._bindPanZoom();
    this._bindCardEvents();
  }

  _isRecentTouch() {
    return performance.now() - this._lastTouchAt < 500;
  }

  _cancelHide() {
    if (this._hideTimer) {
      clearTimeout(this._hideTimer);
      this._hideTimer = null;
    }
  }

  _scheduleHide(delay = 120) {
    if (this.pinnedOnTouch) return;
    this._cancelHide();
    this._hideTimer = setTimeout(() => {
      this.hideCard();
    }, delay);
  }

  hideCard() {
    this._cancelHide();
    this.activeNodeId = null;
    this.pinnedOnTouch = false;
    if (this.floatCardEl) {
      this.floatCardEl.classList.add('hidden');
      this.floatCardEl.classList.remove('placement-above', 'placement-below');
    }
    this._syncActiveNodeClass();
  }

  _syncActiveNodeClass() {
    if (!this.nodesLayerEl) return;
    for (const el of this.nodesLayerEl.children) {
      el.classList.toggle('selected', el.dataset.nodeId === this.activeNodeId);
    }
  }

  _bindCardEvents() {
    if (!this.floatCardEl) return;

    this.floatCardEl.addEventListener('mouseenter', () => {
      if (this._isRecentTouch()) return;
      this._cancelHide();
    });

    this.floatCardEl.addEventListener('mouseleave', () => {
      if (this._isRecentTouch()) return;
      this._scheduleHide(110);
    });

    // Prevent dragging viewport when interacting with the floating card
    this.floatCardEl.addEventListener('mousedown', (e) => e.stopPropagation());
    this.floatCardEl.addEventListener('touchstart', (e) => {
      this._lastTouchAt = performance.now();
      e.stopPropagation();
    }, { passive: true });
  }

  _bindPanZoom() {
    this.viewportEl.addEventListener('mousedown', (e) => {
      if (e.target.closest('.tree-node') || e.target.closest('.tree-float-card')) return;
      this.dragging = true;
      this.dragMoved = false;
      this.dragStartX = e.clientX - this.panX;
      this.dragStartY = e.clientY - this.panY;
      this.viewportEl.classList.add('grabbing');
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.dragging) return;
      const nx = e.clientX - this.dragStartX;
      const ny = e.clientY - this.dragStartY;
      if (Math.hypot(nx - this.panX, ny - this.panY) > 4) {
        this.dragMoved = true;
        if (this.activeNodeId && !this.pinnedOnTouch) this.hideCard();
      }
      this.panX = nx;
      this.panY = ny;
      this._applyTransform();
    });

    window.addEventListener('mouseup', () => {
      if (this.dragging && !this.dragMoved && this.activeNodeId) {
        this.hideCard();
      }
      this.dragging = false;
      this.viewportEl.classList.remove('grabbing');
    });

    this.viewportEl.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const rect = this.viewportEl.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        const oldZoom = this.zoom;
        const factor = e.deltaY < 0 ? 1.12 : 0.89;
        const newZoom = Math.max(0.32, Math.min(1.5, oldZoom * factor));
        // Zoom toward cursor for crisp spatial feel
        this.panX = mx - ((mx - this.panX) / oldZoom) * newZoom;
        this.panY = my - ((my - this.panY) / oldZoom) * newZoom;
        this.zoom = newZoom;
        this._applyTransform();
      },
      { passive: false }
    );

    // Touch pan (1 finger), tap-to-inspect/dismiss, & pinch-to-zoom (2 fingers)
    this._pinchDist = 0;
    this.viewportEl.addEventListener(
      'touchstart',
      (e) => {
        this._lastTouchAt = performance.now();
        if (e.target.closest('.tree-float-card')) return;
        const nodeEl = e.target.closest('.tree-node');
        if (e.touches.length === 1) {
          this._touchStartPos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
          this._touchTapNodeId = nodeEl ? nodeEl.dataset.nodeId : null;
          this.dragMoved = false;
          if (!nodeEl) {
            this.dragging = true;
            this.dragStartX = e.touches[0].clientX - this.panX;
            this.dragStartY = e.touches[0].clientY - this.panY;
          }
        } else if (e.touches.length === 2) {
          this.dragging = false;
          this._touchTapNodeId = null;
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          this._pinchDist = Math.hypot(dx, dy);
        }
      },
      { passive: true }
    );

    this.viewportEl.addEventListener(
      'touchmove',
      (e) => {
        this._lastTouchAt = performance.now();
        if (e.touches.length === 1) {
          const moveDist = Math.hypot(
            e.touches[0].clientX - this._touchStartPos.x,
            e.touches[0].clientY - this._touchStartPos.y
          );
          if (moveDist > 10) {
            this.dragMoved = true;
            this._touchTapNodeId = null;
            if (!this.dragging) {
              this.dragging = true;
              this.dragStartX = e.touches[0].clientX - this.panX;
              this.dragStartY = e.touches[0].clientY - this.panY;
            }
          }
          if (this.dragging) {
            e.preventDefault();
            this.panX = e.touches[0].clientX - this.dragStartX;
            this.panY = e.touches[0].clientY - this.dragStartY;
            this._applyTransform();
          }
        } else if (e.touches.length === 2) {
          e.preventDefault();
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          const dist = Math.hypot(dx, dy);
          if (this._pinchDist > 10) {
            const scale = dist / this._pinchDist;
            this.zoom = Math.max(0.32, Math.min(1.5, this.zoom * scale));
            this._applyTransform();
          }
          this._pinchDist = dist;
        }
      },
      { passive: false }
    );

    window.addEventListener('touchend', () => {
      if (this._touchTapNodeId && !this.dragMoved) {
        const byId = this.activeTab === 'main' ? MAIN_NODE_BY_ID : PRESTIGE_NODE_BY_ID;
        const tappedNode = byId[this._touchTapNodeId];
        if (tappedNode) {
          if (this.activeNodeId === tappedNode.id && this.pinnedOnTouch) {
            // Second tap on already-inspected node buys strictly +1 level
            this._buySingleRank(tappedNode);
          } else {
            this.activeNodeId = tappedNode.id;
            this.pinnedOnTouch = true;
            this._syncActiveNodeClass();
            this._renderFloatingCard(tappedNode);
          }
        }
      } else if (this.dragging && !this.dragMoved && this.activeNodeId) {
        this.hideCard();
      }
      this.dragging = false;
      this._pinchDist = 0;
      this._touchTapNodeId = null;
    });

    window.addEventListener('resize', () => {
      if (this.activeNodeId) this._positionFloatingCard();
    });
  }

  centerView() {
    const rect = this.viewportEl.getBoundingClientRect();
    this.panX = rect.width / 2;
    this.panY = rect.height / 2;
    this.zoom = this.activeTab === 'prestige' ? 0.84 : rect.width < 640 ? 0.68 : 0.78;
    this._applyTransform();
  }

  _applyTransform() {
    this.worldEl.style.transform = `translate(${this.panX}px, ${this.panY}px) scale(${this.zoom})`;
    if (this.activeNodeId) {
      this._positionFloatingCard();
    }
  }

  setTab(tab) {
    this.activeTab = tab;
    this.hideCard();
    this.render(this.meta);
    this.centerView();
  }

  _spawnBuyPulse(x, y, color) {
    const pulse = document.createElement('div');
    pulse.className = 'node-buy-pulse';
    pulse.style.left = `${x}px`;
    pulse.style.top = `${y}px`;
    pulse.style.setProperty('--node-col', color);
    this.nodesLayerEl.appendChild(pulse);
    setTimeout(() => pulse.remove(), 460);
  }

  render(meta) {
    this.meta = meta;
    const nodes = this.activeTab === 'main' ? MAIN_TREE_NODES : PRESTIGE_TREE_NODES;
    const treeState = this.activeTab === 'main' ? meta.mainTree : meta.prestigeTree;
    const byId = this.activeTab === 'main' ? MAIN_NODE_BY_ID : PRESTIGE_NODE_BY_ID;

    const visibleNodes = nodes.filter((node) => isNodeVisible(node, treeState));
    const visibleSet = new Set(visibleNodes.map((n) => n.id));

    // 1. Render SVG circuit edges between visible nodes (branch-colored)
    let linesHtml = '';
    for (const node of visibleNodes) {
      for (const pid of node.parents) {
        if (!visibleSet.has(pid)) continue;
        const parent = byId[pid];
        if (!parent) continue;
        const pOwned = (treeState[pid] || 0) > 0;
        const nOwned = (treeState[node.id] || 0) > 0;
        const col = BRANCH_COLORS[node.branch] || '#3cf2ff';
        const cls = nOwned ? 'edge active' : pOwned ? 'edge unlocked' : 'edge locked';
        linesHtml += `<line class="${cls}" x1="${parent.x}" y1="${parent.y}" x2="${node.x}" y2="${node.y}" stroke="${col}" />`;
      }
    }
    this.linesSvgEl.innerHTML = linesHtml;

    // 2. Render status-bordered nodes with branch-tinted inner icons
    this.nodesLayerEl.innerHTML = '';
    for (const node of visibleNodes) {
      const rank = treeState[node.id] || 0;
      const status = getNodeVisualStatus(node, treeState, meta);
      const branchCol = BRANCH_COLORS[node.branch] || '#3cf2ff';

      const el = document.createElement('button');
      el.type = 'button';
      el.dataset.nodeId = node.id;
      el.className = [
        'tree-node',
        `branch-${node.branch}`,
        `status-${status}`,
        node.keystone ? 'keystone' : '',
        rank > 0 ? 'owned' : '',
        status === 'maxed' ? 'maxed' : '',
        status === 'affordable' ? 'affordable' : '',
        status === 'locked' ? 'locked' : 'unlocked',
        this.activeNodeId === node.id ? 'selected' : '',
      ]
        .filter(Boolean)
        .join(' ');
      el.style.left = `${node.x}px`;
      el.style.top = `${node.y}px`;
      el.style.setProperty('--branch-col', branchCol);
      el.style.setProperty('--node-col', branchCol);

      el.innerHTML = `
        <div class="node-icon">${iconSvg(node.icon, node.keystone ? 22 : 18)}</div>
        <div class="node-rank">${rank}/${node.maxRank}</div>
        <div class="node-label">${node.shortName}</div>
      `;

      // Desktop hover shows floating card cleanly; click buys strictly +1 level
      el.addEventListener('mouseenter', () => {
        if (this._isRecentTouch() || this.dragging) return;
        this._cancelHide();
        this.pinnedOnTouch = false;
        this.activeNodeId = node.id;
        this._syncActiveNodeClass();
        this._renderFloatingCard(node);
      });

      el.addEventListener('mouseleave', () => {
        if (this._isRecentTouch()) return;
        this._scheduleHide(130);
      });

      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this._isRecentTouch()) return;
        this._cancelHide();
        this.activeNodeId = node.id;
        this._syncActiveNodeClass();
        this._buySingleRank(node);
        // Keep floating card open & synced right after buying
        this._renderFloatingCard(node);
      });

      this.nodesLayerEl.appendChild(el);
    }

    const totalUnlocked = visibleNodes.filter((n) => (treeState[n.id] || 0) > 0).length;
    if (this.progressEl) {
      this.progressEl.textContent = `${totalUnlocked} / ${nodes.length} ONLINE`;
    }

    if (this.activeNodeId && byId[this.activeNodeId] && visibleSet.has(this.activeNodeId)) {
      this._renderFloatingCard(byId[this.activeNodeId]);
    } else if (this.activeNodeId) {
      this.hideCard();
    }
  }

  _buySingleRank(node) {
    const now = performance.now();
    if (now - this._lastBuyAt < 90) return false;
    const treeState = this.activeTab === 'main' ? this.meta.mainTree : this.meta.prestigeTree;
    const result = purchaseSingleNodeRank(node, treeState, this.meta);
    if (!result.bought) return false;

    this._lastBuyAt = now;
    this.onMutate(node);
    this.render(this.meta);
    this._spawnBuyPulse(node.x, node.y, '#4eff8f');
    return true;
  }

  _positionFloatingCard() {
    if (!this.floatCardEl || !this.activeNodeId || this.floatCardEl.classList.contains('hidden')) return;
    const byId = this.activeTab === 'main' ? MAIN_NODE_BY_ID : PRESTIGE_NODE_BY_ID;
    const node = byId[this.activeNodeId];
    if (!node) return;

    const vpRect = this.viewportEl.getBoundingClientRect();
    const cardW = this.floatCardEl.offsetWidth || 286;
    const cardH = this.floatCardEl.offsetHeight || 204;
    const nodeHalfH = (node.keystone ? 38 : 32) * this.zoom;

    const nodeScreenX = this.panX + node.x * this.zoom;
    const nodeScreenY = this.panY + node.y * this.zoom;

    const pos = computeFloatingCardPosition({
      nodeScreenX,
      nodeScreenY,
      nodeHalfH,
      viewportW: vpRect.width,
      viewportH: vpRect.height,
      cardW,
      cardH,
      pad: 12,
      gap: 14,
    });

    this.floatCardEl.style.transform = `translate3d(${pos.left}px, ${pos.top}px, 0)`;
    this.floatCardEl.style.setProperty('--caret-x', `${pos.caretX}px`);
    this.floatCardEl.classList.toggle('placement-above', pos.placement === 'above');
    this.floatCardEl.classList.toggle('placement-below', pos.placement === 'below');
  }

  _renderFloatingCard(node) {
    if (!node || !this.floatCardEl || !this.meta) return;
    const treeState = this.activeTab === 'main' ? this.meta.mainTree : this.meta.prestigeTree;
    const rank = treeState[node.id] || 0;
    const status = getNodeVisualStatus(node, treeState, this.meta);
    const maxed = status === 'maxed';
    const unlocked = status !== 'locked';
    const canAfford = status === 'affordable';
    const cost = getNodeCost(node, rank);
    const branchCol = BRANCH_COLORS[node.branch] || '#3cf2ff';

    const curIcon = node.currency === 'cores' ? 'boss_core' : node.currency === 'tokens' ? 'prestige' : 'chip';
    const curLabel = node.currency === 'cores' ? 'CORES' : node.currency === 'tokens' ? 'TOKENS' : 'CHIPS';

    let pipsHtml = '';
    for (let i = 0; i < node.maxRank; i++) {
      pipsHtml += `<span class="fc-pip${i < rank ? ' filled' : i === rank && canAfford ? ' next' : ''}"></span>`;
    }

    const deltaHtml = maxed
      ? `<span class="fc-stat-cur">${node.effect(rank)}</span>`
      : rank > 0
      ? `<span class="fc-stat-cur">${node.effect(rank)}</span><span class="fc-arrow">→</span><span class="fc-stat-next">${node.effect(rank + 1)}</span>`
      : `<span class="fc-next-tag">NEXT</span><span class="fc-stat-next">${node.effect(1)}</span>`;

    const buyLabel = maxed
      ? `<span>MAX LEVEL INSTALLED</span>`
      : !unlocked
      ? `<span>UNLOCK PARENT NODE</span>`
      : canAfford
      ? `<span>INSTALL +1</span><span class="fc-buy-sep">·</span>${iconSvg(curIcon, 14)}<span>${cost.toLocaleString()} ${curLabel}</span>`
      : `${iconSvg(curIcon, 14)}<span>${cost.toLocaleString()} ${curLabel}</span>`;

    this.floatCardEl.style.setProperty('--branch-col', branchCol);
    this.floatCardEl.className = `tree-float-card state-${status}`;
    this.floatCardEl.innerHTML = `
      <div class="fc-header">
        <div class="fc-icon">${iconSvg(node.icon, 20)}</div>
        <div class="fc-title-wrap">
          <div class="fc-title">${node.name}</div>
          <div class="fc-branch">${node.branch.toUpperCase()}${node.keystone ? ' · KEYSTONE' : ''}</div>
        </div>
      </div>
      <div class="fc-body">
        <p class="fc-desc">${node.desc}</p>
        <div class="fc-delta">${deltaHtml}</div>
      </div>
      <div class="fc-rank-row">
        <span class="fc-rank-text">LV. ${rank} / ${node.maxRank}</span>
        <div class="fc-pips" aria-hidden="true">${pipsHtml}</div>
      </div>
      <button id="float-buy-btn" class="fc-buy-bar state-${status}" type="button" ${canAfford ? '' : 'disabled'}>
        ${buyLabel}
      </button>
    `;

    const buyBtn = this.floatCardEl.querySelector('#float-buy-btn');
    if (buyBtn && canAfford) {
      // Strict single-click / single-tap handler — zero hold-to-buy interval!
      const handleBuy = (e) => {
        e.stopPropagation();
        if (e.type === 'touchend') {
          e.preventDefault();
          this._lastTouchAt = performance.now();
          this._buySingleRank(node);
          return;
        }
        if (this._isRecentTouch()) return;
        this._buySingleRank(node);
      };
      buyBtn.addEventListener('click', handleBuy);
      buyBtn.addEventListener('touchend', handleBuy, { passive: false });
    }

    this._positionFloatingCard();
  }
}
