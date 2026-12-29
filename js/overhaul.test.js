import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { SECTORS } from './content.js';
import {
  CHUNK_SIZE,
  SPAWN_SAFE_RADIUS,
  SHRINE_DEFS,
  CORE_SHRINE_IDS,
  getSectorShrinePool,
  generateChunk,
  resolveCircleObstacle,
  pointToSegmentDistWorld,
} from './world.js';
import {
  CORE_ENEMIES,
  SECTOR_ENEMIES,
  getSectorEnemyPool,
  pickSectorEnemyType,
  getSectorElitePool,
  createEnemyStats,
} from './enemies.js';
import { buildShipVisualRig } from './shipRenderer.js';
import { computeDashDirection } from './touchControls.js';
import {
  MAIN_NODE_BY_ID,
  getNodeCost,
  getNodeVisualStatus,
  purchaseSingleNodeRank,
  computeFloatingCardPosition,
} from './techtree.js';
import {
  detectStandaloneMode,
  detectInstallPlatform,
  getInstallUiMode,
} from './pwa.js';

test('SECTORS define 3 distinct worlds with mutators, exclusive rosters, and signature bosses', () => {
  const sectorList = Object.values(SECTORS);
  assert.equal(sectorList.length, 3);
  const ids = sectorList.map((s) => s.id);
  assert.deepEqual(ids, ['standard', 'overclocked', 'nightmare']);

  const bosses = new Set();
  for (const s of sectorList) {
    assert.ok(s.mutatorName && s.mutatorName.length > 0, `sector ${s.id} missing mutatorName`);
    assert.ok(s.mutatorDesc && s.mutatorDesc.length > 0, `sector ${s.id} missing mutatorDesc`);
    assert.ok(s.bossVariant && s.bossName, `sector ${s.id} missing bossVariant/bossName`);
    assert.equal(s.exclusiveEnemies.length, 4, `sector ${s.id} should list 4 exclusive enemies`);
    assert.equal(s.exclusiveShrines.length, 2, `sector ${s.id} should list 2 exclusive shrines`);
    bosses.add(s.bossVariant);
  }
  assert.equal(bosses.size, 3, 'Each sector must have its own signature boss');
});

test('generateChunk is deterministic, keeps spawn safe, stays open (>=85% free), and has zero boost pads', () => {
  const sectors = ['standard', 'overclocked', 'nightmare'];
  const expectedObstacles = {
    standard: new Set(['ore_boulder', 'iron_asteroid']),
    overclocked: new Set(['slag_tank', 'cooling_pylon']),
    nightmare: new Set(['prism_crystal', 'phase_obelisk']),
  };
  const expectedHazards = {
    standard: 'mining_laser',
    overclocked: 'magma_vent',
    nightmare: 'reality_tear',
  };

  for (const sectorId of sectors) {
    const a = generateChunk(2, -1, sectorId, 4242, 1.2);
    const b = generateChunk(2, -1, sectorId, 4242, 1.2);
    assert.deepEqual(a, b, `generateChunk must be deterministic for ${sectorId}`);

    let totalObstacleArea = 0;
    let sampledChunks = 0;
    let sawHazard = false;
    let sawShrine = false;

    for (let cx = -3; cx <= 3; cx++) {
      for (let cy = -3; cy <= 3; cy++) {
        const chunk = generateChunk(cx, cy, sectorId, 777, 1.0);
        sampledChunks++;

        let chunkArea = 0;
        for (const o of chunk.obstacles) {
          assert.ok(
            expectedObstacles[sectorId].has(o.kind),
            `Unexpected obstacle kind ${o.kind} in ${sectorId}`
          );
          assert.ok(
            Math.hypot(o.x, o.y) >= SPAWN_SAFE_RADIUS + 60,
            `Obstacle spawned inside safe radius in ${sectorId}`
          );
          chunkArea += Math.PI * o.r * o.r;
        }
        totalObstacleArea += chunkArea;
        assert.ok(
          chunkArea / (CHUNK_SIZE * CHUNK_SIZE) < 0.08,
          `Chunk cover density exceeded open-space budget in ${sectorId}`
        );

        for (const h of chunk.hazards) {
          sawHazard = true;
          assert.notEqual(h.type, 'boost', 'Boost pads must be completely removed');
          assert.equal(h.type, expectedHazards[sectorId], `Unexpected hazard ${h.type} in ${sectorId}`);
          assert.ok(
            Math.hypot(h.x, h.y) >= SPAWN_SAFE_RADIUS + 90,
            `Hazard spawned inside safe radius in ${sectorId}`
          );
        }

        for (const s of chunk.shrines) {
          sawShrine = true;
          assert.ok(SHRINE_DEFS[s.type], `Unknown shrine type ${s.type}`);
          assert.ok(!(cx === 0 && cy === 0), 'Origin chunk should stay clear of shrines');
        }
      }
    }

    assert.ok(sawHazard, `Expected interactive hazards in ${sectorId}`);
    assert.ok(sawShrine, `Expected interactive shrines in ${sectorId}`);
    const avgCoverage = totalObstacleArea / (sampledChunks * CHUNK_SIZE * CHUNK_SIZE);
    assert.ok(avgCoverage < 0.05, `Average cover density ${avgCoverage} should preserve >=95% open flight space`);
  }
});

