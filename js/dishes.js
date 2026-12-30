// 7 bespoke collectible signature dish SVG emblems, chef titles, and 4 unlockable table themes

export const DISHES = [
  {
    levelId: 1,
    id: 'osmanthus_tea',
    name: '桂花龙井',
    subtitle: '清香入喉，晨光微暖',
    blurb: '明前龙井佐以金秋丹桂，泡开小馆清晨的第一缕茶香。',
    svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r="36" fill="#eef6df" stroke="#9ec47c" stroke-width="2.5"/>
      <path d="M29 19 C27 14, 31 11, 30 7" stroke="#95b880" stroke-width="2.5" stroke-linecap="round" fill="none"/>
      <path d="M40 17 C38 12, 42 9, 41 5" stroke="#95b880" stroke-width="2.5" stroke-linecap="round" fill="none"/>
      <path d="M51 19 C49 14, 53 11, 52 7" stroke="#95b880" stroke-width="2.5" stroke-linecap="round" fill="none"/>
      <path d="M18 30 H62 L57 56 C55 63, 48 66, 40 66 C32 66, 25 63, 23 56 Z" fill="#f7f4e9" stroke="#85a86d" stroke-width="2.2"/>
      <ellipse cx="40" cy="30" rx="22" ry="7.5" fill="#d4ebba" stroke="#85a86d" stroke-width="2.2"/>
      <ellipse cx="40" cy="30.5" rx="18" ry="5" fill="#8bc962"/>
      <g fill="#f5b82e">
        <circle cx="33" cy="30" r="2.2"/>
        <circle cx="41" cy="28.5" r="2"/>
        <circle cx="47" cy="31" r="2.1"/>
        <circle cx="38" cy="32.5" r="1.8"/>
      </g>
      <path d="M60 36 C68 36, 68 50, 58 51" stroke="#85a86d" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <path d="M29 48 Q40 53 51 48" stroke="#9bc47f" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    </svg>`
  },
  {
    levelId: 2,
    id: 'dorayaki',
    name: '红豆铜锣烧',
    subtitle: '绵密红豆，松软回甘',
    blurb: '现烤金黄松饼夹着慢熬绵沙红豆，是午后最治愈的甜点。',
    svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r="36" fill="#fff2dc" stroke="#dfaa67" stroke-width="2.5"/>
      <ellipse cx="40" cy="56" rx="26" ry="9" fill="#d99a4e" stroke="#9c5c1f" stroke-width="2"/>
      <ellipse cx="40" cy="49" rx="25" ry="9" fill="#6b2824"/>
      <g fill="#8c3b35">
        <circle cx="24" cy="50" r="2.6"/>
        <circle cx="33" cy="52" r="2.8"/>
        <circle cx="44" cy="52.5" r="2.7"/>
        <circle cx="54" cy="50" r="2.5"/>
      </g>
      <path d="M13 43 C13 26, 25 20, 40 20 C55 20, 67 26, 67 43 C67 49, 55 52, 40 52 C25 52, 13 49, 13 43 Z" fill="#d97b29" stroke="#944711" stroke-width="2.2"/>
      <ellipse cx="40" cy="36" rx="22" ry="11" fill="#e69138"/>
      <path d="M26 28 C33 24, 46 24, 53 28" stroke="#ffd8a8" stroke-width="3.2" stroke-linecap="round" fill="none" opacity="0.75"/>
      <circle cx="58" cy="24" r="3.5" fill="#f7c948" opacity="0.8"/>
      <circle cx="22" cy="23" r="2.2" fill="#f7c948" opacity="0.7"/>
    </svg>`
  },
  {
    levelId: 3,
    id: 'xiaolongbao',
    name: '鲜肉小笼包',
    subtitle: '皮薄汤鲜，热气腾腾',
    blurb: '竹笼揭盖那一刻白雾四起，十八道细褶锁住满口鲜汤。',
    svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r="36" fill="#fcf3e3" stroke="#d1a86d" stroke-width="2.5"/>
      <path d="M28 17 C26 12, 30 9, 29 5" stroke="#c7b59a" stroke-width="2.4" stroke-linecap="round" fill="none"/>
      <path d="M40 15 C38 10, 42 7, 41 4" stroke="#c7b59a" stroke-width="2.4" stroke-linecap="round" fill="none"/>
      <path d="M52 17 C50 12, 54 9, 53 5" stroke="#c7b59a" stroke-width="2.4" stroke-linecap="round" fill="none"/>
      <path d="M14 44 H66 V55 C66 61, 55 65, 40 65 C25 65, 14 61, 14 55 Z" fill="#d9a55b" stroke="#966628" stroke-width="2.2"/>
      <ellipse cx="40" cy="44" rx="26" ry="11" fill="#ebd09c" stroke="#966628" stroke-width="2.2"/>
      <path d="M14 51 Q40 58 66 51" stroke="#b37c34" stroke-width="2" fill="none"/>
      <g>
        <path d="M19 42 C19 31, 26 27, 31 25 C36 27, 43 31, 43 42 C43 47, 37 49, 31 49 C25 49, 19 47, 19 42 Z" fill="#fffaf0" stroke="#cfbda1" stroke-width="1.8"/>
        <path d="M31 25 L27 32 M31 25 L31 33 M31 25 L35 32" stroke="#d9c6a7" stroke-width="1.6" stroke-linecap="round"/>
      </g>
      <g>
        <path d="M37 41 C37 30, 44 26, 49 24 C54 26, 61 30, 61 41 C61 46, 55 48, 49 48 C43 48, 37 46, 37 41 Z" fill="#fffdf7" stroke="#cfbda1" stroke-width="1.8"/>
        <path d="M49 24 L45 31 M49 24 L49 32 M49 24 L53 31" stroke="#d9c6a7" stroke-width="1.6" stroke-linecap="round"/>
      </g>
      <g>
        <path d="M27 46 C27 36, 34 32, 40 30 C46 32, 53 36, 53 46 C53 51, 47 53, 40 53 C33 53, 27 51, 27 46 Z" fill="#ffffff" stroke="#c8b392" stroke-width="1.8"/>
        <path d="M40 30 L36 37 M40 30 L40 38 M40 30 L44 37" stroke="#d1bc99" stroke-width="1.7" stroke-linecap="round"/>
      </g>
    </svg>`
  },
  {
    levelId: 4,
    id: 'kungfu_tea',
    name: '功夫茶具',
    subtitle: '紫砂温壶，满院生香',
    blurb: '一壶温润紫砂配双杯白瓷，与家人对坐庭院慢品闲暇时光。',
    svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r="36" fill="#eef4e4" stroke="#7ea36b" stroke-width="2.5"/>
      <ellipse cx="40" cy="60" rx="28" ry="8" fill="#8f5d34" stroke="#5e3a1c" stroke-width="2"/>
      <path d="M51 35 C62 32, 65 44, 54 48" stroke="#8a4733" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M25 40 C17 38, 14 33, 12 28 C16 28, 21 31, 26 35 Z" fill="#9c513b" stroke="#693121" stroke-width="1.8"/>
      <ellipse cx="38" cy="43" rx="17" ry="14" fill="#a8573f" stroke="#693121" stroke-width="2.2"/>
      <ellipse cx="38" cy="30" rx="10" ry="4" fill="#bd6a4f" stroke="#693121" stroke-width="2"/>
      <circle cx="38" cy="25" r="3.5" fill="#bd6a4f" stroke="#693121" stroke-width="1.8"/>
      <path d="M28 39 C31 35, 36 34, 41 35" stroke="#df9e85" stroke-width="2.6" stroke-linecap="round" fill="none" opacity="0.7"/>
      <path d="M49 52 H64 L62 60 C61 62, 52 62, 51 60 Z" fill="#fffdf6" stroke="#b5a489" stroke-width="1.8"/>
      <ellipse cx="56.5" cy="52" rx="7.5" ry="2.5" fill="#7ec25f" stroke="#b5a489" stroke-width="1.5"/>
      <path d="M17 53 H31 L29.5 60.5 C28.5 62.5, 19.5 62.5, 18.5 60.5 Z" fill="#fffdf6" stroke="#b5a489" stroke-width="1.8"/>
      <ellipse cx="24" cy="53" rx="7" ry="2.3" fill="#7ec25f" stroke="#b5a489" stroke-width="1.5"/>
    </svg>`
  },
  {
    levelId: 5,
    id: 'takoyaki',
    name: '金黄章鱼烧',
    subtitle: '外酥里嫩，夜市人气王',
    blurb: '霓虹夜市必排长队的灵魂小吃，刷满照烧酱撒上翠绿海苔。',
    svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r="36" fill="#fff0df" stroke="#e0894a" stroke-width="2.5"/>
      <path d="M10 47 L22 61 H58 L70 47 L61 42 H19 Z" fill="#d9a15b" stroke="#8f5c23" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="29" cy="40" r="11" fill="#e69b3a" stroke="#9e5a14" stroke-width="2"/>
      <circle cx="51" cy="40" r="11" fill="#e69b3a" stroke="#9e5a14" stroke-width="2"/>
      <circle cx="40" cy="34" r="11.5" fill="#f0a843" stroke="#9e5a14" stroke-width="2"/>
      <path d="M21 37 C25 32, 33 32, 37 37 C33 39, 25 39, 21 37 Z" fill="#6b3019"/>
      <path d="M43 37 C47 32, 55 32, 59 37 C55 39, 47 39, 43 37 Z" fill="#6b3019"/>
      <path d="M31 31 C36 25, 44 25, 49 31 C45 34, 35 34, 31 31 Z" fill="#6b3019"/>
      <path d="M23 36 Q29 33 35 36 M45 36 Q51 33 57 36 M33 30 Q40 27 47 30" stroke="#fff4cc" stroke-width="2" fill="none" stroke-linecap="round"/>
      <g fill="#4ca64c">
        <circle cx="38" cy="28" r="1.4"/>
        <circle cx="42" cy="29" r="1.4"/>
        <circle cx="28" cy="34" r="1.3"/>
        <circle cx="52" cy="34" r="1.3"/>
      </g>
      <line x1="56" y1="24" x2="67" y2="14" stroke="#b07d4f" stroke-width="3" stroke-linecap="round"/>
    </svg>`
  },
  {
    levelId: 6,
    id: 'buddha_soup',
    name: '金汤佛跳墙',
    subtitle: '文火慢煨，坛启荤香',
    blurb: '汇集山珍海味于一坛，金汤浓郁醇厚，是宴席上的镇场硬菜。',
    svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r="36" fill="#fef4dc" stroke="#d9a13b" stroke-width="2.5"/>
      <path d="M32 16 C30 11, 34 8, 33 5" stroke="#e0a943" stroke-width="2.4" stroke-linecap="round" fill="none"/>
      <path d="M44 15 C42 10, 46 7, 45 4" stroke="#e0a943" stroke-width="2.4" stroke-linecap="round" fill="none"/>
      <path d="M20 33 C14 44, 17 61, 29 65 H51 C63 61, 66 44, 60 33 Z" fill="#b84a2d" stroke="#732713" stroke-width="2.2"/>
      <path d="M20 46 Q40 54 60 46" stroke="#f2c14e" stroke-width="2.6" fill="none"/>
      <path d="M22 52 Q40 59 58 52" stroke="#f2c14e" stroke-width="1.6" fill="none" opacity="0.8"/>
      <ellipse cx="40" cy="33" rx="20" ry="8" fill="#d97236" stroke="#732713" stroke-width="2.2"/>
      <ellipse cx="40" cy="33" rx="16.5" ry="5.6" fill="#f7b731"/>
      <ellipse cx="34" cy="32" rx="5.5" ry="3" fill="#e67e22" stroke="#994b0c" stroke-width="1.3"/>
      <circle cx="47" cy="32" r="4" fill="#c25934" stroke="#7a3016" stroke-width="1.3"/>
      <circle cx="41" cy="35" r="3" fill="#6ab04c"/>
      <circle cx="40" cy="54" r="4.5" fill="#f5c542" stroke="#8a4c11" stroke-width="1.4"/>
    </svg>`
  },
  {
    levelId: 7,
    id: 'reunion_hotpot',
    name: '全家福团圆火锅',
    subtitle: '围炉欢聚，满堂红火',
    blurb: '鸳鸯浓汤滚沸翻涌，一家人围炉欢聚，迈入御膳高阶殿堂的里程碑！',
    svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r="36" fill="#fdeaea" stroke="#d94f3d" stroke-width="2.8"/>
      <circle cx="40" cy="40" r="31" fill="none" stroke="#f2b84b" stroke-width="1.5" stroke-dasharray="4 3"/>
      <path d="M12 42 C8 42, 8 50, 15 50" stroke="#d99426" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      <path d="M68 42 C72 42, 72 50, 65 50" stroke="#d99426" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      <path d="M15 39 H65 L61 57 C59 63, 50 66, 40 66 C30 66, 21 63, 19 57 Z" fill="#d98c2b" stroke="#8c4e0e" stroke-width="2.2"/>
      <ellipse cx="40" cy="39" rx="25" ry="11" fill="#f5c542" stroke="#8c4e0e" stroke-width="2.2"/>
      <path d="M18 39 A22 8.5 0 0 1 40 30.5 C43 35, 37 43, 40 47.5 A22 8.5 0 0 1 18 39 Z" fill="#e03e2d"/>
      <path d="M62 39 A22 8.5 0 0 0 40 30.5 C43 35, 37 43, 40 47.5 A22 8.5 0 0 0 62 39 Z" fill="#fff1cc"/>
      <path d="M24 38 C24 34, 30 33, 33 36 C30 39, 26 40, 24 38 Z" fill="#ff7849"/>
      <circle cx="31" cy="42" r="3" fill="#ff9e44"/>
      <circle cx="49" cy="36" r="3.4" fill="#5cb85c"/>
      <circle cx="53" cy="41" r="3.2" fill="#c8553d"/>
      <circle cx="45" cy="42" r="2.6" fill="#fffdf6" stroke="#c9b492" stroke-width="1"/>
      <path d="M31 23 L35 16 L40 21 L45 16 L49 23 Z" fill="#f5b82e" stroke="#b57612" stroke-width="1.6" stroke-linejoin="round"/>
    </svg>`
  },
  {
    levelId: 8,
    id: 'peking_duck',
    name: '脆皮烤鸭',
    subtitle: '枣红油亮，片片酥香',
    blurb: '果木挂炉慢烤出琉璃脆皮，配荷叶饼与葱丝甜面酱，御膳头牌。',
    svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r="36" fill="#fff2e2" stroke="#d4843e" stroke-width="2.6"/>
      <ellipse cx="40" cy="54" rx="28" ry="12" fill="#f7f2e8" stroke="#c4b299" stroke-width="2"/>
      <ellipse cx="40" cy="54" rx="23" ry="9" fill="#efe6d6"/>
      <path d="M18 48 C18 31, 31 23, 47 25 C58 27, 64 36, 61 46 C58 54, 46 58, 34 57 C24 56, 18 53, 18 48 Z" fill="#b84a1b" stroke="#752809" stroke-width="2.2"/>
      <path d="M23 44 C25 33, 35 28, 47 30 C54 31, 58 37, 56 44 C52 49, 41 51, 32 50 C26 49, 23 47, 23 44 Z" fill="#d45e24"/>
      <path d="M29 35 C35 31, 44 31, 49 34" stroke="#ffb87a" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.7"/>
      <path d="M56 38 L66 33 C68 32, 70 35, 68 37 L58 43 Z" fill="#f2dfc4" stroke="#b59469" stroke-width="1.6"/>
      <circle cx="67" cy="34.5" r="2.2" fill="#fffdf6" stroke="#b59469" stroke-width="1.2"/>
      <path d="M21 55 Q27 51 33 55 M46 56 Q52 52 58 55" stroke="#529e44" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <circle cx="24" cy="24" r="2.5" fill="#f2b84b" opacity="0.75"/>
      <circle cx="58" cy="22" r="2" fill="#f2b84b" opacity="0.7"/>
    </svg>`
  },
  {
    levelId: 9,
    id: 'imperial_lobster',
    name: '锦绣大龙虾',
    subtitle: '红甲鎏金，海味至尊',
    blurb: '通体赤红如霞，蒜蓉金丝铺面，蓬莱仙宴上最耀眼的压轴海珍。',
    svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r="36" fill="#fef0ec" stroke="#d9543e" stroke-width="2.6"/>
      <ellipse cx="40" cy="48" rx="28" ry="17" fill="#e6f2e8" stroke="#85b592" stroke-width="2"/>
      <path d="M30 26 C22 18, 14 16, 11 19" stroke="#c93828" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M50 26 C58 18, 66 16, 69 19" stroke="#c93828" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M27 33 C17 29, 13 21, 18 17 C22 14, 27 18, 25 24 C29 22, 31 28, 27 33 Z" fill="#e04331" stroke="#8f1f14" stroke-width="1.8"/>
      <path d="M53 33 C63 29, 67 21, 62 17 C58 14, 53 18, 55 24 C51 22, 49 28, 53 33 Z" fill="#e04331" stroke="#8f1f14" stroke-width="1.8"/>
      <ellipse cx="40" cy="36" rx="13" ry="12" fill="#e64532" stroke="#8f1f14" stroke-width="2"/>
      <ellipse cx="40" cy="47" rx="11" ry="7" fill="#d93a27" stroke="#8f1f14" stroke-width="1.8"/>
      <ellipse cx="40" cy="54" rx="9" ry="5.5" fill="#e64532" stroke="#8f1f14" stroke-width="1.8"/>
      <path d="M31 59 L40 67 L49 59 L44 57 L40 60 L36 57 Z" fill="#c93120" stroke="#8f1f14" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="35" cy="29" r="2" fill="#261c19"/>
      <circle cx="45" cy="29" r="2" fill="#261c19"/>
      <path d="M34 36 Q40 33 46 36 M33 46 Q40 43 47 46" stroke="#ffad8f" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <circle cx="22" cy="53" r="5" fill="#ffd43b" stroke="#c99a00" stroke-width="1.4"/>
      <path d="M56 54 Q61 48 64 53 Q60 58 56 54 Z" fill="#52a852"/>
    </svg>`
  },
  {
    levelId: 10,
    id: 'imperial_banquet',
    name: '满汉全席金樽',
    subtitle: '十关登顶，传世之巅',
    blurb: '通关全部十关的至高传说！金樽玉露聚齐山海百味，堪称家族棋牌食神。',
    svg: `<svg viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r="36" fill="#fff7df" stroke="#d4961e" stroke-width="3"/>
      <circle cx="40" cy="40" r="31.5" fill="none" stroke="#e8b84b" stroke-width="1.6" stroke-dasharray="5 3"/>
      <path d="M18 39 C11 38, 10 49, 19 49" stroke="#c98512" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      <path d="M62 39 C69 38, 70 49, 61 49" stroke="#c98512" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      <path d="M27 59 L24 67 H31 L33 59 Z M53 59 L56 67 H49 L47 59 Z M37 60 L36 68 H44 L43 60 Z" fill="#b8760e" stroke="#784a05" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M19 36 H61 L57 54 C55 60, 48 62, 40 62 C32 62, 25 60, 23 54 Z" fill="url(#g-imperial-gold)" stroke="#855108" stroke-width="2.2"/>
      <defs>
        <linearGradient id="g-imperial-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ffe07d"/>
          <stop offset="50%" stop-color="#f2b22e"/>
          <stop offset="100%" stop-color="#c97e10"/>
        </linearGradient>
      </defs>
      <ellipse cx="40" cy="36" rx="21" ry="8" fill="#ffe694" stroke="#855108" stroke-width="2.2"/>
      <path d="M24 35 C27 25, 33 22, 40 22 C47 22, 53 25, 56 35 Z" fill="#d93829" stroke="#851c12" stroke-width="2"/>
      <path d="M28 47 Q40 53 52 47" stroke="#fff0b3" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <circle cx="40" cy="51" r="4.2" fill="#d93829" stroke="#fff0b3" stroke-width="1.6"/>
      <path d="M31 20 L35 12 L40 17 L45 12 L49 20 Z" fill="#ffd23f" stroke="#996108" stroke-width="1.7" stroke-linejoin="round"/>
      <circle cx="40" cy="11" r="2.2" fill="#e03e2d"/>
      <g fill="#f5b82e">
        <circle cx="17" cy="24" r="2.3"/>
        <circle cx="63" cy="24" r="2.3"/>
        <circle cx="40" cy="7" r="1.8"/>
      </g>
    </svg>`
  }
];

export const DISH_MAP = Object.fromEntries(DISHES.map((d) => [d.levelId, d]));

export const THEMES = [
  {
    id: 'matcha',
    name: '春日抹茶绿',
    desc: '清新自然，默认桌面',
    unlockCleared: 0,
    swatches: ['#eef6dc', '#c3dfa1', '#7d4e27']
  },
  {
    id: 'warmwood',
    name: '暖木午后茶',
    desc: '通关 2 关解锁',
    unlockCleared: 2,
    swatches: ['#fbf0de', '#e5c69d', '#7a4522']
  },
  {
    id: 'nighttea',
    name: '星夜茶馆灯',
    desc: '护眼暖暗夜 · 通关 4 关解锁',
    unlockCleared: 4,
    swatches: ['#25303b', '#1b242d', '#d69948']
  },
  {
    id: 'festive',
    name: '喜庆团圆红',
    desc: '通关 7 关解锁',
    unlockCleared: 7,
    swatches: ['#fde8e4', '#f2b8ad', '#a82924']
  },
  {
    id: 'imperial',
    name: '紫禁御膳金',
    desc: '全 10 关通关传奇皮肤',
    unlockCleared: 10,
    swatches: ['#fdf6e2', '#e8cf8e', '#996414']
  }
];

export function getChefTitle(clearedCount, totalStars) {
  if (clearedCount >= 10 && totalStars >= 25) return '👑 传世中华食神';
  if (clearedCount >= 10) return '👑 满汉全席掌门';
  if (clearedCount >= 9) return '✨ 食神候补';
  if (clearedCount >= 7) return '🏅 御膳大师';
  if (clearedCount >= 5) return '🔥 烟火名厨';
  if (clearedCount >= 3) return '🍵 寻味食客';
  if (clearedCount >= 1) return '🏮 茶坊掌柜';
  return '🌱 见习小厨';
}
