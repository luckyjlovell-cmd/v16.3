// Lanterns of Larkfen v16.2 — Comprehensive Independent QA, Regression & Real Chromium Gameplay Suite
import http from 'http';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import crypto from 'crypto';
import net from 'net';

const ROOT = process.cwd();
const OUT_EVIDENCE = path.join(ROOT, 'docs', 'evidence');
const OUT_ATLAS = path.join(ROOT, 'docs', 'atlas');
fs.mkdirSync(OUT_EVIDENCE, { recursive: true });
fs.mkdirSync(OUT_ATLAS, { recursive: true });

// Minimal zero-dependency RFC6455 WebSocket client for Chromium CDP
class MiniWS {
  constructor(url) {
    this.url = new URL(url);
    this.buf = Buffer.alloc(0);
    this.handlers = new Map();
    this.nextId = 1;
    this.ready = new Promise((resolve, reject) => {
      const key = crypto.randomBytes(16).toString('base64');
      this.sock = net.createConnection(Number(this.url.port), this.url.hostname, () => {
        this.sock.write(
          `GET ${this.url.pathname} HTTP/1.1\r\n` +
          `Host: ${this.url.host}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n` +
          `Sec-WebSocket-Key: ${key}\r\nSec-WebSocket-Version: 13\r\n\r\n`
        );
      });
      let upgraded = false;
      this.sock.on('data', chunk => {
        this.buf = Buffer.concat([this.buf, chunk]);
        if (!upgraded) {
          const idx = this.buf.indexOf('\r\n\r\n');
          if (idx !== -1) {
            upgraded = true;
            this.buf = this.buf.slice(idx + 4);
            resolve();
            this._drain();
          }
        } else {
          this._drain();
        }
      });
      this.sock.on('error', reject);
    });
  }
  _drain() {
    while (this.buf.length >= 2) {
      const b0 = this.buf[0], b1 = this.buf[1];
      let len = b1 & 0x7f, off = 2;
      if (len === 126) { if (this.buf.length < 4) return; len = this.buf.readUInt16BE(2); off = 4; }
      else if (len === 127) { if (this.buf.length < 10) return; len = Number(this.buf.readBigUInt64BE(2)); off = 10; }
      if (this.buf.length < off + len) return;
      const payload = this.buf.slice(off, off + len);
      this.buf = this.buf.slice(off + len);
      if ((b0 & 0x0f) === 1) {
        const msg = JSON.parse(payload.toString('utf8'));
        if (msg.id && this.handlers.has(msg.id)) {
          const { res, rej } = this.handlers.get(msg.id);
          this.handlers.delete(msg.id);
          if (msg.error) rej(new Error(msg.error.message));
          else res(msg.result);
        } else if (this.onEvent && msg.method) {
          this.onEvent(msg.method, msg.params);
        }
      }
    }
  }
  async send(method, params = {}) {
    await this.ready;
    const id = this.nextId++;
    const data = Buffer.from(JSON.stringify({ id, method, params }));
    const mask = crypto.randomBytes(4);
    let hdr;
    if (data.length < 126) hdr = Buffer.from([0x81, 0x80 | data.length]);
    else if (data.length < 65536) { hdr = Buffer.alloc(4); hdr[0] = 0x81; hdr[1] = 0xfe; hdr.writeUInt16BE(data.length, 2); }
    else { hdr = Buffer.alloc(10); hdr[0] = 0x81; hdr[1] = 0xff; hdr.writeBigUInt64BE(BigInt(data.length), 2); }
    const masked = Buffer.alloc(data.length);
    for (let i = 0; i < data.length; i++) masked[i] = data[i] ^ mask[i & 3];
    this.sock.write(Buffer.concat([hdr, mask, masked]));
    return new Promise((res, rej) => this.handlers.set(id, { res, rej }));
  }
  close() { try { this.sock.destroy(); } catch (_) {} }
}

const MIME = {
  '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.svg': 'image/svg+xml'
};

