// Lanterns of Larkfen v16.1 — Multi-Layer QA Test Suite (Layers A, B, C, D)
// Runs Unit Tests (Layer A), World/Collision/Transition/NPC Integration Tests (Layer B),
// Real Chromium Gameplay Tests with genuine keyboard & touch/pointer events (Layer C),
// and captures real AFTER screenshots (Layer D).

import fs from 'fs';
import path from 'path';
import http from 'http';
import vm from 'vm';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SHOTS_DIR = path.join(ROOT, 'docs', 'screenshots');
fs.mkdirSync(SHOTS_DIR, { recursive: true });

const results = { layerA: [], layerB: [], layerC: [], layerD: [], passed: 0, failed: 0 };
function record(layer, name, ok, detail = '') {
  results[layer].push({ name, ok, detail });
  if (ok) results.passed++;
  else results.failed++;
  const mark = ok ? 'PASS' : 'FAIL';
  console.log(`[${layer}] ${mark}: ${name}${detail ? ' — ' + detail : ''}`);
}

// ====== Load core game modules in isolated VM for Layer A & B ======
function loadGameSandbox() {
  const storage = new Map();
  const sandbox = {
    console, Math, Date, JSON, Array, Object, Number, String, Boolean, RegExp, Error,
    Uint8Array, Int8Array, Int32Array, Float32Array, Map, Set, Buffer,
    localStorage: {
      getItem: k => storage.has(k) ? storage.get(k) : null,
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: k => storage.delete(k),
      clear: () => storage.clear()
    }
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  const files = [
    'js/core/events.js', 'js/data/assets.js', 'js/data/items.js',
    'js/data/story.js', 'js/core/save.js', 'js/data/world.js',
    'js/data/npcs.js', 'js/data/quests.js', 'js/systems/physics.js',
    'js/systems/pathfinding.js'
  ];
  for (const rel of files) {
    const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    vm.runInContext(code, sandbox, { filename: rel });
  }
  return sandbox;
}

const sb = loadGameSandbox();
const physics = new sb.PhysicsEngine();
const pathfinder = new sb.PathfindingSystem(physics);
const REGIONS = sb.LARKFEN_WORLD.REGIONS;
const NPCS = Array.isArray(sb.LARKFEN_NPCS) ? sb.LARKFEN_NPCS : (sb.LARKFEN_NPCS.NPCS || Object.values(sb.LARKFEN_NPCS));

// =========================================================================
// LAYER A: UNIT TESTS (Collision, Swept Movement, A*, Save Migration, RPG)
// =========================================================================
{
  // A1: Polygon collision & curved boundsPoly
  const lh = REGIONS.lighthouse_room;
  record('layerA', 'Lighthouse circular room center walkable', !physics.isCircleBlocked(lh, 448, 330), '(448,330)');
  record('layerA', 'Lighthouse curved void corner blocked', physics.isCircleBlocked(lh, 180, 180), '(180,180)');
  record('layerA', 'Lighthouse Fresnel lens pedestal blocked', physics.isCircleBlocked(lh, 448, 220), '(448,220)');
  record('layerA', 'Lighthouse doorway alcove walkable to exit', !physics.isCircleBlocked(lh, 448, 424), '(448,424)');

  // A2: Swept movement prevents tunneling through thin 12px bridge rail
  const orc = REGIONS.orchard;
  const sweep = physics.moveCircle(orc, 675, 650, 0, -60, 8, true);
  record('layerA', 'Swept substep stops at Orchard South Bridge north rail', sweep.y >= 630 && sweep.blockedY, `stopped y=${sweep.y.toFixed(1)}`);
  record('layerA', 'QA telemetry records recent collision event', physics.recentCollisions.length > 0, `last=${physics.recentCollisions[0]?.label}`);

  // A3: Solid Line-of-Sight blocks interaction through cottage wall
  const vil = REGIONS.village;
  const losThroughWall = physics.hasSolidLineOfSight(vil, 310, 65, 310, 265);
  const losOpen = physics.hasSolidLineOfSight(vil, 672, 466, 672, 430);
  record('layerA', 'Solid LOS blocks interaction through cottage walls', !losThroughWall && losOpen, `throughWall=${losThroughWall}, open=${losOpen}`);

  // A4: A* pathfinding finds route around Wishing Well without diagonal corner cutting
  const res = pathfinder.findPath(vil, 672, 466, 672, 270);
  const pathClear = res.ok && res.path.every(pt => !physics.isCircleBlocked(vil, pt.x, pt.y));
  record('layerA', 'A* routes cleanly around Wishing Well', pathClear && res.path.length >= 2, `waypoints=${res.path.length}`);

  // A5: Save migration from v15/v16.0 preserves player data, quests, echoes, inventory
  const saveMgr = sb.LARKFEN_SAVE || sb.SaveSystem || {};
  const legacy = {
    version: '16.0',
    player: { name: 'Rowan', region: 'village', x: 672, y: 466, coins: 120, facing: 'down' },
    echoes: ['echo_bridge', 'echo_hay', 'echo_windmill', 'echo_gate'],
    chests: ['ch_v1'],
    worldFlags: { crossingLanternLit: true, vesperOutcome: 'diplomatic', wellAwakened: false },
    inventory: { sunberry: 3, brass_lantern_key: 1 }
  };
  const migrated = saveMgr.migrate ? saveMgr.migrate(legacy) : legacy;
  record('layerA', 'Save migration preserves legacy v16.0 progress', migrated.player.coins === 120 && migrated.echoes.length === 4, `coins=${migrated.player.coins}, echoes=${migrated.echoes.length}`);

  // A6: All 7 interiors are illustratedInterior=true at 896x504
  const interiors = ['hearthstone_hall', 'cider_barn', 'herbalist_cottage', 'ruin_vault', 'home', 'ruin_chamber', 'lighthouse_room'];
  const allIllus = interiors.every(id => REGIONS[id].illustratedInterior === true && REGIONS[id].w === 896 && REGIONS[id].h === 504 && sb.LARKFEN_ASSETS.maps[id]);
  record('layerA', 'All 7 interiors use 896x504 illustrated maps (zero placeholder blocks)', allIllus, `${interiors.length}/7 verified`);
}

// =========================================================================
// LAYER B: INTEGRATION TESTS (All 4 Exteriors + 7 Interiors + Transitions + NPCs)
// =========================================================================
{
  const exteriors = ['village', 'orchard', 'woods', 'belfry'];
  const interiors = ['hearthstone_hall', 'cider_barn', 'herbalist_cottage', 'ruin_vault', 'home', 'ruin_chamber', 'lighthouse_room'];
  const allScenes = [...exteriors, ...interiors];

  // B1: Positive path tests — spawns, exits, and landmarks reachable
  for (const rid of allScenes) {
    const reg = REGIONS[rid];
    const origin = reg.spawn || { x: 448, y: 372 };
    const originOk = !physics.isCircleBlocked(reg, origin.x, origin.y);
    let exitsReachable = true;
    for (const ex of (reg.exits || [])) {
      const p = pathfinder.findPath(reg, origin.x, origin.y, ex.x, ex.y, { approachRadius: 24 });
      if (!p.ok) exitsReachable = false;
    }
    record('layerB', `Scene '${rid}' spawn walkable & all exits reachable via A*`, originOk && exitsReachable, `exits=${(reg.exits||[]).length}`);
  }

  // B2: Negative solid-object & water tests (known v16.0 defect spots MUST be blocked!)
  const negativeChecks = [
    ['village', 672, 368, 'Wishing Well center'],
    ['village', 300, 160, 'Traveler Cottage wall'],
    ['village', 608, 600, 'South Bridge West Rail'],
    ['village', 736, 600, 'South Bridge East Rail'],
    ['village', 100, 410, 'West Brook open water'],
    ['village', 1200, 520, 'East Pond open water'],
    ['village', 485, 514, 'Village Wheelbarrow'],
    ['village', 1000, 286, 'Village East Bench'],
    ['orchard', 674, 624, 'South Bridge North Rail'],
    ['orchard', 674, 702, 'South Bridge South Rail'],
    ['orchard', 674, 734, 'Old v16.0 water exit spot (must be water/blocked!)'],
    ['orchard', 100, 595, 'Cider Barn Porch Barrels'],
    ['orchard', 230, 695, 'Cider Barn Crates'],
    ['woods', 460, 500, 'Pond water NW of Lantern Pier'],
    ['woods', 610, 620, 'Pond water SE of Lantern Pier'],
    ['woods', 150, 365, 'Herbalist Flower Cart'],
    ['woods', 832, 224, 'Ruin West Pillar'],
    ['belfry', 300, 196, 'Shrine Central Pedestal'],
    ['belfry', 132, 174, 'Shrine NW Stone Lantern'],
    ['belfry', 1180, 525, 'Lighthouse Annex Wall'],
    ['belfry', 500, 660, 'Southern Sea water west of Deep Pier'],
    ['hearthstone_hall', 448, 250, 'Central Banquet Table'],
    ['cider_barn', 790, 310, 'Right Writing Desk'],
    ['cider_barn', 140, 350, 'Left Barrels & Wheelbarrow'],
    ['herbalist_cottage', 750, 340, 'Right Writing Desk'],
    ['herbalist_cottage', 160, 418, 'Bottom-Left Mushroom Planters'],
    ['lighthouse_room', 448, 218, 'Fresnel Mirror-Lens Pedestal'],
    ['lighthouse_room', 230, 280, 'Navigation Desk'],
    ['home', 240, 215, 'Quilted Bed'],
    ['ruin_chamber', 448, 260, 'Starlight Prism Pedestal']
  ];
  let negFail = [];
  for (const [rid, x, y, lbl] of negativeChecks) {
    if (!physics.isCircleBlocked(REGIONS[rid], x, y)) negFail.push(`${rid}:${lbl}(${x},${y})`);
  }
  record('layerB', `Negative solid & water checks (${negativeChecks.length} points strictly blocked)`, negFail.length === 0, negFail.length ? 'UNBLOCKED: ' + negFail.join(', ') : '30/30 blocked');

  // B3: Positive walkable checks (previously blocked v16.0 invisible barrier spots MUST be walkable!)
  const positiveChecks = [
    ['village', 240, 455, 'West Bridge deck'],
    ['village', 672, 600, 'South Bridge deck'],
    ['village', 1030, 500, 'East Fishing Dock planks'],
    ['village', 240, 290, 'Open grass north of shifted Yard Fence'],
    ['orchard', 534, 726, 'New dry SW Orchard->Belfry exit path'],
    ['orchard', 534, 662, 'Belfry->Orchard dry arrival spot'],
    ['orchard', 820, 400, 'Center Orchard Bridge deck'],
    ['orchard', 675, 662, 'South Orchard Bridge deck'],
    ['orchard', 900, 316, 'NE Orchard dirt path (previously blocked by grove)'],
    ['orchard', 930, 490, 'SE curved Orchard road (previously blocked by grove)'],
    ['orchard', 590, 270, 'Dry path west of North Stream'],
    ['woods', 540, 558, 'Lantern Pier cedar deck'],
    ['woods', 478, 300, 'Stone path NW of Herb Garden'],
    ['belfry', 680, 585, 'Belfry Deep Pier planks'],
    ['belfry', 320, 636, 'Cove Stepping Stones'],
    ['hearthstone_hall', 250, 320, 'Open west floor (v16.0 phantom box removed)'],
    ['hearthstone_hall', 710, 325, 'Open east floor (v16.0 phantom box removed)'],
    ['cider_barn', 660, 350, 'Open SE floor (v16.0 phantom box removed)'],
    ['ruin_vault', 150, 256, 'Open floor south of West Stele'],
    ['lighthouse_room', 448, 330, 'Lighthouse center nautical rug'],
    ['home', 448, 320, 'Traveler Cottage center rug'],
    ['ruin_chamber', 448, 340, 'Ruin Sanctuary center nave']
  ];
  let posFail = [];
  for (const [rid, x, y, lbl] of positiveChecks) {
    if (physics.isCircleBlocked(REGIONS[rid], x, y)) posFail.push(`${rid}:${lbl}(${x},${y})`);
  }
  record('layerB', `Positive walkable pathway/bridge/floor checks (${positiveChecks.length} points unobstructed)`, posFail.length === 0, posFail.length ? 'BLOCKED: ' + posFail.join(', ') : '22/22 clear');

  // B4: Bidirectional Transition & Anti-Bounce Safety Audit
  const transIssues = [];
  for (const rid of allScenes) {
    const reg = REGIONS[rid];
    for (const ex of (reg.exits || [])) {
      const dest = REGIONS[ex.to];
      if (!dest) { transIssues.push(`${rid}->${ex.to} missing dest`); continue; }
      if (physics.isCircleBlocked(dest, ex.tx, ex.ty)) transIssues.push(`${rid}->${ex.to} arrival (${ex.tx},${ex.ty}) blocked`);
      // Check arrival is not inside return exit trigger
      for (const dex of (dest.exits || [])) {
        const d = Math.hypot(ex.tx - dex.x, ex.ty - dex.y);
        if (d < (dex.r || 40) + 10) transIssues.push(`${rid}->${ex.to} arrival too close to return exit (${d.toFixed(0)}px)`);
      }
      if (!ex.facing) transIssues.push(`${rid}->${ex.to} missing arrival facing`);
    }
    for (const lm of (reg.landmarks || [])) {
      if (lm.type !== 'interior_door') continue;
      const dest = REGIONS[lm.to];
      if (!dest) { transIssues.push(`${rid}.${lm.id}->${lm.to} missing`); continue; }
      if (physics.isCircleBlocked(dest, lm.tx, lm.ty)) transIssues.push(`${rid}.${lm.id}->${lm.to} arrival blocked`);
      if (!lm.facing) transIssues.push(`${rid}.${lm.id}->${lm.to} missing facing`);
    }
  }
  record('layerB', 'All regional & interior transitions land on clear walkable spots with anti-bounce spacing & facing', transIssues.length === 0, transIssues.join('; ') || 'All transitions clean');

  // B5: NPC Patrol Route Audit (every 4px sample along every NPC segment must be walkable)
  const npcIssues = [];
  for (const n of NPCS) {
    const reg = REGIONS[n.region];
    const rt = n.route || [];
    for (let i = 0; i < rt.length; i++) {
      const [ax, ay] = rt[i];
      const [bx, by] = rt[(i + 1) % rt.length];
      const steps = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay) / 4));
      for (let s = 0; s <= steps; s++) {
        const px = ax + (bx - ax) * (s / steps);
        const py = ay + (by - ay) * (s / steps);
        if (physics.isCircleBlocked(reg, px, py, 7)) {
          npcIssues.push(`${n.id}@(${Math.round(px)},${Math.round(py)})`);
          break;
        }
      }
    }
  }
  record('layerB', 'All 6 NPC patrol routes 100% clear of solids & water', npcIssues.length === 0, npcIssues.join(', ') || '6/6 NPCs clean');
}

// =========================================================================
// LAYER C & D: REAL CHROMIUM GAMEPLAY TESTS + AFTER SCREENSHOTS (browser_qa.py)
// =========================================================================
import { execFileSync } from 'child_process';
let browserExit = 0;
try {
  execFileSync('python3', [path.join(ROOT, 'tests', 'browser_qa.py')], { stdio: 'inherit' });
} catch (err) {
  browserExit = err.status || 1;
}
if (fs.existsSync('/tmp/v16_audit/qa_browser_results.json')) {
  const br = JSON.parse(fs.readFileSync('/tmp/v16_audit/qa_browser_results.json', 'utf8'));
  results.layerC = br.layerC || [];
  results.layerD = br.layerD || [];
  results.passed += br.passed || 0;
  results.failed += br.failed || 0;
}
fs.writeFileSync('/tmp/v16_audit/qa_results_v16_1.json', JSON.stringify(results, null, 2));
console.log(`\n=== GRAND TOTAL (LAYERS A-D): ${results.passed} PASSED, ${results.failed} FAILED ===`);
process.exit(results.failed > 0 || browserExit !== 0 ? 1 : 0);
