// Multi-phase Boss AI, Sweeping Death Beams, Orbital Strike Zones, and Gemini Tether
import { sound } from './audio.js';

export const BOSS_VARIANTS = ['boss_helios', 'boss_carrier', 'boss_gemini'];

export function getBossDisplayName(variant) {
  if (variant === 'boss_helios') return 'HELIOS FOUNDRY CORE';
  if (variant === 'boss_carrier') return 'AETHER MINING DREADNOUGHT';
  if (variant === 'boss_gemini') return 'GEMINI VOID SOVEREIGNS';
  return 'OVERLORD CORE';
}

export function getBossQuote(variant, phase = 1) {
  if (variant === 'boss_helios') {
    return phase >= 2 ? 'CONTAINMENT FAILED — FULL THERMAL PURGE' : 'MOLTEN CORE IGNITION AUTHORIZED';
  }
  if (variant === 'boss_carrier') {
    return phase >= 2 ? 'DEPLOYING HEAVY EXCAVATOR WINGS' : 'MINING FLEET INTERCEPT ENGAGED';
  }
  if (variant === 'boss_gemini') {
    return phase >= 2 ? 'VOID LINK SEVERED — PHASE OVERDRIVE' : 'QUANTUM TWIN RESONANCE LOCKED';
  }
  return 'HOSTILE SIGNAL LOCKED';
}

