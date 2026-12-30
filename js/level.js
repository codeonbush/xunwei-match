import { TILE_TYPES } from './icons.js';

// Board grid constants (half-grid units: each tile is 2x2 units)
export const GRID_COLS = 14; // x in 0..12
export const GRID_ROWS = 10; // y in 0..8
export const TILE_W = 2;
export const TILE_H = 2;

export const LEVEL_CONFIGS = [
  {
    id: 1,
    name: '晨光早茶',
    badge: '新手热身',
    formation: '5 层小方阵',
    durationHint: '2～3 分钟',
    totalTiles: 90,
    boardTiles: 90,
    stackSize: 0,
    typeCount: 6,
    activePerAct: 6,
    crossSwaps: 2,
    revives: 1,
    props: { moveOut: 2, undo: 2, shuffle: 2 },
    maxBoardLayer: 4
  },
  {
    id: 2,
    name: '午后点心',
    badge: '轻松起步',
    formation: '7 层菱形台',
    durationHint: '6～8 分钟',
    totalTiles: 180,
    boardTiles: 156,
    stackSize: 12,
    typeCount: 9,
    activePerAct: 7,
    crossSwaps: 6,
    revives: 1,
    props: { moveOut: 2, undo: 2, shuffle: 2 },
    maxBoardLayer: 6
  },
  {
    id: 3,
    name: '巷口烟火',
    badge: '温和进阶',
    formation: '9 层双翼阵',
    durationHint: '10～13 分钟',
    totalTiles: 270,
    boardTiles: 234,
    stackSize: 18,
    typeCount: 12,
    activePerAct: 9,
    crossSwaps: 12,
    revives: 1,
    props: { moveOut: 2, undo: 2, shuffle: 2 },
    maxBoardLayer: 8
  },
  {
    id: 4,
    name: '庭院茶席',
    badge: '标准烧脑',
    formation: '12 层庭院塔',
    durationHint: '15～18 分钟',
    totalTiles: 360,
    boardTiles: 312,
    stackSize: 24,
    typeCount: 15,
    activePerAct: 10,
    crossSwaps: 20,
    revives: 1,
    props: { moveOut: 2, undo: 2, shuffle: 2 },
    maxBoardLayer: 11
  },
  {
    id: 5,
    name: '霓虹夜市',
    badge: '高手进阶',
    formation: '13 层双峰阵',
    durationHint: '17～20 分钟',
    totalTiles: 390,
    boardTiles: 336,
    stackSize: 27,
    typeCount: 15,
    activePerAct: 11,
    crossSwaps: 26,
    revives: 2,
    props: { moveOut: 2, undo: 2, shuffle: 2 },
    maxBoardLayer: 12
  },
  {
    id: 6,
    name: '珍馐雅集',
    badge: '深层博弈',
    formation: '14 层回字阵',
    durationHint: '19～22 分钟',
    totalTiles: 420,
    boardTiles: 360,
    stackSize: 30,
    typeCount: 15,
    activePerAct: 11,
    crossSwaps: 34,
    revives: 2,
    props: { moveOut: 2, undo: 2, shuffle: 2 },
    maxBoardLayer: 13
  },
  {
    id: 7,
    name: '团圆盛宴',
    badge: '高手终试',
    formation: '15 层满月宝塔',
    durationHint: '20～25 分钟',
    totalTiles: 450,
    boardTiles: 384,
    stackSize: 33,
    typeCount: 15,
    activePerAct: 12,
    crossSwaps: 36,
    revives: 3,
    props: { moveOut: 2, undo: 2, shuffle: 2 },
    maxBoardLayer: 14
  },
  {
    id: 8,
    name: '御膳宫宴',
    badge: '宫廷考验',
    formation: '16 层九宫阵',
    durationHint: '22～26 分钟',
    totalTiles: 480,
    boardTiles: 408,
    stackSize: 36,
    typeCount: 15,
    activePerAct: 13,
    crossSwaps: 46,
    revives: 3,
    props: { moveOut: 2, undo: 2, shuffle: 2 },
    maxBoardLayer: 15
  },
  {
    id: 9,
    name: '蓬莱仙宴',
    badge: '仙宴试炼',
    formation: '17 层八卦阵',
    durationHint: '25～30 分钟',
    totalTiles: 510,
    boardTiles: 432,
    stackSize: 39,
    typeCount: 15,
    activePerAct: 13,
    crossSwaps: 54,
    revives: 4,
    props: { moveOut: 2, undo: 2, shuffle: 2 },
    maxBoardLayer: 16
  },
  {
    id: 10,
    name: '满汉全席',
    badge: '巅峰传奇',
    formation: '18 层紫禁宝鼎',
    durationHint: '28～35 分钟',
    totalTiles: 540,
    boardTiles: 456,
    stackSize: 42,
    typeCount: 15,
    activePerAct: 13,
    crossSwaps: 62,
    revives: 4,
    props: { moveOut: 2, undo: 2, shuffle: 2 },
    maxBoardLayer: 17
  }
];

