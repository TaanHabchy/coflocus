// Built-in background library. A room stores a pick as `theme:<id>` in `background_url`
// (older rooms may hold `gradient:<id>`, which resolves the same way).

export type ThemeCategory = 'gradients' | 'abstract' | 'scenic' | 'nature' | 'urban' | 'interior' | 'animated'

export const CATEGORIES: { id: ThemeCategory; label: string }[] = [
  { id: 'gradients', label: 'Gradients & Colors' },
  { id: 'abstract', label: 'Abstract' },
  { id: 'scenic', label: 'Scenic' },
  { id: 'nature', label: 'Nature' },
  { id: 'urban', label: 'Urban' },
  { id: 'interior', label: 'Interior' },
  { id: 'animated', label: 'Animated' },
]

export interface Blob {
  color: string
  /** Position of the blob centre, % of the container. */
  x: number
  y: number
  /** Diameter, % of the container width. */
  size: number
  /** Drift distance, % of the blob's own size. */
  dx: number
  dy: number
  /** Seconds per loop. */
  dur: number
}

export interface AnimatedScene {
  base: string
  blend: 'screen' | 'normal'
  blobs: Blob[]
  stars?: boolean
}

export type Theme =
  | { id: string; label: string; category: ThemeCategory; kind: 'gradient'; css: string }
  | { id: string; label: string; category: ThemeCategory; kind: 'image'; photo: string }
  | { id: string; label: string; category: ThemeCategory; kind: 'animated'; scene: AnimatedScene }

const gradient = (id: string, label: string, css: string): Theme => ({ id, label, category: 'gradients', kind: 'gradient', css })
const photo = (category: ThemeCategory) => (id: string, label: string, photo: string): Theme => ({ id, label, category, kind: 'image', photo })
const animated = (id: string, label: string, scene: AnimatedScene): Theme => ({ id, label, category: 'animated', kind: 'animated', scene })

const abstract = photo('abstract')
const scenic = photo('scenic')
const nature = photo('nature')
const urban = photo('urban')
const interior = photo('interior')

