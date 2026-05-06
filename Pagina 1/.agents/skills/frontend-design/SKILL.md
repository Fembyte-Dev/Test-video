---
name: frontend-design
description: Create distinctive, production-grade frontend interfaces with high design quality. Use this skill when the user asks to build web components, pages, artifacts, posters, or applications (examples include websites, landing pages, dashboards, React components, HTML/CSS layouts, or when styling/beautifying any web UI). Generates creative, polished code and UI design that avoids generic AI aesthetics.
---

This skill guides creation of distinctive, production-grade frontend interfaces that avoid generic "AI slop" aesthetics. Implement real working code with exceptional attention to aesthetic details and engineering precision.

The user provides frontend requirements: a component, page, application, or interface to build. They may include context about the purpose, audience, or technical constraints.

---

## 1. Design Thinking

Before writing a single line of code, commit to a BOLD aesthetic direction:

- **Purpose**: What problem does this interface solve? Who uses it?
- **Tone**: Pick an extreme and own it — brutally minimal, maximalist chaos, retro-futuristic, organic/natural, luxury/refined, playful/toy-like, editorial/magazine, brutalist/raw, art deco/geometric, soft/pastel, industrial/utilitarian. Use these as starting points, not destinations.
- **Constraints**: Technical requirements (framework, performance, accessibility).
- **Differentiation**: What makes this UNFORGETTABLE? Identify the one thing someone will remember.

**CRITICAL**: Choose a clear conceptual direction and execute it with precision. Bold maximalism and refined minimalism both work — the key is intentionality, not intensity.

Deliver working code (HTML/CSS/JS) that is:
- Production-grade and functional
- Visually striking and memorable
- Cohesive with a clear aesthetic point-of-view
- Meticulously refined in every detail

---

## 2. CSS Architecture

CSS must be written with deliberate structure. Unorganized CSS becomes unmaintainable at scale. Use modern cascade tools — not class-name hacks — to enforce encapsulation, priority, and clarity.

### 2.1 Cascade Layers (`@layer`) — mandatory

Always declare layers explicitly at the top of the root stylesheet. The order of declaration defines priority (later = higher):

```css
@layer reset, base, tokens, components, utilities, overrides;
```

**Layer responsibilities — strict, non-negotiable:**

| Layer | Contents |
|---|---|
| `reset` | Box-sizing, margin/padding resets, `*, ::before, ::after` |
| `base` | HTML element defaults — `body`, `h1–h6`, `p`, `a`, `ul`, `img` |
| `tokens` | CSS custom properties — colors, spacing, type scale, radii |
| `components` | Scoped component styles — cards, buttons, navbars, modals |
| `utilities` | Single-purpose helpers — `.sr-only`, `.truncate`, `.visually-hidden` |
| `overrides` | Context-specific exceptions, third-party overrides, print styles |

**Rules:**
- Never mix layer concerns. A component rule never goes in `base`. A token never goes in `utilities`.
- `overrides` is the only layer that may break encapsulation intentionally.
- Specificity fights are resolved by layer order, not by adding `!important`.

### 2.2 Component Scoping (`@scope`) — required for all components

Use `@scope` to encapsulate component styles. This eliminates BEM prefixes, long class names, and accidental style leakage.

```css
@layer components {
  @scope (.card) {
    /* Styles here only apply inside .card */
    :scope {
      display: grid;
      border-radius: var(--radius-md);
      background: var(--color-surface);
    }

    .title {
      /* .title only inside .card — no collision with .hero .title */
      font-size: var(--text-lg);
      font-weight: 700;
    }

    .body {
      color: var(--color-muted);
    }
  }
}
```

**Rules:**
- Every component gets its own `@scope` block.
- Never write bare descendant selectors (`.card .title`) outside of `@scope`. Use `:scope` for the root element.
- Slots or sub-components that need cross-scope access go in `overrides`.

### 2.3 Parent-Aware Styling (`:has()`) — replaces conditional JS classes

`:has()` allows styling a parent based on its children. Use it to eliminate JavaScript-driven class toggling for purely presentational states.

**Mandatory use cases:**

```css
/* Form field shows error state when input is invalid */
.field:has(input:invalid) {
  --field-border: var(--color-error);
  --field-label-color: var(--color-error);
}

/* Card stretches when it contains an image */
.card:has(img) {
  grid-template-rows: auto 1fr;
}

/* Nav collapses padding when it contains a banner above */
.layout:has(.banner) .nav {
  padding-block-start: var(--space-xs);
}

/* Empty state only when list has no items */
.list:not(:has(li)) .empty-state {
  display: flex;
}
```

**Rule:** If you find yourself writing JavaScript to add/remove a class for a visual state that depends on a child element's presence or validity — stop. Use `:has()` instead.

---

## 3. Modern Layout System