export function getLevelConfig(levelId) {
  return LEVEL_CONFIGS.find((l) => l.id === levelId) || LEVEL_CONFIGS[0];
}

/**
 * Deterministic PRNG (Mulberry32)
 */
export function createRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleArray(arr, rng = Math.random) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Build the distinct geometric silhouette for each of the 7 levels.
 */
export function buildLevelGeometry(levelId = 4) {
  const cfg = getLevelConfig(levelId);
  const slots = [];
  let idCounter = 1;

  const addGrid = (layer, xs, ys, skipSet = null) => {
    for (const y of ys) {
      for (const x of xs) {
        if (skipSet && skipSet.has(`${x},${y}`)) continue;
        slots.push({ id: idCounter++, zone: 'board', x, y, layer });
      }
    }
  };

  const addPoints = (layer, pts) => {
    for (const [x, y] of pts) {
      slots.push({ id: idCounter++, zone: 'board', x, y, layer });
    }
  };

  const evenX = [0, 2, 4, 6, 8, 10, 12];
  const evenY = [0, 2, 4, 6, 8];
  const oddX = [1, 3, 5, 7, 9, 11];
  const oddY = [1, 3, 5, 7];
  const innerX = [2, 4, 6, 8, 10];
  const coreOddX = [3, 5, 7, 9];
  const wingPositions = [
    [0, 0], [0, 2], [0, 4], [0, 6], [0, 8],
    [12, 0], [12, 2], [12, 4], [12, 6], [12, 8]
  ];

  if (levelId === 1) {
    // Level 1: 5-layer Cozy Tea Square (90 board + 0 stacks = 90)
    // L0: 5x5 (25) + 4 side accents = 29
    addGrid(0, innerX, evenY);
    addPoints(0, [[0, 2], [0, 6], [12, 2], [12, 6]]);
    // L1: 4x4 (16)
    addGrid(1, coreOddX, oddY);
    // L2: 5x3 + 4 top/bottom (19) + 4 side accents = 23
    addGrid(2, innerX, [2, 4, 6]);
    addPoints(2, [[4, 0], [8, 0], [4, 8], [8, 8], [0, 2], [0, 6], [12, 2], [12, 6]]);
    // L3: 4x3 center offset (12) -> use coreOddX x [1,3,5,7] minus 4 corners = 12
    addGrid(3, coreOddX, oddY, new Set(['3,1', '9,1', '3,7', '9,7']));
    // L4: Summit 3x3 + 1 center? Keep symmetric: 2x3 + 4 = 10 -> 29+16+23+12+10 = 90!
    addGrid(4, [4, 6, 8], [2, 6]);
    addPoints(4, [[2, 4], [6, 4], [10, 4], [6, 0]]);
    // Wait make L4 fully symmetric! Use 3x3 (9) -> need 10 -> [4,8]x[2,4,6] (6) + [6,2],[6,6],[2,4],[10,4] (4) = 10!
    slots.splice(slots.length - 10, 10);
    addGrid(4, [4, 8], [2, 4, 6]);
    addPoints(4, [[6, 2], [6, 6], [2, 4], [10, 4]]);
  } else if (levelId === 2) {
    // Level 2: 7-layer Diamond Terrace (156 board + 12+12 stacks = 180)
    // Outer 4 corner pillars (height 4 = 16) + 2 middle wings (height 4 = 8) = 24
    const l2Wings = [[0, 0], [0, 4], [0, 8], [12, 0], [12, 4], [12, 8]];
    for (let l = 0; l < 4; l++) addPoints(l, l2Wings); // 24
    // Center diamond pagoda (132):
    addGrid(0, innerX, evenY); // 25
    addGrid(1, coreOddX, oddY); // 16
    addGrid(2, innerX, evenY); // 25
    addGrid(3, coreOddX, oddY); // 16
    addGrid(4, innerX, [2, 4, 6]); // 15
    addPoints(4, [[4, 0], [6, 0], [8, 0], [4, 8], [6, 8], [8, 8]]); // +6 = 21
    addGrid(5, coreOddX, oddY); // 16
    addGrid(6, [4, 6, 8], [2, 4, 6]); // 9
    addPoints(6, [[2, 4], [10, 4], [6, 0], [6, 8]]); // +4 = 13
    // Sum: 24 + (25+16+25+16+21+16+13) = 24 + 132 = 156!
  } else if (levelId === 3) {
    // Level 3: 9-layer Twin-Wing Formation (234 board + 18+18 stacks = 270)
    // Outer wings: 10 positions x 6 layers = 60
    for (let l = 0; l < 6; l++) addPoints(l, wingPositions); // 60
    // Central pagoda (174):
    addGrid(0, innerX, evenY); // 25
    addGrid(1, coreOddX, oddY); // 16
    addGrid(2, innerX, evenY); // 25
    addGrid(3, coreOddX, oddY); // 16
    addGrid(4, innerX, evenY); // 25
    addGrid(5, coreOddX, oddY); // 16
    addGrid(6, innerX, [2, 4, 6]); // 15
    addPoints(6, [[4, 0], [6, 0], [8, 0], [4, 8], [6, 8], [8, 8]]); // +6 = 21
    addGrid(7, coreOddX, oddY); // 16
    addGrid(8, [4, 6, 8], [2, 4, 6]); // 9
    addPoints(8, [[2, 4], [10, 4], [6, 0], [6, 8], [4, 0]]); // wait keep symmetric -> 14:
    slots.splice(slots.length - 5, 5);
    addPoints(8, [[2, 4], [10, 4], [4, 0], [8, 0], [4, 8], [8, 8]]); // 9+6=15? Wait 25+16+25+16+25+16+21+16 = 160 -> need 14!
    slots.splice(slots.length - 15, 15);
    addGrid(8, [4, 6, 8], [2, 6]); // 6
    addPoints(8, [[2, 4], [4, 4], [8, 4], [10, 4], [4, 0], [8, 0], [4, 8], [8, 8]]); // +8 = 14!
    // Sum: 60 + 160 + 14 = 234!
  } else if (levelId === 4) {
    // Level 4: 12-layer Courtyard Pagoda (312 board + 24+24 stacks = 360) — Classic calibrated!
    for (let l = 0; l < 8; l++) addPoints(l, wingPositions); // 80
    addGrid(0, innerX, evenY); // 25
    addGrid(1, coreOddX, oddY); // 16
    addGrid(2, innerX, evenY); // 25
    addGrid(3, coreOddX, oddY); // 16
    addGrid(4, innerX, evenY); // 25
    addGrid(5, coreOddX, oddY); // 16
    addGrid(6, innerX, evenY); // 25
    addGrid(7, coreOddX, oddY); // 16
    addGrid(8, innerX, [2, 4, 6]);
    addPoints(8, [[4, 0], [6, 0], [8, 0], [4, 8], [6, 8], [8, 8]]); // 21
    addGrid(9, coreOddX, oddY); // 16
    addGrid(10, innerX, [2, 4, 6]);
    addPoints(10, [[6, 0], [6, 8]]); // 17
    addGrid(11, coreOddX, [3, 5]);
    addPoints(11, [[5, 1], [7, 1], [5, 7], [7, 7], [2, 4], [10, 4]]); // 14
    // Sum: 80 + 232 = 312!
  } else if (levelId === 5) {
    // Level 5: 13-layer Twin-Peak Night Market (336 board + 27+27 stacks = 390)
    // Outer wings: 10 positions x 9 layers = 90
    for (let l = 0; l < 9; l++) addPoints(l, wingPositions); // 90
    // Twin-peak pagoda (246):
    addGrid(0, innerX, evenY); // 25
    addGrid(1, coreOddX, oddY); // 16
    addGrid(2, innerX, evenY); // 25
    addGrid(3, coreOddX, oddY); // 16
    addGrid(4, innerX, evenY); // 25
    addGrid(5, coreOddX, oddY); // 16
    addGrid(6, innerX, evenY); // 25
    addGrid(7, coreOddX, oddY); // 16
    // Upper twin peaks (left peak x=2,4 + right peak x=8,10 + bridge x=6)
    addGrid(8, [2, 4, 8, 10], evenY); // 20
    addPoints(8, [[6, 2], [6, 6]]); // +2 = 22
    addGrid(9, coreOddX, oddY); // 16
    addGrid(10, [2, 4, 8, 10], [2, 4, 6]); // 12
    addPoints(10, [[4, 0], [8, 0], [4, 8], [8, 8]]); // +4 = 16
    addGrid(11, [3, 9], oddY); // 8
    addPoints(11, [[5, 3], [5, 5], [7, 3], [7, 5]]); // +4 = 12
    addGrid(12, [2, 4, 8, 10], [2, 6]); // 8
    addPoints(12, [[3, 4], [9, 4], [6, 0], [6, 8], [6, 4], [6, 2]]); // wait keep symmetric: 16!
    // Check sum so far before L12: 25+16+25+16+25+16+25+16+22+16+16+12 = 230 -> need 16 on L12!
    slots.splice(slots.length - 14, 14);
    addGrid(12, [2, 4, 8, 10], [2, 6]); // 8
    addPoints(12, [[2, 4], [4, 4], [8, 4], [10, 4], [4, 0], [8, 0], [4, 8], [8, 8]]); // +8 = 16!
    // Sum: 90 + 230 + 16 = 336!
  } else if (levelId === 6) {
    // Level 6: 14-layer Hui-Character Fortress 回字阵 (360 board + 30+30 stacks = 420)
    // Outer wings: 10 positions x 9 layers = 90
    for (let l = 0; l < 9; l++) addPoints(l, wingPositions); // 90
    // Inner 回字 fortress (270):
    addGrid(0, innerX, evenY); // 25
    addGrid(1, coreOddX, oddY); // 16
    addGrid(2, innerX, evenY); // 25
    addGrid(3, coreOddX, oddY); // 16
    addGrid(4, innerX, evenY); // 25
    addGrid(5, coreOddX, oddY); // 16
    addGrid(6, innerX, evenY); // 25
    addGrid(7, coreOddX, oddY); // 16
    // Hollow square ring + center jewel (回)
    const huiRing = new Set(['4,2', '6,2', '8,2', '4,4', '8,4', '4,6', '6,6', '8,6']);
    addGrid(8, innerX, evenY, huiRing); // 17 (outer 16 ring + center 6,4)
    addPoints(8, [[4, 2], [8, 2], [4, 6], [8, 6]]); // +4 = 21
    addGrid(9, coreOddX, oddY); // 16
    addGrid(10, innerX, evenY, huiRing); // 17
    addPoints(10, [[6, 2], [6, 6], [4, 4], [8, 4]]); // +4 = 21
    addGrid(11, coreOddX, oddY); // 16
    addGrid(12, [4, 6, 8], [2, 4, 6]); // 9
    addPoints(12, [[2, 0], [10, 0], [2, 8], [10, 8], [2, 4], [10, 4]]); // +6 = 15
    // Sum so far: 25+16+25+16+25+16+25+16+21+16+21+16+15 = 253 -> need 17 on L13!
    addGrid(13, coreOddX, [1, 7]); // 8
    addPoints(13, [[3, 3], [3, 5], [9, 3], [9, 5], [5, 3], [7, 3], [5, 5], [7, 5], [6, 4]]); // +9 = 17!
    // Sum: 90 + 270 = 360!
  } else if (levelId === 7) {
    // Level 7: 15-layer Full-Moon Grand Pagoda 满月宝塔 (384 board + 33+33 stacks = 450)
    for (let l = 0; l < 10; l++) addPoints(l, wingPositions); // 100
    addGrid(0, innerX, evenY); // 25
    addGrid(1, coreOddX, oddY); // 16
    addGrid(2, innerX, evenY); // 25
    addGrid(3, coreOddX, oddY); // 16
    addGrid(4, innerX, evenY); // 25
    addGrid(5, coreOddX, oddY); // 16
    addGrid(6, innerX, evenY); // 25
    addGrid(7, coreOddX, oddY); // 16
    addGrid(8, innerX, evenY); // 25
    addGrid(9, coreOddX, oddY); // 16
    addGrid(10, innerX, [2, 4, 6]); // 15
    addPoints(10, [[4, 0], [6, 0], [8, 0], [4, 8], [6, 8], [8, 8]]); // +6 = 21
    addGrid(11, coreOddX, oddY); // 16
    addGrid(12, [4, 6, 8], [2, 4, 6]); // 9
    addPoints(12, [[2, 2], [2, 6], [10, 2], [10, 6], [6, 0], [6, 8]]); // +6 = 15
    addGrid(13, coreOddX, [3, 5]); // 8
    addPoints(13, [[5, 1], [7, 1], [5, 7], [7, 7], [2, 4], [10, 4]]); // +6 = 14
    addGrid(14, [4, 6, 8], [2, 4, 6]); // 9
    addPoints(14, [[2, 4], [10, 4], [6, 0], [6, 8]]); // +4 = 13
    // Sum: 100 + 284 = 384!
  } else if (levelId === 8) {
    // Level 8: 16-layer Nine-Palace Array 九宫阵 (408 board + 36+36 stacks = 480)
    // Outer wings: 10 positions x 10 layers = 100
    for (let l = 0; l < 10; l++) addPoints(l, wingPositions); // 100
    // Nine-Palace 16-layer center (308):
    // L0..L9: 5 alternating pairs of 25+16 = 205
    for (let l = 0; l < 10; l++) {
      if (l % 2 === 0) addGrid(l, innerX, evenY);
      else addGrid(l, coreOddX, oddY);
    }
    // L10: Nine-palace grid (5x5 minus 4 cross gaps = 21)
    addGrid(10, innerX, evenY, new Set(['6,2', '6,6', '4,4', '8,4'])); // 21
    // L11: Full offset 4x4 (16)
    addGrid(11, coreOddX, oddY); // 16
    // L12: Nine-palace upper (21)
    addGrid(12, innerX, evenY, new Set(['4,2', '8,2', '4,6', '8,6'])); // 21
    // L13: Offset 4x4 (16)
    addGrid(13, coreOddX, oddY); // 16
    // L14: 9 palace pillars + 6 outer accents (15)
    addGrid(14, [2, 6, 10], [0, 4, 8]); // 9
    addPoints(14, [[4, 2], [8, 2], [4, 6], [8, 6], [6, 2], [6, 6]]); // +6 = 15
    // L15: Summit 14 (205+21+16+21+16+15 = 294 -> need 14!)
    addGrid(15, coreOddX, [3, 5]); // 8
    addPoints(15, [[5, 1], [7, 1], [5, 7], [7, 7], [2, 4], [10, 4]]); // +6 = 14
    // Sum: 100 + 308 = 408!
  } else if (levelId === 9) {
    // Level 9: 17-layer Bagua Octagon Array 八卦阵 (432 board + 39+39 stacks = 510)
    // Outer wings: 10 positions x 11 layers = 110
    for (let l = 0; l < 11; l++) addPoints(l, wingPositions); // 110
    // Octagon 17-layer center (322):
    // L0..L9: 5 alternating pairs of 25+16 = 205
    for (let l = 0; l < 10; l++) {
      if (l % 2 === 0) addGrid(l, innerX, evenY);
      else addGrid(l, coreOddX, oddY);
    }
    // L10: Octagon ring (21 = 5x5 minus 4 corners)
    addGrid(10, innerX, evenY, new Set(['2,0', '10,0', '2,8', '10,8'])); // 21
    // L11: Full offset 4x4 (16)
    addGrid(11, coreOddX, oddY); // 16
    // L12: Octagon ring (21)
    addGrid(12, innerX, evenY, new Set(['2,0', '10,0', '2,8', '10,8'])); // 21
    // L13: Full offset 4x4 (16)
    addGrid(13, coreOddX, oddY); // 16
    // L14: Bagua 8 trigrams + taiji center (17)
    addGrid(14, innerX, [2, 4, 6]); // 15
    addPoints(14, [[6, 0], [6, 8]]); // +2 = 17
    // L15: Inner offset 4x2 + 4 accents (12)
    addGrid(15, coreOddX, [3, 5]); // 8
    addPoints(15, [[5, 1], [7, 1], [5, 7], [7, 7]]); // +4 = 12
    // L16: Bagua summit 14 (205+21+16+21+16+17+12 = 308 -> need 14!)
    addGrid(16, [4, 6, 8], [2, 6]); // 6
    addPoints(16, [[2, 4], [4, 4], [8, 4], [10, 4], [4, 0], [8, 0], [4, 8], [8, 8]]); // +8 = 14
    // Sum: 110 + 322 = 432!
  } else {
    // Level 10: 18-layer Imperial Tripod Pagoda 紫禁宝鼎 (456 board + 42+42 stacks = 540)
    // Outer wings: 10 positions x 12 layers = 120
    for (let l = 0; l < 12; l++) addPoints(l, wingPositions); // 120
    // Grand 18-layer Imperial Pagoda (336):
    // L0..L11: 6 alternating pairs of 25+16 = 246
    for (let l = 0; l < 12; l++) {
      if (l % 2 === 0) addGrid(l, innerX, evenY);
      else addGrid(l, coreOddX, oddY);
    }
    // L12: Imperial courtyard (21 = 5x5 minus 4 corners)
    addGrid(12, innerX, evenY, new Set(['2,0', '10,0', '2,8', '10,8'])); // 21
    // L13: Offset 4x4 (16)
    addGrid(13, coreOddX, oddY); // 16
    // L14: Imperial hall (17)
    addGrid(14, innerX, [2, 4, 6]); // 15
    addPoints(14, [[6, 0], [6, 8]]); // +2 = 17
    // L15: Offset crown (12)
    addGrid(15, coreOddX, [3, 5]); // 8
    addPoints(15, [[5, 1], [7, 1], [5, 7], [7, 7]]); // +4 = 12
    // L16: Golden cauldron terrace (12)
    addGrid(16, [4, 6, 8], [2, 4, 6]); // 9
    addPoints(16, [[2, 4], [10, 4], [6, 0]]); // keep symmetric -> 11:
    slots.splice(slots.length - 12, 12);
    addGrid(16, [4, 8], [2, 4, 6]); // 6
    addPoints(16, [[6, 0], [6, 2], [6, 6], [6, 8], [2, 4], [10, 4]]); // +6 = 12
    // L17: Imperial crest 12 (246+21+16+17+12+12 = 324 -> need 12!)
    addGrid(17, coreOddX, [3, 5]); // 8
    addPoints(17, [[5, 1], [7, 1], [5, 7], [7, 7]]); // +4 = 12
    // Sum: 120 + 336 = 456!
  }

  // Left & Right blind stacks
  for (let i = 0; i < cfg.stackSize; i++) {
    slots.push({ id: idCounter++, zone: 'left', x: 0, y: 0, layer: i, stackIndex: i });
  }
  for (let i = 0; i < cfg.stackSize; i++) {
    slots.push({ id: idCounter++, zone: 'right', x: 0, y: 0, layer: i, stackIndex: i });
  }

  return slots;
}

