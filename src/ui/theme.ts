/**
 * Design tokens: the single source of truth for colours, spacing, radii and type sizes.
 * tailwind.config.ts reads this file, so `bg-surface`, `p-md`, `rounded-card` etc. map to
 * these values. Code that needs raw values (e.g. native tab bar tint) imports it directly.
 *
 * Palette note: "missed" is a soft neutral, never red. The app doesn't punish misses.
 */
export const colors = {
  background: '#F7F6F2',
  surface: '#FFFFFF',
  border: '#E7E5DF',
  text: '#1F2328',
  muted: '#6B6F76',
  accent: '#2F7D6D',
  completed: '#2F7D6D',
  pending: '#E0A43A',
  missed: '#D9D6CE',
  inactive: '#EFEDE8',
} as const;

export const spacing = {
  xs: '4px',
  sm: '8px',
  md: '16px',
  lg: '24px',
  xl: '32px',
} as const;

export const radii = {
  card: '16px',
  pill: '999px',
} as const;

export const fontSizes = {
  caption: '13px',
  body: '16px',
  title: '20px',
  display: '28px',
} as const;

export const theme = { colors, spacing, radii, fontSizes } as const;
