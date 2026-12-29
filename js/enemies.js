// Sector-Exclusive Enemy Rosters (4 Core + 12 Sector Exclusives), Distinct AI Policies,
// Hardcore Subtle Telegraphs (Glow + Audio Windups), and Multi-Part Vector Rendering

export const CORE_ENEMIES = ['swarmer', 'shooter', 'charger', 'bruiser'];

export const SECTOR_ENEMIES = {
  standard: ['drill_crawler', 'ore_hauler', 'survey_drone', 'prospector_sniper'],
  overclocked: ['slag_mortar', 'furnace_igniter', 'crucible_juggernaut', 'spark_welder'],
  nightmare: ['phase_stalker', 'rift_weaver', 'null_prism', 'abyssal_splitcore'],
};

export function getSectorEnemyPool(sectorId, elapsed = 0) {
  const sec = SECTOR_ENEMIES[sectorId] || SECTOR_ENEMIES.standard;
  const pool = [
    { type: 'swarmer', w: 28 },
    { type: sec[0], w: 18 }, // Signature early sector enemy immediately visible!
    { type: 'shooter', w: 14 },
  ];
  if (elapsed > 10) {
    pool.push({ type: sec[1], w: 15 });
    pool.push({ type: 'charger', w: 12 });
  }
  if (elapsed > 24) {
    pool.push({ type: sec[2], w: 14 });
    pool.push({ type: 'bruiser', w: 10 });
  }
  if (elapsed > 42) {
    pool.push({ type: sec[3], w: 13 });
  }
  return pool;
}

export function pickSectorEnemyType(sectorId, elapsed = 0, rng = Math.random) {
  const pool = getSectorEnemyPool(sectorId, elapsed);
  const total = pool.reduce((sum, p) => sum + p.w, 0);
  let r = rng() * total;
  for (const p of pool) {
    r -= p.w;
    if (r <= 0) return p.type;
  }
  return pool[0].type;
}

export function getSectorElitePool(sectorId) {
  if (sectorId === 'overclocked') return ['crucible_juggernaut', 'slag_mortar', 'bruiser', 'furnace_igniter'];
  if (sectorId === 'nightmare') return ['phase_stalker', 'null_prism', 'abyssal_splitcore', 'rift_weaver'];
  return ['drill_crawler', 'ore_hauler', 'bruiser', 'prospector_sniper'];
}

