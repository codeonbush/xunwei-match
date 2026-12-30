import {
  LEVEL_CONFIGS,
  buildLevelGeometry,
  computeBlockedSet,
  generateLevel,
  getTileElevation,
  shuffleArray,
  createRng
} from '../js/level.js';

function assert(cond, msg) {
  if (!cond) {
    console.error('❌ ASSERT FAILED:', msg);
    process.exit(1);
  }
}

function simulateLevel(cfg, seed, { useProps = true, smartLookahead = true } = {}) {
  const { tiles } = generateLevel(cfg.id, seed);
  const rng = createRng(seed * 7919);
  const dock = [];
  let moveOutLeft = useProps ? (cfg.props.moveOut + cfg.revives) : 0;
  let shuffleLeft = useProps ? cfg.props.shuffle : 0;
  const byId = new Map(tiles.map((t) => [t.id, t]));

  while (true) {
    const active = tiles.filter((t) => !t.removed && t.zone !== 'dock');
    if (active.length === 0 && dock.length === 0) {
      return { won: true, cleared: cfg.totalTiles };
    }

    const blocked = computeBlockedSet(tiles);
    const avail = active.filter((t) => !blocked.has(t.id));
    if (avail.length === 0) {
      return { won: false, cleared: tiles.filter((t) => t.removed).length };
    }

    const dockCounts = {};
    for (const id of dock) {
      const t = byId.get(id);
      dockCounts[t.type] = (dockCounts[t.type] || 0) + 1;
    }
    const availByType = {};
    for (const t of avail) {
      if (!availByType[t.type]) availByType[t.type] = [];
      availByType[t.type].push(t);
    }

    const pickBest = (list) => {
      if (!smartLookahead || list.length === 1) return list[0];
      return list.slice().sort((a, b) => getTileElevation(b, cfg.id) - getTileElevation(a, cfg.id))[0];
    };

    let pick = null;
    const p1 = avail.filter((t) => dockCounts[t.type] === 2);
    if (p1.length > 0) pick = pickBest(p1);

    if (!pick && dock.length <= 5) {
      const p2 = [];
      for (const [type, list] of Object.entries(availByType)) {
        if (dockCounts[type] === 1 && list.length >= 2) p2.push(...list);
      }
      if (p2.length > 0) pick = pickBest(p2);
    }

    if (!pick && dock.length <= 4) {
      const p3 = [];
      for (const [type, list] of Object.entries(availByType)) {
        if (list.length >= 3) p3.push(...list);
      }
      if (p3.length > 0) pick = pickBest(p3);
    }

    if (!pick && smartLookahead) {
      let bestScore = -1e9;
      for (const t of avail) {
        let score = getTileElevation(t, cfg.id) * 18;
        if (dockCounts[t.type] === 1) score += 20;
        if (availByType[t.type].length >= 2) score += 14;
        if (t.zone === 'staging') score += 8;
        if (t.zone === 'board') {
          for (const other of active) {
            if (other.zone === 'board' && other.layer === t.layer - 1 &&
                Math.abs(other.x - t.x) < 2 && Math.abs(other.y - t.y) < 2) {
              score += 3;
              if (dockCounts[other.type] === 2) score += 26;
              else if (dockCounts[other.type] === 1) score += 9;
            }
          }
        }
        score += rng() * 1.5;
        if (score > bestScore) {
          bestScore = score;
          pick = t;
        }
      }
    }

    if (!pick) pick = avail[Math.floor(rng() * avail.length)];

    if (dock.length === 6 && dockCounts[pick.type] !== 2) {
      if (moveOutLeft > 0) {
        const moving = dock.splice(0, 3);
        const colH = [0, 0, 0];
        for (const t of tiles) {
          if (t.zone === 'staging' && !t.removed) colH[t.stagingCol] = Math.max(colH[t.stagingCol], t.stagingStack + 1);
        }
        moving.forEach((id, idx) => {
          const t = byId.get(id);
          t.zone = 'staging';
          t.stagingCol = idx;
          t.stagingStack = colH[idx]++;
        });
        moveOutLeft--;
        continue;
      }
      if (shuffleLeft > 0) {
        const pool = tiles.filter((t) => !t.removed && (t.zone === 'board' || t.zone === 'left' || t.zone === 'right'));
        const sorted = pool.slice().sort((a, b) => getTileElevation(b, cfg.id) - getTileElevation(a, cfg.id));
        for (let i = 0; i < sorted.length; i += 48) {
          const chunk = sorted.slice(i, i + 48);
          const types = shuffleArray(chunk.map((t) => t.type), rng);
          chunk.forEach((t, idx) => { t.type = types[idx]; });
        }
        shuffleLeft--;
        continue;
      }
    }

    pick.zone = 'dock';
    pick.stagingCol = -1;
    pick.stagingStack = -1;
    dock.push(pick.id);

    const byType = {};
    for (const id of dock) {
      const t = byId.get(id);
      (byType[t.type] = byType[t.type] || []).push(id);
    }
    let matched = false;
    for (const ids of Object.values(byType)) {
      if (ids.length === 3) {
        ids.forEach((id) => {
          const t = byId.get(id);
          t.removed = true;
          t.zone = 'removed';
          dock.splice(dock.indexOf(id), 1);
        });
        matched = true;
        break;
      }
    }

    if (!matched && dock.length >= 7) {
      if (moveOutLeft > 0) {
        const moving = dock.splice(0, 3);
        const colH = [0, 0, 0];
        for (const t of tiles) {
          if (t.zone === 'staging' && !t.removed) colH[t.stagingCol] = Math.max(colH[t.stagingCol], t.stagingStack + 1);
        }
        moving.forEach((id, idx) => {
          const t = byId.get(id);
          t.zone = 'staging';
          t.stagingCol = idx;
          t.stagingStack = colH[idx]++;
        });
        moveOutLeft--;
      } else {
        return { won: false, cleared: tiles.filter((t) => t.removed).length };
      }
    }
  }
}

