// Open-Space Procedural World Engine:
// - 3 Distinct Multi-Layer Parallax Sector Backdrops (Asteroid Belt, Molten Core Forge, Quantum Abyss)
// - Sparse Solid & Destructible Terrain Landmarks (85%+ open flight lanes, zero-snag circle collision)
// - Interactive Sector Hazards (damage both enemies & player — NO boost pads!)
// - 5 Shared Core Shrines + 2 Sector-Exclusive Locations per Sector

export const CHUNK_SIZE = 1050;
export const SPAWN_SAFE_RADIUS = 340;

// Deterministic PRNG per chunk
export function hash2D(cx, cy, seed = 1337) {
  let h = (cx * 374761393 + cy * 668265263 + seed * 1442695041) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function makeChunkRng(cx, cy, seed = 1337) {
  let s = ((cx * 73856093) ^ (cy * 19349663) ^ (seed * 83492791)) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 5 Shared Core Shrines + 6 Sector-Exclusive Shrines (2 per sector)
export const SHRINE_DEFS = {
  // --- SHARED CORE SHRINES ---
  combat_altar: {
    id: 'combat_altar',
    name: 'COMBAT ALTAR',
    shortLabel: 'ALTAR',
    color: '#ff3b5c',
    accent: '#ffb830',
    mode: 'dual', // hold in ring OR tap E/Interact
    duration: 2.0,
    r: 68,
    desc: 'Summons an Elite Ambush — defeat them for a High-Tier Vault Chest.',
  },
  overcharge_beacon: {
    id: 'overcharge_beacon',
    name: 'OVERCHARGE BEACON',
    shortLabel: 'BEACON',
    color: '#3cf2ff',
    accent: '#7df9ff',
    mode: 'dual',
    duration: 2.6,
    r: 72,
    desc: 'Grants a permanent run stat surge (+Dmg, +RoF, +Crit, or +Speed).',
  },
  repair_dock: {
    id: 'repair_dock',
    name: 'REPAIR DOCK',
    shortLabel: 'REPAIR',
    color: '#4eff8f',
    accent: '#a8ffcb',
    mode: 'dual',
    duration: 1.8,
    r: 66,
    desc: 'Restores 45% Hull HP and fully recharges Energy Shields.',
  },
  cursed_shrine: {
    id: 'cursed_shrine',
    name: 'CURSED SHRINE',
    shortLabel: 'CURSED',
    color: '#d45cff',
    accent: '#ff2e97',
    mode: 'choice', // opens 2-choice trade modal on E/Interact or ring charge
    duration: 1.6,
    r: 64,
    desc: 'Trade risk or Hull for massive power.',
  },
  weapon_forge: {
    id: 'weapon_forge',
    name: 'WEAPON FORGE',
    shortLabel: 'FORGE',
    color: '#ffb830',
    accent: '#ffe07d',
    mode: 'choice',
    duration: 1.6,
    r: 66,
    desc: 'Temper an equipped weapon or reforge bonus traits.',
  },

  // --- SECTOR 01 EXCLUSIVE (ASTEROID BELT) ---
  ore_refinery: {
    id: 'ore_refinery',
    name: 'ORE REFINERY POD',
    shortLabel: 'REFINERY',
    color: '#3cf2ff',
    accent: '#ffb830',
    sector: 'standard',
    mode: 'dual',
    duration: 2.8,
    r: 74,
    desc: 'Extracts +95 Data Chips & deploys an autonomous Defense Turret.',
  },
  salvage_beacon: {
    id: 'salvage_beacon',
    name: 'SALVAGE BEACON',
    shortLabel: 'SALVAGE',
    color: '#7df9ff',
    accent: '#4eff8f',
    sector: 'standard',
    mode: 'dual',
    duration: 1.9,
    r: 64,
    desc: 'Calls down an armored supply drop (Repair, Magnet & Chips).',
  },

  // --- SECTOR 02 EXCLUSIVE (MOLTEN CORE FORGE) ---
  cooling_valve: {
    id: 'cooling_valve',
    name: 'COOLING VALVE',
    shortLabel: 'VALVE',
    color: '#ff8430',
    accent: '#3cf2ff',
    sector: 'overclocked',
    mode: 'dual',
    duration: 1.5,
    r: 66,
    desc: 'Vents a massive thermal shockwave that scorches all nearby hostiles.',
  },
  crucible_anvil: {
    id: 'crucible_anvil',
    name: 'CRUCIBLE ANVIL',
    shortLabel: 'CRUCIBLE',
    color: '#ff6a2b',
    accent: '#ffb830',
    sector: 'overclocked',
    mode: 'dual',
    duration: 2.2,
    r: 68,
    desc: 'Super-tempers your weapons (+20% Damage & +15% Crit Dmg).',
  },

  // --- SECTOR 03 EXCLUSIVE (QUANTUM ABYSS) ---
  phase_anchor: {
    id: 'phase_anchor',
    name: 'PHASE ANCHOR',
    shortLabel: 'ANCHOR',
    color: '#b86bff',
    accent: '#3cf2ff',
    sector: 'nightmare',
    mode: 'dual',
    duration: 2.1,
    r: 72,
    desc: 'Chrono-freezes nearby enemies for 4.5s & harvests +120 Chips.',
  },
  entropy_obelisk: {
    id: 'entropy_obelisk',
    name: 'ENTROPY OBELISK',
    shortLabel: 'ENTROPY',
    color: '#ff2e97',
    accent: '#b86bff',
    sector: 'nightmare',
    mode: 'choice',
    duration: 1.6,
    r: 66,
    desc: 'High-stakes Abyssal pact — embrace Corruption or claim Void Essence.',
  },
};

export const CORE_SHRINE_IDS = [
  'combat_altar',
  'overcharge_beacon',
  'repair_dock',
  'cursed_shrine',
  'weapon_forge',
];

export function getSectorShrinePool(sectorId) {
  const exclusives =
    sectorId === 'overclocked'
      ? ['cooling_valve', 'crucible_anvil']
      : sectorId === 'nightmare'
      ? ['phase_anchor', 'entropy_obelisk']
      : ['ore_refinery', 'salvage_beacon'];
  // Slightly weight sector exclusives so each sector's signature locations stand out
  return [...CORE_SHRINE_IDS, ...exclusives, ...exclusives];
}

// Build a jagged polygon contour for asteroids / monoliths / crystals
function makeRockShape(rng, sides, minScale, maxScale) {
  const pts = [];
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2 + (rng() - 0.5) * 0.22;
    const s = minScale + rng() * (maxScale - minScale);
    pts.push({ x: Math.cos(a) * s, y: Math.sin(a) * s });
  }
  return pts;
}

// Generate a sparse, open-space chunk (85%+ unobstructed flight space!)
export function generateChunk(cx, cy, sectorId, runSeed = 1337, threatScale = 1) {
  const rng = makeChunkRng(cx, cy, runSeed);
  const originX = cx * CHUNK_SIZE;
  const originY = cy * CHUNK_SIZE;
  const obstacles = [];
  const hazards = [];
  const shrines = [];

  const isTooCloseToSpawn = (x, y, pad = 0) => Math.hypot(x, y) < SPAWN_SAFE_RADIUS + pad;
  const overlapsExisting = (x, y, minGap) =>
    obstacles.some((o) => Math.hypot(o.x - x, o.y - y) < o.r + minGap) ||
    hazards.some((h) => Math.hypot(h.x - x, h.y - y) < h.r + minGap) ||
    shrines.some((s) => Math.hypot(s.x - x, s.y - y) < s.r + minGap);

  // 1. Sparse Landmark Cover Pocket (only 2-3 well-separated props per 1050x1050 chunk!)
  //    Total obstacle area is < 4% of chunk area, guaranteeing >= 85% open flight space.
  const propCount = rng() < 0.35 ? 2 : 3;
  for (let i = 0; i < propCount; i++) {
    const x = originX + 140 + rng() * (CHUNK_SIZE - 280);
    const y = originY + 140 + rng() * (CHUNK_SIZE - 280);
    if (isTooCloseToSpawn(x, y, 60)) continue;
    if (overlapsExisting(x, y, 220)) continue;

    // ~55% destructible, ~45% solid cover
    const destructible = rng() < 0.56;
    const baseHp = Math.round((destructible ? 95 : 99999) * (0.85 + threatScale * 0.25));

    if (sectorId === 'overclocked') {
      // Molten Core Forge: Solid Cooling Pylon OR Destructible Pressurized Slag Tank
      const r = destructible ? 26 + rng() * 8 : 34 + rng() * 12;
      obstacles.push({
        id: `obs_${cx}_${cy}_${i}`,
        x,
        y,
        r,
        sector: sectorId,
        kind: destructible ? 'slag_tank' : 'cooling_pylon',
        destructible,
        hp: baseHp,
        maxHp: baseHp,
        rot: rng() * Math.PI * 2,
        hitFlash: 0,
        shape: makeRockShape(rng, destructible ? 6 : 8, 0.88, 1.04),
      });
    } else if (sectorId === 'nightmare') {
      // Quantum Abyss: Solid Phase Obelisk OR Destructible Unstable Prism Crystal
      const r = destructible ? 24 + rng() * 10 : 32 + rng() * 14;
      obstacles.push({
        id: `obs_${cx}_${cy}_${i}`,
        x,
        y,
        r,
        sector: sectorId,
        kind: destructible ? 'prism_crystal' : 'phase_obelisk',
        destructible,
        hp: baseHp,
        maxHp: baseHp,
        rot: rng() * Math.PI * 2,
        hitFlash: 0,
        shape: makeRockShape(rng, destructible ? 5 : 6, 0.78, 1.12),
      });
    } else {
      // Asteroid Belt: Solid Iron Asteroid OR Destructible Crystal-Vein Ore Boulder
      const r = destructible ? 26 + rng() * 12 : 34 + rng() * 16;
      obstacles.push({
        id: `obs_${cx}_${cy}_${i}`,
        x,
        y,
        r,
        sector: sectorId,
        kind: destructible ? 'ore_boulder' : 'iron_asteroid',
        destructible,
        hp: baseHp,
        maxHp: baseHp,
        rot: rng() * Math.PI * 2,
        hitFlash: 0,
        shape: makeRockShape(rng, 8, 0.76, 1.08),
      });
    }
  }

  // 2. Interactive Sector Hazard (1 per ~65% of chunks — hurts enemies & player, ZERO boost pads!)
  if (rng() < 0.65) {
    const hx = originX + 200 + rng() * (CHUNK_SIZE - 400);
    const hy = originY + 200 + rng() * (CHUNK_SIZE - 400);
    if (!isTooCloseToSpawn(hx, hy, 90) && !overlapsExisting(hx, hy, 180)) {
      if (sectorId === 'overclocked') {
        hazards.push({
          id: `haz_${cx}_${cy}`,
          type: 'magma_vent',
          x: hx,
          y: hy,
          r: 72,
          cycle: 6.4,
          phaseTimer: rng() * 4.0,
          active: false,
          warned: false,
          tickTimer: 0.25,
        });
      } else if (sectorId === 'nightmare') {
        hazards.push({
          id: `haz_${cx}_${cy}`,
          type: 'reality_tear',
          x: hx,
          y: hy,
          r: 86,
          cycle: 5.5,
          phaseTimer: rng() * 4.0,
          active: false,
          warned: false,
          tickTimer: 0.28,
          angle: rng() * Math.PI * 2,
        });
      } else {
        hazards.push({
          id: `haz_${cx}_${cy}`,
          type: 'mining_laser',
          x: hx,
          y: hy,
          r: 22,
          beamLen: 360,
          angle: rng() * Math.PI * 2,
          sweepDir: rng() < 0.5 ? 1 : -1,
          cycle: 7.0,
          phaseTimer: rng() * 4.5,
          active: false,
          warned: false,
          tickTimer: 0.16,
        });
      }
    }
  }

  // 3. Interactive Shrine / World Location (~52% of non-origin chunks spawn a landmark shrine!)
  const isOriginChunk = cx === 0 && cy === 0;
  if (!isOriginChunk && rng() < 0.52) {
    const sx = originX + 240 + rng() * (CHUNK_SIZE - 480);
    const sy = originY + 240 + rng() * (CHUNK_SIZE - 480);
    if (!isTooCloseToSpawn(sx, sy, 120) && !overlapsExisting(sx, sy, 150)) {
      const pool = getSectorShrinePool(sectorId);
      const shrineId = pool[Math.floor(rng() * pool.length)];
      const def = SHRINE_DEFS[shrineId];
      shrines.push({
        uid: `shr_${cx}_${cy}`,
        type: def.id,
        name: def.name,
        shortLabel: def.shortLabel,
        color: def.color,
        accent: def.accent,
        mode: def.mode,
        x: sx,
        y: sy,
        r: def.r,
        progress: 0,
        duration: def.duration,
        claimed: false,
        ambushActive: false,
        ambushIds: [],
      });
    }
  }

  return { key: `${cx},${cy}`, cx, cy, obstacles, hazards, shrines };
}

// Smooth zero-snag circle-vs-circle obstacle pushout (ships glide smoothly around cover!)
export function resolveCircleObstacle(entity, obs) {
  const dx = entity.x - obs.x;
  const dy = entity.y - obs.y;
  const d = Math.hypot(dx, dy);
  const minD = entity.r + obs.r;
  if (d >= minD) return false;

  const nx = d > 0.001 ? dx / d : 1;
  const ny = d > 0.001 ? dy / d : 0;
  const overlap = minD - d;
  entity.x += nx * overlap;
  entity.y += ny * overlap;

  // Slide velocity along tangent so movement feels frictionless with zero corner snagging
  const vn = entity.vx * nx + entity.vy * ny;
  if (vn < 0) {
    entity.vx -= vn * nx;
    entity.vy -= vn * ny;
  }
  return true;
}

export function pointToSegmentDistWorld(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

// ================= MULTI-LAYER PARALLAX SECTOR BACKDROPS =================
// Strictly rendered in deep dark atmospheric layers (60% budget) underneath the combat plane!

export function drawSectorBackdrop(ctx, sectorId, camX, camY, W, H, time, gridPulse = 0) {
  if (sectorId === 'overclocked') {
    drawMoltenForgeBackdrop(ctx, camX, camY, W, H, time, gridPulse);
  } else if (sectorId === 'nightmare') {
    drawQuantumAbyssBackdrop(ctx, camX, camY, W, H, time, gridPulse);
  } else {
    drawAsteroidBeltBackdrop(ctx, camX, camY, W, H, time, gridPulse);
  }
}

// --- SECTOR 01: DEEP SPACE ASTEROID BELT ---
function drawAsteroidBeltBackdrop(ctx, camX, camY, W, H, time, gridPulse) {
  // Base deep space wash
  ctx.fillStyle = '#050811';
  ctx.fillRect(0, 0, W, H);

  // Subtle deep cosmic nebula glow (0.08 parallax)
  const nebTile = 900;
  const nx0 = Math.floor((camX * 0.08) / nebTile) - 1;
  const ny0 = Math.floor((camY * 0.08) / nebTile) - 1;
  for (let gx = nx0; gx <= nx0 + Math.ceil(W / nebTile) + 2; gx++) {
    for (let gy = ny0; gy <= ny0 + Math.ceil(H / nebTile) + 2; gy++) {
      const h = hash2D(gx, gy, 101);
      if (h < 0.45) continue;
      const sx = gx * nebTile - camX * 0.08 + hash2D(gx, gy, 102) * nebTile;
      const sy = gy * nebTile - camY * 0.08 + hash2D(gx, gy, 103) * nebTile;
      const rad = 260 + h * 220;
      const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, rad);
      if (h > 0.72) {
        grad.addColorStop(0, 'rgba(32, 95, 145, 0.13)');
        grad.addColorStop(1, 'rgba(5, 8, 17, 0)');
      } else {
        grad.addColorStop(0, 'rgba(42, 60, 118, 0.10)');
        grad.addColorStop(1, 'rgba(5, 8, 17, 0)');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Layer 1: Distant sharp starfield (0.14 parallax)
  const starTile = 260;
  const sx0 = Math.floor((camX * 0.14) / starTile) - 1;
  const sy0 = Math.floor((camY * 0.14) / starTile) - 1;
  for (let gx = sx0; gx <= sx0 + Math.ceil(W / starTile) + 2; gx++) {
    for (let gy = sy0; gy <= sy0 + Math.ceil(H / starTile) + 2; gy++) {
      for (let k = 0; k < 4; k++) {
        const rx = hash2D(gx * 7 + k, gy * 13 + k, 201);
        const ry = hash2D(gx * 11 + k, gy * 5 + k, 202);
        const px = gx * starTile - camX * 0.14 + rx * starTile;
        const py = gy * starTile - camY * 0.14 + ry * starTile;
        const tw = 0.25 + 0.45 * Math.abs(Math.sin(time * (1.2 + rx * 2) + gx + gy + k));
        ctx.fillStyle = k === 0 ? `rgba(140, 220, 255, ${tw})` : `rgba(210, 225, 245, ${tw * 0.7})`;
        const sz = rx > 0.85 ? 2 : 1.3;
        ctx.fillRect(px, py, sz, sz);
      }
    }
  }

  // Layer 2: Deep-parallax Orbital Mining Rig Girders & Distant Silhouette Asteroids (0.28 parallax)
  const rigTile = 680;
  const rx0 = Math.floor((camX * 0.28) / rigTile) - 1;
  const ry0 = Math.floor((camY * 0.28) / rigTile) - 1;
  ctx.save();
  for (let gx = rx0; gx <= rx0 + Math.ceil(W / rigTile) + 2; gx++) {
    for (let gy = ry0; gy <= ry0 + Math.ceil(H / rigTile) + 2; gy++) {
      const h = hash2D(gx, gy, 305);
      const cx = gx * rigTile - camX * 0.28 + rigTile * 0.5;
      const cy = gy * rigTile - camY * 0.28 + rigTile * 0.5;

      if (h > 0.58) {
        // Distant deep-space mining truss gantry + beacon light
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((h - 0.5) * 1.4);
        ctx.strokeStyle = 'rgba(72, 130, 170, 0.16)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-140, -18, 280, 36);
        ctx.beginPath();
        for (let t = -140; t < 140; t += 28) {
          ctx.moveTo(t, -18);
          ctx.lineTo(t + 28, 18);
          ctx.moveTo(t + 28, -18);
          ctx.lineTo(t, 18);
        }
        ctx.stroke();
        // Distant docking beacon pulse
        const blink = 0.2 + 0.35 * Math.max(0, Math.sin(time * 2.5 + gx * 3 + gy));
        ctx.fillStyle = `rgba(255, 184, 48, ${blink})`;
        ctx.beginPath();
        ctx.arc(-132, 0, 3, 0, Math.PI * 2);
        ctx.arc(132, 0, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (h < 0.36) {
        // Distant shadowed drifting mega-rock far below flight plane
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(h * 6.28 + time * 0.03);
        ctx.fillStyle = 'rgba(13, 21, 36, 0.72)';
        ctx.strokeStyle = 'rgba(65, 115, 155, 0.15)';
        ctx.lineWidth = 1.5;
        const rr = 58 + h * 90;
        ctx.beginPath();
        for (let s = 0; s < 7; s++) {
          const a = (s / 7) * Math.PI * 2;
          const sr = rr * (0.76 + hash2D(gx + s, gy - s, 319) * 0.3);
          const px = Math.cos(a) * sr;
          const py = Math.sin(a) * sr;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  }
  ctx.restore();

  // Layer 3: Subtle navigational range crosshair ticks (0.55 parallax) + drifting ore dust
  const navSp = 220;
  const nox = ((-camX * 0.55) % navSp + navSp) % navSp;
  const noy = ((-camY * 0.55) % navSp + navSp) % navSp;
  ctx.strokeStyle = `rgba(60, 242, 255, ${0.09 + gridPulse * 0.1})`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = nox; x <= W; x += navSp) {
    for (let y = noy; y <= H; y += navSp) {
      ctx.moveTo(x - 5, y);
      ctx.lineTo(x + 5, y);
      ctx.moveTo(x, y - 5);
      ctx.lineTo(x, y + 5);
    }
  }
  ctx.stroke();

  // Foreground drifting ore motes (0.75 parallax)
  const dustTile = 320;
  const dx0 = Math.floor((camX * 0.75) / dustTile) - 1;
  const dy0 = Math.floor((camY * 0.75) / dustTile) - 1;
  ctx.fillStyle = 'rgba(130, 225, 255, 0.18)';
  for (let gx = dx0; gx <= dx0 + Math.ceil(W / dustTile) + 2; gx++) {
    for (let gy = dy0; gy <= dy0 + Math.ceil(H / dustTile) + 2; gy++) {
      const h1 = hash2D(gx, gy, 411);
      const h2 = hash2D(gx, gy, 412);
      const px = gx * dustTile - camX * 0.75 + h1 * dustTile + Math.sin(time * 0.6 + gx) * 14;
      const py = gy * dustTile - camY * 0.75 + h2 * dustTile + Math.cos(time * 0.5 + gy) * 10;
      ctx.fillRect(px, py, 2.2, 2.2);
    }
  }
}

// --- SECTOR 02: MOLTEN CORE FORGE ---
function drawMoltenForgeBackdrop(ctx, camX, camY, W, H, time, gridPulse) {
  ctx.fillStyle = '#100608';
  ctx.fillRect(0, 0, W, H);

  // Layer 1: Deep magma channels flowing underneath the foundry (0.2 parallax)
  const channelSp = 440;
  const chX0 = Math.floor((camX * 0.2) / channelSp) - 1;
  const glowPulse = 0.08 + Math.sin(time * 1.8) * 0.025 + gridPulse * 0.06;

  ctx.save();
  for (let i = chX0; i <= chX0 + Math.ceil(W / channelSp) + 3; i++) {
    const baseX = i * channelSp - camX * 0.2;
    const width = 44 + hash2D(i, 7, 501) * 48;
    const grad = ctx.createLinearGradient(baseX - width, 0, baseX + width, 0);
    grad.addColorStop(0, 'rgba(255, 70, 20, 0)');
    grad.addColorStop(0.5, `rgba(255, 98, 28, ${glowPulse * 1.8})`);
    grad.addColorStop(1, 'rgba(255, 70, 20, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(baseX - width, 0);
    ctx.lineTo(baseX + width, 0);
    ctx.lineTo(baseX + width + H * 0.28, H);
    ctx.lineTo(baseX - width + H * 0.28, H);
    ctx.closePath();
    ctx.fill();

    // Inner bright molten seam
    ctx.strokeStyle = `rgba(255, 195, 75, ${glowPulse * 1.3})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(baseX, 0);
    ctx.lineTo(baseX + H * 0.28, H);
    ctx.stroke();
  }
  ctx.restore();

  // Layer 2: Parallax Foundry Cooling Pipes & Industrial Grating Catwalks (0.36 parallax)
  const pipeTile = 540;
  const px0 = Math.floor((camX * 0.36) / pipeTile) - 1;
  const py0 = Math.floor((camY * 0.36) / pipeTile) - 1;
  ctx.save();
  for (let gx = px0; gx <= px0 + Math.ceil(W / pipeTile) + 2; gx++) {
    for (let gy = py0; gy <= py0 + Math.ceil(H / pipeTile) + 2; gy++) {
      const h = hash2D(gx, gy, 530);
      const bx = gx * pipeTile - camX * 0.36;
      const by = gy * pipeTile - camY * 0.36;

      // Dark foundry deck girder plates
      ctx.fillStyle = 'rgba(26, 12, 14, 0.55)';
      ctx.strokeStyle = 'rgba(255, 120, 50, 0.13)';
      ctx.lineWidth = 1.5;
      if (h > 0.45) {
        // Horizontal cooling pipeline
        const py = by + pipeTile * (0.25 + h * 0.4);
        ctx.fillRect(bx, py - 14, pipeTile, 28);
        ctx.strokeRect(bx, py - 14, pipeTile, 28);
        // Pipe flange rings
        ctx.strokeStyle = 'rgba(255, 165, 64, 0.22)';
        for (let fx = 60; fx < pipeTile; fx += 140) {
          ctx.beginPath();
          ctx.moveTo(bx + fx, py - 18);
          ctx.lineTo(bx + fx, py + 18);
          ctx.stroke();
        }
      } else {
        // Heavy hexagonal furnace grate
        const cx = bx + pipeTile * 0.5;
        const cy = by + pipeTile * 0.5;
        ctx.beginPath();
        for (let s = 0; s < 6; s++) {
          const a = (s / 6) * Math.PI * 2;
          const vx = cx + Math.cos(a) * 95;
          const vy = cy + Math.sin(a) * 95;
          if (s === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
  }
  ctx.restore();

  // Layer 3: Subtle industrial hex-strut framing ticks (0.6 parallax) + rising embers
  const sp = 210;
  const ox = ((-camX * 0.6) % sp + sp) % sp;
  const oy = ((-camY * 0.6) % sp + sp) % sp;
  ctx.strokeStyle = `rgba(255, 132, 48, ${0.07 + gridPulse * 0.09})`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = ox; x <= W; x += sp) {
    for (let y = oy; y <= H; y += sp) {
      ctx.moveTo(x - 7, y - 4);
      ctx.lineTo(x, y - 8);
      ctx.lineTo(x + 7, y - 4);
    }
  }
  ctx.stroke();

  // Rising forge embers (0.78 parallax)
  const eTile = 260;
  const ex0 = Math.floor((camX * 0.78) / eTile) - 1;
  const ey0 = Math.floor((camY * 0.78 + time * 36) / eTile) - 1;
  for (let gx = ex0; gx <= ex0 + Math.ceil(W / eTile) + 2; gx++) {
    for (let gy = ey0; gy <= ey0 + Math.ceil(H / eTile) + 2; gy++) {
      const h1 = hash2D(gx, gy, 577);
      const h2 = hash2D(gx, gy, 578);
      const px = gx * eTile - camX * 0.78 + h1 * eTile + Math.sin(time * 2 + gy) * 18;
      const py = gy * eTile - (camY * 0.78 + time * 36) + h2 * eTile;
      const a = 0.25 + 0.35 * Math.abs(Math.sin(time * 3 + gx * 2));
      ctx.fillStyle = h1 > 0.5 ? `rgba(255, 184, 48, ${a})` : `rgba(255, 92, 38, ${a})`;
      ctx.beginPath();
      ctx.arc(px, py, h1 > 0.7 ? 2.4 : 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// --- SECTOR 03: QUANTUM ABYSS ---
function drawQuantumAbyssBackdrop(ctx, camX, camY, W, H, time, gridPulse) {
  ctx.fillStyle = '#070412';
  ctx.fillRect(0, 0, W, H);

  // Layer 1: Abyssal event-horizon arcs & void nebulas (0.14 parallax)
  const vTile = 820;
  const vx0 = Math.floor((camX * 0.14) / vTile) - 1;
  const vy0 = Math.floor((camY * 0.14) / vTile) - 1;
  for (let gx = vx0; gx <= vx0 + Math.ceil(W / vTile) + 2; gx++) {
    for (let gy = vy0; gy <= vy0 + Math.ceil(H / vTile) + 2; gy++) {
      const h = hash2D(gx, gy, 701);
      if (h < 0.38) continue;
      const cx = gx * vTile - camX * 0.14 + hash2D(gx, gy, 702) * vTile;
      const cy = gy * vTile - camY * 0.14 + hash2D(gx, gy, 703) * vTile;
      const rad = 190 + h * 180;
      const grad = ctx.createRadialGradient(cx, cy, rad * 0.15, cx, cy, rad);
      grad.addColorStop(0, 'rgba(130, 50, 210, 0.13)');
      grad.addColorStop(0.6, 'rgba(255, 46, 151, 0.05)');
      grad.addColorStop(1, 'rgba(7, 4, 18, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();

      // Warped horizon ring silhouette
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(time * 0.06 * (h > 0.65 ? 1 : -1) + h * 6);
      ctx.strokeStyle = `rgba(184, 107, 255, ${0.13 + gridPulse * 0.08})`;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([28, 22]);
      ctx.beginPath();
      ctx.arc(0, 0, rad * 0.62, 0, Math.PI * 1.55);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  // Layer 2: Distant floating shattered monolith silhouettes below flight plane (0.3 parallax)
  const mTile = 620;
  const mx0 = Math.floor((camX * 0.3) / mTile) - 1;
  const my0 = Math.floor((camY * 0.3) / mTile) - 1;
  for (let gx = mx0; gx <= mx0 + Math.ceil(W / mTile) + 2; gx++) {
    for (let gy = my0; gy <= my0 + Math.ceil(H / mTile) + 2; gy++) {
      const h = hash2D(gx, gy, 740);
      if (h < 0.42) continue;
      const cx = gx * mTile - camX * 0.3 + hash2D(gx, gy, 741) * mTile;
      const cy = gy * mTile - camY * 0.3 + hash2D(gx, gy, 742) * mTile;
      const bob = Math.sin(time * 0.9 + gx * 2 + gy) * 9;

      ctx.save();
      ctx.translate(cx, cy + bob);
      ctx.rotate((h - 0.5) * 1.2);
      ctx.fillStyle = 'rgba(18, 10, 36, 0.72)';
      ctx.strokeStyle = 'rgba(184, 107, 255, 0.2)';
      ctx.lineWidth = 1.4;
      const w = 24 + h * 34;
      const len = 80 + h * 90;
      ctx.beginPath();
      ctx.moveTo(0, -len * 0.5);
      ctx.lineTo(w * 0.5, -len * 0.15);
      ctx.lineTo(w * 0.35, len * 0.5);
      ctx.lineTo(-w * 0.35, len * 0.5);
      ctx.lineTo(-w * 0.5, -len * 0.15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Subtle violet rune seam
      ctx.strokeStyle = 'rgba(255, 46, 151, 0.24)';
      ctx.beginPath();
      ctx.moveTo(0, -len * 0.32);
      ctx.lineTo(0, len * 0.28);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Layer 3: Drifting quantum phase motes & fractured reality ticks (0.68 parallax)
  const qTile = 240;
  const qx0 = Math.floor((camX * 0.68) / qTile) - 1;
  const qy0 = Math.floor((camY * 0.68) / qTile) - 1;
  for (let gx = qx0; gx <= qx0 + Math.ceil(W / qTile) + 2; gx++) {
    for (let gy = qy0; gy <= qy0 + Math.ceil(H / qTile) + 2; gy++) {
      const h1 = hash2D(gx, gy, 790);
      const h2 = hash2D(gx, gy, 791);
      const px = gx * qTile - camX * 0.68 + h1 * qTile;
      const py = gy * qTile - camY * 0.68 + h2 * qTile;
      const pulse = 0.18 + 0.32 * Math.abs(Math.sin(time * 2.4 + gx + gy));
      ctx.strokeStyle = h1 > 0.5 ? `rgba(184, 107, 255, ${pulse})` : `rgba(255, 46, 151, ${pulse})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(px - 6, py);
      ctx.lineTo(px + 6, py);
      ctx.stroke();
    }
  }
}

// ================= RENDERING COVER, HAZARDS & SHRINES =================

export function drawWorldObstacles(ctx, obstacles, time) {
  for (const o of obstacles) {
    ctx.save();
    ctx.translate(o.x, o.y);
    ctx.rotate(o.rot);

    const dmgRatio = o.destructible ? 1 - o.hp / o.maxHp : 0;
    const flash = o.hitFlash > 0;

    if (o.kind === 'iron_asteroid' || o.kind === 'ore_boulder') {
      const isOre = o.kind === 'ore_boulder';
      ctx.fillStyle = flash ? '#263854' : isOre ? '#101c2d' : '#131824';
      ctx.strokeStyle = flash ? '#ffffff' : isOre ? '#3cf2ff' : '#4a607a';
      ctx.lineWidth = isOre ? 2.2 : 2;
      ctx.beginPath();
      o.shape.forEach((pt, idx) => {
        const px = pt.x * o.r;
        const py = pt.y * o.r;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner rocky facet shading
      ctx.strokeStyle = isOre ? 'rgba(60, 242, 255, 0.32)' : 'rgba(130, 165, 200, 0.22)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-o.r * 0.45, -o.r * 0.25);
      ctx.lineTo(o.r * 0.12, o.r * 0.08);
      ctx.lineTo(o.r * 0.45, -o.r * 0.32);
      ctx.stroke();

      if (isOre) {
        // Glowing cyan-gold crystal ore veins (visual cue: destructible for Chips!)
        const pulse = 0.7 + Math.sin(time * 4 + o.x) * 0.3;
        ctx.fillStyle = `rgba(255, 184, 48, ${pulse})`;
        ctx.beginPath();
        ctx.moveTo(o.r * 0.18, -o.r * 0.42);
        ctx.lineTo(o.r * 0.38, -o.r * 0.12);
        ctx.lineTo(o.r * 0.08, -o.r * 0.05);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = `rgba(60, 242, 255, ${pulse})`;
        ctx.beginPath();
        ctx.moveTo(-o.r * 0.35, o.r * 0.15);
        ctx.lineTo(-o.r * 0.05, o.r * 0.38);
        ctx.lineTo(-o.r * 0.25, o.r * 0.42);
        ctx.closePath();
        ctx.fill();
      }
    } else if (o.kind === 'cooling_pylon' || o.kind === 'slag_tank') {
      const isTank = o.kind === 'slag_tank';
      ctx.fillStyle = flash ? '#4a2418' : isTank ? '#240f0c' : '#1b1214';
      ctx.strokeStyle = flash ? '#ffffff' : isTank ? '#ff8430' : '#7a5248';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      o.shape.forEach((pt, idx) => {
        const px = pt.x * o.r;
        const py = pt.y * o.r;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (isTank) {
        // Pressurized glowing magma core ring (visual cue: explosive!)
        const pulse = 0.6 + Math.sin(time * 7 + o.y) * 0.35;
        ctx.fillStyle = `rgba(255, 100, 30, ${pulse})`;
        ctx.beginPath();
        ctx.arc(0, 0, o.r * 0.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffb830';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, o.r * 0.62, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        // Solid cooling pylon heatsink ribs
        ctx.strokeStyle = 'rgba(255, 132, 48, 0.35)';
        ctx.lineWidth = 2;
        ctx.strokeRect(-o.r * 0.44, -o.r * 0.44, o.r * 0.88, o.r * 0.88);
        ctx.fillStyle = '#ff8430';
        ctx.fillRect(-4, -4, 8, 8);
      }
    } else {
      // Quantum Abyss: Solid Phase Obelisk OR Destructible Prism Crystal
      const isPrism = o.kind === 'prism_crystal';
      ctx.fillStyle = flash ? '#3a225c' : isPrism ? '#1b0d30' : '#120b22';
      ctx.strokeStyle = flash ? '#ffffff' : isPrism ? '#ff2e97' : '#7b52b8';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      o.shape.forEach((pt, idx) => {
        const px = pt.x * o.r;
        const py = pt.y * o.r;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (isPrism) {
        const pulse = 0.65 + Math.sin(time * 6 + o.x) * 0.35;
        ctx.strokeStyle = `rgba(255, 46, 151, ${pulse})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -o.r * 0.65);
        ctx.lineTo(o.r * 0.45, 0);
        ctx.lineTo(0, o.r * 0.65);
        ctx.lineTo(-o.r * 0.45, 0);
        ctx.closePath();
        ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(184, 107, 255, 0.4)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, o.r * 0.38, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Fracture cracks on damaged destructible cover
    if (dmgRatio > 0.15) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-o.r * 0.35, -o.r * 0.25);
      ctx.lineTo(0, 0);
      ctx.lineTo(o.r * 0.42, o.r * 0.22);
      if (dmgRatio > 0.5) {
        ctx.moveTo(o.r * 0.25, -o.r * 0.45);
        ctx.lineTo(0, 0);
        ctx.lineTo(-o.r * 0.38, o.r * 0.35);
      }
      ctx.stroke();
    }

    ctx.restore();
  }
}

export function drawWorldHazards(ctx, hazards, time) {
  for (const h of hazards) {
    ctx.save();
    ctx.translate(h.x, h.y);

    if (h.type === 'mining_laser') {
      // Industrial emitter pylon
      const chargePct = h.active ? 1 : Math.max(0, (h.phaseTimer - (h.cycle - 1.3)) / 1.3);
      ctx.fillStyle = '#0e1624';
      ctx.strokeStyle = h.active ? '#ffb830' : chargePct > 0 ? '#3cf2ff' : '#4a647f';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let s = 0; s < 6; s++) {
        const a = (s / 6) * Math.PI * 2;
        const px = Math.cos(a) * h.r;
        const py = Math.sin(a) * h.r;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Subtle core windup glow (hardcore telegraph)
      ctx.fillStyle = h.active
        ? '#ffb830'
        : chargePct > 0
        ? `rgba(255, 184, 48, ${0.35 + chargePct * 0.65})`
        : 'rgba(60, 242, 255, 0.35)';
      ctx.beginPath();
      ctx.arc(0, 0, 6 + chargePct * 4, 0, Math.PI * 2);
      ctx.fill();

      const bx = Math.cos(h.angle) * h.beamLen;
      const by = Math.sin(h.angle) * h.beamLen;
      if (h.active) {
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(255, 165, 48, 0.85)';
        ctx.lineWidth = 13;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(bx, by);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(bx, by);
        ctx.stroke();
      } else if (chargePct > 0.25) {
        // Subtle thin aim glint right before ignition
        ctx.strokeStyle = `rgba(255, 184, 48, ${chargePct * 0.45})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(bx * 0.55, by * 0.55);
        ctx.stroke();
      }
    } else if (h.type === 'magma_vent') {
      const warnPct = h.active ? 1 : Math.max(0, (h.phaseTimer - (h.cycle - 1.4)) / 1.4);
      // Industrial grate base
      ctx.fillStyle = h.active
        ? 'rgba(255, 92, 24, 0.38)'
        : warnPct > 0
        ? `rgba(255, 150, 40, ${0.08 + warnPct * 0.16})`
        : 'rgba(255, 100, 36, 0.05)';
      ctx.strokeStyle = h.active
        ? '#ff4422'
        : warnPct > 0
        ? `rgba(255, 184, 48, ${0.35 + warnPct * 0.55})`
        : 'rgba(255, 120, 48, 0.26)';
      ctx.lineWidth = h.active ? 2.8 : 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, h.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Recessed pressure louver bars
      ctx.strokeStyle = h.active ? '#ffb830' : 'rgba(255, 132, 48, 0.25)';
      ctx.lineWidth = 1.4;
      for (const oy of [-18, 0, 18]) {
        ctx.beginPath();
        ctx.moveTo(-h.r * 0.55, oy);
        ctx.lineTo(h.r * 0.55, oy);
        ctx.stroke();
      }

      if (h.active) {
        const inner = h.r * (0.45 + Math.sin(time * 22) * 0.15);
        ctx.fillStyle = 'rgba(255, 220, 110, 0.45)';
        ctx.beginPath();
        ctx.arc(0, 0, inner, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (h.type === 'reality_tear') {
      const pulse = 1 + Math.sin(time * 5 + h.x) * 0.08;
      ctx.fillStyle = 'rgba(130, 50, 220, 0.10)';
      ctx.strokeStyle = 'rgba(255, 46, 151, 0.46)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, h.r * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Swirl arcs
      ctx.rotate(time * 2.2 + (h.angle || 0));
      ctx.strokeStyle = '#b86bff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, h.r * 0.52, 0, Math.PI * 1.15);
      ctx.stroke();
      ctx.strokeStyle = '#ff2e97';
      ctx.beginPath();
      ctx.arc(0, 0, h.r * 0.28, Math.PI, Math.PI * 2.1);
      ctx.stroke();

      // Dark void slit core
      ctx.fillStyle = '#04010a';
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    ctx.restore();
  }
}

export function drawWorldShrines(ctx, shrines, player, time, isTouchDevice = false) {
  for (const sh of shrines) {
    if (sh.claimed) continue;
    const pct = Math.max(0, Math.min(1, sh.progress / sh.duration));
    const near = player ? Math.hypot(player.x - sh.x, player.y - sh.y) < sh.r + 36 : false;

    ctx.save();
    ctx.translate(sh.x, sh.y);

    // Subtle ground capture zone
    ctx.fillStyle = sh.color + (near ? '26' : '12');
    ctx.beginPath();
    ctx.arc(0, 0, sh.r, 0, Math.PI * 2);
    ctx.fill();

    // Dashed outer perimeter ring
    ctx.strokeStyle = sh.color + '88';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, sh.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Active progress arc
    if (pct > 0) {
      ctx.strokeStyle = sh.accent;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, sh.r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
      ctx.stroke();
    }

    // Distinct architectural monolith/beacon core per shrine archetype
    ctx.save();
    const hover = Math.sin(time * 3 + sh.x) * 2.5;
    ctx.translate(0, hover);
    ctx.fillStyle = '#090d18';
    ctx.strokeStyle = sh.color;
    ctx.lineWidth = 2.2;

    if (sh.type === 'combat_altar' || sh.type === 'cursed_shrine' || sh.type === 'entropy_obelisk') {
      // Tall sharp ritual diamond-obelisk
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(15, 0);
      ctx.lineTo(0, 22);
      ctx.lineTo(-15, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = sh.accent;
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (sh.type === 'repair_dock') {
      // Octagonal med-bay pad with crisp cross
      ctx.beginPath();
      for (let s = 0; s < 8; s++) {
        const a = (s / 8) * Math.PI * 2 + Math.PI / 8;
        const px = Math.cos(a) * 18;
        const py = Math.sin(a) * 18;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#4eff8f';
      ctx.fillRect(-3, -10, 6, 20);
      ctx.fillRect(-10, -3, 20, 6);
    } else if (sh.type === 'weapon_forge' || sh.type === 'crucible_anvil') {
      // Industrial forge anvil frame
      ctx.beginPath();
      ctx.moveTo(-18, -8);
      ctx.lineTo(18, -8);
      ctx.lineTo(12, 8);
      ctx.lineTo(16, 15);
      ctx.lineTo(-16, 15);
      ctx.lineTo(-12, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = sh.accent;
      ctx.fillRect(-9, -4, 18, 4);
    } else {
      // Spire beacon with rotating satellite ring
      ctx.rotate(time * 0.9);
      ctx.strokeRect(-12, -12, 24, 24);
      ctx.fillRect(-12, -12, 24, 24);
      ctx.rotate(-time * 1.8);
      ctx.strokeStyle = sh.accent;
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Clean label + interaction hint
    ctx.fillStyle = sh.color;
    ctx.font = '800 10px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(sh.name, 0, -sh.r - 10);

    if (sh.ambushActive) {
      ctx.fillStyle = '#ffb830';
      ctx.font = '800 10px Inter, system-ui, sans-serif';
      ctx.fillText('DEFEAT AMBUSH SQUAD', 0, sh.r + 16);
    } else if (near) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 10px Inter, system-ui, sans-serif';
      const hint = isTouchDevice
        ? sh.mode === 'choice'
          ? 'HOLD OR TAP INTERACT'
          : `CHARGING ${Math.round(pct * 100)}% · TAP INTERACT`
        : sh.mode === 'choice'
        ? '[E] INSPECT OR HOLD'
        : `CHARGING ${Math.round(pct * 100)}% · [E] ACTIVATE`;
      ctx.fillText(hint, 0, sh.r + 16);
    }

    ctx.restore();
  }
}
