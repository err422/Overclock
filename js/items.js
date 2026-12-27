// 20 Unlimited Stackable Items (Duplicates Allowed!) + Arcade Slot Machine Opener
import { RARITIES, rollRarity } from './loadout.js';
import { iconSvg } from './icons.js';
import { sound } from './audio.js';

export const ITEM_POOL = [
  // COMMON (5)
  { id: 'item_coffee',  name: 'Overclock Espresso', icon: 'rapid_overclock', rarity: 'common',    desc: '+10% Move Speed & +8% Attack Speed per stack.' },
  { id: 'item_slug',    name: 'Tungsten Slug',      icon: 'heavy_caliber',   rarity: 'common',    desc: '+12% All Weapon Damage per stack.' },
  { id: 'item_plate',   name: 'Scrap Plating',      icon: 'hull',            rarity: 'common',    desc: '+22 Max Hull HP & +3% Armor per stack.' },
  { id: 'item_mag',     name: 'Copper Magnet',      icon: 'magnet',          rarity: 'common',    desc: '+25% XP Vacuum Range & +10% XP Gain per stack.' },
  { id: 'item_penny',   name: 'Lucky Chip',         icon: 'sk_luck',         rarity: 'common',    desc: '+10% Upgrade Luck & +12% Data Chips per stack.' },

  // UNCOMMON (5)
  { id: 'item_fang',     name: 'Vampire Fang',      icon: 'vampire',         rarity: 'uncommon',  desc: 'Restore +2.5 Hull HP on every kill per stack.' },
  { id: 'item_lens',     name: 'Optic Lens',        icon: 'crit_overdrive',  rarity: 'uncommon',  desc: '+8% Crit Chance & +0.2× Crit Damage per stack.' },
  { id: 'item_dash_shd', name: 'Phase Battery',     icon: 'shield',          rarity: 'uncommon',  desc: 'Dashing restores +18 Energy Shield (or +10 HP) per stack.' },
  { id: 'item_bounce',   name: 'Ricochet Core',     icon: 'ricochet',        rarity: 'uncommon',  desc: '+1 Screen Bounce on all projectiles per stack.' },
  { id: 'item_bossbane', name: 'Titan-Bane Chip',   icon: 'boss_core',       rarity: 'uncommon',  desc: '+22% Damage against Bosses & Elites per stack.' },

  // RARE (4)
  { id: 'item_tesla_proc', name: 'Arc Capacitor',   icon: 'tesla',           rarity: 'rare',      desc: '20% chance on hit (+12%/stack) to arc Chain Lightning.' },
  { id: 'item_cryo_nova',  name: 'Cryo Core',       icon: 'cryo_rounds',     rarity: 'rare',      desc: 'Eliminations trigger a Frost Nova that chills & damages nearby foes.' },
  { id: 'item_midas_crit', name: 'Midas Optic',     icon: 'greed',           rarity: 'rare',      desc: 'Critical hits have a 16% chance (+10%/stack) to mint +1 Data Chip.' },
  { id: 'item_shrapnel',   name: 'Shrapnel Shell',  icon: 'cluster',         rarity: 'rare',      desc: 'Killed enemies burst into 4 bouncing shrapnel rounds (+2/stack).' },

  // EPIC (4)
  { id: 'item_missile_proc', name: 'Micro-Missile Pod', icon: 'missiles',    rarity: 'epic',      desc: 'Every 5th shot fires homing micro-missiles (+1 missile/stack).' },
  { id: 'item_glass',        name: 'Glass Cannon Core', icon: 'evo_bloodrail', rarity: 'epic',    desc: '+45% Total Damage per stack, but -12% Max Hull HP!' },
  { id: 'item_oc_bat',       name: 'Chrono Battery',    icon: 'evo_phantom', rarity: 'epic',      desc: '+35% Overclock Charge & +1.0s Overclock Duration per stack.' },
  { id: 'item_prism',        name: 'Void Prism',        icon: 'split_barrel', rarity: 'epic',     desc: '+1 Bonus Projectile to ALL equipped weapons per stack!' },

  // LEGENDARY (2)
  { id: 'item_crown', name: 'Aegis Crown',          icon: 'prestige',        rarity: 'legendary', desc: '+100 Max HP, +80 Shield, +8% Armor, & +30% Total Damage per stack!' },
  { id: 'item_chaos', name: 'Chaos Engine',         icon: 'evo_stormbreaker', rarity: 'legendary', desc: 'Hits proc random Lightning, Missiles, OR Frost Novas +35% Luck!' },
];