function pointToSegmentDist(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

export function spawnBossEncounter(variant, x, y, scale, diff, nextIdFn, state) {
  const hpMult = scale * diff.hpMult * 1.55;
  const dmgMult = (1 + state.elapsed / 55) * diff.dmgMult;

  if (variant === 'boss_gemini') {
    const twinHp = Math.round(1600 * hpMult);
    const idA = nextIdFn();
    const idB = nextIdFn();
    const twinA = {
      id: idA,
      type: 'boss',
      bossVariant: 'boss_gemini',
      twinId: idB,
      twinRole: 'ALPHA',
      x: x - 110,
      y,
      vx: 0,
      vy: 0,
      r: 36,
      hp: twinHp,
      maxHp: twinHp,
      damage: Math.round(30 * dmgMult),
      bulletDamage: Math.round(22 * dmgMult),
      speed: 108 * diff.speedMult,
      color: '#3cf2ff',
      score: 1800,
      xp: 140,
      chips: 70,
      angle: 0,
      phase: 1,
      fireTimer: 1.2,
      dashState: 'orbit',
      dashTimer: 2.2,
      dashAngle: 0,
      hitFlash: 0,
      chillTimer: 0,
    };
    const twinB = {
      id: idB,
      type: 'boss',
      bossVariant: 'boss_gemini',
      twinId: idA,
      twinRole: 'OMEGA',
      x: x + 110,
      y,
      vx: 0,
      vy: 0,
      r: 36,
      hp: twinHp,
      maxHp: twinHp,
      damage: Math.round(30 * dmgMult),
      bulletDamage: Math.round(22 * dmgMult),
      speed: 108 * diff.speedMult,
      color: '#ff2e97',
      score: 1800,
      xp: 140,
      chips: 70,
      angle: Math.PI,
      phase: 1,
      fireTimer: 1.6,
      dashState: 'orbit',
      dashTimer: 3.6,
      dashAngle: 0,
      hitFlash: 0,
      chillTimer: 0,
    };
    state.enemies.push(twinA, twinB);
    sound.playBossRoar();
    return;
  }

  const isHelios = variant === 'boss_helios';
  const baseHp = isHelios ? 2600 : 2950;
  const hp = Math.round(baseHp * hpMult);

  state.enemies.push({
    id: nextIdFn(),
    type: 'boss',
    bossVariant: variant,
    x,
    y,
    vx: 0,
    vy: 0,
    r: isHelios ? 46 : 50,
    hp,
    maxHp: hp,
    damage: Math.round(34 * dmgMult),
    bulletDamage: Math.round(24 * dmgMult),
    speed: (isHelios ? 82 : 68) * diff.speedMult,
    color: isHelios ? '#ff2e97' : '#b86bff',
    score: 2800,
    xp: 250,
    chips: 120,
    angle: 0,
    phase: 1,
    fireTimer: 1.1,
    specialTimer: 3.4,
    patternIdx: 0,
    spiralAngle: 0,
    hitFlash: 0,
    chillTimer: 0,
  });
  sound.playBossRoar();
}

export function triggerBossPhase2(boss, state, helpers) {
  if (boss.phase >= 2) return;
  boss.phase = 2;
  boss.color = '#ff3b5c';
  sound.playBossRoar();
  state.shake = Math.max(state.shake, 16);
  state.gridPulse = 1;
  helpers.addRing(boss.x, boss.y, 14, 240, '#ffb830', 0.55, 4);
  helpers.spawnParticles(boss.x, boss.y, '#ffb830', 36, 300);
  helpers.addFloatText(boss.x, boss.y - boss.r - 18, 'PHASE 2 ENRAGED!', '#ffb830', 18);
  if (helpers.showBossBanner) {
    helpers.showBossBanner(`${getBossDisplayName(boss.bossVariant)} // PHASE 2`, getBossQuote(boss.bossVariant, 2), 3.4);
  } else {
    helpers.showSwarmBanner(`${getBossDisplayName(boss.bossVariant)} // PHASE 2 ENRAGED`, 3.2);
  }
}

export function updateBossBehavior(boss, dt, speedMult, toPlayer, dPlayer, state, helpers) {
  const p = state.player;
  const enraged = boss.phase >= 2;

  // Check Phase 2 threshold at 50% HP (or if Gemini twin died)
  if (boss.phase === 1) {
    const twinDead =
      boss.bossVariant === 'boss_gemini' &&
      !state.enemies.some((other) => other.id === boss.twinId && other.hp > 0);
    if (boss.hp <= boss.maxHp * 0.5 || twinDead) {
      triggerBossPhase2(boss, state, helpers);
    }
  }

  // ---------- HELIOS LASER SWEEPER ----------
  if (boss.bossVariant === 'boss_helios') {
    boss.angle += dt * (enraged ? 1.7 : 0.9);
    const desiredDist = 280;
    let moveA = toPlayer;
    if (dPlayer < desiredDist - 60) moveA = toPlayer + Math.PI;
    else if (dPlayer < desiredDist + 80) moveA = toPlayer + Math.PI / 2;

    boss.vx += (Math.cos(moveA) * boss.speed * speedMult - boss.vx) * Math.min(1, 2.2 * dt);
    boss.vy += (Math.sin(moveA) * boss.speed * speedMult - boss.vy) * Math.min(1, 2.2 * dt);

    // Primary bullet patterns
    boss.fireTimer -= dt * speedMult;
    if (boss.fireTimer <= 0) {
      boss.patternIdx = (boss.patternIdx + 1) % 2;
      if (boss.patternIdx === 0) {
        const count = enraged ? 20 : 14;
        boss.spiralAngle += 0.3;
        for (let k = 0; k < count; k++) {
          const a = boss.spiralAngle + (k / count) * Math.PI * 2;
          state.enemyBullets.push({
            x: boss.x + Math.cos(a) * boss.r,
            y: boss.y + Math.sin(a) * boss.r,
            vx: Math.cos(a) * (enraged ? 300 : 255),
            vy: Math.sin(a) * (enraged ? 300 : 255),
            r: 6,
            damage: boss.bulletDamage || 22,
            color: '#ff2e97',
            life: 4.2,
          });
        }
        boss.fireTimer = enraged ? 0.85 : 1.25;
      } else {
        const fan = enraged ? 3 : 2;
        for (let k = -fan; k <= fan; k++) {
          const a = toPlayer + k * 0.14;
          state.enemyBullets.push({
            x: boss.x + Math.cos(a) * boss.r,
            y: boss.y + Math.sin(a) * boss.r,
            vx: Math.cos(a) * 355,
            vy: Math.sin(a) * 355,
            r: 6,
            damage: boss.bulletDamage || 24,
            color: '#ffb830',
            life: 3.5,
          });
        }
        boss.fireTimer = enraged ? 0.72 : 1.05;
      }
    }

    // Sweeping Death Laser & Orbital Strikes
    boss.specialTimer -= dt;
    if (boss.specialTimer <= 0) {
      const sweepDir = Math.random() < 0.5 ? 1 : -1;
      const startAngle = toPlayer - sweepDir * 0.95;
      state.beams.push({
        ownerId: boss.id,
        angle: startAngle,
        angularVel: sweepDir * (enraged ? 0.92 : 0.68),
        length: 920,
        width: enraged ? 22 : 16,
        chargeTimer: 0.95,
        activeTimer: enraged ? 2.4 : 1.9,
        damage: Math.round((boss.damage || 34) * 1.15),
        color: '#ff3b5c',
        firedSfx: false,
      });
      if (enraged) {
        // Twin opposing beam + orbital strikes
        state.beams.push({
          ownerId: boss.id,
          angle: startAngle + Math.PI,
          angularVel: sweepDir * 0.92,
          length: 920,
          width: 20,
          chargeTimer: 0.95,
          activeTimer: 2.4,
          damage: Math.round((boss.damage || 34) * 1.15),
          color: '#ffb830',
          firedSfx: true,
        });
        for (let s = 0; s < 3; s++) {
          state.strikes.push({
            x: p.x + (Math.random() - 0.5) * 260,
            y: p.y + (Math.random() - 0.5) * 260,
            r: 72,
            damage: Math.round((boss.damage || 34) * 1.3),
            timer: 1.1 + s * 0.22,
            maxTimer: 1.1 + s * 0.22,
          });
        }
      }
      boss.specialTimer = enraged ? 4.4 : 5.4;
    }
    return;
  }

  // ---------- AETHER SUMMONER CARRIER ----------
  if (boss.bossVariant === 'boss_carrier') {
    boss.angle += dt * (enraged ? 1.1 : 0.55);
    const moveA = dPlayer < 260 ? toPlayer + Math.PI : toPlayer;
    boss.vx += (Math.cos(moveA) * boss.speed * speedMult - boss.vx) * Math.min(1, 1.8 * dt);
    boss.vy += (Math.sin(moveA) * boss.speed * speedMult - boss.vy) * Math.min(1, 1.8 * dt);

    boss.fireTimer -= dt * speedMult;
    if (boss.fireTimer <= 0) {
      const count = enraged ? 16 : 10;
      for (let k = 0; k < count; k++) {
        const a = boss.angle + (k / count) * Math.PI * 2;
        state.enemyBullets.push({
          x: boss.x + Math.cos(a) * boss.r,
          y: boss.y + Math.sin(a) * boss.r,
          vx: Math.cos(a) * (enraged ? 280 : 230),
          vy: Math.sin(a) * (enraged ? 280 : 230),
          r: 6.5,
          damage: boss.bulletDamage || 24,
          color: '#b86bff',
          life: 4.5,
        });
      }
      boss.fireTimer = enraged ? 0.95 : 1.45;
    }

    // Summon squadrons + Orbital Strike carpet
    boss.specialTimer -= dt;
    if (boss.specialTimer <= 0) {
      const summonCount = enraged ? 5 : 3;
      for (let s = 0; s < summonCount; s++) {
        const a = (s / summonCount) * Math.PI * 2 + boss.angle;
        const sx = boss.x + Math.cos(a) * (boss.r + 36);
        const sy = boss.y + Math.sin(a) * (boss.r + 36);
        const type = enraged
          ? s % 3 === 0
            ? 'prospector_sniper'
            : s % 2 === 0
            ? 'drill_crawler'
            : 'survey_drone'
          : s % 2 === 0
          ? 'survey_drone'
          : 'swarmer';
        helpers.spawnEnemy(type, sx, sy);
      }
      helpers.addRing(boss.x, boss.y, boss.r, boss.r + 110, '#b86bff', 0.4, 3);

      const strikeCount = enraged ? 4 : 2;
      for (let s = 0; s < strikeCount; s++) {
        state.strikes.push({
          x: p.x + (Math.random() - 0.5) * 280,
          y: p.y + (Math.random() - 0.5) * 280,
          r: 76,
          damage: Math.round((boss.damage || 34) * 1.3),
          timer: 1.05 + s * 0.2,
          maxTimer: 1.05 + s * 0.2,
        });
      }
      boss.specialTimer = enraged ? 4.2 : 5.6;
    }
    return;
  }

  // ---------- GEMINI TWIN CORES ----------
  if (boss.bossVariant === 'boss_gemini') {
    boss.dashTimer -= dt;
    if (boss.dashState === 'orbit') {
      boss.angle = toPlayer;
      const orbitSide = boss.twinRole === 'ALPHA' ? 1 : -1;
      const moveA = dPlayer > 290 ? toPlayer : toPlayer + (Math.PI / 2.2) * orbitSide;
      boss.vx += (Math.cos(moveA) * boss.speed * (enraged ? 1.4 : 1) * speedMult - boss.vx) * Math.min(1, 3 * dt);
      boss.vy += (Math.sin(moveA) * boss.speed * (enraged ? 1.4 : 1) * speedMult - boss.vy) * Math.min(1, 3 * dt);

      if (boss.dashTimer <= 0) {
        boss.dashState = 'telegraph';
        boss.dashTimer = enraged ? 0.48 : 0.65;
        boss.dashAngle = toPlayer;
        boss.vx *= 0.2;
        boss.vy *= 0.2;
      }
    } else if (boss.dashState === 'telegraph') {
      boss.vx *= 0.85;
      boss.vy *= 0.85;
      boss.angle = boss.dashAngle;
      if (boss.dashTimer <= 0) {
        boss.dashState = 'slam';
        boss.dashTimer = 0.46;
        const slamSpeed = enraged ? 740 : 590;
        boss.vx = Math.cos(boss.dashAngle) * slamSpeed * speedMult;
        boss.vy = Math.sin(boss.dashAngle) * slamSpeed * speedMult;
        sound.playDash();
      }
    } else if (boss.dashState === 'slam') {
      if (boss.dashTimer <= 0) {
        boss.dashState = 'recover';
        boss.dashTimer = enraged ? 0.45 : 0.7;
        // Slam shockwave ring of bullets
        const burst = enraged ? 12 : 8;
        for (let k = 0; k < burst; k++) {
          const a = (k / burst) * Math.PI * 2;
          state.enemyBullets.push({
            x: boss.x,
            y: boss.y,
            vx: Math.cos(a) * 280,
            vy: Math.sin(a) * 280,
            r: 5.5,
            damage: boss.bulletDamage || 22,
            color: boss.color,
            life: 3.4,
          });
        }
        helpers.addRing(boss.x, boss.y, 10, 120, boss.color, 0.3, 3);
      }
    } else {
      boss.vx *= 0.86;
      boss.vy *= 0.86;
      if (boss.dashTimer <= 0) {
        boss.dashState = 'orbit';
        boss.dashTimer = enraged ? 1.6 : 2.6;
      }
    }

    boss.fireTimer -= dt * speedMult;
    if (boss.fireTimer <= 0) {
      for (let k = -1; k <= 1; k++) {
        const a = toPlayer + k * 0.18;
        state.enemyBullets.push({
          x: boss.x + Math.cos(a) * boss.r,
          y: boss.y + Math.sin(a) * boss.r,
          vx: Math.cos(a) * 330,
          vy: Math.sin(a) * 330,
          r: 5.5,
          damage: boss.bulletDamage || 22,
          color: boss.color,
          life: 3.4,
        });
      }
      boss.fireTimer = enraged ? 0.85 : 1.35;
    }
  }
}

export function updateHazards(dt, state, helpers) {
  const p = state.player;

  // Sweeping death beams
  for (let i = state.beams.length - 1; i >= 0; i--) {
    const bm = state.beams[i];
    const owner = state.enemies.find((e) => e.id === bm.ownerId && e.hp > 0);
    if (!owner) {
      state.beams.splice(i, 1);
      continue;
    }
    bm.x = owner.x;
    bm.y = owner.y;

    if (bm.chargeTimer > 0) {
      bm.chargeTimer -= dt;
    } else {
      if (!bm.firedSfx) {
        bm.firedSfx = true;
        sound.playLaser();
      }
      bm.angle += bm.angularVel * dt;
      bm.activeTimer -= dt;

      const x2 = bm.x + Math.cos(bm.angle) * bm.length;
      const y2 = bm.y + Math.sin(bm.angle) * bm.length;
      if (pointToSegmentDist(p.x, p.y, bm.x, bm.y, x2, y2) < bm.width * 0.5 + p.r - 3) {
        helpers.damagePlayer(bm.damage || 36);
      }

      if (bm.activeTimer <= 0) {
        state.beams.splice(i, 1);
      }
    }
  }

  // Orbital strike zones
  for (let i = state.strikes.length - 1; i >= 0; i--) {
    const st = state.strikes[i];
    st.timer -= dt;
    if (st.timer <= 0) {
      sound.playExplosion(true);
      state.shake = Math.max(state.shake, 9);
      helpers.spawnParticles(st.x, st.y, '#ff3b5c', 22, 260);
      helpers.addRing(st.x, st.y, 10, st.r * 1.25, '#ffb830', 0.32, 3.5);
      if (Math.hypot(p.x - st.x, p.y - st.y) < st.r + p.r - 4) {
        helpers.damagePlayer(st.damage || 42);
      }
      state.strikes.splice(i, 1);
    }
  }

  // Gemini Twin Tether beam damage check
  const twins = state.enemies.filter((e) => e.bossVariant === 'boss_gemini' && e.hp > 0);
  if (twins.length === 2) {
    const [a, b] = twins;
    if (pointToSegmentDist(p.x, p.y, a.x, a.y, b.x, b.y) < 10 + p.r - 2) {
      helpers.damagePlayer(Math.round(((a.damage || 30) + (b.damage || 30)) * 0.55));
    }
  }
}

export function drawHazards(ctx, state) {
  // Orbital / Mortar strike zones (subtle hardcore ember rings)
  for (const st of state.strikes) {
    const prog = 1 - st.timer / st.maxTimer;
    const baseCol = st.color || '#ff3b5c';
    ctx.save();
    ctx.fillStyle = st.subtle
      ? `rgba(255, 106, 43, ${0.06 + prog * 0.16})`
      : `rgba(255, 59, 92, ${0.08 + prog * 0.2})`;
    ctx.beginPath();
    ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = baseCol;
    ctx.globalAlpha = 0.45 + prog * 0.45;
    ctx.lineWidth = st.subtle ? 1.5 : 2;
    ctx.beginPath();
    ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
    ctx.stroke();

    // Expanding inner fill ring
    ctx.strokeStyle = '#ffb830';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(st.x, st.y, st.r * prog, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Sweeping death beams
  for (const bm of state.beams) {
    if (bm.x === undefined) continue;
    const x2 = bm.x + Math.cos(bm.angle) * bm.length;
    const y2 = bm.y + Math.sin(bm.angle) * bm.length;

    ctx.save();
    if (bm.chargeTimer > 0) {
      // Subtle hardcore charge glint line
      ctx.strokeStyle = 'rgba(255, 184, 48, 0.48)';
      ctx.setLineDash([8, 10]);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(bm.x, bm.y);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    } else {
      ctx.lineCap = 'round';
      ctx.strokeStyle = bm.color;
      ctx.lineWidth = bm.width;
      ctx.beginPath();
      ctx.moveTo(bm.x, bm.y);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = bm.width * 0.36;
      ctx.beginPath();
      ctx.moveTo(bm.x, bm.y);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Gemini Twin Tether
  const twins = state.enemies.filter((e) => e.bossVariant === 'boss_gemini' && e.hp > 0);
  if (twins.length === 2) {
    const [a, b] = twins;
    ctx.save();
    ctx.strokeStyle = '#ff2e97';
    ctx.lineWidth = 8 + Math.sin(state.time * 24) * 2;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawBossEntity(ctx, e, state) {
  const enraged = e.phase >= 2;
  const isPlaying = state.mode === 'playing';
  const glitchX = isPlaying && enraged && Math.random() < 0.25 ? (Math.random() - 0.5) * 4 : 0;
  const glitchY = isPlaying && enraged && Math.random() < 0.25 ? (Math.random() - 0.5) * 4 : 0;

  // Gemini dash-slam telegraph
  if (e.bossVariant === 'boss_gemini' && e.dashState === 'telegraph') {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 184, 48, 0.85)';
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(e.x, e.y);
    ctx.lineTo(e.x + Math.cos(e.dashAngle) * 420, e.y + Math.sin(e.dashAngle) * 420);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(e.x + glitchX, e.y + glitchY);

  const primary = e.hitFlash > 0 ? '#ffffff' : e.chillTimer > 0 ? '#70e8ff' : e.color;
  const accent = enraged ? '#ffb830' : '#3cf2ff';

  // Phase 2 unstable outer containment ring
  if (enraged) {
    ctx.save();
    ctx.rotate(-state.time * 2.4);
    ctx.strokeStyle = 'rgba(255, 184, 48, 0.78)';
    ctx.setLineDash([12, 8]);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, e.r + 14 + Math.sin(state.time * 14) * 2.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.strokeStyle = primary;
  ctx.lineWidth = 2.4;

  if (e.bossVariant === 'boss_helios') {
    // HELIOS LASER SWEEPER: 4 articulated emitter wings + rotating gyro + phosphor reactor
    ctx.save();
    ctx.rotate(e.angle);

    // 4 wing-vanes with laser emitter tips
    for (let k = 0; k < 4; k++) {
      ctx.save();
      ctx.rotate((k * Math.PI) / 2);
      ctx.fillStyle = '#0c101d';
      ctx.beginPath();
      ctx.moveTo(e.r * 0.45, -10);
      ctx.lineTo(e.r + 12, -5);
      ctx.lineTo(e.r + 16, 0);
      ctx.lineTo(e.r + 12, 5);
      ctx.lineTo(e.r * 0.45, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Emitter tip glow
      ctx.fillStyle = accent;
      ctx.fillRect(e.r + 7, -2.5, 7, 5);
      ctx.restore();
    }

    // Outer armored octagonal hull
    ctx.fillStyle = '#090d18';
    ctx.beginPath();
    for (let s = 0; s < 8; s++) {
      const a = (s / 8) * Math.PI * 2 + Math.PI / 8;
      const px = Math.cos(a) * (e.r * 0.82);
      const py = Math.sin(a) * (e.r * 0.82);
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Counter-rotating inner gyro ring
    ctx.save();
    ctx.rotate(-e.angle * 1.8);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, e.r * 0.5, 0, Math.PI * 1.35);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, e.r * 0.5, Math.PI * 1.55, Math.PI * 1.9);
    ctx.stroke();
    ctx.restore();
  } else if (e.bossVariant === 'boss_carrier') {
    // AETHER SUMMONER CARRIER: Dreadnought diamond hull + glowing launch bays + side wing pods
    ctx.save();
    ctx.rotate(e.angle);

    // Side hangar wing-pods
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#0c101d';
      ctx.beginPath();
      ctx.moveTo(-14, side * (e.r * 0.65));
      ctx.lineTo(20, side * (e.r * 0.92));
      ctx.lineTo(12, side * (e.r + 12));
      ctx.lineTo(-24, side * (e.r * 0.98));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Launch bay slits
      ctx.fillStyle = accent;
      ctx.fillRect(-10, side * (e.r * 0.86) - 2, 16, 4);
    }

    // Central diamond command hull
    ctx.fillStyle = '#090d18';
    ctx.beginPath();
    ctx.moveTo(e.r + 6, 0);
    ctx.lineTo(0, -e.r * 0.78);
    ctx.lineTo(-e.r * 0.95, 0);
    ctx.lineTo(0, e.r * 0.78);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner wireframe ribs
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-e.r * 0.65, 0);
    ctx.lineTo(e.r * 0.75, 0);
    ctx.moveTo(0, -e.r * 0.55);
    ctx.lineTo(0, e.r * 0.55);
    ctx.stroke();
    ctx.restore();
  } else {
    // GEMINI TWIN CORES: Swept blade-wing interceptor fortress
    ctx.save();
    ctx.rotate(e.angle);

    // Swept forward blades
    ctx.fillStyle = '#090d18';
    ctx.beginPath();
    ctx.moveTo(e.r + 10, 0);
    ctx.lineTo(-6, -e.r * 0.55);
    ctx.lineTo(12, -e.r * 1.05);
    ctx.lineTo(-e.r * 0.95, -e.r * 0.8);
    ctx.lineTo(-e.r * 0.55, 0);
    ctx.lineTo(-e.r * 0.95, e.r * 0.8);
    ctx.lineTo(12, e.r * 1.05);
    ctx.lineTo(-6, e.r * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Twin engine flares
    ctx.fillStyle = accent;
    ctx.fillRect(-e.r * 0.92, -12, 8, 5);
    ctx.fillRect(-e.r * 0.92, 7, 8, 5);
    ctx.restore();
  }

  // Phase 2 hull fracture cracks!
  if (enraged) {
    ctx.strokeStyle = '#ffb830';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-e.r * 0.55, -e.r * 0.3);
    ctx.lineTo(-e.r * 0.12, -e.r * 0.08);
    ctx.lineTo(e.r * 0.4, -e.r * 0.42);
    ctx.moveTo(-e.r * 0.2, e.r * 0.45);
    ctx.lineTo(e.r * 0.15, e.r * 0.12);
    ctx.lineTo(e.r * 0.5, e.r * 0.35);
    ctx.stroke();
  }

  // Tracking phosphor optic eye core (looks toward the player!)
  const p = state.player;
  const lookA = p ? Math.atan2(p.y - e.y, p.x - e.x) : 0;
  ctx.fillStyle = '#05070c';
  ctx.strokeStyle = primary;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, e.r * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = enraged ? '#ffb830' : '#ffffff';
  ctx.beginPath();
  ctx.arc(Math.cos(lookA) * (e.r * 0.1), Math.sin(lookA) * (e.r * 0.1), e.r * 0.12, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
