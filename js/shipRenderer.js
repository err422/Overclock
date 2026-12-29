// Shared Modular Layered Sci-Fi Vector Starfighter Renderer (Gameplay + Hangar)
// Progressively transforms each chassis from a sleek fighter into a bristling gunship as upgrades stack!

export function buildShipVisualRig({
  shipId = 'ship_interceptor',
  shipColor = '#3cf2ff',
  starterWeaponId = 'pulse',
  runWeapons = [],
  runSkills = [],
  hpRatio = 1,
  shield = 0,
  maxShield = 0,
  ocActive = false,
  dashActive = false,
  recoil = 0,
  muzzleFlash = 0,
  bankAngle = 0,
  speedRatio = 1,
} = {}) {
  const weaponMap = new Map();
  let hasFusion = false;
  let totalWeaponLevels = 0;
  for (const w of runWeapons) {
    weaponMap.set(w.id, w);
    totalWeaponLevels += w.level || 1;
    if (w.fused) hasFusion = true;
  }

  const skillRank = (id) => {
    const sk = runSkills.find((s) => s.id === id);
    return sk ? sk.level || 1 : 0;
  };

  const armorTier = Math.min(3, Math.ceil(skillRank('sk_armor') / 2));
  const hasteTier = Math.min(3, Math.ceil(skillRank('sk_haste') / 2));
  const critTier = Math.min(3, Math.ceil(skillRank('sk_crit') / 2));
  const magnetTier = Math.min(3, Math.ceil(skillRank('sk_wisdom') / 2));
  const powerTier = Math.min(3, Math.ceil((skillRank('sk_power') + skillRank('sk_area')) / 2));
  const pylonTier = Math.min(
    3,
    (runWeapons.length >= 2 ? 1 : 0) +
      (runWeapons.length >= 3 || skillRank('sk_quantity') >= 1 ? 1 : 0) +
      (runWeapons.length >= 4 || totalWeaponLevels >= 10 || hasFusion ? 1 : 0)
  );

  // Determine active aimed weapons & contextual auto-weapons
  const aimedWeapons = runWeapons
    .map((w) => w.id)
    .filter((id) => ['pulse', 'shotgun', 'rail', 'smg', 'boomerang', 'beam'].includes(id));
  if (aimedWeapons.length === 0) aimedWeapons.push(starterWeaponId || 'pulse');

  return {
    shipId,
    shipColor,
    primaryWeaponId: aimedWeapons[0] || starterWeaponId || 'pulse',
    secondaryAimedIds: aimedWeapons.slice(1),
    hasTesla: weaponMap.has('tesla'),         // ON SHIP: dorsal twin coils
    hasMissiles: weaponMap.has('missiles'),   // ON SHIP: shoulder wing missile pod racks
    hasSingularity: weaponMap.has('singularity'), // AROUND SHIP: hovering stern quantum orb projector
    hasBeam: weaponMap.has('beam'),           // ON SHIP: focused central emitter dish
    hasBoomerang: weaponMap.has('boomerang'), // ON SHIP: wingtip chakram launcher rails
    hasOrbitals: weaponMap.has('orbitals'),   // AROUND SHIP: orbiting interceptor drones
    hasSiphon: skillRank('sk_siphon') > 0,
    armorTier,
    hasteTier,
    critTier,
    magnetTier,
    powerTier,
    pylonTier,
    hasFusion,
    hpRatio,
    shieldRatio: maxShield > 0 ? Math.max(0, Math.min(1, shield / maxShield)) : 0,
    ocActive,
    dashActive,
    recoil,
    muzzleFlash,
    bankAngle,
    speedRatio,
  };
}