test('getSectorShrinePool includes all 5 core shrines plus 2 sector-exclusive shrines', () => {
  const s1 = new Set(getSectorShrinePool('standard'));
  const s2 = new Set(getSectorShrinePool('overclocked'));
  const s3 = new Set(getSectorShrinePool('nightmare'));

  for (const coreId of CORE_SHRINE_IDS) {
    assert.ok(s1.has(coreId) && s2.has(coreId) && s3.has(coreId), `Missing core shrine ${coreId}`);
  }
  assert.ok(s1.has('ore_refinery') && s1.has('salvage_beacon'));
  assert.ok(s2.has('cooling_valve') && s2.has('crucible_anvil'));
  assert.ok(s3.has('phase_anchor') && s3.has('entropy_obelisk'));
  assert.ok(!s1.has('cooling_valve') && !s2.has('phase_anchor') && !s3.has('ore_refinery'));
});

test('resolveCircleObstacle pushes entity out smoothly and preserves tangential slide velocity', () => {
  const obs = { x: 100, y: 100, r: 40 };
  const entity = { x: 130, y: 100, r: 15, vx: -120, vy: 200 };

  const hit = resolveCircleObstacle(entity, obs);
  assert.equal(hit, true);
  assert.ok(Math.hypot(entity.x - obs.x, entity.y - obs.y) >= entity.r + obs.r - 0.001);
  // Inward normal velocity (-120 along X) is cancelled; tangential Y velocity (200) is preserved!
  assert.ok(Math.abs(entity.vx) < 0.001);
  assert.equal(entity.vy, 200);

  // Non-overlapping entity is untouched
  const far = { x: 300, y: 100, r: 15, vx: -50, vy: 50 };
  assert.equal(resolveCircleObstacle(far, obs), false);
  assert.equal(far.vx, -50);
  assert.equal(far.vy, 50);
});

test('pointToSegmentDistWorld computes perpendicular and endpoint distances accurately', () => {
  assert.equal(pointToSegmentDistWorld(50, 10, 0, 0, 100, 0), 10);
  assert.equal(pointToSegmentDistWorld(-3, 4, 0, 0, 100, 0), 5);
  assert.equal(pointToSegmentDistWorld(106, 8, 0, 0, 100, 0), 10);
});

