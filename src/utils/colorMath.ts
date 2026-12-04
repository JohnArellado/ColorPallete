import type { WcagRating } from '../types/palette';

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface HslColor {
  h: number; // 0 - 360
  s: number; // 0 - 100
  l: number; // 0 - 100
}

export interface AutoFixResult {
  fixedHex: string;
  newRatio: number;
  changed: boolean;
  direction: 'lighter' | 'darker' | 'none';
}

/**
 * Normalizes a hex string (#RGB, #RRGGBB, #RRGGBBAA, or without #) into #RRGGBB uppercase.
 * Returns null if invalid.
 */
export function normalizeHex(input: string): string | null {
  const cleaned = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const r = cleaned[0] + cleaned[0];
    const g = cleaned[1] + cleaned[1];
    const b = cleaned[2] + cleaned[2];
    return `#${r}${g}${b}`.toUpperCase();
  }
  if (/^[0-9a-fA-F]{4}$/.test(cleaned)) {
    const r = cleaned[0] + cleaned[0];
    const g = cleaned[1] + cleaned[1];
    const b = cleaned[2] + cleaned[2];
    return `#${r}${g}${b}`.toUpperCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned}`.toUpperCase();
  }
  if (/^[0-9a-fA-F]{8}$/.test(cleaned)) {
    return `#${cleaned.slice(0, 6)}`.toUpperCase();
  }
  return null;
}

export function hexToRgb(hex: string): RgbColor {
  const normalized = normalizeHex(hex) ?? '#000000';
  const raw = normalized.slice(1);
  return {
    r: parseInt(raw.slice(0, 2), 16),
    g: parseInt(raw.slice(2, 4), 16),
    b: parseInt(raw.slice(4, 6), 16),
  };
}

export function rgbToHex({ r, g, b }: RgbColor): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const toHex = (n: number) => clamp(n).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Linearizes an 8-bit sRGB channel [0..255] according to W3C WCAG 2.x specification.
 */
function linearizeChannel(channel8Bit: number): number {
  const srgb = channel8Bit / 255;
  return srgb <= 0.04045 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
}

/**
 * Computes W3C relative luminance:
 * L = 0.2126 * R_srgb + 0.7152 * G_srgb + 0.0722 * B_srgb (linearized sRGB).
 */
export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const rLin = linearizeChannel(r);
  const gLin = linearizeChannel(g);
  const bLin = linearizeChannel(b);
  return 0.2126 * rLin + 0.7152 * gLin + 0.0722 * bLin;
}

/**
 * Computes W3C contrast ratio:
 * Ratio = (L_lighter + 0.05) / (L_darker + 0.05).
 */
export function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Classifies a contrast ratio into WCAG 2.1 levels:
 * - AAA: >= 7:1
 * - AA: >= 4.5:1
 * - AA Large: >= 3:1
 * - Fail: < 3:1
 */
export function getWcagRating(ratio: number): WcagRating {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA Large';
  return 'Fail';
}

export function formatRatio(ratio: number): string {
  return ratio.toFixed(2);
}

export function hexToHsl(hex: string): HslColor {
  const { r, g, b } = hexToRgb(hex);
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;

  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / delta + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / delta + 2;
        break;
      case bn:
        h = (rn - gn) / delta + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: h * 360,
    s: s * 100,
    l: l * 100,
  };
}