Responsive design is no longer about viewport breakpoints. It is about **components that understand their own space**. Default to container-aware layouts.

### 3.1 Container Queries (`@container`) — first choice over media queries

Every layout-sensitive component must declare a containment context. Media queries are only acceptable for full-page layout shifts (e.g., sidebar collapsing to drawer).

```css
/* Declare containment on the wrapper */
.card-grid {
  container-type: inline-size;
  container-name: card-grid;
}

/* Component reacts to its container, not the viewport */
@container card-grid (width >= 480px) {
  .card {
    display: grid;
    grid-template-columns: 200px 1fr;
  }
}

@container card-grid (width >= 720px) {
  .card .body {
    column-count: 2;
  }
}
```

**Rules:**
- `container-type: inline-size` on every wrapper that contains responsive children.
- `container-name` is required when nesting containers to avoid query ambiguity.
- Never use `@media` for component-level layout. Only for global structure.

### 3.2 Subgrid — for cross-component alignment

When sibling components must share alignment (e.g., card grids with headers of varying length), use `subgrid` so children inherit the parent grid tracks.

```css
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  grid-template-rows: auto; /* Will be extended by subgrid */
}

.card {
  display: grid;
  /* Inherit parent's row tracks */
  grid-row: span 3;
  grid-template-rows: subgrid;
}

/* Now .card-image, .card-title, .card-body align perfectly across siblings */
.card-image { grid-row: 1; }
.card-title  { grid-row: 2; }
.card-body   { grid-row: 3; }
```

**Rule:** Any grid where sibling items have variable-height sections that must align across columns — use subgrid. Never use JavaScript to equalize heights.

### 3.3 Native Masonry Layout

Use CSS Grid's native masonry support. No JavaScript libraries required.

```css
.masonry-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  grid-template-rows: masonry; /* Native masonry */
  align-tracks: start;
  gap: var(--space-md);
}
```

**Fallback for non-supporting browsers:**
```css
@supports not (grid-template-rows: masonry) {
  .masonry-grid {
    columns: 3;
    column-gap: var(--space-md);
  }

  .masonry-grid > * {
    break-inside: avoid;
    margin-block-end: var(--space-md);
  }
}
```

**Rule:** Always pair `grid-template-rows: masonry` with a `@supports` fallback using CSS columns. Never reach for JavaScript masonry libraries.

---

## 4. Typography & Color

### 4.1 Color — `oklch()` mandatory

Never use HEX, RGB, or HSL for design system color tokens. Use `oklch()` exclusively. It provides perceptually uniform lightness, making it trivial to create accessible light/dark themes and consistent tonal palettes.

**Token definition pattern:**

```css
@layer tokens {
  :root {
    /* Base palette — define in oklch */
    --hue-brand:    260;
    --hue-accent:   30;

    /* Semantic tokens derived from base */
    --color-primary:     oklch(55% 0.22 var(--hue-brand));
    --color-primary-dim: oklch(45% 0.18 var(--hue-brand));
    --color-accent:      oklch(72% 0.19 var(--hue-accent));
    --color-surface:     oklch(98% 0.005 var(--hue-brand));
    --color-muted:       oklch(60% 0.04 var(--hue-brand));
    --color-error:       oklch(55% 0.22 25);

    /* Dark mode — only lightness changes, hue stays consistent */
    @media (prefers-color-scheme: dark) {
      --color-primary:  oklch(70% 0.22 var(--hue-brand));
      --color-surface:  oklch(18% 0.015 var(--hue-brand));
      --color-muted:    oklch(50% 0.04 var(--hue-brand));
    }
  }
}
```

**Rules:**
- All color tokens are `oklch()`. HEX is only acceptable for third-party overrides in `@layer overrides`.
- Dark mode is achieved by changing `L` (lightness) only. Chroma `C` and hue `H` remain constant per token family.
- Never hardcode colors outside `@layer tokens`. Always reference a token.

### 4.2 Fluid Typography — `clamp()` required

Never use fixed font sizes with breakpoint overrides. Use `clamp()` for every typographic scale level.

**Formula:**
```
clamp(MIN, PREFERRED, MAX)

PREFERRED = viewport-relative value that hits MIN at minimum viewport and MAX at maximum viewport
```

**Full type scale example:**

```css
@layer tokens {
  :root {
    /* Fluid type scale — adjusts smoothly from 320px to 1440px viewport */
    --text-xs:   clamp(0.694rem,  0.6rem  + 0.3vw,  0.8rem);
    --text-sm:   clamp(0.833rem,  0.75rem + 0.4vw,  1rem);
    --text-base: clamp(1rem,      0.9rem  + 0.5vw,  1.25rem);
    --text-lg:   clamp(1.2rem,    1.05rem + 0.75vw, 1.563rem);
    --text-xl:   clamp(1.44rem,   1.2rem  + 1.2vw,  1.953rem);
    --text-2xl:  clamp(1.728rem,  1.4rem  + 1.6vw,  2.441rem);
    --text-3xl:  clamp(2.074rem,  1.6rem  + 2.3vw,  3.052rem);
    --text-4xl:  clamp(2.488rem,  1.8rem  + 3.4vw,  3.815rem);
  }
}
```