export function createEnemyStats(type, { id, x, y, scale, dmgScale, spdMult, eliteHp, eliteSize, mini = false, elapsed = 0 }) {
  const randRange = (a, b) => a + Math.random() * (b - a);

  switch (type) {
    // --- 4 SHARED CORE ENEMIES ---
    case 'swarmer':
      return {
        id, type, x, y, vx: 0, vy: 0,
        r: (mini ? 10 : 13) * eliteSize,
        hp: Math.round((mini ? 24 : 38) * scale * eliteHp),
        damage: Math.round((mini ? 12 : 18) * dmgScale),
        speed: ((mini ? 225 : 184) + Math.min(95, elapsed * 0.35)) * spdMult,
        color: '#ff2e97', score: mini ? 40 : 80, xp: mini ? 7 : 13,
      };
    case 'shooter':
      return {
        id, type, x, y, vx: 0, vy: 0,
        r: 15 * eliteSize,
        hp: Math.round(58 * scale * eliteHp),
        damage: Math.round(20 * dmgScale),
        bulletDamage: Math.round(20 * dmgScale),
        speed: (125 + Math.min(60, elapsed * 0.22)) * spdMult,
        color: '#ffb830', score: 120, xp: 19,
        fireTimer: randRange(0.85, 1.6), strafeDir: Math.random() < 0.5 ? 1 : -1,
      };
    case 'charger':
      return {
        id, type, x, y, vx: 0, vy: 0,
        r: 15 * eliteSize,
        hp: Math.round(72 * scale * eliteHp),
        damage: Math.round(28 * dmgScale),
        speed: 132 * spdMult,
        color: '#ff4242', score: 140, xp: 24,
        chargeState: 'approach', stateTimer: randRange(0.85, 1.4), dashAngle: 0,
      };
    case 'bruiser':
      return {
        id, type, x, y, vx: 0, vy: 0,
        r: 20 * eliteSize,
        hp: Math.round(185 * scale * eliteHp),
        damage: Math.round(30 * dmgScale),
        speed: 102 * spdMult,
        color: '#2bb8ff', score: 210, xp: 34,
        shieldAngle: 0,
      };

    // --- SECTOR 01 EXCLUSIVES: ASTEROID BELT ---
    case 'drill_crawler':
      return {
        id, type, x, y, vx: 0, vy: 0,
        r: 16 * eliteSize,
        hp: Math.round(92 * scale * eliteHp),
        damage: Math.round(26 * dmgScale),
        speed: 148 * spdMult,
        color: '#ffb830', score: 155, xp: 25,
        drillState: 'stalk', stateTimer: randRange(1.2, 2.0), dashAngle: 0,
        breaksCover: true,
      };
    case 'ore_hauler':
      return {
        id, type, x, y, vx: 0, vy: 0,
        r: 21 * eliteSize,
        hp: Math.round(165 * scale * eliteHp),
        damage: Math.round(22 * dmgScale),
        bulletDamage: Math.round(26 * dmgScale),
        speed: 88 * spdMult,
        color: '#3cf2ff', score: 210, xp: 32, chips: 10,
        mineTimer: randRange(1.6, 2.6),
      };
    case 'survey_drone':
      return {
        id, type, x, y, vx: 0, vy: 0,
        r: 14 * eliteSize,
        hp: Math.round(54 * scale * eliteHp),
        damage: Math.round(18 * dmgScale),
        bulletDamage: Math.round(17 * dmgScale),
        speed: 162 * spdMult,
        color: '#7df9ff', score: 135, xp: 22,
        orbitDir: Math.random() < 0.5 ? 1 : -1,
        fireTimer: randRange(1.1, 1.9),
      };
    case 'prospector_sniper':
      return {
        id, type, x, y, vx: 0, vy: 0,
        r: 15 * eliteSize,
        hp: Math.round(64 * scale * eliteHp),
        damage: Math.round(22 * dmgScale),
        bulletDamage: Math.round(36 * dmgScale),
        speed: 112 * spdMult,
        color: '#00ff9d', score: 185, xp: 29,
        aimState: 'move', aimTimer: randRange(1.3, 2.0), aimAngle: 0,
      };

    // --- SECTOR 02 EXCLUSIVES: MOLTEN CORE FORGE ---
    case 'slag_mortar':
      return {
        id, type, x, y, vx: 0, vy: 0,
        r: 18 * eliteSize,
        hp: Math.round(115 * scale * eliteHp),
        damage: Math.round(24 * dmgScale),
        bulletDamage: Math.round(32 * dmgScale),
        speed: 90 * spdMult,
        color: '#ff6a2b', score: 195, xp: 31,
        mortarTimer: randRange(1.6, 2.6),
      };
    case 'furnace_igniter':
      return {
        id, type, x, y, vx: 0, vy: 0,
        r: 15 * eliteSize,
        hp: Math.round(78 * scale * eliteHp),
        damage: Math.round(26 * dmgScale),
        bulletDamage: Math.round(18 * dmgScale),
        speed: 168 * spdMult,
        color: '#ff8430', score: 165, xp: 26,
        burstTimer: randRange(0.9, 1.5),
      };
    case 'crucible_juggernaut':
      return {
        id, type, x, y, vx: 0, vy: 0,
        r: 23 * eliteSize,
        hp: Math.round(225 * scale * eliteHp),
        damage: Math.round(34 * dmgScale),
        bulletDamage: Math.round(24 * dmgScale),
        speed: 86 * spdMult,
        color: '#ff3b5c', score: 260, xp: 40,
        ventState: 'march', ventTimer: randRange(2.0, 3.0),
      };
    case 'spark_welder':
      return {
        id, type, x, y, vx: 0, vy: 0,
        r: 13 * eliteSize,
        hp: Math.round(62 * scale * eliteHp),
        damage: Math.round(14 * dmgScale),
        speed: 152 * spdMult,
        color: '#ffb830', score: 170, xp: 28,
        healTargetId: null, healTick: 0.4,
      };

    // --- SECTOR 03 EXCLUSIVES: QUANTUM ABYSS ---
    case 'phase_stalker':
      return {
        id, type, x, y, vx: 0, vy: 0,
        r: 15 * eliteSize,
        hp: Math.round(86 * scale * eliteHp),
        damage: Math.round(30 * dmgScale),
        speed: 165 * spdMult,
        color: '#ff2e97', score: 210, xp: 34,
        blinkState: 'hunt', blinkTimer: randRange(1.6, 2.5),
      };
    case 'rift_weaver':
      return {
        id, type, x, y, vx: 0, vy: 0,
        r: 19 * eliteSize,
        hp: Math.round(135 * scale * eliteHp),
        damage: Math.round(22 * dmgScale),
        bulletDamage: Math.round(22 * dmgScale),
        speed: 96 * spdMult,
        color: '#d45cff', score: 245, xp: 38,
        riftTimer: randRange(2.2, 3.4),
      };
    case 'null_prism':
      return {
        id, type, x, y, vx: 0, vy: 0,
        r: 17 * eliteSize,
        hp: Math.round(125 * scale * eliteHp),
        damage: Math.round(26 * dmgScale),
        bulletDamage: Math.round(22 * dmgScale),
        speed: 110 * spdMult,
        color: '#b86bff', score: 225, xp: 35,
        fireTimer: randRange(1.3, 2.0),
      };
    case 'abyssal_splitcore':
    case 'splitter':
      return {
        id, type: 'abyssal_splitcore', x, y, vx: 0, vy: 0,
        r: 22 * eliteSize,
        hp: Math.round(160 * scale * eliteHp),
        damage: Math.round(28 * dmgScale),
        speed: (104 + Math.min(40, elapsed * 0.16)) * spdMult,
        color: '#b86bff', score: 235, xp: 38,
      };
    default:
      return {
        id, type: 'swarmer', x, y, vx: 0, vy: 0,
        r: 13 * eliteSize,
        hp: Math.round(38 * scale * eliteHp),
        damage: Math.round(18 * dmgScale),
        speed: 184 * spdMult,
        color: '#ff2e97', score: 80, xp: 13,
      };
  }
}

