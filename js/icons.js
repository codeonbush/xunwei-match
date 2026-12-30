// 15 bespoke high-contrast, unmistakable food & tea SVG icons
// Each icon has a unique silhouette and primary color for instant recognition on mobile screens.

export const TILE_TYPES = [
  {
    id: 'tangerine',
    name: '蜜橘',
    accent: '#ff8a24',
    svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="36" r="20" fill="#ff8c24"/>
      <circle cx="32" cy="36" r="18" fill="url(#g-tang)" opacity="0.9"/>
      <defs>
        <radialGradient id="g-tang" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#ffc15e"/>
          <stop offset="65%" stop-color="#ff851b"/>
          <stop offset="100%" stop-color="#d95c00"/>
        </radialGradient>
      </defs>
      <ellipse cx="25" cy="28" rx="5.5" ry="3.5" transform="rotate(-25 25 28)" fill="#fff4d6" opacity="0.65"/>
      <circle cx="39" cy="44" r="1.4" fill="#d95c00" opacity="0.45"/>
      <circle cx="44" cy="37" r="1.2" fill="#d95c00" opacity="0.45"/>
      <circle cx="35" cy="48" r="1.2" fill="#d95c00" opacity="0.45"/>
      <path d="M32 17 C33 10, 44 8, 49 12 C45 18, 37 19, 32 17 Z" fill="#4aa842"/>
      <path d="M33 16 C37 14, 42 13, 46 12" stroke="#2f7a29" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      <path d="M32 18 L30 11" stroke="#7a4a1e" stroke-width="3" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'strawberry',
    name: '草莓',
    accent: '#e63946',
    svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 56 C20 56, 12 40, 14 27 C16 18, 24 16, 32 18 C40 16, 48 18, 50 27 C52 40, 44 56, 32 56 Z" fill="#e63244"/>
      <path d="M22 25 C19 29, 19 36, 22 41" stroke="#ff8590" stroke-width="3.5" stroke-linecap="round" fill="none" opacity="0.55"/>
      <g fill="#ffe17d">
        <ellipse cx="25" cy="30" rx="1.6" ry="2.4" transform="rotate(-12 25 30)"/>
        <ellipse cx="34" cy="29" rx="1.6" ry="2.4"/>
        <ellipse cx="42" cy="32" rx="1.6" ry="2.4" transform="rotate(14 42 32)"/>
        <ellipse cx="28" cy="39" rx="1.6" ry="2.4" transform="rotate(-8 28 39)"/>
        <ellipse cx="38" cy="40" rx="1.6" ry="2.4" transform="rotate(10 38 40)"/>
        <ellipse cx="32" cy="47" rx="1.5" ry="2.2"/>
      </g>
      <path d="M32 19 L21 15 L25 22 L17 22 L26 25 L32 21 L38 25 L47 22 L39 22 L43 15 Z" fill="#43a047"/>
      <path d="M32 18 L32 10" stroke="#2e7d32" stroke-width="3" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'matcha',
    name: '抹茶',
    accent: '#4a8f4d',
    svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M24 14 C22 10, 26 8, 25 5" stroke="#a6c49f" stroke-width="2.4" stroke-linecap="round" fill="none"/>
      <path d="M33 13 C31 9, 35 7, 34 4" stroke="#a6c49f" stroke-width="2.4" stroke-linecap="round" fill="none"/>
      <path d="M41 15 C39 11, 43 9, 42 6" stroke="#a6c49f" stroke-width="2.4" stroke-linecap="round" fill="none"/>
      <path d="M12 24 H52 L48 45 C46.5 52, 40 55, 32 55 C24 55, 17.5 52, 16 45 Z" fill="#e8dcc8" stroke="#b09b7c" stroke-width="2"/>
      <ellipse cx="32" cy="24" rx="20" ry="6.5" fill="#d9cab0" stroke="#b09b7c" stroke-width="2"/>
      <ellipse cx="32" cy="24.5" rx="16.5" ry="4.6" fill="#5da64b"/>
      <ellipse cx="29" cy="24" rx="7" ry="1.8" fill="#8fd175" opacity="0.8"/>
      <path d="M22 36 Q32 41 42 36" stroke="#7d9d6b" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <rect x="23" y="54" width="18" height="3.5" rx="1.5" fill="#b09b7c"/>
    </svg>`
  },
  {
    id: 'dumpling',
    name: '饺子',
    accent: '#d9a452',
    svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M10 42 C10 24, 21 15, 32 15 C43 15, 54 24, 54 42 C54 49, 45 52, 32 52 C19 52, 10 49, 10 42 Z" fill="#f7e3bd" stroke="#cfa15d" stroke-width="2.2"/>
      <path d="M14 41 C16 28, 23 22, 32 22 C41 22, 48 28, 50 41 C45 45, 39 47, 32 47 C25 47, 19 45, 14 41 Z" fill="#fff5df"/>
      <path d="M18 24 C21 20, 24 23, 26 20 C29 17, 32 21, 35 19 C38 17, 41 21, 44 20 C47 21, 48 25, 49 28" stroke="#cfa15d" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M25 22 L27 29 M32 20 L32 28 M39 22 L37 29" stroke="#d9b273" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="26" cy="36" rx="5" ry="3" fill="#ffffff" opacity="0.65"/>
    </svg>`
  },
  {
    id: 'watermelon',
    name: '西瓜',
    accent: '#2f9e44',
    svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M8 22 C10 44, 20 55, 32 55 C44 55, 54 44, 56 22 Z" fill="#2b8a3e"/>
      <path d="M11 22 C13 41, 21.5 51, 32 51 C42.5 51, 51 41, 53 22 Z" fill="#e9f5db"/>
      <path d="M14 22 C16 38.5, 23 47.5, 32 47.5 C41 47.5, 48 38.5, 50 22 Z" fill="#f03e4d"/>
      <g fill="#2b2626">
        <ellipse cx="24" cy="31" rx="1.8" ry="3" transform="rotate(-15 24 31)"/>
        <ellipse cx="32" cy="29" rx="1.8" ry="3"/>
        <ellipse cx="40" cy="31" rx="1.8" ry="3" transform="rotate(15 40 31)"/>
        <ellipse cx="28" cy="40" rx="1.7" ry="2.7" transform="rotate(-8 28 40)"/>
        <ellipse cx="36" cy="40" rx="1.7" ry="2.7" transform="rotate(8 36 40)"/>
      </g>
      <path d="M16 24 H48" stroke="#ff7582" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
    </svg>`
  },
  {
    id: 'blueberry',
    name: '蓝莓',
    accent: '#3b5bdb',
    svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M26 17 C20 12, 13 13, 12 19 C17 21, 22 20, 26 17 Z" fill="#51a34b"/>
      <path d="M37 16 C43 10, 50 11, 52 17 C47 20, 41 19, 37 16 Z" fill="#3f8f3a"/>
      <circle cx="24" cy="38" r="14" fill="#364fc7"/>
      <circle cx="41" cy="37" r="14" fill="#4263eb"/>
      <circle cx="32" cy="28" r="13.5" fill="#4c6ef5"/>
      <circle cx="27" cy="23" r="4" fill="#91a7ff" opacity="0.6"/>
      <circle cx="19" cy="34" r="3.5" fill="#748ffc" opacity="0.55"/>
      <circle cx="38" cy="33" r="3.5" fill="#91a7ff" opacity="0.55"/>
      <path d="M30 16 L32 19 L34 16 L35 19 L32 21 L29 19 Z" fill="#1e2d7d"/>
      <path d="M44 43 L46 46 L48 43 L47 47 L43 46 Z" fill="#1e2d7d"/>
    </svg>`
  },
  {
    id: 'lemon',
    name: '柠檬',
    accent: '#f5b800',
    svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <g transform="rotate(-22 32 34)">
        <path d="M10 34 C10 21, 22 17, 32 17 C42 17, 54 21, 54 34 C54 47, 42 51, 32 51 C22 51, 10 47, 10 34 Z" fill="#ffd43b"/>
        <circle cx="10" cy="34" r="4" fill="#f5b800"/>
        <circle cx="54" cy="34" r="4" fill="#f5b800"/>
        <ellipse cx="32" cy="34" rx="19" ry="14" fill="#ffe066"/>
        <path d="M22 25 C28 22, 37 22, 42 26" stroke="#fff9db" stroke-width="3.5" stroke-linecap="round" fill="none" opacity="0.85"/>
      </g>
      <path d="M39 16 C43 10, 52 10, 55 15 C50 20, 43 20, 39 16 Z" fill="#4aa842"/>
    </svg>`
  },
  {
    id: 'peach',
    name: '水蜜桃',
    accent: '#ff7aa2',
    svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 55 C20 50, 11 39, 13 27 C15 17, 25 14, 32 20 C39 14, 49 17, 51 27 C53 39, 44 50, 32 55 Z" fill="#ff8fab"/>
      <path d="M32 55 C20 50, 11 39, 13 27 C15 17, 25 14, 32 20 C35 28, 34 42, 32 55 Z" fill="#ffb3c6"/>
      <path d="M32 20 C35 27, 36 37, 32 48" stroke="#fb6f92" stroke-width="2" fill="none" stroke-linecap="round"/>
      <ellipse cx="22" cy="27" rx="4.5" ry="3" transform="rotate(-30 22 27)" fill="#fff0f3" opacity="0.75"/>
      <path d="M32 19 C34 11, 44 9, 49 13 C45 19, 37 20, 32 19 Z" fill="#52b788"/>
      <path d="M32 19 C28 12, 20 11, 17 15 C21 19, 27 20, 32 19 Z" fill="#40916c"/>
    </svg>`
  },
  {
    id: 'grape',
    name: '葡萄',
    accent: '#7950f2',
    svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 16 L32 8 M32 12 C37 9, 44 10, 46 14" stroke="#6b4226" stroke-width="2.8" fill="none" stroke-linecap="round"/>
      <path d="M21 16 C17 11, 22 8, 28 11 C27 15, 24 17, 21 16 Z" fill="#4aa842"/>
      <g>
        <circle cx="23" cy="24" r="7" fill="#7048e8"/>
        <circle cx="32" cy="23" r="7" fill="#7950f2"/>
        <circle cx="41" cy="24" r="7" fill="#6741d9"/>
        <circle cx="20" cy="33" r="7" fill="#6741d9"/>
        <circle cx="29" cy="33" r="7" fill="#845ef7"/>
        <circle cx="38" cy="33" r="7" fill="#7048e8"/>
        <circle cx="44" cy="33" r="6.5" fill="#5f3dc4"/>
        <circle cx="25" cy="42" r="7" fill="#7048e8"/>
        <circle cx="35" cy="42" r="7" fill="#7950f2"/>
        <circle cx="30" cy="50" r="7" fill="#6741d9"/>
      </g>
      <g fill="#d0bfff" opacity="0.65">
        <circle cx="21" cy="21" r="2"/>
        <circle cx="30" cy="20" r="2"/>
        <circle cx="39" cy="21" r="2"/>
        <circle cx="27" cy="30" r="2"/>
        <circle cx="33" cy="39" r="2"/>
        <circle cx="28" cy="47" r="2"/>
      </g>
    </svg>`
  },
  {
    id: 'croissant',
    name: '牛角包',
    accent: '#c97a2b',
    svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M10 42 C8 30, 18 16, 32 16 C46 16, 56 30, 54 42 C52 48, 45 48, 42 42 C39 37, 36 36, 32 36 C28 36, 25 37, 22 42 C19 48, 12 48, 10 42 Z" fill="#d9822b" stroke="#9e5413" stroke-width="2"/>
      <path d="M22 20 C24 27, 25 33, 24 38" stroke="#9e5413" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M42 20 C40 27, 39 33, 40 38" stroke="#9e5413" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M14 31 C17 34, 19 37, 19 41" stroke="#9e5413" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M50 31 C47 34, 45 37, 45 41" stroke="#9e5413" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M26 22 C30 20, 35 20, 38 22" stroke="#ffd8a8" stroke-width="3.2" fill="none" stroke-linecap="round" opacity="0.75"/>
      <path d="M16 26 C18 24, 20 23, 21 24" stroke="#ffd8a8" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.65"/>
    </svg>`
  },
  {
    id: 'boba',
    name: '奶茶',
    accent: '#b07d4f',
    svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <rect x="33" y="6" width="6" height="20" rx="2" transform="rotate(10 36 16)" fill="#ff6b6b"/>
      <path d="M17 22 H47 L43 54 C42.5 56, 40.5 57, 38 57 H26 C23.5 57, 21.5 56, 21 54 Z" fill="#e6be94" stroke="#8f6038" stroke-width="2"/>
      <path d="M19 29 H45 L42.5 53 C42 54.5, 40.5 55.5, 38 55.5 H26 C23.5 55.5, 22 54.5, 21.5 53 Z" fill="#d49e6a"/>
      <rect x="14" y="19" width="36" height="5.5" rx="2.7" fill="#fff5eb" stroke="#8f6038" stroke-width="2"/>
      <path d="M20 29 Q26 33 32 29 Q38 33 44 29" fill="#fff5eb" opacity="0.8"/>
      <g fill="#362216">
        <circle cx="25" cy="49" r="3"/>
        <circle cx="32" cy="51" r="3"/>
        <circle cx="39" cy="49" r="3"/>
        <circle cx="28.5" cy="43" r="2.8"/>
        <circle cx="36" cy="43.5" r="2.8"/>
      </g>
    </svg>`
  },
  {
    id: 'sushi',
    name: '寿司',
    accent: '#ff6b4a',
    svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <rect x="12" y="31" width="40" height="20" rx="9" fill="#ffffff" stroke="#d5cfc2" stroke-width="2"/>
      <path d="M9 32 C9 20, 19 16, 32 16 C45 16, 55 20, 55 32 C55 37, 48 39, 32 39 C16 39, 9 37, 9 32 Z" fill="#ff7452"/>
      <path d="M16 21 L24 37 M26 17 L34 38 M37 17 L44 37 M47 21 L51 33" stroke="#ffd2c2" stroke-width="2.4" stroke-linecap="round" opacity="0.85"/>
      <rect x="26" y="16" width="12" height="36" rx="2" fill="#23312d"/>
      <rect x="28" y="18" width="2.5" height="31" rx="1" fill="#3a4f49" opacity="0.7"/>
    </svg>`
  },
  {
    id: 'corn',
    name: '甜玉米',
    accent: '#f0b400',
    svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="29" rx="12" ry="20" fill="#fcc419" stroke="#d99400" stroke-width="1.8"/>
      <g stroke="#e09f00" stroke-width="1.4" opacity="0.75">
        <line x1="25" y1="13" x2="25" y2="44"/>
        <line x1="32" y1="10" x2="32" y2="46"/>
        <line x1="39" y1="13" x2="39" y2="44"/>
        <line x1="21" y1="19" x2="43" y2="19"/>
        <line x1="20" y1="26" x2="44" y2="26"/>
        <line x1="21" y1="33" x2="43" y2="33"/>
        <line x1="23" y1="40" x2="41" y2="40"/>
      </g>
      <path d="M14 28 C14 44, 22 55, 32 56 C27 47, 25 38, 22 31 Z" fill="#51a34b"/>
      <path d="M50 28 C50 44, 42 55, 32 56 C37 47, 39 38, 42 31 Z" fill="#3f8f3a"/>
      <path d="M22 41 C26 52, 32 56, 32 56 C32 56, 38 52, 42 41 C37 47, 27 47, 22 41 Z" fill="#69bd5c"/>
    </svg>`
  },
  {
    id: 'mushroom',
    name: '小香菇',
    accent: '#c25934',
    svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M23 36 H41 L43 51 C43.5 54.5, 40.5 56, 32 56 C23.5 56, 20.5 54.5, 21 51 Z" fill="#f5e6cf" stroke="#c9b191" stroke-width="2"/>
      <path d="M10 37 C10 19, 20 11, 32 11 C44 11, 54 19, 54 37 C54 41, 45 42, 32 42 C19 42, 10 41, 10 37 Z" fill="#c8553d"/>
      <ellipse cx="32" cy="39" rx="18" ry="3.5" fill="#e6cfa8"/>
      <circle cx="23" cy="24" r="4.5" fill="#fff3e0"/>
      <circle cx="38" cy="20" r="3.5" fill="#fff3e0"/>
      <circle cx="44" cy="30" r="4" fill="#fff3e0"/>
      <circle cx="17" cy="33" r="2.6" fill="#fff3e0"/>
      <circle cx="32" cy="29" r="3" fill="#fff3e0"/>
    </svg>`
  },
  {
    id: 'dango',
    name: '三色团子',
    accent: '#e66c8c',
    svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <line x1="12" y1="52" x2="52" y2="12" stroke="#b07d4f" stroke-width="4" stroke-linecap="round"/>
      <circle cx="22" cy="42" r="10.5" fill="#74c67a" stroke="#489950" stroke-width="1.8"/>
      <circle cx="32" cy="32" r="10.5" fill="#fff8eb" stroke="#d9cbb3" stroke-width="1.8"/>
      <circle cx="42" cy="22" r="10.5" fill="#ff9eb5" stroke="#e06786" stroke-width="1.8"/>
      <circle cx="19" cy="39" r="2.8" fill="#c7f0c9" opacity="0.8"/>
      <circle cx="29" cy="29" r="2.8" fill="#ffffff" opacity="0.9"/>
      <circle cx="39" cy="19" r="2.8" fill="#ffd9e3" opacity="0.85"/>
    </svg>`
  }
];

export const TILE_TYPE_MAP = Object.fromEntries(TILE_TYPES.map((t) => [t.id, t]));
