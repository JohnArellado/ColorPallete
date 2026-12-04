export type SemanticRole =
  | 'background'
  | 'surface'
  | 'text'
  | 'muted'
  | 'accent'
  | 'border'
  | 'status'
  | 'custom';

export interface ColorToken {
  id: string;
  name: string;
  hex: string;
  role: SemanticRole;
}

export type WcagRating = 'AAA' | 'AA' | 'AA Large' | 'Fail';

export type WorkspaceTab = 'matrix' | 'simulator' | 'export';

export type VisionMode =
  | 'normal'
  | 'protanopia'
  | 'deuteranopia'
  | 'tritanopia'
  | 'achromatopsia';

export interface SelectedPair {
  bgId: string;
  fgId: string;
}

export interface PalettePreset {
  id: string;
  name: string;
  description: string;
  tokens: Omit<ColorToken, 'id'>[];
}