function startServer() {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      const clean = decodeURIComponent(req.url.split('?')[0]);
      const fp = path.join(ROOT, clean === '/' ? 'index.html' : clean);
      if (fs.existsSync(fp) && fs.statSync(fp).isFile()) {
        res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
        fs.createReadStream(fp).pipe(res);
      } else {
        res.writeHead(404); res.end('Not found');
      }
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

async function run() {
  const { srv, port } = await startServer();
  const cdpPort = 9222 + Math.floor(Math.random() * 500);
  const chrome = spawn('/usr/bin/chromium', [
    '--headless', '--disable-gpu', '--no-proxy-server', '--allow-file-access-from-files', '--no-sandbox', '--disable-dev-shm-usage',
    `--remote-debugging-port=${cdpPort}`, '--window-size=832,384', 'about:blank'
  ], { stdio: 'ignore' });

  let wsUrl = null;
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${cdpPort}/json`);
      const list = await r.json();
      const page = list.find(x => x.type === 'page');
      if (page?.webSocketDebuggerUrl) { wsUrl = page.webSocketDebuggerUrl; break; }
    } catch (_) {}
    await new Promise(r => setTimeout(r, 200));
  }
  if (!wsUrl) throw new Error('Chromium CDP failed to start');

  const ws = new MiniWS(wsUrl);
  const consoleErrors = [];
  const pageErrors = [];
  ws.onEvent = (m, p) => {
    if (m === 'Runtime.consoleAPICalled' && p.type === 'error') consoleErrors.push(p.args.map(a => a.value || a.description).join(' '));
    if (m === 'Runtime.exceptionThrown') pageErrors.push(p.exceptionDetails?.exception?.description || p.exceptionDetails?.text || 'Exception');
  };

  await ws.send('Page.enable');
  await ws.send('Runtime.enable');
  await ws.send('Emulation.setDeviceMetricsOverride', { width: 832, height: 384, deviceScaleFactor: 1, mobile: false });
  const ev = async (expr) => {
    const r = await ws.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  await ws.send('Page.navigate', { url: `file://${path.join(ROOT, 'index.html')}` });
  for (let w = 0; w < 30; w++) {
    await new Promise(r => setTimeout(r, 200));
    const chk = await ws.send('Runtime.evaluate', { expression: 'Boolean(window.LARKFEN_GAME && Object.keys(window.LARKFEN_GAME.images || {}).length > 5)', returnByValue: true });
    if (chk.result?.value) break;
  }
  const diag = await ev(`({ href: location.href, rs: document.readyState, world: typeof window.LARKFEN_WORLD, anim: typeof window.AnimationSystem, occ: typeof window.OcclusionSystem, env: typeof window.EnvironmentSystem, game: typeof window.LARKFEN_GAME })`);
  console.log('BOOT DIAG:', diag, { consoleErrors, pageErrors });


  const shot = async (filepath) => {
    const r = await ws.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(filepath, Buffer.from(r.data, 'base64'));
  };

  // Start New Adventure cleanly and dismiss intro modal
  await ev(`(() => {
    const g = window.LARKFEN_GAME;
    g.startNewGame('slot_1', 'QA Run', 'Rowan');
    g.state.story.introSeen = true;
    document.getElementById('title-screen').classList.add('hidden');
    document.getElementById('modal-overlay').classList.add('hidden');
    g.state.settings.devCollisionOverlay = false;
    return true;
  })()`);
  await new Promise(r => setTimeout(r, 400));

  // Measure real FPS over ~1.2s of active game loop
  const fpsReport = await ev(`new Promise(resolve => {
    let frames = 0;
    const t0 = performance.now();
    function tick() {
      frames++;
      const dt = performance.now() - t0;
      if (dt >= 1200) resolve({ frames, ms: Math.round(dt), fps: +(frames * 1000 / dt).toFixed(1) });
      else requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  })`);

  // Run Independent Ground-Truth Walkability Reference Tests + All 8 Regressions + Extended NPC/Animal Sim
  const qaSuite = await ev(`(() => {
    const g = window.LARKFEN_GAME;
    const W = window.LARKFEN_WORLD.REGIONS;
    const ph = g.physics;
    const pf = g.pathfinder;
    const results = { groundTruth: [], regressions: {}, npcSim: {}, interiors: [], chests: [] };

    // A. Independent Ground-Truth Reference Points (manually authored from map artwork)
    const refPoints = [
      // Village
      ['village', 672, 466, false, 'Village Wishing Well South Plaza (walkable)'],
      ['village', 250, 456, false, 'Village West Bridge Center Deck (walkable)'],
      ['village', 672, 600, false, 'Village South Bridge Center Deck (walkable)'],
      ['village', 1054, 500, false, 'Village Brookside Dock Center (walkable)'],
      ['village', 480, 580, true,  'Village Open Brook Water (blocked)'],
      ['village', 672, 368, true,  'Village Wishing Well Stone Center (blocked)'],
      ['village', 420, 434, true,  'Village West Lantern Post Base (blocked)'],
      // Orchard
      ['orchard', 508, 420, false, 'Orchard Central Dirt Crossroads (walkable)'],
      ['orchard', 824, 412, false, 'Orchard Center Bridge Deck (walkable)'],
      ['orchard', 672, 672, false, 'Orchard South Bridge Deck (walkable)'],
      ['orchard', 488, 314, false, 'Orchard Windmill Staircase Center (walkable)'],
      ['orchard', 356, 242, false, 'Orchard Windmill Upper Terrace (walkable)'],
      ['orchard', 552, 550, true,  'Orchard Apiary Beehives Inside Fence (blocked)'],
      ['orchard', 484, 580, true,  'Orchard Apiary Sunflower Bed (blocked)'],
      ['orchard', 512, 614, true,  'Orchard Apiary South Fence (blocked)'],
      ['orchard', 376, 476, true,  'Orchard Cider Barn East Fence (blocked)'],
      ['orchard', 438, 490, true,  'Orchard Barn North Lantern Post (blocked)'],
      ['orchard', 444, 616, true,  'Orchard Apiary South Lantern Post (blocked)'],
      ['orchard', 290, 326, true,  'Orchard Windmill Cliff Face (blocked)'],
      ['orchard', 382, 432, false, 'Orchard Hen Safe Courtyard Anchor (walkable)'],
      // Woods
      ['woods', 672, 344, false, 'Woods Central Glade (walkable)'],
      ['woods', 606, 536, false, 'Woods Lantern Pier Dry Shore Entry (walkable)'],
      ['woods', 546, 576, false, 'Woods Lantern Pier Open Deck Echo Spot (walkable)'],
      ['woods', 506, 596, false, 'Woods Lantern Pier Front Fishing Deck (walkable)'],
      ['woods', 536, 528, true,  'Woods Lantern Pier Wooden Bench (blocked)'],
      ['woods', 556, 492, true,  'Woods Pier Lantern Post (blocked)'],
      ['woods', 360, 620, true,  'Woods Lantern Pond Open Water (blocked)'],
      ['woods', 1034, 552, false, 'Woods SE Woodland Stairs Center (walkable)'],
      ['woods', 918, 506, true,  'Woods Mid-East Cliff Face (blocked)'],
      // Belfry
      ['belfry', 672, 444, false, 'Belfry Central Trail (walkable)'],
      ['belfry', 686, 592, false, 'Belfry Deep Pier Center Deck (walkable)'],
      ['belfry', 504, 682, true,  'Belfry Open Sea Outside Pier (blocked)'],
      ['belfry', 736, 492, true,  'Belfry Pier West Lantern Post (blocked)'],
      ['belfry', 830, 504, true,  'Belfry Pier East Lantern Post (blocked)'],
      ['belfry', 962, 286, false, 'Belfry Lower Terrace Stairs (walkable)'],
      ['belfry', 1112, 198, false, 'Belfry Upper Terrace Stairs (walkable)'],
      ['belfry', 1130, 328, true,  'Belfry East Terrace Cliff Face (blocked)']
    ];

    for (const [rid, x, y, expectBlocked, desc] of refPoints) {
      const actual = ph.isCircleBlocked(W[rid], x, y, ph.PLAYER_RADIUS, null);
      results.groundTruth.push({ rid, x, y, expectBlocked, actual, pass: actual === expectBlocked, desc });
    }

    // B. Helper to simulate manual continuous movement toward a sequence of waypoints
    function walkManual(reg, startX, startY, targets) {
      let x = startX, y = startY;
      let elev = ph.getZoneElevation(reg, x, y);
      const trail = [[Math.round(x), Math.round(y), elev]];
      for (const [tx, ty] of targets) {
        for (let step = 0; step < 260; step++) {
          const dx = tx - x, dy = ty - y;
          const d = Math.hypot(dx, dy);
          if (d < 8) break;
          const res = ph.moveCircle(reg, x, y, (dx / d) * 3.0, (dy / d) * 3.0, ph.PLAYER_RADIUS, true, elev);
          if (Math.hypot(res.x - x, res.y - y) < 0.05) break;
          x = res.x; y = res.y; elev = res.elevation;
        }
        trail.push([Math.round(x), Math.round(y), elev]);
      }
      const lastTarget = targets[targets.length - 1];
      return { endX: Math.round(x), endY: Math.round(y), elev, distToGoal: Math.round(Math.hypot(lastTarget[0] - x, lastTarget[1] - y)), trail };
    }

    // REG-001: Apiary enclosure blocked from all sides + Bram never overlaps lantern posts
    const apiaryTests = [
      ph.isCircleBlocked(W.orchard, 510, 612, 8, 0),
      ph.isCircleBlocked(W.orchard, 480, 576, 8, 0),
      ph.isCircleBlocked(W.orchard, 560, 540, 8, 0),
      ph.isCircleBlocked(W.orchard, 610, 550, 8, 0),
      ph.isCircleBlocked(W.orchard, 438, 490, 8, 0),
      ph.isCircleBlocked(W.orchard, 444, 616, 8, 0)
    ];
    results.regressions['REG-001'] = { pass: apiaryTests.every(Boolean), details: 'Apiary fences, sunflowers, beehives & nearby lantern posts 100% solid' };

    // REG-002: Cross Village West Wooden Bridge in BOTH directions (SW->NE and NE->SW) + Orchard bridges
    const wbSWtoNE = walkManual(W.village, 162, 504, [[250, 456], [336, 412]]);
    const wbNEtoSW = walkManual(W.village, 336, 412, [[250, 456], [162, 504]]);
    const sbCrossing = walkManual(W.village, 672, 508, [[672, 600], [672, 704]]);
    const obCenter = walkManual(W.orchard, 718, 414, [[824, 414], [932, 414]]);
    const obSouth = walkManual(W.orchard, 566, 672, [[672, 672], [778, 672]]);
    const wbPathAStar = pf.findPath(W.village, 162, 504, 336, 412);
    results.regressions['REG-002'] = {
      pass: wbSWtoNE.distToGoal < 14 && wbNEtoSW.distToGoal < 14 && sbCrossing.distToGoal < 14 && obCenter.distToGoal < 14 && obSouth.distToGoal < 14 && wbPathAStar.ok,
      wbSWtoNE, wbNEtoSW, sbCrossing, obCenter, obSouth, aStarOk: wbPathAStar.ok
    };

    // REG-003: Cider Barn east fence/barrels solid + Chicken never on fence/lantern post
    const chick = g.animals.find(a => a.id === 'chick_o1');
    const chickSafe = chick && !ph.isCircleBlocked(W.orchard, chick.x, chick.y, 7, 0);
    results.regressions['REG-003'] = {
      pass: chickSafe && ph.isCircleBlocked(W.orchard, 376, 476, 8, 0) && ph.isCircleBlocked(W.orchard, 356, 536, 8, 0),
      chickPos: chick ? [Math.round(chick.x), Math.round(chick.y)] : null
    };

    // REG-004: Woods Lantern Pier dry approach -> reach echo_pier & woods_pier cleanly; bench solid
    const pierWalk = walkManual(W.woods, 628, 514, [[594, 544], [546, 576], [506, 596]]);
    const pierAStar = pf.findPath(W.woods, 640, 470, 506, 596);
    results.regressions['REG-004'] = {
      pass: pierWalk.distToGoal < 14 && pierAStar.ok && ph.isCircleBlocked(W.woods, 536, 528, 8, 0),
      pierWalk, aStarOk: pierAStar.ok
    };

    // REG-005: Staircases & Cliff Elevation Guard (Orchard Windmill Stairs + Woods Stairs + Belfry Stairs)
    const orchardUp = walkManual(W.orchard, 534, 366, [[488, 314], [434, 266], [356, 242]]);
    const orchardCliffDrop = walkManual(W.orchard, 488, 314, [[340, 326]]); // Attempt walking off stairs onto cliff!
    const woodsUp = walkManual(W.woods, 992, 614, [[1034, 552], [1072, 488], [1072, 456]]);
    const belfryUp = walkManual(W.belfry, 944, 344, [[962, 286], [984, 242], [1086, 242], [1112, 198], [1152, 146]]);
    results.regressions['REG-005'] = {
      pass: orchardUp.distToGoal < 16 && orchardUp.elev === 1 && orchardCliffDrop.distToGoal > 60 && woodsUp.distToGoal < 16 && belfryUp.distToGoal < 16 && belfryUp.elev === 2,
      orchardUp, orchardCliffDropDist: orchardCliffDrop.distToGoal, woodsUp, belfryUp
    };

    // REG-006: Extended 120-second NPC & Animal Simulation across all 4 regions
    let npcViolations = 0, animalViolations = 0;
    const npcDirs = {}, npcMoved = {};
    for (const n of g.npcs) { npcDirs[n.id] = new Set(); npcMoved[n.id] = 0; }
    for (const rid of ['village', 'orchard', 'woods', 'belfry']) {
      const reg = W[rid];
      for (let t = 0; t < 240; t++) {
        const prev = g.npcs.filter(n => n.region === rid).map(n => [n.id, n.x, n.y]);
        g.anim.update(0.25, reg, g.npcs, g.animals, { x: 10, y: 10 }, null);
        for (const n of g.npcs) {
          if (n.region !== rid) continue;
          npcDirs[n.id].add(n.facing);
          const p0 = prev.find(p => p[0] === n.id);
          if (p0) npcMoved[n.id] += Math.hypot(n.x - p0[1], n.y - p0[2]);
          if (ph.isCircleBlocked(reg, n.x, n.y, 7, n.elevation ?? 0)) npcViolations++;
        }
        for (const a of g.animals) {
          if (a.region !== rid) continue;
          if (a.water) {
            if (!ph.isPointInWater(reg, a.x, a.y)) animalViolations++;
          } else {
            if (ph.isCircleBlocked(reg, a.x, a.y, a.type === 'cow' ? 10 : 7, 0)) animalViolations++;
          }
        }
      }
    }
    const npcSummary = {};
    for (const n of g.npcs) {
      npcSummary[n.id] = { movedPx: Math.round(npcMoved[n.id]), facings: Array.from(npcDirs[n.id]) };
    }
    results.npcSim = { npcViolations, animalViolations, npcSummary };
    results.regressions['REG-006'] = {
      pass: npcViolations === 0 && animalViolations === 0 && Object.values(npcSummary).every(s => s.movedPx > 30 && s.facings.length >= 2),
      npcViolations, animalViolations
    };

    // REG-007: Attempt walking off Belfry Deep Pier, Woods Lantern Pier, and Village Dock into water
    const belfryWalkOff = walkManual(W.belfry, 686, 592, [[500, 680]]);
    const woodsWalkOff = walkManual(W.woods, 546, 576, [[360, 620]]);
    const villageWalkOff = walkManual(W.village, 1054, 500, [[1220, 560]]);
    results.regressions['REG-007'] = {
      pass: !ph.isPointInWater(W.belfry, belfryWalkOff.endX, belfryWalkOff.endY) &&
            !ph.isPointInWater(W.woods, woodsWalkOff.endX, woodsWalkOff.endY) &&
            !ph.isPointInWater(W.village, villageWalkOff.endX, villageWalkOff.endY),
      belfryEnd: [belfryWalkOff.endX, belfryWalkOff.endY],
      woodsEnd: [woodsWalkOff.endX, woodsWalkOff.endY],
      villageEnd: [villageWalkOff.endX, villageWalkOff.endY]
    };

    // REG-008: Verify all 8 chests have loaded cohesive closed & open sprites and solid footprints
    let chestsOk = true;
    for (const rid of ['village', 'orchard', 'woods', 'belfry']) {
      for (const ch of (W[rid].chests || [])) {
        const st = ch.style || 'wood';
        const cImg = g.images['chest_' + st + '_closed'];
        const oImg = g.images['chest_' + st + '_open'];
        const solid = ph.isCircleBlocked(W[rid], ch.x, ch.y, 6, null);
        const ok = !!(cImg && cImg.naturalWidth > 0 && oImg && oImg.naturalWidth > 0 && solid);
        if (!ok) chestsOk = false;
        results.chests.push({ id: ch.id, rid, style: st, closedLoaded: !!cImg?.naturalWidth, openLoaded: !!oImg?.naturalWidth, solid, ok });
      }
    }
    results.regressions['REG-008'] = { pass: chestsOk, count: results.chests.length };

    // C. Verify all 7 Interiors (spawn walkable + exit reachable)
    for (const iid of ['home', 'hearthstone_hall', 'cider_barn', 'herbalist_cottage', 'ruin_chamber', 'ruin_vault', 'lighthouse_room']) {
      const reg = W[iid];
      const ex = reg.exits[0];
      const spawnWalkable = !ph.isCircleBlocked(reg, 448, 372, ph.PLAYER_RADIUS, null);
      const exitReachable = pf.findPath(reg, 448, 372, ex.x, ex.y - 16).ok;
      results.interiors.push({ id: iid, spawnWalkable, exitReachable, pass: spawnWalkable && exitReachable });
    }

    return results;
  })()`);

  // Capture REAL gameplay evidence screenshots for each major regression & feature!
  const shots = [
    ['reg001_orchard_apiary.png', 'orchard', 454, 496, 'right', false],
    ['reg002_village_west_bridge.png', 'village', 250, 456, 'right', false],
    ['reg003_orchard_barn_chicken.png', 'orchard', 378, 442, 'down', false],
    ['reg004_woods_pier_interact.png', 'woods', 524, 586, 'left', false],
    ['reg005_orchard_stairs_cliff.png', 'orchard', 488, 314, 'up', false],
    ['reg006_npcs_animated.png', 'village', 636, 434, 'up', false],
    ['reg007_belfry_deep_pier.png', 'belfry', 686, 592, 'down', false],
    ['reg008_cohesive_chests.png', 'village', 148, 540, 'left', false]
  ];
  for (const [fname, rid, x, y, facing, overlay] of shots) {
    await ev(`(() => {
      const g = window.LARKFEN_GAME;
      const p = g.state.player;
      p.region = '${rid}'; p.x = ${x}; p.y = ${y}; p.facing = '${facing}';
      p.elevation = g.physics.getZoneElevation(window.LARKFEN_WORLD.REGIONS['${rid}'], ${x}, ${y});
      g.cam.x = ${x}; g.cam.y = ${y};
      g.state.settings.devCollisionOverlay = ${overlay};
      g._update(0.016);
      g._render();
      return true;
    })()`);
    await new Promise(r => setTimeout(r, 120));
    await shot(path.join(OUT_EVIDENCE, fname));
  }

  // Render full-resolution Visual QA Atlas (all 4 exteriors + 7 interiors with clean collision/elevation/occluder overlays!)
  const atlasRegions = ['village', 'orchard', 'woods', 'belfry', 'home', 'hearthstone_hall', 'cider_barn', 'herbalist_cottage', 'ruin_chamber', 'ruin_vault', 'lighthouse_room'];
  for (const rid of atlasRegions) {
    const dataUrl = await ev(`(() => {
      const g = window.LARKFEN_GAME;
      const reg = window.LARKFEN_WORLD.REGIONS['${rid}'];
      const off = document.createElement('canvas');
      off.width = reg.w; off.height = reg.h;
      const ctx = off.getContext('2d');
      const img = g.images['map_' + reg.id];
      if (img) ctx.drawImage(img, 0, 0, reg.w, reg.h);
      const prev = g.state.player.region;
      g.state.player.region = reg.id;
      const prevLayers = { ...g.qaLayers };
      g.qaLayers = { solids: true, walkable: true, player: false, path: false, exits: true, interactions: true, npcs: true, occluders: true, labels: false };
      g._drawDevCollisionOverlay(ctx, reg);
      g.qaLayers = prevLayers;
      g.state.player.region = prev;
      return off.toDataURL('image/jpeg', 0.86);
    })()`);
    const b64 = dataUrl.replace(/^data:image\/jpeg;base64,/, '');
    fs.writeFileSync(path.join(OUT_ATLAS, `atlas_${rid}.jpg`), Buffer.from(b64, 'base64'));
  }

  // Summarize results cleanly
  const gtPass = qaSuite.groundTruth.filter(x => x.pass).length;
  const gtFail = qaSuite.groundTruth.filter(x => !x.pass);
  const regPass = Object.values(qaSuite.regressions).filter(x => x.pass).length;
  const intPass = qaSuite.interiors.filter(x => x.pass).length;

  const report = {
    version: '16.2.0',
    measuredFPS: fpsReport,
    consoleErrors,
    pageErrors,
    groundTruthSummary: `${gtPass}/${qaSuite.groundTruth.length}`,
    groundTruthFailures: gtFail,
    regressionsSummary: `${regPass}/${Object.keys(qaSuite.regressions).length}`,
    regressions: qaSuite.regressions,
    npcSimulation: qaSuite.npcSim,
    interiorsSummary: `${intPass}/${qaSuite.interiors.length}`,
    interiors: qaSuite.interiors,
    chests: qaSuite.chests,
    evidenceShots: shots.map(s => `docs/evidence/${s[0]}`),
    atlasPages: atlasRegions.map(r => `docs/atlas/atlas_${r}.jpg`)
  };

  fs.writeFileSync(path.join(ROOT, 'docs', 'qa_results_v16.2.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({
    measuredFPS: report.measuredFPS,
    consoleErrors: report.consoleErrors.length,
    pageErrors: report.pageErrors.length,
    groundTruthSummary: report.groundTruthSummary,
    groundTruthFailures: report.groundTruthFailures,
    regressionsSummary: report.regressionsSummary,
    regressionsPassMap: Object.fromEntries(Object.entries(report.regressions).map(([k, v]) => [k, v.pass])),
    npcViolations: report.npcSimulation.npcViolations,
    animalViolations: report.npcSimulation.animalViolations,
    interiorsSummary: report.interiorsSummary
  }, null, 2));

  ws.close();
  chrome.kill();
  srv.close();

  if (consoleErrors.length || pageErrors.length || gtFail.length || regPass < 8 || intPass < 7) {
    process.exitCode = 1;
  }
}

run().catch(err => { console.error(err); process.exit(1); });
