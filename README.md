# Contrast Audit — Accessibility & Contrast Audit Tool

A dark-mode developer workspace for auditing color palettes against WCAG 2.1 contrast standards, previewing live UI components under color-vision deficiency simulations, and exporting clean CSS & Tailwind tokens.

---

## Tech Stack & Tools Used

### Core Framework & Build
- **React** (`^19.3.1`) & **React DOM** (`^19.3.1`) — Component-based UI architecture
- **TypeScript** (`~7.0.2`) — Strict static typing across color math, tokens, and components
- **Vite** (`^8.4.0`) + **@vitejs/plugin-react** (`^6.3.0`) — Fast dev server with HMR and production bundling

### Styling, Typography & Icons
- **Tailwind CSS v4** (`^4.3.5`) + **@tailwindcss/vite** (`^4.3.5`) — Utility-first styling and `@theme` configuration
- **Lucide React** (`^1.87.0`) — Minimalist developer UI icons
- **Google Fonts** — `Inter` for UI copy and `JetBrains Mono` for hex codes, token names, and contrast ratios

### Code Quality & Tooling
- **Oxlint** (`^1.94.0`) — Fast linting for TypeScript and React hooks

### Browser & Web Standards
- **W3C WCAG 2.1 Relative Luminance & Contrast Ratio** — Self-contained sRGB linearization and contrast engine (`src/utils/colorMath.ts`)
- **HSL Color Space Binary Search** — Smart Auto-Fix & palette suggestion engine that preserves Hue and Saturation while adjusting Lightness to hit `4.5:1` (AA) or `7.0:1` (AAA)
- **SVG `<feColorMatrix>` Filters** — Client-side color-blindness simulation for Protanopia, Deuteranopia, Tritanopia, and Achromatopsia
- **Native `<input type="color">`** — Built-in OS color picker paired with hex input normalization (`#RGB`, `#RGBA`, `#RRGGBB`, `#RRGGBBAA`)
- **`localStorage` API** — Automatic client-side persistence for palette tokens
- **Clipboard API** — One-click copying for exported `:root` CSS variables and Tailwind `@theme` tokens

---

## Features

- **Palette Manager**: Add, edit, delete, and color-pick tokens with semantic roles (`background`, `surface`, `text`, `muted`, `accent`, `border`, `status`, `custom`), plus 3 built-in presets (*SaaS Dark*, *Enterprise Light*, *Retro Amber*).
- **CSS Importer**: Paste `:root { --var: ...; }` blocks, standard CSS rules (`body { ... }`, `.btn:hover { ... }`), `rgb()`/`hsl()` colors, or upload a `.css` file directly.
- **Contrast Matrix**: 2D background-vs-text grid with `Best` (`7:1+`), `Pass` (`4.5:1+`), `Large` (`3:1+`), and `Fail` (`<3:1`) ratings. Clicking a token in the sidebar highlights and scrolls to its column; clicking any cell syncs with both the Right Inspector and Live UI Preview.
- **Live UI Preview & Vision Simulator**: Interactive alert banner, card, badge, input, and buttons styled with the active palette, slot mapper controls, color-blindness filter selector, and automatic contrast suggestions with one-click **Apply** / **Apply All Fixes**.
- **Pair Inspector & Auto-Fix**: Live typography preview, Normal/Large text pass/fail badges, swap control, and accessible shade suggestions (`Pass (AA)`, `Best (AAA)`, `Harmonized`).
- **Export CSS**: Ready-to-paste `:root` custom properties and Tailwind CSS v4 `@theme` color variables.

---

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type-check and build for production
npm run build

# Run linter
npm run lint
```
