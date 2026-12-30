import {
  TOTAL_TILES,
  buildLevelGeometry,
  computeBlockedSet,
  generateLevel,
  shuffleArray,
  createRng
} from '../js/level.js';
import { TILE_TYPES } from '../js/icons.js';

function assert(cond, msg) {
  if (!cond) {
    console.error('❌ ASSERT FAILED:', msg);
    process.exit(1);
  }
}

// 1. Validate geometry
const geom = buildLevelGeometry();
const boardCount = geom.filter((s) => s.zone === 'board').length;
const leftCount = geom.filter((s) => s.zone === 'left').length;
const rightCount = geom.filter((s) => s.zone === 'right').length;

console.log(`Geometry: total=${geom.length} (board=${boardCount}, left=${leftCount}, right=${rightCount})`);
assert(geom.length === TOTAL_TILES, `Expected ${TOTAL_TILES}, got ${geom.length}`);
assert(boardCount === 312, `Expected 312 board tiles, got ${boardCount}`);
assert(leftCount === 24 && rightCount === 24, 'Expected 24 left + 24 right');

const initBlocked = computeBlockedSet(geom);
const initAvail = geom.filter((s) => !initBlocked.has(s.id));
console.log(`Initial clickable tiles: ${initAvail.length} (board=${initAvail.filter(s => s.zone === 'board').length}, stacks=${initAvail.filter(s => s.zone !== 'board').length})`);

// 2. Validate generated tile balance across 20 seeds
for (let s = 1; s <= 20; s++) {
  const { tiles } = generateLevel(1000 + s);
  assert(tiles.length === TOTAL_TILES, 'Wrong tile count');
  const counts = {};
  for (const t of tiles) {
    counts[t.type] = (counts[t.type] || 0) + 1;
  }
  assert(Object.keys(counts).length === TILE_TYPES.length, 'Missing tile types');
  for (const [k, v] of Object.entries(counts)) {
    assert(v === 24, `Type ${k} has ${v} tiles instead of 24`);
  }
}
console.log('✅ All 20 seeds passed exact 360-tile / 15-type x 24 balance checks.');