test('Sector enemy rosters have 4 distinct exclusives per sector and valid stats for all 16 enemy types', () => {
  const allExclusive = [
    ...SECTOR_ENEMIES.standard,
    ...SECTOR_ENEMIES.overclocked,
    ...SECTOR_ENEMIES.nightmare,
  ];
  assert.equal(SECTOR_ENEMIES.standard.length, 4);
  assert.equal(SECTOR_ENEMIES.overclocked.length, 4);
  assert.equal(SECTOR_ENEMIES.nightmare.length, 4);
  assert.equal(new Set(allExclusive).size, 12, 'All 12 sector-exclusive enemies must be unique');

  for (const sectorId of ['standard', 'overclocked', 'nightmare']) {
    const latePool = getSectorEnemyPool(sectorId, 60).map((e) => e.type);
    for (const ex of SECTOR_ENEMIES[sectorId]) {
      assert.ok(latePool.includes(ex), `Late pool for ${sectorId} missing exclusive ${ex}`);
    }
    const picked = pickSectorEnemyType(sectorId, 30, () => 0.42);
    assert.ok(latePool.includes(picked));
    assert.ok(getSectorElitePool(sectorId).length >= 4);
  }

  const allTypes = [...CORE_ENEMIES, ...allExclusive];
  assert.equal(allTypes.length, 16);
  for (const type of allTypes) {
    const stats = createEnemyStats(type, {
      id: 1,
      x: 100,
      y: 200,
      scale: 1.2,
      dmgScale: 1.1,
      spdMult: 1.0,
      eliteHp: 1,
      eliteSize: 1,
      elapsed: 30,
    });
    assert.equal(stats.type, type);
    assert.ok(stats.hp > 0, `${type} hp must be > 0`);
    assert.ok(stats.r > 0, `${type} radius must be > 0`);
    assert.ok(stats.speed > 0, `${type} speed must be > 0`);
    assert.ok(stats.color && stats.color.startsWith('#'), `${type} needs valid hex color`);
  }
});

test('buildShipVisualRig progressively scales modular gunship hardpoints and contextual auto-weapons', () => {
  const starter = buildShipVisualRig({
    shipId: 'ship_interceptor',
    starterWeaponId: 'pulse',
    runWeapons: [{ id: 'pulse', level: 1 }],
    runSkills: [],
  });
  assert.equal(starter.primaryWeaponId, 'pulse');
  assert.equal(starter.pylonTier, 0);
  assert.equal(starter.armorTier, 0);
  assert.equal(starter.hasFusion, false);
  assert.equal(starter.hasTesla, false);
  assert.equal(starter.hasSingularity, false);

  const endgame = buildShipVisualRig({
    shipId: 'ship_dreadnought',
    starterWeaponId: 'shotgun',
    runWeapons: [
      { id: 'shotgun', level: 5, fused: true },
      { id: 'tesla', level: 4 },
      { id: 'missiles', level: 3 },
      { id: 'singularity', level: 2 },
      { id: 'orbitals', level: 3 },
    ],
    runSkills: [
      { id: 'sk_armor', level: 6 },
      { id: 'sk_haste', level: 4 },
      { id: 'sk_crit', level: 4 },
      { id: 'sk_wisdom', level: 5 },
      { id: 'sk_siphon', level: 2 },
    ],
    shield: 60,
    maxShield: 100,
  });
  assert.equal(endgame.primaryWeaponId, 'shotgun');
  assert.equal(endgame.pylonTier, 3);
  assert.equal(endgame.armorTier, 3);
  assert.equal(endgame.hasteTier, 2);
  assert.equal(endgame.critTier, 2);
  assert.equal(endgame.magnetTier, 3);
  assert.equal(endgame.hasFusion, true);
  assert.equal(endgame.hasTesla, true);
  assert.equal(endgame.hasMissiles, true);
  assert.equal(endgame.hasSingularity, true);
  assert.equal(endgame.hasOrbitals, true);
  assert.equal(endgame.hasSiphon, true);
  assert.equal(endgame.shieldRatio, 0.6);
});