export const THEMES: Theme[] = [
  // Gradients & Colors
  gradient('dusk', 'Dusk', 'radial-gradient(at 15% 20%, #ff9a8b 0, transparent 55%), radial-gradient(at 85% 10%, #8f6ed5 0, transparent 50%), radial-gradient(at 70% 85%, #f7b267 0, transparent 55%), radial-gradient(at 10% 90%, #4b2c5e 0, transparent 60%), #2a1b3d'),
  gradient('thermal', 'Thermal', 'radial-gradient(at 0% 30%, #4c1d95 0, transparent 55%), radial-gradient(at 35% 45%, #7c3aed 0, transparent 45%), radial-gradient(at 80% 75%, #fb923c 0, transparent 50%), radial-gradient(at 100% 100%, #fed7aa 0, transparent 45%), #1e1b4b'),
  gradient('cotton', 'Cotton', 'radial-gradient(at 20% 30%, #bfdbfe 0, transparent 50%), radial-gradient(at 60% 20%, #fbcfe8 0, transparent 45%), radial-gradient(at 80% 70%, #c7d2fe 0, transparent 50%), radial-gradient(at 30% 85%, #f5d0fe 0, transparent 45%), #eef2ff'),
  gradient('autumn', 'Autumn', 'radial-gradient(at 15% 20%, #f97316 0, transparent 50%), radial-gradient(at 70% 75%, #7c2d12 0, transparent 40%), radial-gradient(at 85% 15%, #fdba74 0, transparent 45%), radial-gradient(at 10% 90%, #a7f3d0 0, transparent 50%), #fde7cf'),
  gradient('forest', 'Forest', 'radial-gradient(at 20% 15%, #5f8d4e 0, transparent 55%), radial-gradient(at 85% 30%, #a4be7b 0, transparent 45%), radial-gradient(at 50% 95%, #1f3b2c 0, transparent 60%), #14261c'),
  gradient('ocean', 'Ocean', 'radial-gradient(at 10% 10%, #48cae4 0, transparent 50%), radial-gradient(at 90% 20%, #0077b6 0, transparent 55%), radial-gradient(at 40% 90%, #90e0ef 0, transparent 45%), #03224c'),
  gradient('peach', 'Peach', 'radial-gradient(at 20% 20%, #ffd6a5 0, transparent 55%), radial-gradient(at 80% 15%, #ffadad 0, transparent 50%), radial-gradient(at 60% 90%, #fdffb6 0, transparent 50%), #ffc8a2'),
  gradient('aurora', 'Aurora', 'radial-gradient(at 20% 80%, #22d3ee 0, transparent 45%), radial-gradient(at 60% 30%, #34d399 0, transparent 45%), radial-gradient(at 90% 70%, #a855f7 0, transparent 50%), #07111f'),
  gradient('mint', 'Mint', 'radial-gradient(at 20% 25%, #a7f3d0 0, transparent 55%), radial-gradient(at 80% 20%, #99f6e4 0, transparent 45%), radial-gradient(at 60% 90%, #d9f99d 0, transparent 50%), #ccfbf1'),
  gradient('ember', 'Ember', 'radial-gradient(at 50% 110%, #f97316 0, transparent 50%), radial-gradient(at 15% 80%, #dc2626 0, transparent 45%), radial-gradient(at 85% 70%, #b45309 0, transparent 45%), #1c0a0a'),
  gradient('sand', 'Sand', 'radial-gradient(at 25% 25%, #e9d8c4 0, transparent 55%), radial-gradient(at 80% 70%, #c8a27a 0, transparent 55%), radial-gradient(at 15% 90%, #a47e5b 0, transparent 50%), #d8c3a5'),
  gradient('midnight', 'Midnight', 'radial-gradient(at 80% 10%, #3a2e6b 0, transparent 50%), radial-gradient(at 10% 70%, #1b2a4e 0, transparent 55%), radial-gradient(at 60% 90%, #42275a 0, transparent 45%), #0b0d1a'),
  gradient('blossom', 'Blossom', 'radial-gradient(at 15% 30%, #fbcfe8 0, transparent 55%), radial-gradient(at 85% 20%, #f9a8d4 0, transparent 45%), radial-gradient(at 55% 90%, #c4b5fd 0, transparent 55%), #f5d0e6'),
  gradient('lilac', 'Lilac', 'radial-gradient(at 20% 20%, #ddd6fe 0, transparent 50%), radial-gradient(at 80% 80%, #a78bfa 0, transparent 50%), radial-gradient(at 85% 15%, #f0abfc 0, transparent 40%), #c4b5fd'),
  gradient('charcoal', 'Charcoal', '#1f1f24'),
  gradient('ink', 'Ink', '#0f172a'),
  gradient('fog', 'Fog', '#cfd4da'),
  gradient('cream', 'Cream', '#f3ead8'),
  gradient('sage', 'Sage', '#9caf88'),
  gradient('clay', 'Clay', '#c2876a'),

  // Abstract
  abstract('marble-swirl', 'Marble Swirl', '1557672172-298e090bd0f1'),
  abstract('pastel-haze', 'Pastel Haze', '1579546929518-9e396f3cc809'),
  abstract('prism-blur', 'Prism Blur', '1550859492-d5da9d8e45f3'),
  abstract('wave-fold', 'Wave Fold', '1618005182384-a83a8bd57fbe'),
  abstract('ink-cloud', 'Ink Cloud', '1541701494587-cb58502866ab'),
  abstract('blue-marble', 'Blue Marble', '1553356084-58ef4a67b2a7'),
  abstract('holo-drift', 'Holo Drift', '1604076913837-52ab5629fba9'),
  abstract('ember-night', 'Ember Night', '1614850523459-c2f4c699c52e'),
  abstract('nebula-thread', 'Nebula Thread', '1620641788421-7a1c342ea42e'),
  abstract('indigo-grain', 'Indigo Grain', '1635776062127-d379bfcba9f8'),
  abstract('violet-fade', 'Violet Fade', '1557682250-33bd709cbe85'),
  abstract('teal-fade', 'Teal Fade', '1557683316-973673baf926'),
  abstract('ribbon', 'Ribbon', '1618172193763-c511deb635ca'),
  abstract('spectrum', 'Spectrum', '1617791160505-6f00504e3519'),
  abstract('storm-ink', 'Storm Ink', '1574169208507-84376144848b'),
  abstract('deep-smoke', 'Deep Smoke', '1567095761054-7a02e69e5c43'),
  abstract('silk-lines', 'Silk Lines', '1558591710-4b4a1ae0f04d'),
  abstract('paper-fold', 'Paper Fold', '1636955816868-fcb881e57954'),

  // Scenic
  scenic('above-clouds', 'Above the Clouds', '1506905925346-21bda4d32df4'),
  scenic('starlit-peaks', 'Starlit Peaks', '1519681393784-d120267933ba'),
  scenic('emerald-lake', 'Emerald Lake', '1501785888041-af3ef285b470'),
  scenic('lone-tree-lake', 'Lone Tree Lake', '1494500764479-0c8f2919a3d8'),
  scenic('golden-shore', 'Golden Shore', '1507525428034-b723cf961d3e'),
  scenic('violet-coast', 'Violet Coast', '1475924156734-496f6cac6ec1'),
  scenic('northern-lights', 'Northern Lights', '1483347756197-71ef80e95f73'),
  scenic('milky-way', 'Milky Way', '1419242902214-272b3f66ee7a'),
  scenic('night-harbor', 'Night Harbor', '1534447677768-be436bb09401'),
  scenic('misty-ridges', 'Misty Ridges', '1500534314209-a25ddb2bd429'),
  scenic('alpine-valley', 'Alpine Valley', '1464822759023-fed622ff2c3b'),
  scenic('highland-dawn', 'Highland Dawn', '1470071459604-3b5ec3a7fe05'),
  scenic('granite-valley', 'Granite Valley', '1426604966848-d7adac402bff'),
  scenic('canyon-road', 'Canyon Road', '1500530855697-b586d89ba3ee'),
  scenic('tide-line', 'Tide Line', '1505142468610-359e7d316be0'),

  // Nature
  nature('sunlit-forest', 'Sunlit Forest', '1441974231531-c6227db76b6e'),
  nature('foggy-pines', 'Foggy Pines', '1418065460487-3e41a6c84dc5'),
  nature('forest-bridge', 'Forest Bridge', '1447752875215-b2761acb3c5d'),
  nature('forest-river', 'Forest River', '1473448912268-2022ce9509d8'),
  nature('pine-sunset', 'Pine Sunset', '1511497584788-876760111969'),
  nature('cloud-forest', 'Cloud Forest', '1482192596544-9eb780fc7f66'),
  nature('waterfall', 'Waterfall', '1433086966358-54859d0ed716'),
  nature('rolling-hills', 'Rolling Hills', '1501854140801-50d01698950b'),
  nature('fairy-glen', 'Fairy Glen', '1472214103451-9374bd1c798e'),
  nature('misty-hollow', 'Misty Hollow', '1469474968028-56623f02e42e'),
  nature('old-oak', 'Old Oak', '1502082553048-f009c37129b9'),
  nature('poppy-field', 'Poppy Field', '1465146344425-f00d5f5c8f07'),
  nature('golden-poppies', 'Golden Poppies', '1490750967868-88aa4486c946'),

  // Urban
  urban('neon-crossing', 'Neon Crossing', '1540959733332-eab4deabeeaf'),
  urban('neon-alley', 'Neon Alley', '1503899036084-c55cdd92da26'),
  urban('blue-hour', 'Blue Hour', '1519501025264-65ba15a82390'),
  urban('harbor-skyline', 'Harbor Skyline', '1514565131-fce0801e5785'),
  urban('paris-dusk', 'Paris Dusk', '1502602898657-3e91760cbb34'),
  urban('midtown-sunset', 'Midtown Sunset', '1480714378408-67cf0d13bc1b'),
  urban('empire-view', 'Empire View', '1534430480872-3498386e7856'),
  urban('lakefront', 'Lakefront', '1477959858617-67f85cf4f1df'),
  urban('river-city', 'River City', '1513635269975-59663e0ac1ad'),
  urban('times-square', 'Times Square', '1496442226666-8d4d0e62e6e9'),
  urban('avenue', 'Avenue', '1449824913935-59a10b8d2000'),
  urban('crosswalk', 'Crosswalk', '1517732306149-e8f829eb588a'),

  // Interior
  interior('old-library', 'Old Library', '1521587760476-6c12a4b040da'),
  interior('reading-room', 'Reading Room', '1507842217343-583bb7270b66'),
  interior('garden-cafe', 'Garden Café', '1554118811-1e0d58224f24'),
  interior('cafe-sign', 'Café Sign', '1501339847302-ac426a4a7cbb'),
  interior('yellow-chair', 'Yellow Chair', '1586023492125-27b2c045efd7'),
  interior('lounge', 'Lounge', '1524758631624-e2822e304c36'),
  interior('sunny-living', 'Sunny Living', '1493809842364-78817add7ffb'),
  interior('corner-flat', 'Corner Flat', '1522708323590-d24dbb6b0267'),
  interior('minimal-room', 'Minimal Room', '1513694203232-719a280e022f'),
  interior('hotel-suite', 'Hotel Suite', '1505693416388-ac5ce068fe85'),
  interior('studio-kitchen', 'Studio Kitchen', '1484154218962-a197022b5858'),
  interior('quiet-office', 'Quiet Office', '1497366216548-37526070297c'),

  // Animated
  animated('lava-lamp', 'Lava Lamp', {
    base: '#1a0b1f',
    blend: 'screen',
    blobs: [
      { color: '#ff4d6d', x: 25, y: 30, size: 75, dx: 30, dy: 25, dur: 22 },
      { color: '#ff9e00', x: 75, y: 70, size: 70, dx: -25, dy: -30, dur: 26 },
      { color: '#c9184a', x: 70, y: 20, size: 60, dx: -20, dy: 30, dur: 19 },
      { color: '#ff6b35', x: 20, y: 85, size: 55, dx: 25, dy: -20, dur: 24 },
    ],
  }),
  animated('aurora-flow', 'Aurora Flow', {
    base: '#06121f',
    blend: 'screen',
    stars: true,
    blobs: [
      { color: '#22d3ee', x: 20, y: 70, size: 70, dx: 30, dy: -15, dur: 24 },
      { color: '#34d399', x: 55, y: 35, size: 75, dx: -25, dy: 20, dur: 20 },
      { color: '#a855f7', x: 85, y: 65, size: 65, dx: -30, dy: -20, dur: 28 },
    ],
  }),
  animated('dreamy', 'Dreamy', {
    base: '#f5d0e6',
    blend: 'normal',
    blobs: [
      { color: '#c4b5fd', x: 20, y: 25, size: 80, dx: 25, dy: 20, dur: 26 },
      { color: '#93c5fd', x: 80, y: 30, size: 70, dx: -25, dy: 25, dur: 22 },
      { color: '#fbcfe8', x: 40, y: 85, size: 75, dx: 20, dy: -25, dur: 24 },
      { color: '#fde68a', x: 85, y: 85, size: 55, dx: -20, dy: -20, dur: 30 },
    ],
  }),
  animated('deep-sea', 'Deep Sea', {
    base: '#021631',
    blend: 'screen',
    blobs: [
      { color: '#0077b6', x: 25, y: 30, size: 80, dx: 25, dy: 20, dur: 28 },
      { color: '#48cae4', x: 75, y: 75, size: 60, dx: -30, dy: -20, dur: 22 },
      { color: '#023e8a', x: 80, y: 20, size: 70, dx: -20, dy: 25, dur: 25 },
    ],
  }),
  animated('sunset-glow', 'Sunset Glow', {
    base: '#2a1b3d',
    blend: 'screen',
    blobs: [
      { color: '#ff9a8b', x: 20, y: 25, size: 70, dx: 25, dy: 20, dur: 24 },
      { color: '#f7b267', x: 75, y: 80, size: 75, dx: -25, dy: -20, dur: 20 },
      { color: '#8f6ed5', x: 80, y: 20, size: 60, dx: -25, dy: 25, dur: 27 },
    ],
  }),
  animated('starfield', 'Starfield', {
    base: '#05060f',
    blend: 'screen',
    stars: true,
    blobs: [
      { color: '#312e81', x: 70, y: 30, size: 70, dx: -15, dy: 10, dur: 40 },
      { color: '#4c1d95', x: 25, y: 75, size: 60, dx: 15, dy: -10, dur: 46 },
    ],
  }),
]

const BY_ID = new Map(THEMES.map((t) => [t.id, t]))

export const findTheme = (id: string) => BY_ID.get(id)

/** Theme id from a stored background_url, or null if it's an upload/link. */
export function themeIdOf(url: string | null): string | null {
  if (!url) return 'dusk'
  const m = /^(?:theme|gradient):(.+)$/.exec(url)
  return m ? m[1] : null
}

const unsplash = (photo: string, w: number, h?: number) =>
  `https://images.unsplash.com/photo-${photo}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ''}&q=${h ? 60 : 80}`

export const photoThumb = (photo: string) => unsplash(photo, 480, 300)
export const photoFull = (photo: string) => unsplash(photo, 2560)
export const photoSrcSet = (photo: string) => [1280, 1920, 2560, 3200].map((w) => `${unsplash(photo, w)} ${w}w`).join(', ')
