import type { PalettePreset, ColorToken, SemanticRole } from '../types/palette';

export const PALETTE_PRESETS: PalettePreset[] = [
  {
    id: 'saas-dark',
    name: 'SaaS Dark',
    description: 'Linear / Vercel inspired dark workspace tokens',
    tokens: [
      { name: '--bg-canvas', hex: '#09090B', role: 'background' },
      { name: '--bg-surface', hex: '#18181B', role: 'surface' },
      { name: '--text-primary', hex: '#FAFAFA', role: 'text' },
      { name: '--text-muted', hex: '#71717A', role: 'muted' },
      { name: '--accent-brand', hex: '#3B82F6', role: 'accent' },
      { name: '--border-subtle', hex: '#27272A', role: 'border' },
      { name: '--status-success', hex: '#10B981', role: 'status' },
    ],
  },
  {
    id: 'enterprise-light',
    name: 'Enterprise Light',
    description: 'Crisp slate-neutral light theme for B2B dashboards',
    tokens: [
      { name: '--bg-canvas', hex: '#FFFFFF', role: 'background' },
      { name: '--bg-surface', hex: '#F4F4F5', role: 'surface' },
      { name: '--text-primary', hex: '#0F172A', role: 'text' },
      { name: '--text-muted', hex: '#64748B', role: 'muted' },
      { name: '--accent-brand', hex: '#2563EB', role: 'accent' },
      { name: '--border-subtle', hex: '#E2E8F0', role: 'border' },
      { name: '--status-warning', hex: '#D97706', role: 'status' },
    ],
  },
  {
    id: 'retro-amber',
    name: 'Retro Amber',
    description: 'Warm CRT phosphor terminal palette',
    tokens: [
      { name: '--bg-canvas', hex: '#14110B', role: 'background' },
      { name: '--bg-surface', hex: '#1F1A11', role: 'surface' },
      { name: '--text-primary', hex: '#FBBF24', role: 'text' },
      { name: '--text-muted', hex: '#92702A', role: 'muted' },
      { name: '--accent-brand', hex: '#F97316', role: 'accent' },
      { name: '--border-subtle', hex: '#3D311C', role: 'border' },
      { name: '--status-danger', hex: '#EF4444', role: 'status' },
    ],
  },
  {
    id: 'nordic-frost',
    name: 'Nordic Frost',
    description: 'Cool arctic slate dark theme with ice-blue accents',
    tokens: [
      { name: '--bg-canvas', hex: '#1E2430', role: 'background' },
      { name: '--bg-surface', hex: '#283040', role: 'surface' },
      { name: '--text-primary', hex: '#ECEFF4', role: 'text' },
      { name: '--text-muted', hex: '#94A3B8', role: 'muted' },
      { name: '--accent-brand', hex: '#88C0D0', role: 'accent' },
      { name: '--border-subtle', hex: '#3B4252', role: 'border' },
      { name: '--status-success', hex: '#A3BE8C', role: 'status' },
    ],
  },
  {
    id: 'rosewood-editorial',
    name: 'Rosewood Editorial',
    description: 'Warm paper light theme with deep crimson accents',
    tokens: [
      { name: '--bg-canvas', hex: '#FAF7F2', role: 'background' },
      { name: '--bg-surface', hex: '#F2ECE1', role: 'surface' },
      { name: '--text-primary', hex: '#1C1917', role: 'text' },
      { name: '--text-muted', hex: '#6B635B', role: 'muted' },
      { name: '--accent-brand', hex: '#9F1239', role: 'accent' },
      { name: '--border-subtle', hex: '#DDD4C6', role: 'border' },
      { name: '--status-warning', hex: '#B45309', role: 'status' },
    ],
  },
  {
    id: 'emerald-mint',
    name: 'Emerald Mint',
    description: 'Deep pine dark surface with crisp mint highlights',
    tokens: [
      { name: '--bg-canvas', hex: '#071310', role: 'background' },
      { name: '--bg-surface', hex: '#0D211B', role: 'surface' },
      { name: '--text-primary', hex: '#ECFDF5', role: 'text' },
      { name: '--text-muted', hex: '#6EE7B7', role: 'muted' },
      { name: '--accent-brand', hex: '#34D399', role: 'accent' },
      { name: '--border-subtle', hex: '#1B3B31', role: 'border' },
      { name: '--status-info', hex: '#38BDF8', role: 'status' },
    ],
  },
  {
    id: 'dracula-violet',
    name: 'Dracula Violet',
    description: 'IDE-inspired dark theme with violet and cyan tokens',
    tokens: [
      { name: '--bg-canvas', hex: '#191A21', role: 'background' },
      { name: '--bg-surface', hex: '#282A36', role: 'surface' },
      { name: '--text-primary', hex: '#F8F8F2', role: 'text' },
      { name: '--text-muted', hex: '#8B93B5', role: 'muted' },
      { name: '--accent-brand', hex: '#BD93F9', role: 'accent' },
      { name: '--border-subtle', hex: '#44475A', role: 'border' },
      { name: '--status-success', hex: '#50FA7B', role: 'status' },
    ],
  },
  {
    id: 'high-contrast-mono',
    name: 'High Contrast Mono',
    description: 'Strict WCAG AAA black & white accessibility baseline',
    tokens: [
      { name: '--bg-canvas', hex: '#000000', role: 'background' },
      { name: '--bg-surface', hex: '#121212', role: 'surface' },
      { name: '--text-primary', hex: '#FFFFFF', role: 'text' },
      { name: '--text-muted', hex: '#B3B3B3', role: 'muted' },
      { name: '--accent-brand', hex: '#FACC15', role: 'accent' },
      { name: '--border-subtle', hex: '#333333', role: 'border' },
      { name: '--status-success', hex: '#4ADE80', role: 'status' },
    ],
  },
];

export const SEMANTIC_ROLES: Array<{ value: SemanticRole; label: string }> = [
  { value: 'background', label: 'Background' },
  { value: 'surface', label: 'Surface' },
  { value: 'text', label: 'Text' },
  { value: 'muted', label: 'Muted' },
  { value: 'accent', label: 'Accent' },
  { value: 'border', label: 'Border' },
  { value: 'status', label: 'Status' },
  { value: 'custom', label: 'Custom' },
];

export function instantiatePreset(preset: PalettePreset): ColorToken[] {
  return preset.tokens.map((t, index) => ({
    ...t,
    id: `${preset.id}-${index}-${Math.random().toString(36).slice(2, 7)}`,
  }));
}

export function inferRoleFromName(name: string): SemanticRole {
  const lower = name.toLowerCase();
  if (lower.includes('surface') || lower.includes('card') || lower.includes('panel')) return 'surface';
  if (lower.includes('bg') || lower.includes('canvas') || lower.includes('base') || lower.includes('page')) return 'background';
  if (lower.includes('muted') || lower.includes('secondary') || lower.includes('subtle') || lower.includes('p-color')) return 'muted';
  if (lower.includes('text') || lower.includes('fg') || lower.includes('foreground') || lower.includes('heading') || lower.includes('color')) return 'text';
  if (lower.includes('btn') || lower.includes('button') || lower.includes('accent') || lower.includes('brand') || lower.includes('primary')) return 'accent';
  if (lower.includes('border') || lower.includes('divider') || lower.includes('line')) return 'border';
  if (lower.includes('success') || lower.includes('warn') || lower.includes('error') || lower.includes('danger')) return 'status';
  return 'custom';
}