**Rules:**
- All `font-size` values reference a `--text-*` token. Raw `px`/`rem` font sizes are forbidden.
- `line-height` is unitless and set on the element, not in the token.
- `letter-spacing` is set in `em` so it scales with font size.

### 4.3 Variable Fonts — required when available

Load one variable font file instead of multiple weight files. This reduces network requests and enables fine-grained weight control.

```css
@layer base {
  @font-face {
    font-family: 'Fraunces';
    src: url('/fonts/Fraunces-Variable.woff2') format('woff2-variations');
    font-weight: 100 900;        /* Weight axis range */
    font-style: normal oblique;  /* Style axis range */
    font-display: swap;
  }
}

@layer tokens {
  :root {
    --font-display: 'Fraunces', Georgia, serif;
    --font-body: 'Literata', 'Georgia', serif;

    /* Named weight tokens — reference axis values explicitly */
    --weight-light:    300;
    --weight-regular:  400;
    --weight-medium:   500;
    --weight-semibold: 600;
    --weight-bold:     700;
    --weight-black:    900;
  }
}
```

**Rules:**
- `font-display: swap` is always set to prevent FOIT (flash of invisible text).
- Declare `font-weight` range and `font-style` range that matches the variable font's actual axes.
- If a variable font has optical size axis (`opsz`), use `font-optical-sizing: auto` on the body.

---

## 5. Project File Structure

For multi-file projects, CSS is organized by responsibility. Each layer has a dedicated file. Components are co-located with their markup. Tokens are the single source of truth.

### 5.1 Directory Structure

```
styles/
├── main.css                  ← Entry point. @import order defines layer cascade.
│
├── base/
│   ├── reset.css             ← @layer reset — box model, margin, padding resets
│   ├── elements.css          ← @layer base — HTML element defaults
│   └── fonts.css             ← @font-face declarations, font-display: swap
│
├── tokens/
│   ├── colors.css            ← oklch() palette and semantic tokens
│   ├── typography.css        ← clamp() scale, font-family tokens, weight tokens
│   ├── spacing.css           ← --space-xs through --space-3xl
│   ├── radius.css            ← --radius-sm, --radius-md, --radius-full
│   └── motion.css            ← --duration-fast/base/slow, --ease-* curves
│
├── components/
│   ├── button.css            ← @scope (.button) { ... }
│   ├── card.css              ← @scope (.card) { ... }
│   ├── nav.css               ← @scope (.nav) { ... }
│   └── modal.css             ← @scope (.modal) { ... }
│
├── utilities/
│   └── helpers.css           ← .sr-only, .truncate, .visually-hidden
│
└── overrides/
    └── vendors.css           ← Third-party resets, print styles, forced context exceptions
```

### 5.2 `main.css` — Entry Point Structure

The entry point does three things only: declares layers, imports files in layer order, applies root-level layout. Nothing else.

```css
/* 1. Declare all layers. Order = cascade priority (last wins). */
@layer reset, base, tokens, components, utilities, overrides;

/* 2. Import files — order matches layer declaration */
@import "./base/reset.css"       layer(reset);
@import "./base/fonts.css"       layer(base);
@import "./base/elements.css"    layer(base);

@import "./tokens/colors.css"    layer(tokens);
@import "./tokens/typography.css" layer(tokens);
@import "./tokens/spacing.css"   layer(tokens);
@import "./tokens/radius.css"    layer(tokens);
@import "./tokens/motion.css"    layer(tokens);

@import "./components/button.css" layer(components);
@import "./components/card.css"   layer(components);
@import "./components/nav.css"    layer(components);
@import "./components/modal.css"  layer(components);

@import "./utilities/helpers.css" layer(utilities);
@import "./overrides/vendors.css" layer(overrides);

/* 3. Root layout only — no design decisions here */
body {
  font-family: var(--font-body);
  font-size: var(--text-base);
  color: var(--color-text);
  background: var(--color-surface);
  -webkit-font-smoothing: antialiased;
}
```

### 5.3 Component File Pattern

Each component file owns its styles exclusively. The pattern is: container query context → `@scope` block → states → subgrid if needed.