// Update AI for the 12 Sector-Exclusive enemies (returns true if handled)
export function updateSectorEnemyAI(e, dt, speedMult, toPlayer, dPlayer, state, helpers) {
  const p = state.player;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const angleDiff = (a, b) => {
    let d = (a - b + Math.PI) % (Math.PI * 2);
    if (d < 0) d += Math.PI * 2;
    return d - Math.PI;
  };

  // --- SECTOR 01 ---
  if (e.type === 'drill_crawler') {
    e.stateTimer -= dt;
    if (e.drillState === 'stalk') {
      e.angle = toPlayer;
      e.vx += (Math.cos(toPlayer) * e.speed * speedMult - e.vx) * Math.min(1, 4 * dt);
      e.vy += (Math.sin(toPlayer) * e.speed * speedMult - e.vy) * Math.min(1, 4 * dt);
      if (e.stateTimer <= 0 && dPlayer < 430) {
        e.drillState = 'windup';
        e.stateTimer = 0.52;
        e.dashAngle = toPlayer;
        helpers.playWindup('sniper');
      }
    } else if (e.drillState === 'windup') {
      e.vx *= 0.85;
      e.vy *= 0.85;
      e.angle = e.dashAngle;
      if (e.stateTimer <= 0) {
        e.drillState = 'bore';
        e.stateTimer = 0.58;
        e.vx = Math.cos(e.dashAngle) * 510 * speedMult;
        e.vy = Math.sin(e.dashAngle) * 510 * speedMult;
      }
    } else {
      if (e.stateTimer <= 0) {
        e.drillState = 'stalk';
        e.stateTimer = 1.6 + Math.random() * 0.7;
      }
    }
    return true;
  }

  if (e.type === 'ore_hauler') {
    const moveA = dPlayer < 200 ? toPlayer + Math.PI : toPlayer + 0.55;
    e.angle += clamp(angleDiff(moveA, e.angle), -2.2 * dt, 2.2 * dt);
    e.vx += (Math.cos(e.angle) * e.speed * speedMult - e.vx) * Math.min(1, 3 * dt);
    e.vy += (Math.sin(e.angle) * e.speed * speedMult - e.vy) * Math.min(1, 3 * dt);
    e.mineTimer -= dt * speedMult;
    if (e.mineTimer <= 0 && dPlayer < 640) {
      e.mineTimer = 2.6;
      // Drop stationary proximity ore-mine projectile behind stern
      state.enemyBullets.push({
        x: e.x - Math.cos(e.angle) * e.r,
        y: e.y - Math.sin(e.angle) * e.r,
        vx: 0,
        vy: 0,
        r: 9,
        damage: e.bulletDamage || 26,
        color: '#ffb830',
        life: 6.0,
        isMine: true,
      });
    }
    return true;
  }

  if (e.type === 'survey_drone') {
    e.angle = toPlayer;
    const moveA = dPlayer < 220 ? toPlayer + Math.PI : dPlayer > 330 ? toPlayer : toPlayer + (Math.PI / 2) * e.orbitDir;
    e.vx += (Math.cos(moveA) * e.speed * speedMult - e.vx) * Math.min(1, 4.8 * dt);
    e.vy += (Math.sin(moveA) * e.speed * speedMult - e.vy) * Math.min(1, 4.8 * dt);
    e.fireTimer -= dt * speedMult;
    if (e.fireTimer <= 0 && dPlayer < 560) {
      e.fireTimer = 1.85;
      for (const off of [-0.22, 0, 0.22]) {
        const a = toPlayer + off;
        state.enemyBullets.push({
          x: e.x + Math.cos(a) * e.r,
          y: e.y + Math.sin(a) * e.r,
          vx: Math.cos(a) * 290,
          vy: Math.sin(a) * 290,
          r: 4.5,
          damage: e.bulletDamage || 16,
          color: '#7df9ff',
          life: 2.8,
        });
      }
    }
    return true;
  }

  if (e.type === 'prospector_sniper') {
    e.aimTimer -= dt;
    if (e.aimState === 'move') {
      e.angle = toPlayer;
      const moveA = dPlayer < 330 ? toPlayer + Math.PI : toPlayer;
      e.vx += (Math.cos(moveA) * e.speed * speedMult - e.vx) * Math.min(1, 4 * dt);
      e.vy += (Math.sin(moveA) * e.speed * speedMult - e.vy) * Math.min(1, 4 * dt);
      if (e.aimTimer <= 0 && dPlayer < 640) {
        e.aimState = 'lock';
        e.aimTimer = 0.95;
        e.aimAngle = toPlayer;
        helpers.playWindup('sniper');
      }
    } else {
      e.vx *= 0.86;
      e.vy *= 0.86;
      if (e.aimTimer > 0.3) {
        e.aimAngle += clamp(angleDiff(toPlayer, e.aimAngle), -1.3 * dt, 1.3 * dt);
      }
      e.angle = e.aimAngle;
      if (e.aimTimer <= 0) {
        helpers.playLaser();
        state.enemyBullets.push({
          x: e.x + Math.cos(e.aimAngle) * e.r,
          y: e.y + Math.sin(e.aimAngle) * e.r,
          vx: Math.cos(e.aimAngle) * 760,
          vy: Math.sin(e.aimAngle) * 760,
          r: 5,
          damage: e.bulletDamage || 34,
          color: '#00ff9d',
          life: 1.6,
        });
        e.aimState = 'move';
        e.aimTimer = 2.1 + Math.random() * 0.7;
      }
    }
    return true;
  }

  // --- SECTOR 02 ---
  if (e.type === 'slag_mortar') {
    e.angle = toPlayer;
    const moveA = dPlayer < 260 ? toPlayer + Math.PI : dPlayer > 440 ? toPlayer : toPlayer + Math.PI / 2;
    e.vx += (Math.cos(moveA) * e.speed * speedMult - e.vx) * Math.min(1, 3.2 * dt);
    e.vy += (Math.sin(moveA) * e.speed * speedMult - e.vy) * Math.min(1, 3.2 * dt);
    e.mortarTimer -= dt * speedMult;
    if (e.mortarTimer <= 0 && dPlayer < 640) {
      e.mortarTimer = 2.9;
      helpers.playWindup('mortar');
      state.strikes.push({
        x: p.x + p.vx * 0.32 + (Math.random() - 0.5) * 60,
        y: p.y + p.vy * 0.32 + (Math.random() - 0.5) * 60,
        r: 58,
        damage: e.bulletDamage || 30,
        timer: 1.05,
        maxTimer: 1.05,
        color: '#ff6a2b',
        subtle: true,
      });
    }
    return true;
  }

  if (e.type === 'furnace_igniter') {
    e.angle = toPlayer;
    const moveA = dPlayer < 130 ? toPlayer + Math.PI * 0.6 : toPlayer;
    e.vx += (Math.cos(moveA) * e.speed * speedMult - e.vx) * Math.min(1, 5.2 * dt);
    e.vy += (Math.sin(moveA) * e.speed * speedMult - e.vy) * Math.min(1, 5.2 * dt);
    e.burstTimer -= dt * speedMult;
    if (e.burstTimer <= 0 && dPlayer < 290) {
      e.burstTimer = 1.25;
      for (let k = -2; k <= 2; k++) {
        const a = toPlayer + k * 0.14;
        state.enemyBullets.push({
          x: e.x + Math.cos(a) * e.r,
          y: e.y + Math.sin(a) * e.r,
          vx: Math.cos(a) * (270 + Math.abs(k) * -15),
          vy: Math.sin(a) * (270 + Math.abs(k) * -15),
          r: 5.5,
          damage: e.bulletDamage || 16,
          color: '#ff8430',
          life: 0.95,
        });
      }
    }
    return true;
  }

  if (e.type === 'crucible_juggernaut') {
    e.ventTimer -= dt * speedMult;
    if (e.ventState === 'march') {
      e.angle = toPlayer;
      e.vx += (Math.cos(toPlayer) * e.speed * speedMult - e.vx) * Math.min(1, 3 * dt);
      e.vy += (Math.sin(toPlayer) * e.speed * speedMult - e.vy) * Math.min(1, 3 * dt);
      if (e.ventTimer <= 0 && dPlayer < 360) {
        e.ventState = 'charge';
        e.ventTimer = 0.72;
        helpers.playWindup('vent');
      }
    } else {
      e.vx *= 0.85;
      e.vy *= 0.85;
      if (e.ventTimer <= 0) {
        const count = 10;
        for (let k = 0; k < count; k++) {
          const a = (k / count) * Math.PI * 2 + e.angle;
          state.enemyBullets.push({
            x: e.x + Math.cos(a) * e.r,
            y: e.y + Math.sin(a) * e.r,
            vx: Math.cos(a) * 265,
            vy: Math.sin(a) * 265,
            r: 5.5,
            damage: e.bulletDamage || 22,
            color: '#ff3b5c',
            life: 2.2,
          });
        }
        helpers.addRing(e.x, e.y, e.r, e.r + 95, '#ff8430', 0.35, 3);
        e.ventState = 'march';
        e.ventTimer = 2.8;
      }
    }
    return true;
  }

  if (e.type === 'spark_welder') {
    // Seek nearest wounded ally and repair them via tether!
    let bestAlly = null;
    let bestDist = 340;
    for (const ally of state.enemies) {
      if (ally.id === e.id || ally.type === 'spark_welder' || ally.hp <= 0 || ally.hp >= ally.maxHp) continue;
      const d = Math.hypot(ally.x - e.x, ally.y - e.y);
      if (d < bestDist) {
        bestDist = d;
        bestAlly = ally;
      }
    }
    e.healTargetId = bestAlly ? bestAlly.id : null;
    if (bestAlly) {
      const toAlly = Math.atan2(bestAlly.y - e.y, bestAlly.x - e.x);
      e.angle = toAlly;
      const moveA = bestDist > 120 ? toAlly : toAlly + Math.PI / 2;
      e.vx += (Math.cos(moveA) * e.speed * speedMult - e.vx) * Math.min(1, 4.5 * dt);
      e.vy += (Math.sin(moveA) * e.speed * speedMult - e.vy) * Math.min(1, 4.5 * dt);
      e.healTick -= dt;
      if (e.healTick <= 0 && bestDist < 220) {
        e.healTick = 0.45;
        bestAlly.hp = Math.min(bestAlly.maxHp, bestAlly.hp + Math.round(bestAlly.maxHp * 0.055));
      }
    } else {
      e.angle = toPlayer;
      const moveA = dPlayer < 240 ? toPlayer + Math.PI : toPlayer + Math.PI / 2;
      e.vx += (Math.cos(moveA) * e.speed * speedMult - e.vx) * Math.min(1, 4 * dt);
      e.vy += (Math.sin(moveA) * e.speed * speedMult - e.vy) * Math.min(1, 4 * dt);
    }
    return true;
  }

  // --- SECTOR 03 ---
  if (e.type === 'phase_stalker') {
    e.blinkTimer -= dt * speedMult;
    e.angle = toPlayer;
    if (e.blinkState === 'hunt') {
      e.vx += (Math.cos(toPlayer) * e.speed * speedMult - e.vx) * Math.min(1, 5.5 * dt);
      e.vy += (Math.sin(toPlayer) * e.speed * speedMult - e.vy) * Math.min(1, 5.5 * dt);
      if (e.blinkTimer <= 0 && dPlayer > 140 && dPlayer < 480) {
        e.blinkState = 'shimmer';
        e.blinkTimer = 0.36;
        helpers.playWindup('blink');
      }
    } else {
      e.vx *= 0.8;
      e.vy *= 0.8;
      if (e.blinkTimer <= 0) {
        // Short-range phase blink flanking player's movement vector
        helpers.addRing(e.x, e.y, 4, 34, '#ff2e97', 0.25, 2);
        const flankA = toPlayer + Math.PI + (Math.random() < 0.5 ? 0.75 : -0.75);
        e.x = p.x + Math.cos(flankA) * 145;
        e.y = p.y + Math.sin(flankA) * 145;
        helpers.addRing(e.x, e.y, 26, 4, '#b86bff', 0.25, 2);
        e.blinkState = 'hunt';
        e.blinkTimer = 2.6 + Math.random() * 0.8;
      }
    }
    return true;
  }

  if (e.type === 'rift_weaver') {
    e.angle += dt * 1.5;
    const moveA = dPlayer < 260 ? toPlayer + Math.PI : dPlayer > 420 ? toPlayer : toPlayer + Math.PI / 2;
    e.vx += (Math.cos(moveA) * e.speed * speedMult - e.vx) * Math.min(1, 3.5 * dt);
    e.vy += (Math.sin(moveA) * e.speed * speedMult - e.vy) * Math.min(1, 3.5 * dt);
    e.riftTimer -= dt * speedMult;
    if (e.riftTimer <= 0 && dPlayer < 580) {
      e.riftTimer = 3.2;
      helpers.addRing(e.x, e.y, 8, 52, '#d45cff', 0.3, 2);
      // Fires a slow decaying void-portal orb that splits into 4 shards mid-flight
      for (let k = 0; k < 4; k++) {
        const a = toPlayer + (k - 1.5) * 0.28;
        state.enemyBullets.push({
          x: e.x + Math.cos(a) * e.r,
          y: e.y + Math.sin(a) * e.r,
          vx: Math.cos(a) * 230,
          vy: Math.sin(a) * 230,
          r: 5.5,
          damage: e.bulletDamage || 22,
          color: '#d45cff',
          life: 3.4,
        });
      }
    }
    return true;
  }

  if (e.type === 'null_prism') {
    e.angle += dt * 1.9;
    const moveA = dPlayer < 220 ? toPlayer + Math.PI : toPlayer + 0.6;
    e.vx += (Math.cos(moveA) * e.speed * speedMult - e.vx) * Math.min(1, 4 * dt);
    e.vy += (Math.sin(moveA) * e.speed * speedMult - e.vy) * Math.min(1, 4 * dt);
    e.fireTimer -= dt * speedMult;
    if (e.fireTimer <= 0 && dPlayer < 560) {
      e.fireTimer = 1.95;
      for (let k = 0; k < 3; k++) {
        const a = toPlayer + (k - 1) * 0.36;
        state.enemyBullets.push({
          x: e.x + Math.cos(a) * e.r,
          y: e.y + Math.sin(a) * e.r,
          vx: Math.cos(a) * 320,
          vy: Math.sin(a) * 320,
          r: 5,
          damage: e.bulletDamage || 22,
          color: '#b86bff',
          life: 3.0,
        });
      }
    }
    return true;
  }

  if (e.type === 'abyssal_splitcore') {
    e.angle += dt * 1.1;
    e.vx += (Math.cos(toPlayer) * e.speed * speedMult - e.vx) * Math.min(1, 4.2 * dt);
    e.vy += (Math.sin(toPlayer) * e.speed * speedMult - e.vy) * Math.min(1, 4.2 * dt);
    return true;
  }

  return false;
}