export function hslToHex({ h, s, l }: HslColor): string {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;

  if (sn === 0) {
    const val = Math.round(ln * 255);
    return rgbToHex({ r: val, g: val, b: val });
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;

  return rgbToHex({
    r: hue2rgb(p, q, hn + 1 / 3) * 255,
    g: hue2rgb(p, q, hn) * 255,
    b: hue2rgb(p, q, hn - 1 / 3) * 255,
  });
}

/**
 * Smart Auto-Fix Engine:
 * Finds the nearest accessible shade in HSL for `fgHex` against `bgHex`
 * by adjusting Lightness while preserving Hue and Saturation to reach `targetRatio` (default 4.5:1).
 */
export function findNearestAccessibleShade(
  fgHex: string,
  bgHex: string,
  targetRatio = 4.5
): AutoFixResult {
  const normalizedFg = normalizeHex(fgHex) ?? '#FFFFFF';
  const normalizedBg = normalizeHex(bgHex) ?? '#000000';
  const currentRatio = getContrastRatio(normalizedFg, normalizedBg);

  if (currentRatio >= targetRatio) {
    return {
      fixedHex: normalizedFg,
      newRatio: currentRatio,
      changed: false,
      direction: 'none',
    };
  }

  const { h, s, l } = hexToHsl(normalizedFg);

  const searchDirection = (goLighter: boolean): { hex: string; l: number; ratio: number } | null => {
    const extremeL = goLighter ? 100 : 0;
    const extremeHex = hslToHex({ h, s, l: extremeL });
    const extremeRatio = getContrastRatio(extremeHex, normalizedBg);
    if (extremeRatio < targetRatio) {
      return null;
    }

    let low = goLighter ? l : 0;
    let high = goLighter ? 100 : l;
    let bestHex = extremeHex;
    let bestL = extremeL;
    let bestRatio = extremeRatio;

    for (let i = 0; i < 24; i++) {
      const mid = (low + high) / 2;
      const candidateHex = hslToHex({ h, s, l: mid });
      const candidateRatio = getContrastRatio(candidateHex, normalizedBg);

      if (candidateRatio >= targetRatio) {
        bestHex = candidateHex;
        bestL = mid;
        bestRatio = candidateRatio;
        if (goLighter) {
          high = mid;
        } else {
          low = mid;
        }
      } else {
        if (goLighter) {
          low = mid;
        } else {
          high = mid;
        }
      }
    }

    return { hex: bestHex, l: bestL, ratio: bestRatio };
  };

  const lighterCandidate = searchDirection(true);
  const darkerCandidate = searchDirection(false);

  if (lighterCandidate && darkerCandidate) {
    const lighterDist = Math.abs(lighterCandidate.l - l);
    const darkerDist = Math.abs(darkerCandidate.l - l);
    if (lighterDist <= darkerDist) {
      return {
        fixedHex: lighterCandidate.hex,
        newRatio: lighterCandidate.ratio,
        changed: true,
        direction: 'lighter',
      };
    }
    return {
      fixedHex: darkerCandidate.hex,
      newRatio: darkerCandidate.ratio,
      changed: true,
      direction: 'darker',
    };
  }

  if (lighterCandidate) {
    return {
      fixedHex: lighterCandidate.hex,
      newRatio: lighterCandidate.ratio,
      changed: true,
      direction: 'lighter',
    };
  }

  if (darkerCandidate) {
    return {
      fixedHex: darkerCandidate.hex,
      newRatio: darkerCandidate.ratio,
      changed: true,
      direction: 'darker',
    };
  }

  return {
    fixedHex: normalizedFg,
    newRatio: currentRatio,
    changed: false,
    direction: 'none',
  };
}

export interface PaletteSuggestion {
  label: string;
  hex: string;
  ratio: number;
}

/**
 * Generates accessible color suggestions for `fgHex` on `bgHex`:
 * - Nearest AA (>= 4.5:1)
 * - Crisp AAA (>= 7.0:1)
 * - Harmonized Analogous Accent (>= 4.5:1, +30deg hue shift)
 */
export function getBetterPaletteSuggestions(
  fgHex: string,
  bgHex: string
): PaletteSuggestion[] {
  const normalizedFg = normalizeHex(fgHex) ?? '#FFFFFF';
  const normalizedBg = normalizeHex(bgHex) ?? '#000000';
  const suggestions: PaletteSuggestion[] = [];
  const seen = new Set<string>([normalizedFg]);

  const aa = findNearestAccessibleShade(normalizedFg, normalizedBg, 4.5);
  if (aa.changed && !seen.has(aa.fixedHex)) {
    seen.add(aa.fixedHex);
    suggestions.push({ label: 'Pass (AA)', hex: aa.fixedHex, ratio: aa.newRatio });
  }

  const aaa = findNearestAccessibleShade(normalizedFg, normalizedBg, 7.0);
  if (aaa.changed && !seen.has(aaa.fixedHex)) {
    seen.add(aaa.fixedHex);
    suggestions.push({ label: 'Best (AAA)', hex: aaa.fixedHex, ratio: aaa.newRatio });
  }

  const hsl = hexToHsl(normalizedFg);
  const shiftedHueHex = hslToHex({
    h: (hsl.h + 30) % 360,
    s: Math.max(hsl.s, 45),
    l: hsl.l,
  });
  const harmonized = findNearestAccessibleShade(shiftedHueHex, normalizedBg, 4.5);
  const harmonizedHex = harmonized.changed ? harmonized.fixedHex : shiftedHueHex;
  const harmonizedRatio = getContrastRatio(harmonizedHex, normalizedBg);
  if (harmonizedRatio >= 4.5 && !seen.has(harmonizedHex)) {
    seen.add(harmonizedHex);
    suggestions.push({ label: 'Harmonized', hex: harmonizedHex, ratio: harmonizedRatio });
  }

  return suggestions;
}

/**
 * Converts a CSS color value (#hex, rgb/rgba, hsl/hsla) into #RRGGBB, or null if unsupported.
 */
function parseCssColorValue(rawValue: string): string | null {
  const val = rawValue.trim().replace(/\s*!important\s*$/i, '').trim();

  if (val.startsWith('#')) {
    return normalizeHex(val);
  }

  const rgbMatch = val.match(
    /^rgba?\(\s*(\d{1,3}%?)\s*[,\s]\s*(\d{1,3}%?)\s*[,\s]\s*(\d{1,3}%?)(?:\s*[,/]\s*[\d.]+%?)?\s*\)$/i
  );
  if (rgbMatch) {
    const parseChannel = (ch: string) => {
      if (ch.endsWith('%')) {
        return Math.round((parseFloat(ch) / 100) * 255);
      }
      return parseInt(ch, 10);
    };
    return rgbToHex({
      r: parseChannel(rgbMatch[1]),
      g: parseChannel(rgbMatch[2]),
      b: parseChannel(rgbMatch[3]),
    });
  }

  const hslMatch = val.match(
    /^hsla?\(\s*(-?[\d.]+)(?:deg)?\s*[,\s]\s*([\d.]+)%\s*[,\s]\s*([\d.]+)%(?:\s*[,/]\s*[\d.]+%?)?\s*\)$/i
  );
  if (hslMatch) {
    return hslToHex({
      h: parseFloat(hslMatch[1]),
      s: parseFloat(hslMatch[2]),
      l: parseFloat(hslMatch[3]),
    });
  }

  return null;
}

function slugifyCssPart(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function shortenPropertyName(prop: string): string {
  const p = prop.trim().toLowerCase();
  if (p === 'background-color' || p === 'background') return 'bg';
  if (p === 'border-color') return 'border';
  if (p === 'box-shadow') return 'shadow';
  return slugifyCssPart(p);
}

/**
 * Extracts color tokens from either `:root { --var: ...; }` custom properties
 * OR standard CSS rule blocks like `body { background-color: #f4f4f9; }`.
 */
export function parseCssVariables(cssInput: string): Array<{ name: string; hex: string }> {
  const results: Array<{ name: string; hex: string }> = [];
  const seen = new Set<string>();
  const withoutComments = cssInput.replace(/\/\*[\s\S]*?\*\//g, '');

  const pushUnique = (baseName: string, hex: string) => {
    let candidate = baseName.startsWith('--') ? baseName : `--${baseName}`;
    if (seen.has(candidate)) {
      let suffix = 2;
      while (seen.has(`${candidate}-${suffix}`)) {
        suffix++;
      }
      candidate = `${candidate}-${suffix}`;
    }
    seen.add(candidate);
    results.push({ name: candidate, hex });
  };

  // 1. Extract explicit CSS custom properties (`--var: <color>`)
  const customPropRegex = /(--[a-zA-Z0-9_-]+)\s*:\s*([^;}\n]+)/g;
  let propMatch: RegExpExecArray | null;
  while ((propMatch = customPropRegex.exec(withoutComments)) !== null) {
    const name = propMatch[1];
    const normalized = parseCssColorValue(propMatch[2]);
    if (normalized && !seen.has(name)) {
      seen.add(name);
      results.push({ name, hex: normalized });
    }
  }

  // 2. Extract colors from standard CSS selector blocks (`selector { prop: val; }`)
  const blockRegex = /([^{}]+)\{([^{}]*)\}/g;
  const colorTokenRegex = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]+\)|hsla?\([^)]+\)/gi;

  let blockMatch: RegExpExecArray | null;
  while ((blockMatch = blockRegex.exec(withoutComments)) !== null) {
    const rawSelector = blockMatch[1].trim();
    const body = blockMatch[2];
    if (!rawSelector || rawSelector.startsWith('@')) continue;

    const selectorSlug = slugifyCssPart(rawSelector);
    if (!selectorSlug || selectorSlug === 'root') continue;

    const declarations = body.split(';');
    for (const decl of declarations) {
      const colonIdx = decl.indexOf(':');
      if (colonIdx === -1) continue;

      const prop = decl.slice(0, colonIdx).trim();
      const value = decl.slice(colonIdx + 1).trim();
      if (!prop || prop.startsWith('--')) continue;

      const colorMatches = value.match(colorTokenRegex);
      if (!colorMatches) continue;

      const propSlug = shortenPropertyName(prop);
      for (const rawColor of colorMatches) {
        const normalized = parseCssColorValue(rawColor);
        if (normalized) {
          pushUnique(`${selectorSlug}-${propSlug}`, normalized);
        }
      }
    }
  }

  return results;
}