/**
 * Compute normalized elevation (0..1+) for depth-guided peeling & stratified shuffle
 */
export function getTileElevation(slot, levelId = 4) {
  const cfg = getLevelConfig(levelId);
  if (slot.zone === 'left' || slot.zone === 'right') {
    const denom = Math.max(1, cfg.stackSize - 1);
    // Keep blind stacks draining smoothly during early/mid game so they never strand alone at the end
    return 0.22 + (slot.layer / denom) * 0.82;
  }
  if (slot.x === 0 || slot.x === 12) {
    const wingMax = levelId <= 2 ? 3
      : levelId === 3 ? 5
      : levelId === 4 ? 7
      : levelId <= 6 ? 8
      : levelId <= 8 ? 9
      : levelId === 9 ? 10
      : 11;
    return 0.08 + (slot.layer / Math.max(1, wingMax)) * 0.92;
  }
  return slot.layer / Math.max(1, cfg.maxBoardLayer);
}

/**
 * Compute blocked status for all active tiles on board / side stacks / staging.
 */
export function computeBlockedSet(tiles) {
  const active = tiles.filter(
    (t) => t.zone === 'board' || t.zone === 'left' || t.zone === 'right' || t.zone === 'staging'
  );
  const blocked = new Set();

  const boardTiles = active.filter((t) => t.zone === 'board');
  for (let i = 0; i < boardTiles.length; i++) {
    const a = boardTiles[i];
    for (let j = 0; j < boardTiles.length; j++) {
      const b = boardTiles[j];
      if (b.layer > a.layer && Math.abs(a.x - b.x) < TILE_W && Math.abs(a.y - b.y) < TILE_H) {
        blocked.add(a.id);
        break;
      }
    }
  }

  for (const zoneName of ['left', 'right']) {
    const stackTiles = active.filter((t) => t.zone === zoneName);
    let maxIdx = -1;
    for (const t of stackTiles) {
      if (t.stackIndex > maxIdx) maxIdx = t.stackIndex;
    }
    for (const t of stackTiles) {
      if (t.stackIndex < maxIdx) blocked.add(t.id);
    }
  }

  const stagingByCol = [[], [], []];
  for (const t of active) {
    if (t.zone === 'staging') {
      stagingByCol[t.stagingCol].push(t);
    }
  }
  for (const col of stagingByCol) {
    let maxStack = -1;
    for (const t of col) {
      if (t.stagingStack > maxStack) maxStack = t.stagingStack;
    }
    for (const t of col) {
      if (t.stagingStack < maxStack) blocked.add(t.id);
    }
  }

  return blocked;
}