export const ITEM_BY_ID = Object.fromEntries(ITEM_POOL.map((i) => [i.id, i]));

export function getChestCost(chestsOpened, discount = 0) {
  const base = 15 * Math.pow(1.42, chestsOpened);
  return Math.max(5, Math.round(base * (1 - discount)));
}

export function rollChestItem(runLevel, totalLuck, isBossChest = false) {
  const rar = rollRarity(runLevel, totalLuck, isBossChest);
  const matching = ITEM_POOL.filter((i) => i.rarity === rar.id);
  const pool = matching.length > 0 ? matching : ITEM_POOL;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function aggregateItemBonuses(runItems) {
  const c = (id) => runItems[id] || 0;
  return {
    dmgMult:
      (1 + c('item_slug') * 0.12) *
      (1 + c('item_glass') * 0.45) *
      (1 + c('item_crown') * 0.3),
    rofMult: 1 + c('item_coffee') * 0.08,
    speedMult: 1 + c('item_coffee') * 0.1,
    armorBonus: c('item_plate') * 0.03 + c('item_crown') * 0.08,
    magnetMult: 1 + c('item_mag') * 0.25,
    xpMult: 1 + c('item_mag') * 0.1,
    luckBonus: c('item_penny') * 0.1 + c('item_chaos') * 0.35,
    chipMult: 1 + c('item_penny') * 0.12,
    hpOnKill: c('item_fang') * 2.5,
    critBonus: c('item_lens') * 0.08,
    critDmgBonus: c('item_lens') * 0.2,
    dashShield: c('item_dash_shd') * 18,
    bounceBonus: c('item_bounce'),
    bossDmgMult: 1 + c('item_bossbane') * 0.22,
    teslaProcChance: c('item_tesla_proc') > 0 ? Math.min(0.85, 0.2 + (c('item_tesla_proc') - 1) * 0.12) : 0,
    cryoNovaStacks: c('item_cryo_nova'),
    midasCritChance: c('item_midas_crit') > 0 ? Math.min(0.8, 0.16 + (c('item_midas_crit') - 1) * 0.1) : 0,
    shrapnelCount: c('item_shrapnel') > 0 ? 4 + (c('item_shrapnel') - 1) * 2 : 0,
    missileProcCount: c('item_missile_proc'),
    ocChargeBonus: c('item_oc_bat') * 0.35,
    ocDurBonus: c('item_oc_bat') * 1.0,
    projBonus: c('item_prism'),
    chaosStacks: c('item_chaos'),
  };
}

// ---------- Arcade Slot Machine Opener Controller ----------
export class SlotMachineUI {
  constructor({ overlayEl, stripEl, resultEl, titleEl, skipHintEl, claimBtnEl }) {
    this.overlayEl = overlayEl;
    this.stripEl = stripEl;
    this.resultEl = resultEl;
    this.titleEl = titleEl;
    this.skipHintEl = skipHintEl;
    this.claimBtnEl = claimBtnEl;

    this.active = false;
    this.spinning = false;
    this.wonItem = null;
    this.onFinish = null;
    this.rafId = null;
    this.tickIdx = -1;
  }

  open(wonItem, isBossChest, onFinish) {
    this.active = true;
    this.spinning = true;
    this.wonItem = wonItem;
    this.onFinish = onFinish;

    const rar = RARITIES[wonItem.rarity];
    const isFakeout = wonItem.rarity === 'legendary';
    const isSlowRoll = wonItem.rarity === 'epic' || isFakeout;

    this.overlayEl.className = `overlay slot-overlay rarity-${wonItem.rarity}`;
    this.titleEl.textContent = isBossChest ? 'BOSS VAULT // SPINNING' : 'ITEM CHEST // SPINNING';
    this.resultEl.classList.add('hidden');
    this.claimBtnEl.classList.add('hidden');
    this.skipHintEl.classList.remove('hidden');

    // Build a 36-card reel with the winning item at index 28 (fakeout pauses briefly on 27!)
    const winIdx = 28;
    const totalCards = 34;
    const cardStep = 128; // 116px width + 12px gap
    const reelItems = [];

    for (let i = 0; i < totalCards; i++) {
      if (i === winIdx) {
        reelItems.push(wonItem);
      } else if (isFakeout && i === winIdx - 1) {
        // Put a decoy Common right before the Legendary for the fake-out!
        const commons = ITEM_POOL.filter((it) => it.rarity === 'common');
        reelItems.push(commons[Math.floor(Math.random() * commons.length)]);
      } else {
        reelItems.push(ITEM_POOL[Math.floor(Math.random() * ITEM_POOL.length)]);
      }
    }

    this.stripEl.innerHTML = reelItems
      .map(
        (it) => `
        <div class="slot-tile rarity-${it.rarity}">
          <div class="slot-tile-icon">${iconSvg(it.icon, 28)}</div>
          <div class="slot-tile-rar">${RARITIES[it.rarity].label}</div>
          <div class="slot-tile-name">${it.name}</div>
        </div>`
      )
      .join('');

    this.overlayEl.classList.remove('hidden');

    const viewportW = this.stripEl.parentElement.clientWidth || 560;
    const targetX = -(winIdx * cardStep + 58 - viewportW / 2);
    const fakeX = -((winIdx - 1) * cardStep + 58 - viewportW / 2);
    const startX = 0;

    const durMs =
      wonItem.rarity === 'legendary'
        ? 2350
        : wonItem.rarity === 'epic'
        ? 1850
        : wonItem.rarity === 'rare'
        ? 1500
        : wonItem.rarity === 'uncommon'
        ? 1250
        : 1000;

    this.targetX = targetX;
    this.tickIdx = -1;
    const t0 = performance.now();

    const animate = (now) => {
      if (!this.spinning) return;
      const elapsed = now - t0;
      const t = Math.min(1, elapsed / durMs);

      let curX;
      if (isFakeout) {
        // 0..0.76 eases right onto the decoy Common, 0.76..0.86 pauses, 0.86..1.0 GLITCH-JOLTS to Legendary!
        if (t < 0.76) {
          const p = t / 0.76;
          const ease = 1 - Math.pow(1 - p, 3.4);
          curX = startX + (fakeX - startX) * ease;
        } else if (t < 0.86) {
          curX = fakeX + (Math.random() - 0.5) * 3;
        } else {
          const p = (t - 0.86) / 0.14;
          const ease = 1 - Math.pow(1 - p, 2);
          curX = fakeX + (targetX - fakeX) * ease;
        }
      } else {
        const power = isSlowRoll ? 4.2 : 3.0;
        const ease = 1 - Math.pow(1 - t, power);
        curX = startX + (targetX - startX) * ease;
      }

      this.stripEl.style.transform = `translateX(${curX}px)`;

      // Play crisp mechanical tick every time a tile passes the center pointer
      const passedIdx = Math.floor((-curX + viewportW / 2) / cardStep);
      if (passedIdx !== this.tickIdx) {
        this.tickIdx = passedIdx;
        sound.playSlotTick(t);
      }

      if (t < 1) {
        this.rafId = requestAnimationFrame(animate);
      } else {
        this._revealResult(rar);
      }
    };

    this.rafId = requestAnimationFrame(animate);
  }

  skipOrClaim() {
    if (!this.active) return;
    if (this.spinning) {
      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.stripEl.style.transform = `translateX(${this.targetX}px)`;
      this._revealResult(RARITIES[this.wonItem.rarity]);
    } else {
      this.close();
    }
  }

  _revealResult(rar) {
    this.spinning = false;
    this.skipHintEl.classList.add('hidden');
    this.titleEl.textContent =
      rar.id === 'legendary'
        ? 'JACKPOT // LEGENDARY DROP!'
        : rar.id === 'epic'
        ? 'OVERCLOCKED // EPIC DROP!'
        : `${rar.label} ITEM ACQUIRED`;

    sound.playSlotWin(rar.id);

    this.overlayEl.classList.add('revealed');
    this.resultEl.innerHTML = `
      <div class="slot-res-icon">${iconSvg(this.wonItem.icon, 32)}</div>
      <div class="slot-res-info">
        <div class="slot-res-rar">${rar.label} ITEM</div>
        <div class="slot-res-name">${this.wonItem.name}</div>
        <div class="slot-res-desc">${this.wonItem.desc}</div>
      </div>
    `;
    this.resultEl.classList.remove('hidden');
    this.claimBtnEl.classList.remove('hidden');
  }

  close() {
    if (!this.active) return;
    this.active = false;
    this.spinning = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.overlayEl.classList.add('hidden');
    this.overlayEl.classList.remove('revealed');
    const cb = this.onFinish;
    const item = this.wonItem;
    this.onFinish = null;
    if (cb) cb(item);
  }
}