test('computeDashDirection follows touch movement stick or velocity on mobile, and evades away when stationary under Auto-Aim', () => {
  // 1. Mobile with active left thumbstick: dashes along stick direction even when auto-aiming opposite way
  const stickDash = computeDashDirection({
    touchEnabled: true,
    touchMoveVec: { x: -0.6, y: 0.8 },
    angle: 0, // pointing right at an enemy
    isTouchAutoAim: true,
    hasAutoTarget: true,
  });
  assert.ok(Math.abs(stickDash.dx - -0.6) < 0.001);
  assert.ok(Math.abs(stickDash.dy - 0.8) < 0.001);

  // 2. Mobile right after releasing thumbstick while still moving: dashes along travel velocity
  const coastDash = computeDashDirection({
    touchEnabled: true,
    touchMoveVec: { x: 0, y: 0 },
    vx: 0,
    vy: -240,
    angle: 0, // pointing right at enemy
    isTouchAutoAim: true,
    hasAutoTarget: true,
  });
  assert.ok(Math.abs(coastDash.dx) < 0.001);
  assert.ok(Math.abs(coastDash.dy - -1) < 0.001);

  // 3. Mobile stationary with Auto-Aim locked on an enemy: evades AWAY from enemy instead of ramming it
  const evadeDash = computeDashDirection({
    touchEnabled: true,
    touchMoveVec: { x: 0, y: 0 },
    vx: 0,
    vy: 0,
    angle: 0, // auto-aim pointing right at enemy
    isTouchAutoAim: true,
    hasAutoTarget: true,
  });
  assert.ok(Math.abs(evadeDash.dx - -1) < 0.001);
  assert.ok(Math.abs(evadeDash.dy) < 0.001);

  // 4. Desktop with no WASD held: preserves aiming toward mouse cursor
  const desktopDash = computeDashDirection({
    touchEnabled: false,
    angle: Math.PI / 2,
  });
  assert.ok(Math.abs(desktopDash.dx) < 0.001);
  assert.ok(Math.abs(desktopDash.dy - 1) < 0.001);
});

test('getNodeVisualStatus classifies affordable, owned, maxed, unaffordable, and locked accurately', () => {
  const dmg1 = MAIN_NODE_BY_ID.off_dmg_1; // parent: nexus, maxRank: 5
  const dmg2 = MAIN_NODE_BY_ID.off_dmg_2; // parent: off_dmg_1
  const nexus = MAIN_NODE_BY_ID.nexus; // maxRank: 1

  const tree = { nexus: 1 };

  // Unlocked, 0 ranks, plenty of chips -> affordable
  assert.equal(getNodeVisualStatus(dmg1, tree, { chips: 500, cores: 0, tokens: 0 }), 'affordable');

  // Unlocked, 0 ranks, insufficient chips -> unaffordable
  assert.equal(getNodeVisualStatus(dmg1, tree, { chips: 0, cores: 0, tokens: 0 }), 'unaffordable');

  // Child of unowned node -> locked
  assert.equal(getNodeVisualStatus(dmg2, tree, { chips: 99999, cores: 99, tokens: 99 }), 'locked');

  // Partially owned, cannot afford next rank -> owned
  tree.off_dmg_1 = 2;
  assert.equal(getNodeVisualStatus(dmg1, tree, { chips: 5, cores: 0, tokens: 0 }), 'owned');

  // Partially owned, CAN afford next rank -> affordable
  assert.equal(getNodeVisualStatus(dmg1, tree, { chips: 5000, cores: 0, tokens: 0 }), 'affordable');

  // Maxed node -> maxed regardless of currency
  assert.equal(getNodeVisualStatus(nexus, tree, { chips: 0, cores: 0, tokens: 0 }), 'maxed');
});