/**
 * Build a balanced multi-act triple schedule tailored to each level's size & difficulty.
 * Guarantees every tile type appears an exact multiple of 3 times, with smooth active variety
 * matching cfg.activePerAct and clean finale tapering.
 */
function buildActTileSequence(cfg, rng) {
  const totalTriples = cfg.totalTiles / 3;
  const chosenTypes = shuffleArray(TILE_TYPES.map((t) => t.id), rng).slice(0, cfg.typeCount);

  // Special exact calibrated matrix for Level 4 (360 tiles, 6 acts x 20 triples)
  if (cfg.id === 4) {
    const ACT_MATRIX = [
      [2, 2, 2, 2, 0, 0],
      [2, 2, 2, 2, 0, 0],
      [2, 2, 2, 2, 0, 0],
      [2, 2, 2, 2, 0, 0],
      [2, 2, 2, 0, 2, 0],
      [2, 2, 2, 0, 2, 0],
      [2, 2, 0, 2, 2, 0],
      [2, 2, 0, 2, 2, 0],
      [2, 2, 0, 2, 0, 2],
      [2, 2, 0, 0, 2, 2],
      [0, 0, 2, 2, 2, 2],
      [0, 0, 2, 2, 2, 2],
      [0, 0, 2, 2, 2, 2],
      [0, 0, 2, 0, 2, 4],
      [0, 0, 0, 0, 2, 6]
    ];
    const seq = [];
    for (let a = 0; a < 6; a++) {
      const actTiles = [];
      for (let f = 0; f < 15; f++) {
        for (let k = 0; k < ACT_MATRIX[f][a] * 3; k++) actTiles.push(chosenTypes[f]);
      }
      seq.push(...shuffleArray(actTiles, rng));
    }
    return { seq, actSizes: [60, 60, 60, 60, 60, 60] };
  }

  // General balanced act-based builder for Levels 1-3 and 5-10:
  // Partition totalTriples into ~60-tile acts (or 30-45 tiles for shorter levels).
  const numActs = cfg.id === 1 ? 2
    : cfg.id === 2 ? 3
    : cfg.id === 3 ? 5
    : cfg.id === 5 ? 6
    : cfg.id <= 7 ? 7
    : cfg.id <= 9 ? 8
    : 9;
  const baseTriples = Math.floor(totalTriples / numActs);
  const extraTriples = totalTriples % numActs;
  const actTripleCounts = Array.from({ length: numActs }, (_, a) => baseTriples + (a < extraTriples ? 1 : 0));

  // Distribute totalTriples evenly across chosenTypes
  const basePerType = Math.floor(totalTriples / cfg.typeCount);
  const extraPerType = totalTriples % cfg.typeCount;
  const quotas = chosenTypes.map((_, i) => basePerType + (i < extraPerType ? 1 : 0));

  // Determine active type window per act so every act holds ~cfg.activePerAct distinct types
  // (tapering slightly in the final act so the endgame is thrilling rather than deadlocked)
  const actTriples = Array.from({ length: numActs }, () => []);

  for (let a = 0; a < numActs; a++) {
    const needed = actTripleCounts[a];
    const actsLeft = numActs - a;
    const targetDistinct = a === numActs - 1
      ? Math.max(5, Math.min(cfg.activePerAct - 2, chosenTypes.length))
      : Math.min(cfg.activePerAct, chosenTypes.length);

    // Choose which types are active in this act (sliding smoothly from early types to late types)
    const progress = numActs > 1 ? a / (numActs - 1) : 0;
    const maxStart = Math.max(0, chosenTypes.length - targetDistinct);
    const idealStart = progress * maxStart;

    // Pick active subset prioritizing types with remaining quota & matching window
    const scoredTypes = chosenTypes
      .map((id, idx) => {
        if (quotas[idx] <= 0) return null;
        const mustFinish = quotas[idx] / actsLeft;
        const distFromWindow = idx < idealStart
          ? idealStart - idx
          : idx >= idealStart + targetDistinct
            ? idx - (idealStart + targetDistinct - 1)
            : 0;
        return {
          idx,
          id,
          score: mustFinish * 2.6 - distFromWindow * 1.8 + rng() * 0.35
        };
      })
      .filter(Boolean)
      .sort((x, y) => y.score - x.score);

    const activePool = scoredTypes.slice(0, Math.min(targetDistinct, scoredTypes.length));

    // Give each active type at least 1-2 triples if possible (multi-triple clustering = fair skill play!)
    let safety = 0;
    while (actTriples[a].length < needed && safety++ < 200) {
      // Pick from activePool (or fallback to any type with remaining quota if activePool exhausted)
      let candidates = activePool.filter((item) => quotas[item.idx] > 0);
      if (candidates.length === 0) {
        candidates = chosenTypes
          .map((id, idx) => (quotas[idx] > 0 ? { idx, id } : null))
          .filter(Boolean);
      }
      // Prefer types with highest urgency & fewest triples already in this act
      candidates.sort((x, y) => {
        const cx = actTriples[a].filter((t) => t === x.id).length;
        const cy = actTriples[a].filter((t) => t === y.id).length;
        const ux = quotas[x.idx] / actsLeft;
        const uy = quotas[y.idx] / actsLeft;
        return (uy - cy * 0.85) - (ux - cx * 0.85);
      });
      const pick = candidates[0];
      actTriples[a].push(pick.id);
      quotas[pick.idx] -= 1;
    }
  }

  const seq = [];
  const actSizes = [];
  for (let a = 0; a < numActs; a++) {
    const tilesInAct = [];
    for (const tp of actTriples[a]) {
      tilesInAct.push(tp, tp, tp);
    }
    const shuffled = shuffleArray(tilesInAct, rng);
    seq.push(...shuffled);
    actSizes.push(shuffled.length);
  }

  return { seq, actSizes };
}