const RUNS = 30;
console.log(`=== 寻味小馆 ${LEVEL_CONFIGS.length}-Level Geometry & Difficulty Benchmark ===`);
for (const cfg of LEVEL_CONFIGS) {
  const geom = buildLevelGeometry(cfg.id);
  const boardCount = geom.filter((s) => s.zone === 'board').length;
  const leftCount = geom.filter((s) => s.zone === 'left').length;
  const rightCount = geom.filter((s) => s.zone === 'right').length;

  assert(geom.length === cfg.totalTiles, `L${cfg.id}: total ${geom.length} !== ${cfg.totalTiles}`);
  assert(boardCount === cfg.boardTiles, `L${cfg.id}: board ${boardCount} !== ${cfg.boardTiles}`);
  assert(leftCount === cfg.stackSize && rightCount === cfg.stackSize, `L${cfg.id}: stack mismatch`);

  // Check exact multiple of 3 across 5 seeds
  for (let s = 1; s <= 5; s++) {
    const { tiles } = generateLevel(cfg.id, cfg.id * 1000 + s);
    assert(tiles.length === cfg.totalTiles, `L${cfg.id}: generated length mismatch`);
    const counts = {};
    for (const t of tiles) counts[t.type] = (counts[t.type] || 0) + 1;
    assert(Object.keys(counts).length === cfg.typeCount, `L${cfg.id}: distinct types ${Object.keys(counts).length} !== ${cfg.typeCount}`);
    for (const [k, v] of Object.entries(counts)) {
      assert(v % 3 === 0, `L${cfg.id}: type ${k} count ${v} not divisible by 3`);
    }
  }

  const initAvail = geom.length - computeBlockedSet(geom).size;

  let wCas = 0, wCar = 0, wStr = 0, cStr = 0;
  for (let i = 1; i <= RUNS; i++) {
    const seed = cfg.id * 10000 + i;
    if (simulateLevel(cfg, seed, { useProps: false, smartLookahead: false }).won) wCas++;
    if (simulateLevel(cfg, seed, { useProps: false, smartLookahead: true }).won) wCar++;
    const r = simulateLevel(cfg, seed, { useProps: true, smartLookahead: true });
    if (r.won) wStr++;
    cStr += r.cleared;
  }

  console.log(
    `L${cfg.id} ${cfg.name} (${cfg.totalTiles}张, 开局${initAvail}可点, ${cfg.revives}复活) => ` +
    `乱点:${Math.round(wCas / RUNS * 100)}% | 不用道具:${Math.round(wCar / RUNS * 100)}% | 用道具:${Math.round(wStr / RUNS * 100)}% (均消 ${Math.round(cStr / RUNS)}/${cfg.totalTiles})`
  );
}
console.log(`✅ All ${LEVEL_CONFIGS.length} levels passed geometry & triple-balance assertions!`);