// 3. Heuristic solver simulation to measure real difficulty
function simulateGame(seed, { useProps = true, smartLookahead = true } = {}) {
  const { tiles } = generateLevel(seed);
  const rng = createRng(seed * 7919);
  const dock = [];
  let moveOutLeft = useProps ? 3 : 0; // 2 props + 1 free revive
  let shuffleLeft = useProps ? 2 : 0;

  const getById = (id) => tiles.find((t) => t.id === id);

  while (true) {
    const active = tiles.filter((t) => !t.removed && t.zone !== 'dock');
    if (active.length === 0 && dock.length === 0) {
      return { won: true, cleared: TOTAL_TILES };
    }

    const blocked = computeBlockedSet(tiles);
    const avail = active.filter((t) => !blocked.has(t.id));
    if (avail.length === 0) {
      return { won: false, cleared: tiles.filter((t) => t.removed).length };
    }

    // Count types in dock & available
    const dockCounts = {};
    for (const id of dock) {
      const t = getById(id);
      dockCounts[t.type] = (dockCounts[t.type] || 0) + 1;
    }
    const availByType = {};
    for (const t of avail) {
      if (!availByType[t.type]) availByType[t.type] = [];
      availByType[t.type].push(t);
    }

    const getElev = (s) => {
      if (s.zone === 'left' || s.zone === 'right') return 0.22 + (s.layer / 23) * 0.82;
      if (s.x === 0 || s.x === 12) return 0.08 + (s.layer / 7) * 0.92;
      return s.layer / 11;
    };
    const pickBest = (list) => {
      if (!smartLookahead || list.length === 1) return list[0];
      return list.slice().sort((a, b) => getElev(b) - getElev(a))[0];
    };

    // Choose best tile
    let pick = null;

    // Priority 1: Complete a triple immediately (dock has 2 of this type)
    const p1 = avail.filter((t) => dockCounts[t.type] === 2);
    if (p1.length > 0) pick = pickBest(p1);

    // Priority 2: Complete a triple with 1 in dock + 2 available (if room in dock)
    if (!pick && dock.length <= 5) {
      const p2 = [];
      for (const [type, list] of Object.entries(availByType)) {
        if (dockCounts[type] === 1 && list.length >= 2) p2.push(...list);
      }
      if (p2.length > 0) pick = pickBest(p2);
    }

    // Priority 3: 3 identical available right now (if room)
    if (!pick && dock.length <= 4) {
      const p3 = [];
      for (const [type, list] of Object.entries(availByType)) {
        if (list.length >= 3) p3.push(...list);
      }
      if (p3.length > 0) pick = pickBest(p3);
    }

    // Priority 4: Smart lookahead - balance elevation across board & blind stacks, peek 1 layer down
    if (!pick && smartLookahead) {
      let bestScore = -1e9;
      for (const t of avail) {
        let score = getElev(t) * 18;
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

    if (!pick) {
      pick = avail[Math.floor(rng() * avail.length)];
    }

    // If dock has 6 tiles and pick won't complete a triple, use props smartly (moveOut / stratified shuffle)
    if (dock.length === 6 && dockCounts[pick.type] !== 2) {
      if (moveOutLeft > 0) {
        const moving = dock.splice(0, 3);
        const colH = [0, 0, 0];
        for (const t of tiles) {
          if (t.zone === 'staging' && !t.removed) {
            colH[t.stagingCol] = Math.max(colH[t.stagingCol], t.stagingStack + 1);
          }
        }
        moving.forEach((id, idx) => {
          const t = getById(id);
          t.zone = 'staging';
          t.stagingCol = idx;
          t.stagingStack = colH[idx]++;
        });
        moveOutLeft--;
        continue;
      }
      if (shuffleLeft > 0) {
        const pool = tiles.filter((t) => !t.removed && (t.zone === 'board' || t.zone === 'left' || t.zone === 'right'));
        const sorted = pool.slice().sort((a, b) => getElev(b) - getElev(a));
        for (let i = 0; i < sorted.length; i += 48) {
          const chunk = sorted.slice(i, i + 48);
          const types = shuffleArray(chunk.map((t) => t.type), rng);
          chunk.forEach((t, idx) => { t.type = types[idx]; });
        }
        shuffleLeft--;
        continue;
      }
    }

    // Execute pick
    pick.zone = 'dock';
    pick.stagingCol = -1;
    pick.stagingStack = -1;
    dock.push(pick.id);

    // Check triple match
    const byType = {};
    for (const id of dock) {
      const t = getById(id);
      if (!byType[t.type]) byType[t.type] = [];
      byType[t.type].push(id);
    }
    let matched = false;
    for (const ids of Object.values(byType)) {
      if (ids.length === 3) {
        ids.forEach((id) => {
          const t = getById(id);
          t.removed = true;
          t.zone = 'removed';
          const pos = dock.indexOf(id);
          if (pos !== -1) dock.splice(pos, 1);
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
          if (t.zone === 'staging' && !t.removed) {
            colH[t.stagingCol] = Math.max(colH[t.stagingCol], t.stagingStack + 1);
          }
        }
        moving.forEach((id, idx) => {
          const t = getById(id);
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

const RUNS = 60;
function bench(label, opts) {
  let wins = 0;
  let totalCleared = 0;
  for (let i = 1; i <= RUNS; i++) {
    const r = simulateGame(5000 + i, opts);
    if (r.won) wins++;
    totalCleared += r.cleared;
  }
  console.log(`${label}: winRate=${((wins / RUNS) * 100).toFixed(1)}% (${wins}/${RUNS}), avgCleared=${(totalCleared / RUNS).toFixed(1)}/${TOTAL_TILES}`);
}

bench('Casual (no props, simple greedy)', { useProps: false, smartLookahead: false });
bench('Careful (no props, lookahead)', { useProps: false, smartLookahead: true });
bench('Strategic (with props + revive)', { useProps: true, smartLookahead: true });