export function drawModularShip(ctx, rig, time = 0) {
  const hullCol = rig.ocActive ? '#ffb830' : rig.hasFusion ? '#ff5ca8' : rig.shipColor;
  const trimCol = rig.ocActive ? '#fff0a8' : rig.hasFusion ? '#3cf2ff' : '#eaf6ff';
  const rx = rig.recoil || 0;

  // Wing banking perspective foreshortening (-1..1 bank compresses vertical span slightly)
  const bank = Math.max(-0.32, Math.min(0.32, rig.bankAngle || 0));
  const scaleY = 1 - Math.abs(bank) * 0.42;

  ctx.save();

  // 1. AROUND SHIP: Wisdom Magnet Collector Field Ring (subtle rotating arc)
  if (rig.magnetTier > 0) {
    ctx.save();
    ctx.rotate(time * (1.2 + rig.magnetTier * 0.4));
    ctx.strokeStyle = `rgba(60, 242, 255, ${0.18 + rig.magnetTier * 0.08})`;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([8, 12]);
    ctx.beginPath();
    ctx.arc(0, 0, 24 + rig.magnetTier * 2.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // 2. AROUND SHIP: Void Singularity Tethered Quantum-Orb Projector (hovers behind stern!)
  if (rig.hasSingularity) {
    const hoverX = -26 + Math.sin(time * 3.4) * 2.5;
    const hoverY = Math.cos(time * 2.6) * 6;
    ctx.save();
    // Subtle energy tether line to stern
    ctx.strokeStyle = 'rgba(184, 107, 255, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(hoverX, hoverY);
    ctx.stroke();

    ctx.translate(hoverX, hoverY);
    ctx.rotate(time * 3.8);
    ctx.strokeStyle = '#b86bff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 1.45);
    ctx.stroke();
    ctx.fillStyle = '#080312';
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ff2e97';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  // 3. FUSION EVOLUTION AURA: pulsing overclocked halo beneath chassis
  if (rig.hasFusion || rig.ocActive) {
    ctx.save();
    const pulse = 1 + Math.sin(time * 12) * 0.08;
    ctx.strokeStyle = rig.ocActive ? 'rgba(255, 184, 48, 0.5)' : 'rgba(255, 46, 151, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, (23 + rig.pylonTier * 2) * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Apply subtle wing banking skew/scale for aircraft turn feel
  ctx.scale(1, scaleY);

  // 4. DYNAMIC ENGINE THRUSTER PLUMES + AUXILIARY HASTE BOOSTERS
  const baseFlame =
    (9 + Math.sin(time * 42) * 3) * (rig.speedRatio || 1) +
    (rig.dashActive ? 18 : 0) +
    (rig.ocActive ? 8 : 0) +
    rig.hasteTier * 2.5;
  drawThrusters(ctx, rig, baseFlame);

  // 5. PROGRESSIVE GUNSHIP WING PYLONS (grow as weapons & quantity stack!)
  if (rig.pylonTier > 0) {
    drawWeaponPylons(ctx, rig, hullCol, rx);
  }

  // 6. SECONDARY AIMED HARDPOINTS (e.g. Boomerang wingtip rails or secondary barrels)
  if (rig.hasBoomerang) {
    ctx.save();
    ctx.strokeStyle = '#7df9ff';
    ctx.lineWidth = 2;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(4, side * (14 + rig.armorTier));
      ctx.quadraticCurveTo(13, side * (18 + rig.armorTier), 8, side * (22 + rig.armorTier));
      ctx.stroke();
    }
    ctx.restore();
  }

  // 7. PRIMARY NOSE WEAPON MOUNT (visibly matches equipped weapon + recoil!)
  drawNoseWeapon(ctx, rig.primaryWeaponId, rx, hullCol, trimCol, rig.hasFusion);

  // Muzzle flash spark
  if (rig.muzzleFlash > 0) {
    const tipX = rig.primaryWeaponId === 'rail' ? 33 - rx : rig.primaryWeaponId === 'beam' ? 28 - rx : 25 - rx;
    ctx.fillStyle = rig.hasFusion ? '#ff2e97' : '#ffb830';
    ctx.beginPath();
    ctx.moveTo(tipX + 8, 0);
    ctx.lineTo(tipX - 2, -6);
    ctx.lineTo(tipX + 1, 0);
    ctx.lineTo(tipX - 2, 6);
    ctx.closePath();
    ctx.fill();
  }

  // 8. LAYERED SCI-FI VECTOR CHASSIS (Distinct multi-part geometry per Starfighter!)
  drawChassisHull(ctx, rig, hullCol, trimCol, bank);

  // 9. DEFENSE UPGRADE: BOLTED BEVELED ARMOR PLATES (Aegis Plating)
  if (rig.armorTier > 0) {
    drawArmorPlates(ctx, rig.armorTier, hullCol);
  }

  // 10. AUTO-WEAPON ON SHIP: Seeker Swarm Wing-Mounted Micro-Missile Pod Racks
  if (rig.hasMissiles) {
    drawMissilePods(ctx, rig.armorTier);
  }

  // 11. AUTO-WEAPON ON SHIP: Arc Tesla Dorsal Twin Coils (with live sparks!)
  if (rig.hasTesla) {
    drawTeslaCoils(ctx, time);
  }

  // 12. THERMAL LANCE DORSAL CRYSTAL DISH (when equipped as primary or secondary)
  if (rig.hasBeam) {
    ctx.fillStyle = '#121c30';
    ctx.strokeStyle = '#ff8430';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(8 - rx * 0.4, 0, 4.4, -Math.PI * 0.65, Math.PI * 0.65);
    ctx.stroke();
    ctx.fillStyle = '#fff2a6';
    ctx.beginPath();
    ctx.arc(10 - rx * 0.4, 0, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // 13. UTILITY UPGRADE: Optic Crit Targeting Sensor Pod & Glint
  if (rig.critTier > 0) {
    ctx.fillStyle = '#101624';
    ctx.strokeStyle = '#ff3b5c';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(11, -4.5, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffb830';
    ctx.beginPath();
    ctx.arc(12, -4.5, 1.2, 0, Math.PI * 2);
    ctx.fill();
    // Faint optical sight glint
    ctx.strokeStyle = `rgba(255, 59, 92, ${0.15 + rig.critTier * 0.08})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(13, -4.5);
    ctx.lineTo(30 + rig.critTier * 8, -2);
    ctx.stroke();
  }

  // 14. BLOOD SIPHON & FUSION OVERCLOCK VEINS
  if (rig.hasSiphon || rig.hasFusion) {
    ctx.strokeStyle = rig.hasFusion ? '#ff2e97' : '#ff3355';
    ctx.lineWidth = rig.hasFusion ? 1.8 : 1.4;
    ctx.beginPath();
    ctx.moveTo(-7, -5);
    ctx.lineTo(4, -2.5);
    ctx.moveTo(-7, 5);
    ctx.lineTo(4, 2.5);
    if (rig.hasFusion) {
      ctx.moveTo(-10, -11);
      ctx.lineTo(-1, -7);
      ctx.moveTo(-10, 11);
      ctx.lineTo(-1, 7);
    }
    ctx.stroke();
  }

  // 15. MULTI-PANE TINTED COCKPIT CANOPY
  ctx.fillStyle = '#0e283c';
  ctx.strokeStyle = trimCol;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(2, -4);
  ctx.lineTo(-4, -2.2);
  ctx.lineTo(-4, 2.2);
  ctx.lineTo(2, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Canopy glass specular highlight
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(7.5, -0.5);
  ctx.lineTo(2, -2.6);
  ctx.lineTo(0.5, -1.2);
  ctx.lineTo(5.5, 0);
  ctx.closePath();
  ctx.fill();

  // 16. HEXAGONAL ENERGY SHIELD SHELL (when shield > 0)
  if (rig.shieldRatio > 0) {
    ctx.save();
    ctx.scale(1, 1 / scaleY); // Keep shield bubble circular
    const sr = 24 + rig.armorTier * 2;
    ctx.strokeStyle = `rgba(60, 242, 255, ${0.28 + rig.shieldRatio * 0.48})`;
    ctx.fillStyle = `rgba(60, 242, 255, ${0.04 + rig.shieldRatio * 0.08})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let s = 0; s < 6; s++) {
      const a = (s / 6) * Math.PI * 2 + time * 0.45;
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

  ctx.restore();
}

function drawThrusters(ctx, rig, flameLen) {
  const outerCol = rig.ocActive
    ? '#ffb830'
    : rig.shipId === 'ship_dreadnought'
    ? '#4eff8f'
    : rig.shipId === 'ship_engineer'
    ? '#00ff9d'
    : rig.shipId === 'ship_gambler'
    ? '#ffb830'
    : '#3cf2ff';
  const coreCol = rig.ocActive ? '#ffffff' : rig.shipId === 'ship_gambler' ? '#ff2e97' : '#ffffff';

  const nozzles =
    rig.shipId === 'ship_dreadnought'
      ? [
          { x: -15, y: -8, w: 3.4 },
          { x: -15, y: 8, w: 3.4 },
        ]
      : rig.shipId === 'ship_engineer'
      ? [
          { x: -12, y: -10, w: 2.4 },
          { x: -14, y: 0, w: 3.2 },
          { x: -12, y: 10, w: 2.4 },
        ]
      : rig.shipId === 'ship_gambler'
      ? [{ x: -13, y: 0, w: 4.5 }]
      : [
          { x: -11, y: -6, w: 2.5 },
          { x: -11, y: 6, w: 2.5 },
        ];

  // Auxiliary wingtip booster nacelles from Haste Drive!
  if (rig.hasteTier > 0) {
    nozzles.push(
      { x: -12, y: -15, w: 2.0 + rig.hasteTier * 0.35, aux: true },
      { x: -12, y: 15, w: 2.0 + rig.hasteTier * 0.35, aux: true }
    );
  }

  for (const n of nozzles) {
    if (n.aux) {
      ctx.fillStyle = '#0e1628';
      ctx.strokeStyle = outerCol;
      ctx.lineWidth = 1.2;
      ctx.fillRect(n.x - 1, n.y - 2.6, 8, 5.2);
      ctx.strokeRect(n.x - 1, n.y - 2.6, 8, 5.2);
    }
    const len = flameLen * (n.aux ? 0.78 : 1.0);
    ctx.fillStyle = outerCol;
    ctx.beginPath();
    ctx.moveTo(n.x, n.y - n.w);
    ctx.lineTo(n.x - len, n.y);
    ctx.lineTo(n.x, n.y + n.w);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = coreCol;
    ctx.beginPath();
    ctx.moveTo(n.x, n.y - n.w * 0.5);
    ctx.lineTo(n.x - len * 0.55, n.y);
    ctx.lineTo(n.x, n.y + n.w * 0.5);
    ctx.closePath();
    ctx.fill();
  }
}

function drawWeaponPylons(ctx, rig, hullCol, rx) {
  ctx.save();
  ctx.fillStyle = '#0b1222';
  ctx.strokeStyle = hullCol;
  ctx.lineWidth = 1.6;
  const reach = 14 + rig.pylonTier * 2.2;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(5 - rx * 0.55, side * 12);
    ctx.lineTo(13 + rig.pylonTier * 1.5 - rx * 0.55, side * reach);
    ctx.lineTo(13 + rig.pylonTier * 1.5 - rx * 0.55, side * (reach + 3.2));
    ctx.lineTo(-7, side * (reach + 4));
    ctx.lineTo(-10, side * 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing muzzle tip on Tier 2+ pylons
    if (rig.pylonTier >= 2) {
      ctx.fillStyle = rig.hasFusion ? '#ff2e97' : '#ffb830';
      ctx.fillRect(10 - rx * 0.55, side * (reach + 1.5) - 1, 5.5, 2);
      ctx.fillStyle = '#0b1222';
    }
  }
  ctx.restore();
}

function drawNoseWeapon(ctx, wId, rx, hullCol, trimCol, fused) {
  ctx.save();
  ctx.fillStyle = '#111b30';
  ctx.strokeStyle = trimCol;
  ctx.lineWidth = 1.5;

  if (wId === 'shotgun') {
    // Wide triple-choke scatter cannon
    ctx.fillRect(8 - rx, -7, 13, 14);
    ctx.strokeRect(8 - rx, -7, 13, 14);
    ctx.fillStyle = fused ? '#ff2e97' : '#ffb830';
    ctx.fillRect(19 - rx, -6, 3.5, 2.6);
    ctx.fillRect(19 - rx, -1.3, 3.5, 2.6);
    ctx.fillRect(19 - rx, 3.4, 3.5, 2.6);
  } else if (wId === 'rail') {
    // Long dual magnetic accelerator prongs with pulsing inner plasma rail
    ctx.fillRect(8 - rx, -5.8, 23, 3.2);
    ctx.strokeRect(8 - rx, -5.8, 23, 3.2);
    ctx.fillRect(8 - rx, 2.6, 23, 3.2);
    ctx.strokeRect(8 - rx, 2.6, 23, 3.2);
    ctx.fillStyle = fused ? '#ff2e97' : '#3cf2ff';
    ctx.fillRect(10 - rx, -1.2, 20, 2.4);
  } else if (wId === 'smg') {
    // Quad rapid rotary plasma barrels
    for (const oy of [-5.5, -2, 1.5, 4.8]) {
      ctx.fillRect(8 - rx, oy - 1, 14, 2);
      ctx.strokeRect(8 - rx, oy - 1, 14, 2);
    }
  } else if (wId === 'beam') {
    // Thermal Lance focused emitter fork
    ctx.fillRect(7 - rx * 0.6, -5.5, 16, 2.6);
    ctx.strokeRect(7 - rx * 0.6, -5.5, 16, 2.6);
    ctx.fillRect(7 - rx * 0.6, 2.9, 16, 2.6);
    ctx.strokeRect(7 - rx * 0.6, 2.9, 16, 2.6);
    ctx.fillStyle = '#ff8430';
    ctx.beginPath();
    ctx.arc(16 - rx * 0.6, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Crisp twin-rail Pulse Rifle
    ctx.fillRect(7 - rx, -4, 16, 8);
    ctx.strokeRect(7 - rx, -4, 16, 8);
    ctx.fillStyle = fused ? '#ff2e97' : hullCol;
    ctx.fillRect(12 - rx, -1.3, 9, 2.6);
  }
  ctx.restore();
}

function drawChassisHull(ctx, rig, hullCol, trimCol, bank) {
  const aw = rig.armorTier * 1.4;
  ctx.fillStyle = '#090f1d';
  ctx.strokeStyle = hullCol;
  ctx.lineWidth = 2.1;

  ctx.beginPath();
  if (rig.shipId === 'ship_dreadnought') {
    // Heavy Twin-Prow Armored Gunship
    ctx.moveTo(16, -5);
    ctx.lineTo(16, 5);
    ctx.lineTo(9, 14 + aw);
    ctx.lineTo(-14, 16 + aw);
    ctx.lineTo(-16, 6);
    ctx.lineTo(-12, 0);
    ctx.lineTo(-16, -6);
    ctx.lineTo(-14, -16 - aw);
    ctx.lineTo(9, -14 - aw);
  } else if (rig.shipId === 'ship_engineer') {
    // Wide Twin-Boom Carrier Frame
    ctx.moveTo(15, 0);
    ctx.lineTo(6, -6);
    ctx.lineTo(11, -16 - aw);
    ctx.lineTo(-12, -16 - aw);
    ctx.lineTo(-10, -6);
    ctx.lineTo(-14, 0);
    ctx.lineTo(-10, 6);
    ctx.lineTo(-12, 16 + aw);
    ctx.lineTo(11, 16 + aw);
    ctx.lineTo(6, 6);
  } else if (rig.shipId === 'ship_gambler') {
    // Razor Forward-Swept Wing Ace
    ctx.moveTo(20, 0);
    ctx.lineTo(3, -5);
    ctx.lineTo(13, -17 - aw);
    ctx.lineTo(-10, -12 - aw);
    ctx.lineTo(-13, 0);
    ctx.lineTo(-10, 12 + aw);
    ctx.lineTo(13, 17 + aw);
    ctx.lineTo(3, 5);
  } else {
    // MK-I Delta Interceptor
    ctx.moveTo(18, 0);
    ctx.lineTo(4, -7 - aw * 0.4);
    ctx.lineTo(-9, -16 - aw);
    ctx.lineTo(-14, -12 - aw);
    ctx.lineTo(-9, -4);
    ctx.lineTo(-12, 0);
    ctx.lineTo(-9, 4);
    ctx.lineTo(-14, 12 + aw);
    ctx.lineTo(-9, 16 + aw);
    ctx.lineTo(4, 7 + aw * 0.4);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Layered interior armor bevel panel + wing structural seam lines
  ctx.fillStyle = '#101b30';
  ctx.beginPath();
  ctx.moveTo(11, 0);
  ctx.lineTo(-2, -8);
  ctx.lineTo(-10, -5);
  ctx.lineTo(-10, 5);
  ctx.lineTo(-2, 8);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(234, 246, 255, 0.25)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(4, -6);
  ctx.lineTo(-9, -13);
  ctx.moveTo(4, 6);
  ctx.lineTo(-9, 13);
  ctx.stroke();

  // Banking highlight along the elevated wing edge
  if (Math.abs(bank) > 0.04) {
    const hiSide = bank > 0 ? -1 : 1;
    ctx.strokeStyle = trimCol;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(4, hiSide * 7);
    ctx.lineTo(-9, hiSide * (15 + aw));
    ctx.stroke();
  }
}

function drawArmorPlates(ctx, tier, hullCol) {
  ctx.save();
  ctx.fillStyle = '#152238';
  ctx.strokeStyle = '#4eff8f';
  ctx.lineWidth = 1.4;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(6, side * 7);
    ctx.lineTo(-4, side * (12 + tier));
    ctx.lineTo(-10, side * (10 + tier));
    ctx.lineTo(-2, side * 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (tier >= 2) {
      // Forward prow bumper guard
      ctx.strokeStyle = hullCol;
      ctx.beginPath();
      ctx.moveTo(12, side * 5);
      ctx.lineTo(6, side * 11);
      ctx.stroke();
      ctx.strokeStyle = '#4eff8f';
    }
  }
  ctx.restore();
}

function drawMissilePods(ctx, armorTier) {
  ctx.save();
  const yOff = 12 + armorTier;
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#181422';
    ctx.strokeStyle = '#ffb830';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-9, side * yOff - 2.5, 11, 5);
    ctx.strokeRect(-9, side * yOff - 2.5, 11, 5);
    // Glowing missile warhead tips
    ctx.fillStyle = '#ff3b5c';
    ctx.fillRect(1, side * yOff - 1.8, 2.5, 1.4);
    ctx.fillRect(1, side * yOff + 0.4, 2.5, 1.4);
  }
  ctx.restore();
}

function drawTeslaCoils(ctx, time) {
  ctx.save();
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#0d1e2e';
    ctx.strokeStyle = '#7df9ff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-5, side * 9.5, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-5, side * 9.5, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Live crackling arc between dorsal coils
  if (Math.sin(time * 28) > 0.25) {
    ctx.strokeStyle = '#7df9ff';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-5, -9.5);
    ctx.lineTo(-7 + Math.sin(time * 60) * 2.5, -3);
    ctx.lineTo(-3 + Math.cos(time * 55) * 2.5, 3);
    ctx.lineTo(-5, 9.5);
    ctx.stroke();
  }
  ctx.restore();
}