test('purchaseSingleNodeRank buys strictly +1 rank per call even with huge currency reserves', () => {
  const dmg1 = MAIN_NODE_BY_ID.off_dmg_1; // maxRank: 5
  const dmg2 = MAIN_NODE_BY_ID.off_dmg_2;
  const meta = { chips: 50000, cores: 10, tokens: 5, mainTree: { nexus: 1 }, everUnlocked: {} };

  const cost0 = getNodeCost(dmg1, 0);
  const res1 = purchaseSingleNodeRank(dmg1, meta.mainTree, meta);
  assert.equal(res1.bought, true);
  assert.equal(res1.newRank, 1, 'Must buy strictly 1 rank, never max out in a single purchase');
  assert.equal(res1.spent, cost0);
  assert.equal(meta.mainTree.off_dmg_1, 1);
  assert.equal(meta.chips, 50000 - cost0);

  // Second purchase buys rank 2 only
  const cost1 = getNodeCost(dmg1, 1);
  const res2 = purchaseSingleNodeRank(dmg1, meta.mainTree, meta);
  assert.equal(res2.bought, true);
  assert.equal(res2.newRank, 2);
  assert.equal(res2.spent, cost1);
  assert.equal(meta.mainTree.off_dmg_1, 2);

  // Unaffordable refusal leaves rank & currency intact
  const brokeMeta = { chips: 1, cores: 0, tokens: 0, mainTree: { nexus: 1 }, everUnlocked: {} };
  const resBroke = purchaseSingleNodeRank(dmg1, brokeMeta.mainTree, brokeMeta);
  assert.equal(resBroke.bought, false);
  assert.equal(brokeMeta.mainTree.off_dmg_1 || 0, 0);
  assert.equal(brokeMeta.chips, 1);

  // Locked node refusal
  const resLocked = purchaseSingleNodeRank(dmg2, brokeMeta.mainTree, { chips: 99999, cores: 10, tokens: 0 });
  assert.equal(resLocked.bought, false);

  // Maxed node refusal
  const maxedTree = { nexus: 1, off_dmg_1: dmg1.maxRank };
  const resMax = purchaseSingleNodeRank(dmg1, maxedTree, meta);
  assert.equal(resMax.bought, false);
  assert.equal(maxedTree.off_dmg_1, dmg1.maxRank);
});

test('computeFloatingCardPosition anchors above, flips below near top, and clamps horizontally on mobile', () => {
  // Normal desktop center node -> above with centered caret
  const above = computeFloatingCardPosition({
    nodeScreenX: 700,
    nodeScreenY: 450,
    nodeHalfH: 32,
    viewportW: 1440,
    viewportH: 840,
    cardW: 292,
    cardH: 210,
  });
  assert.equal(above.placement, 'above');
  assert.ok(above.top + 210 < 450 - 32, 'Card bottom should sit cleanly above node');
  assert.ok(Math.abs(above.left + above.caretX - 700) <= 1, 'Caret should align with node center X');

  // Near top edge -> flips below
  const below = computeFloatingCardPosition({
    nodeScreenX: 700,
    nodeScreenY: 90,
    nodeHalfH: 32,
    viewportW: 1440,
    viewportH: 840,
    cardW: 292,
    cardH: 210,
  });
  assert.equal(below.placement, 'below');
  assert.ok(below.top > 90 + 32, 'Card top should sit cleanly below node');

  // Mobile portrait left edge clamping
  const mobLeft = computeFloatingCardPosition({
    nodeScreenX: 40,
    nodeScreenY: 420,
    nodeHalfH: 28,
    viewportW: 390,
    viewportH: 760,
    cardW: 286,
    cardH: 210,
    pad: 12,
  });
  assert.equal(mobLeft.left, 12);
  assert.ok(mobLeft.left + 286 <= 390 - 12);
  assert.ok(mobLeft.caretX >= 22 && mobLeft.caretX <= 60);

  // Mobile portrait right edge clamping
  const mobRight = computeFloatingCardPosition({
    nodeScreenX: 355,
    nodeScreenY: 420,
    nodeHalfH: 28,
    viewportW: 390,
    viewportH: 760,
    cardW: 286,
    cardH: 210,
    pad: 12,
  });
  assert.equal(mobRight.left, 390 - 286 - 12);
  assert.ok(mobRight.caretX >= 220 && mobRight.caretX <= 286 - 22);
});

