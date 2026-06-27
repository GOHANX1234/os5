export const COLORS = {
  background: '#07070F',
  backgroundSecondary: '#0D0D1A',
  surface: 'rgba(255,255,255,0.06)',
  surfaceActive: 'rgba(255,255,255,0.10)',
  card: 'rgba(20,20,35,0.85)',

  primary: '#E8173A',
  primaryDim: 'rgba(232,23,58,0.25)',
  primaryGlow: 'rgba(232,23,58,0.15)',

  accent: '#FF6B35',
  accentDim: 'rgba(255,107,53,0.2)',

  foreground: '#FFFFFF',
  foregroundSecondary: 'rgba(255,255,255,0.75)',
  muted: 'rgba(255,255,255,0.45)',
  mutedForeground: '#8A8A9A',

  border: 'rgba(255,255,255,0.10)',
  separator: 'rgba(255,255,255,0.06)',

  glass: 'rgba(255,255,255,0.06)',
  glassBorder: 'rgba(255,255,255,0.12)',
  glassStrong: 'rgba(255,255,255,0.10)',

  tabBar: 'rgba(7,7,15,0.92)',
  tabBarBorder: 'rgba(255,255,255,0.08)',

  success: '#30D158',
  warning: '#FF9F0A',
  error: '#FF453A',

  radius: 16,
  radiusSm: 10,
  radiusLg: 24,
  radiusXl: 32,
} as const;

export type ColorsType = typeof COLORS;
