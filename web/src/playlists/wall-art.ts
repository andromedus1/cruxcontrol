// Bundle the authored files with the app. Each payload loads only on selection.
// Explicit imports keep unrelated examples out of the native package.
export const wallArt = [
  {
    title: 'Winter Lights',
    preview: new URL('../../../examples/winter-lights.png', import.meta.url).href,
    load: () => import('../../../examples/winter-lights.json?raw'),
  },
  {
    title: 'Spring Bloom',
    preview: new URL('../../../examples/spring-bloom.png', import.meta.url).href,
    load: () => import('../../../examples/spring-bloom.json?raw'),
  },
  {
    title: 'Summer Skies',
    preview: new URL('../../../examples/summer-skies.png', import.meta.url).href,
    load: () => import('../../../examples/summer-skies.json?raw'),
  },
  {
    title: 'Autumn Glow',
    preview: new URL('../../../examples/autumn-glow.png', import.meta.url).href,
    load: () => import('../../../examples/autumn-glow.json?raw'),
  },
  {
    title: 'After Hours',
    preview: new URL('../../../examples/after-hours.png', import.meta.url).href,
    load: () => import('../../../examples/after-hours.json?raw'),
  },
] as const;