```css
/* components/card.css */

/* 1. Containment context — enables @container queries inside */
.card-wrapper {
  container-type: inline-size;
  container-name: card;
}

/* 2. Component styles — scoped, no leakage */
@scope (.card) {
  :scope {
    display: grid;
    grid-template-rows: auto 1fr auto;
    background: var(--color-surface);
    border-radius: var(--radius-md);
    overflow: hidden;
    transition: box-shadow var(--duration-base) var(--ease-out);
  }

  .image {
    aspect-ratio: 16 / 9;
    object-fit: cover;
    width: 100%;
  }

  .body {
    padding: var(--space-md);
  }

  .title {
    font-family: var(--font-display);
    font-size: var(--text-xl);
    line-height: 1.2;
  }

  .footer {
    padding: var(--space-sm) var(--space-md);
    border-top: 1px solid oklch(from var(--color-surface) calc(l - 0.1) c h);
  }
}

/* 3. States using :has() — no JavaScript classes */
.card:has(img):hover {
  box-shadow: 0 8px 32px oklch(0% 0 0 / 15%);
}

.card:has(.badge--featured) {
  border: 2px solid var(--color-accent);
}

/* 4. Container-responsive layout */
@container card (width >= 480px) {
  .card {
    grid-template-columns: 200px 1fr;
    grid-template-rows: 1fr auto;
  }

  .image {
    grid-row: 1 / -1;
    aspect-ratio: unset;
    height: 100%;
  }
}
```

### 5.4 Token File Pattern

Token files contain only custom property declarations. No selectors other than `:root` and `@media (prefers-color-scheme: dark)`.

```css
/* tokens/colors.css */
@layer tokens {
  :root {
    --hue-brand: 260;
    --hue-neutral: 250;

    --color-primary:      oklch(55% 0.22 var(--hue-brand));
    --color-primary-hover:oklch(48% 0.20 var(--hue-brand));
    --color-accent:       oklch(72% 0.19 30);
    --color-surface:      oklch(99% 0.004 var(--hue-neutral));
    --color-surface-alt:  oklch(95% 0.008 var(--hue-neutral));
    --color-text:         oklch(20% 0.02 var(--hue-neutral));
    --color-muted:        oklch(55% 0.04 var(--hue-neutral));
    --color-error:        oklch(55% 0.22 25);
    --color-success:      oklch(60% 0.18 155);

    @media (prefers-color-scheme: dark) {
      --color-primary:      oklch(70% 0.22 var(--hue-brand));
      --color-primary-hover:oklch(76% 0.20 var(--hue-brand));
      --color-surface:      oklch(16% 0.015 var(--hue-neutral));
      --color-surface-alt:  oklch(22% 0.015 var(--hue-neutral));
      --color-text:         oklch(94% 0.01 var(--hue-neutral));
      --color-muted:        oklch(55% 0.04 var(--hue-neutral));
    }
  }
}
```

---

## 6. Frontend Aesthetics Guidelines

### Typography
Choose fonts that are beautiful, unique, and characterful. Avoid generic font families (Arial, Inter, Roboto, system-ui). Pair a distinctive display font with a refined body font. Load them as variable fonts whenever possible.

### Color & Theme
Commit to a cohesive palette built entirely in `oklch()`. Dominant colors with sharp accents outperform timid, evenly-distributed palettes. Never hardcode a color outside `@layer tokens`.

### Motion
Prioritize CSS-only animations. One well-orchestrated page load with staggered `animation-delay` creates more delight than scattered micro-interactions. Use scroll-driven animations and hover states that surprise. Match animation duration to element scale — large elements move slower.

### Spatial Composition
Unexpected layouts. Asymmetry. Overlap. Diagonal flow. Grid-breaking elements. Generous negative space OR controlled density — never undecided middle ground.

### Backgrounds & Visual Details
Create atmosphere and depth. Use gradient meshes, noise textures, geometric patterns, layered transparencies, dramatic shadows, decorative borders, or grain overlays. Never default to flat solid backgrounds when the aesthetic demands depth.

---

## 7. Anti-Patterns — Never Do These

**CSS Engineering:**
- Never use `!important` to resolve specificity conflicts — fix the layer order instead
- Never write bare descendant selectors outside `@scope` — encapsulate
- Never use JavaScript to apply classes for states that `:has()` can express
- Never use JavaScript masonry libraries — use `grid-template-rows: masonry` with CSS columns fallback
- Never equalize card heights with JavaScript — use `subgrid`
- Never use `@media` for component-level layout — use `@container`
- Never hardcode colors in HEX or RGB in component files — always reference a token

**Design:**
- Never use overused font families: Inter, Roboto, Arial, Space Grotesk, system-ui
- Never use purple gradients on white backgrounds
- Never produce predictable, cookie-cutter layouts
- Never converge on the same aesthetic across generations — every output must be distinct

---

**Remember:** Extraordinary frontend work requires both engineering discipline and creative courage. The architecture creates the foundation; the aesthetic vision makes it unforgettable. Execute both without compromise.