test('PWA manifest, PNG icons, and service worker precache are complete and subpath-safe (GitHub Pages + root)', () => {
  const manifestPath = path.resolve('manifest.webmanifest');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

  assert.equal(manifest.id, './');
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.scope, './');
  assert.equal(manifest.display, 'standalone');
  assert.ok(manifest.short_name && manifest.short_name.length <= 12, 'short_name must be <= 12 chars');
  assert.ok(manifest.name && manifest.description);

  const sizes = manifest.icons.map((i) => `${i.sizes}:${i.purpose}`);
  assert.ok(sizes.includes('192x192:any'), 'Must include 192x192 any icon');
  assert.ok(sizes.includes('512x512:any'), 'Must include 512x512 any icon');
  assert.ok(sizes.includes('512x512:maskable'), 'Must include separate 512x512 maskable icon');
  for (const icon of manifest.icons) {
    assert.ok(icon.src.startsWith('./'), `Icon src ${icon.src} must be relative for GitHub Pages subpath hosting`);
  }

  // Verify every referenced PNG icon + apple-touch-icon exists at repo root and starts with valid PNG magic bytes
  const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const rel of ['pwa-192x192.png', 'pwa-512x512.png', 'pwa-maskable-512x512.png', 'apple-touch-icon.png']) {
    const buf = fs.readFileSync(path.resolve(rel));
    assert.ok(buf.subarray(0, 8).equals(pngMagic), `${rel} must be a valid PNG file at repo root`);
  }

  // Verify sw.js uses relative ./ paths and lists core modules
  const swText = fs.readFileSync(path.resolve('sw.js'), 'utf8');
  assert.ok(swText.includes("'./js/pwa.js'") && swText.includes("'./js/game.js'") && swText.includes("'./manifest.webmanifest'"));

  // Verify index.html uses relative ./ paths for manifest & icons
  const html = fs.readFileSync(path.resolve('index.html'), 'utf8');
  assert.ok(html.includes('href="./manifest.webmanifest"'));
  assert.ok(html.includes('href="./apple-touch-icon.png"'));
});

test('PWA install UI helpers detect standalone mode, platform, and hide button when installed', () => {
  assert.equal(
    detectStandaloneMode({ matchMedia: (q) => ({ matches: q.includes('standalone') }), navigatorObj: {} }),
    true
  );
  assert.equal(
    detectStandaloneMode({ matchMedia: () => ({ matches: false }), navigatorObj: { standalone: true } }),
    true
  );
  assert.equal(
    detectStandaloneMode({ matchMedia: () => ({ matches: false }), navigatorObj: {} }),
    false
  );

  assert.equal(detectInstallPlatform('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)'), 'ios');
  assert.equal(detectInstallPlatform('Mozilla/5.0 (Linux; Android 14; Pixel 8)'), 'android');
  assert.equal(detectInstallPlatform('Mozilla/5.0 (X11; Linux x86_64) Chrome/125.0'), 'desktop');

  assert.equal(getInstallUiMode({ isInstalled: true, hasDeferredPrompt: true, platform: 'android' }), 'hidden');
  assert.equal(getInstallUiMode({ isInstalled: false, hasDeferredPrompt: true, platform: 'android' }), 'native');
  assert.equal(getInstallUiMode({ isInstalled: false, hasDeferredPrompt: false, platform: 'ios' }), 'ios-guide');
  assert.equal(getInstallUiMode({ isInstalled: false, hasDeferredPrompt: false, platform: 'android' }), 'android-guide');
});