// ================= MULTI-PART VECTOR ENEMY RENDERER =================
// Subtle glow telegraphs (hardcore arcade feel) + articulated engines, turrets, drills, and vents!

export function drawEnemyEntity(ctx, e, state) {
  const time = state.time;

  // Spark Welder repair beam tether
  if (e.type === 'spark_welder' && e.healTargetId) {
    const ally = state.enemies.find((other) => other.id === e.healTargetId && other.hp > 0);
    if (ally) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 184, 48, 0.72)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      ctx.lineTo(ally.x, ally.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  // Subtle hardcore windup glow glint (no giant garish laser walls!)
  const isWindingUp =
    (e.type === 'charger' && e.chargeState === 'aim') ||
    (e.type === 'drill_crawler' && e.drillState === 'windup') ||
    (e.type === 'prospector_sniper' && e.aimState === 'lock') ||
    (e.type === 'crucible_juggernaut' && e.ventState === 'charge') ||
    (e.type === 'phase_stalker' && e.blinkState === 'shimmer');

  ctx.save();
  ctx.translate(e.x, e.y);

  // Subtle windup optical glint (hardcore arcade readability)
  if (isWindingUp) {
    const pulse = 0.55 + Math.sin(time * 36) * 0.4;
    ctx.strokeStyle = `rgba(255, 220, 120, ${pulse * 0.75})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, e.r + 6 + Math.sin(time * 28) * 2, 0, Math.PI * 2);
    ctx.stroke();

    if (e.type === 'prospector_sniper') {
      // Subtle short glint sightline (not a huge full-screen beam)
      ctx.strokeStyle = `rgba(0, 255, 157, ${pulse * 0.45})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(e.aimAngle) * 145, Math.sin(e.aimAngle) * 145);
      ctx.stroke();
    }
  }

  // Scorched status ring (Molten Forge mutator: +20% Crit Dmg!)
  if (e.scorchTimer > 0) {
    ctx.strokeStyle = 'rgba(255, 120, 36, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, e.r + 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Elite golden containment frame
  if (e.isElite) {
    ctx.strokeStyle = '#ffb830';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, e.r + 6, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Bruiser directional shield arc
  if (e.type === 'bruiser') {
    ctx.strokeStyle = '#3cf2ff';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.arc(0, 0, e.r + 5, e.shieldAngle - 1.05, e.shieldAngle + 1.05);
    ctx.stroke();
  }

  if (e.type === 'phase_stalker' && e.blinkState === 'shimmer') {
    ctx.globalAlpha = 0.42 + Math.sin(time * 50) * 0.25;
  }

  ctx.rotate(e.angle);
  const strokeCol = e.hitFlash > 0 ? '#ffffff' : e.chillTimer > 0 ? '#70e8ff' : e.color;
  ctx.strokeStyle = strokeCol;
  ctx.fillStyle = '#090e1b';
  ctx.lineWidth = 2;

  // Engine thruster glow on mobile hulls
  if (e.type !== 'abyssal_splitcore' && e.type !== 'null_prism') {
    ctx.fillStyle = isWindingUp ? '#ffb830' : strokeCol;
    const fl = 4 + Math.sin(time * 32 + e.id) * 2;
    ctx.beginPath();
    ctx.moveTo(-e.r * 0.8, -3);
    ctx.lineTo(-e.r * 0.8 - fl, 0);
    ctx.lineTo(-e.r * 0.8, 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#090e1b';
  }

  // Multi-part silhouettes per enemy type
  if (e.type === 'swarmer') {
    const flap = Math.sin(time * 22 + e.id) * 2.5;
    ctx.beginPath();
    ctx.moveTo(e.r + 4, 0);
    ctx.lineTo(-e.r * 0.35, -e.r - flap);
    ctx.lineTo(-e.r, -e.r * 0.4);
    ctx.lineTo(-e.r * 0.5, 0);
    ctx.lineTo(-e.r, e.r * 0.4);
    ctx.lineTo(-e.r * 0.35, e.r + flap);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = strokeCol;
    ctx.fillRect(1, -1.6, 5, 3.2);
  } else if (e.type === 'shooter') {
    // Twin side turret barrels + armored diamond chassis
    ctx.fillRect(0, -e.r - 2.5, e.r * 0.9, 3.5);
    ctx.strokeRect(0, -e.r - 2.5, e.r * 0.9, 3.5);
    ctx.fillRect(0, e.r - 1, e.r * 0.9, 3.5);
    ctx.strokeRect(0, e.r - 1, e.r * 0.9, 3.5);
    ctx.beginPath();
    ctx.moveTo(e.r, 0);
    ctx.lineTo(0, -e.r * 0.85);
    ctx.lineTo(-e.r, 0);
    ctx.lineTo(0, e.r * 0.85);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = strokeCol;
    ctx.beginPath();
    ctx.arc(2, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.type === 'charger') {
    ctx.beginPath();
    ctx.moveTo(e.r + 8, 0);
    ctx.lineTo(-e.r * 0.2, -e.r * 0.55);
    ctx.lineTo(e.r * 0.35, -e.r);
    ctx.lineTo(-e.r, -e.r * 0.72);
    ctx.lineTo(-e.r * 0.45, 0);
    ctx.lineTo(-e.r, e.r * 0.72);
    ctx.lineTo(e.r * 0.35, e.r);
    ctx.lineTo(-e.r * 0.2, e.r * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isWindingUp ? '#ffffff' : strokeCol;
    ctx.beginPath();
    ctx.arc(e.r * 0.35, 0, 2.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.type === 'bruiser') {
    ctx.beginPath();
    for (let s = 0; s < 8; s++) {
      const a = (s / 8) * Math.PI * 2 + Math.PI / 8;
      const px = Math.cos(a) * e.r;
      const py = Math.sin(a) * e.r;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#3cf2ff';
    ctx.strokeRect(-e.r * 0.42, -e.r * 0.42, e.r * 0.84, e.r * 0.84);
  } else if (e.type === 'drill_crawler') {
    // Armored rectangular mining hull + spinning helical drill cone nose!
    ctx.fillRect(-e.r * 0.85, -e.r * 0.65, e.r * 1.1, e.r * 1.3);
    ctx.strokeRect(-e.r * 0.85, -e.r * 0.65, e.r * 1.1, e.r * 1.3);
    // Spinning drill cone
    ctx.fillStyle = '#1b202e';
    ctx.beginPath();
    ctx.moveTo(e.r * 0.25, -e.r * 0.55);
    ctx.lineTo(e.r + 9, 0);
    ctx.lineTo(e.r * 0.25, e.r * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Drill thread grooves animating
    const shift = (time * 18) % 6;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.2;
    for (let dx = 4 + shift; dx < e.r + 4; dx += 6) {
      const span = Math.max(1, (1 - dx / (e.r + 9)) * e.r * 0.5);
      ctx.beginPath();
      ctx.moveTo(dx, -span);
      ctx.lineTo(dx + 2, span);
      ctx.stroke();
    }
  } else if (e.type === 'ore_hauler') {
    // Bulky twin-container cargo barge with glowing cyan ore pods
    ctx.fillRect(-e.r, -e.r * 0.72, e.r * 2, e.r * 1.44);
    ctx.strokeRect(-e.r, -e.r * 0.72, e.r * 2, e.r * 1.44);
    ctx.fillStyle = '#ffb830';
    ctx.fillRect(-e.r * 0.6, -e.r * 0.48, e.r * 0.55, e.r * 0.36);
    ctx.fillRect(-e.r * 0.6, e.r * 0.12, e.r * 0.55, e.r * 0.36);
    ctx.fillStyle = '#3cf2ff';
    ctx.fillRect(e.r * 0.25, -e.r * 0.4, e.r * 0.45, e.r * 0.8);
  } else if (e.type === 'survey_drone') {
    // Twin-rotor prospector scout
    ctx.beginPath();
    ctx.arc(0, 0, e.r * 0.62, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(-2, side * e.r * 0.9, 4.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(e.r * 0.25, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.type === 'prospector_sniper') {
    // Long-barrel needle rail-craft
    ctx.beginPath();
    ctx.moveTo(e.r + 12, 0);
    ctx.lineTo(-e.r * 0.3, -e.r * 0.45);
    ctx.lineTo(-e.r, -e.r * 1.05);
    ctx.lineTo(-e.r * 0.65, 0);
    ctx.lineTo(-e.r, e.r * 1.05);
    ctx.lineTo(-e.r * 0.3, e.r * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isWindingUp ? '#ffffff' : '#00ff9d';
    ctx.beginPath();
    ctx.arc(e.r + 9, 0, isWindingUp ? 3.5 : 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.type === 'slag_mortar') {
    // Heavy artillery hex-platform with central mortar tube
    ctx.beginPath();
    for (let s = 0; s < 6; s++) {
      const a = (s / 6) * Math.PI * 2;
      const px = Math.cos(a) * e.r;
      const py = Math.sin(a) * e.r;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff8430';
    ctx.beginPath();
    ctx.arc(0, 0, e.r * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffb830';
    ctx.stroke();
  } else if (e.type === 'furnace_igniter') {
    // Swept twin-nozzle flamethrower interceptor
    ctx.fillRect(4, -e.r * 0.7, e.r * 0.85, 4);
    ctx.strokeRect(4, -e.r * 0.7, e.r * 0.85, 4);
    ctx.fillRect(4, e.r * 0.7 - 4, e.r * 0.85, 4);
    ctx.strokeRect(4, e.r * 0.7 - 4, e.r * 0.85, 4);
    ctx.beginPath();
    ctx.moveTo(e.r * 0.9, 0);
    ctx.lineTo(-e.r * 0.5, -e.r * 0.85);
    ctx.lineTo(-e.r, 0);
    ctx.lineTo(-e.r * 0.5, e.r * 0.85);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (e.type === 'crucible_juggernaut') {
    // Massive octagonal forge hulk with glowing vent grilles
    ctx.beginPath();
    for (let s = 0; s < 8; s++) {
      const a = (s / 8) * Math.PI * 2;
      const px = Math.cos(a) * e.r;
      const py = Math.sin(a) * e.r;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isWindingUp ? '#ffffff' : '#ff8430';
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * e.r * 0.55, Math.sin(a) * e.r * 0.55, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (e.type === 'spark_welder') {
    // Agile repair drone with pincer arc arms
    ctx.beginPath();
    ctx.arc(0, 0, e.r * 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(e.r * 0.5, -6);
    ctx.lineTo(e.r + 5, -3);
    ctx.moveTo(e.r * 0.5, 6);
    ctx.lineTo(e.r + 5, 3);
    ctx.stroke();
  } else if (e.type === 'phase_stalker') {
    // Razor crescent void-blade assassin
    ctx.beginPath();
    ctx.moveTo(e.r + 8, 0);
    ctx.lineTo(-e.r * 0.1, -e.r * 1.05);
    ctx.lineTo(-e.r * 0.9, -e.r * 0.4);
    ctx.lineTo(-e.r * 0.3, 0);
    ctx.lineTo(-e.r * 0.9, e.r * 0.4);
    ctx.lineTo(-e.r * 0.1, e.r * 1.05);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(4, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.type === 'rift_weaver') {
    // 5-point occult star construct + orbiting glyph ring
    ctx.beginPath();
    for (let s = 0; s < 10; s++) {
      const a = (s / 10) * Math.PI * 2;
      const rad = s % 2 === 0 ? e.r : e.r * 0.46;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(212, 92, 255, 0.72)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, e.r + 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (e.type === 'null_prism') {
    // Rotating geometric void prism cruiser
    ctx.beginPath();
    for (let s = 0; s < 3; s++) {
      const a = (s / 3) * Math.PI * 2;
      const px = Math.cos(a) * (e.r + 3);
      const py = Math.sin(a) * (e.r + 3);
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.rotate(Math.PI);
    ctx.strokeStyle = '#ff2e97';
    ctx.beginPath();
    for (let s = 0; s < 3; s++) {
      const a = (s / 3) * Math.PI * 2;
      const px = Math.cos(a) * (e.r * 0.65);
      const py = Math.sin(a) * (e.r * 0.65);
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  } else {
    // Abyssal Split-Core: crystalline hexagon with 3 orbiting void shards
    ctx.beginPath();
    for (let s = 0; s < 6; s++) {
      const a = (s / 6) * Math.PI * 2;
      const px = Math.cos(a) * e.r;
      const py = Math.sin(a) * e.r;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff2e97';
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + time * 2.4;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * (e.r * 0.42), Math.sin(a) * (e.r * 0.42), 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();

  // Compact HP bar above damaged foes
  if (e.hp < e.maxHp) {
    const bw = e.r * 2;
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(e.x - bw / 2, e.y - e.r - 11, bw, 4);
    ctx.fillStyle = e.isElite ? '#ffb830' : e.color;
    ctx.fillRect(e.x - bw / 2, e.y - e.r - 11, bw * (e.hp / e.maxHp), 4);
  }
}