/**
 * Generate a complete level for levelId (1..7)
 */
export function generateLevel(levelId = 4, seed = Date.now()) {
  const cfg = getLevelConfig(levelId);
  const rng = createRng(seed);
  const slots = buildLevelGeometry(levelId);

  // Step 1: Depth-guided reverse-peel order from top to bottom
  const remaining = new Map(slots.map((s) => [s.id, s]));
  const peelOrder = [];

  while (remaining.size > 0) {
    const arr = Array.from(remaining.values());
    const blocked = computeBlockedSet(arr);
    const available = arr.filter((s) => !blocked.has(s.id));

    const scored = available.map((s) => ({
      s,
      key: getTileElevation(s, levelId) + rng() * 0.16
    }));
    scored.sort((a, b) => b.key - a.key);

    const chosen = scored[0].s;
    peelOrder.push(chosen);
    remaining.delete(chosen.id);
  }

  // Step 2: Balanced act-based flavor schedule
  const { seq: typeByPeelIndex, actSizes } = buildActTileSequence(cfg, rng);

  // Step 3: Controlled cross-act swaps between adjacent acts
  const actOffsets = [];
  let acc = 0;
  for (const sz of actSizes) {
    actOffsets.push({ start: acc, size: sz });
    acc += sz;
  }
  for (let s = 0; s < cfg.crossSwaps; s++) {
    if (actOffsets.length < 2) break;
    const a = Math.floor(rng() * (actOffsets.length - 1));
    const idxA = actOffsets[a].start + Math.floor(rng() * actOffsets[a].size);
    const idxB = actOffsets[a + 1].start + Math.floor(rng() * actOffsets[a + 1].size);
    const tmp = typeByPeelIndex[idxA];
    typeByPeelIndex[idxA] = typeByPeelIndex[idxB];
    typeByPeelIndex[idxB] = tmp;
  }

  const tiles = peelOrder.map((slot, idx) => ({
    ...slot,
    type: typeByPeelIndex[idx],
    dockIndex: -1,
    stagingCol: -1,
    stagingStack: -1,
    removed: false
  }));

  tiles.sort((a, b) => a.id - b.id);
  return { levelId: cfg.id, seed, totalTiles: cfg.totalTiles, tiles };
}
