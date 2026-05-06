---
name: vanilla-html-architecture
description: Generate semantic, accessible, and highly structured vanilla HTML5 markup. Use this skill when building the structural foundation for web components, pages, or applications. Generates robust DOM trees that separate structural concerns from presentation, fully optimized for modern CSS architectures (@scope, :has, container queries) and modular JavaScript.
---

This skill guides the creation of production-grade HTML. The markup is the rigid skeletal structure of the application — it must be semantically flawless, deeply accessible by default, and natively stateful without relying on JavaScript for basic UI states.

The user will provide the requirements for a page, layout, or component.

---

## 1. Semantic Architecture — No `<div>` Soup

HTML elements carry intrinsic meaning and browser behavior. Use the correct semantic tag for every job. `<div>` is only acceptable as a layout grouping container when no semantic alternative exists.

### 1.1 Landmark Elements — required on every page

Every page must have a logical, navigable outline. Screen readers and search engines depend on this.

```html
<body>
  <header role="banner">          <!-- Site-level header: logo, site nav, search -->
    <nav aria-label="Primary">...</nav>
  </header>

  <main id="main-content">        <!-- One per page. Skip-link target. -->
    <article>...</article>        <!-- Independent, reusable content unit -->
    <aside aria-label="...">...</aside> <!-- Supplementary content -->
  </main>

  <footer role="contentinfo">     <!-- Site-level footer: copyright, legal, secondary nav -->
    <nav aria-label="Footer">...</nav>
  </footer>
</body>
```

**Rules:**
- One `<main>` per page — never more.
- Every `<nav>` must have a unique `aria-label` to distinguish it from other navs.
- `<header>` and `<footer>` inside `<article>` or `<section>` are scoped to that element — this is valid and encouraged.
- Always provide a skip link as the first focusable element: `<a href="#main-content" class="skip-link">Skip to content</a>`.

### 1.2 Content Sectioning

| Element | When to use |
|---|---|
| `<article>` | Self-contained, independently redistributable content — blog post, card, comment, product listing |
| `<section>` | Thematic grouping of content. **Must contain a heading** (`<h2>`–`<h6>`). Never use as a generic wrapper. |
| `<aside>` | Content tangentially related to the surrounding content — callout box, related links, sidebar |
| `<figure>` | Self-contained media with optional caption — image, diagram, code block, chart |
| `<figcaption>` | Caption for `<figure>`. Always the first or last child of `<figure>`. |
| `<details>` / `<summary>` | Native disclosure widget. No JavaScript required for show/hide. |
| `<dialog>` | Native modal. Use the `open` attribute and `.showModal()` API. |

**Rule:** Every `<section>` must have a heading as its first meaningful child. If there is no heading, it should be an `<article>` or a `<div>`.

### 1.3 Interactive Elements

| Action | Element |
|---|---|
| Triggers an action on the current page | `<button type="button">` |
| Submits a form | `<button type="submit">` |
| Navigates to a URL | `<a href="...">` |
| Toggles a boolean state | `<input type="checkbox">` or `<button aria-pressed="true/false">` |
| Selects one option from a group | `<input type="radio">` |
| Opens a native disclosure | `<details>` + `<summary>` |
| Opens a modal | `<button>` that calls `dialogEl.showModal()` |

**Rules — absolute:**
- Never attach click handlers to `<div>`, `<span>`, or `<li>`. These are not interactive by default.
- Never use `<a>` without a valid `href`. A link without a destination is a button.
- Never use `<button>` inside `<a>` or `<a>` inside `<button>`.

### 1.4 Lists

Groups of related items must use list markup. This enables screen readers to announce item count and navigate between items.

```html
<!-- Navigation links -->
<nav aria-label="Primary">
  <ul role="list">
    <li><a href="/about">About</a></li>
    <li><a href="/work">Work</a></li>
    <li><a href="/contact">Contact</a></li>
  </ul>
</nav>

<!-- Card grids -->
<ul class="card-grid" role="list">
  <li>
    <article class="card">...</article>
  </li>
</ul>

<!-- Tags / badges -->
<ul class="tag-list" role="list" aria-label="Article tags">
  <li><span class="tag">Design</span></li>
  <li><span class="tag">CSS</span></li>
</ul>
```

**Rule:** Add `role="list"` when CSS resets `list-style` to none — some screen readers remove list semantics when the visual marker is removed.

---

## 2. Component Scoping & Hook Structuring

HTML must be designed to consume modern CSS (`@scope`, container queries) and modular JavaScript controllers. Structure drives capability.

### 2.1 The Root Element — one per component

Every component must have a singular, clear root element. This class acts as the `@scope` boundary in CSS and the controller mount point in JavaScript.

```html
<!-- Correct: clear root for @scope (.card), container query context on wrapper -->
<div class="card-wrapper">         <!-- CSS: container-type: inline-size -->
  <article class="card">          <!-- CSS: @scope (.card) { ... } -->
    <img class="image" src="..." alt="Descriptive alt text" />
    <div class="body">
      <h2 class="title">Card Title</h2>
      <p class="description">...</p>
    </div>
    <footer class="footer">
      <button type="button" class="action">Read more</button>
    </footer>
  </article>
</div>

<!-- Wrong: no clear root, flat structure, mixed concerns -->
<div class="card-wrapper-outer-container">
  <div class="card-inner">
    <div class="card-image-wrap">...</div>
  </div>
</div>
```

**Rules:**
- The wrapper element (`.card-wrapper`) declares container context in CSS. It is never styled directly.
- The root element (`.card`) is the `@scope` boundary. It carries semantic meaning (`<article>`, `<section>`, `<nav>`).
- Child elements use short, context-free class names (`.title`, `.body`, `.image`) — `@scope` prevents collisions.

### 2.2 Data Attributes — for JavaScript hooks, never for CSS styling

JavaScript controllers select and interact with the DOM exclusively via `data-*` attributes. CSS classes are for styling only.

```html
<!-- data-* for JS, class for CSS — strict separation -->
<div class="card-wrapper"
     data-controller="card"
     data-card-expanded="false">

  <article class="card" data-card-target="root">
    <button type="button"
            class="action"
            data-action="click->card#toggle"
            aria-expanded="false"
            aria-controls="card-body-1">
      Expand
    </button>
    <div class="body"
         id="card-body-1"
         data-card-target="body">
      ...
    </div>
  </article>
</div>
```

**Rules:**
- `data-controller` identifies the JavaScript module responsible for this subtree.
- `data-action` declares the event binding in markup — JavaScript reads this, never hardcodes selectors.
- `data-*-target` marks elements the controller needs to reference.
- Never use `data-*` in CSS selectors (e.g., `[data-expanded="true"] { color: red }`). Use `:has()` or ARIA attributes instead.

### 2.3 ARIA State — the bridge between HTML and CSS

ARIA attributes carry semantic state. CSS uses them as selectors to reflect visual state — no JavaScript class toggling required.

```html
<!-- ARIA state drives both accessibility and CSS -->
<nav class="nav" aria-expanded="false">
  <button type="button"
          class="nav-toggle"
          aria-expanded="false"
          aria-controls="nav-menu"
          aria-label="Open navigation">
    <span class="icon" aria-hidden="true">☰</span>
  </button>
  <ul class="nav-menu" id="nav-menu" role="list">...</ul>
</nav>
```

```css
/* CSS reacts to ARIA state — no .is-open class needed */
@scope (.nav) {
  .nav-menu {
    display: none;
  }

  /* When nav is expanded, show menu */
  :scope[aria-expanded="true"] .nav-menu {
    display: flex;
  }
}
```

**Mandatory ARIA patterns:**

| State | Attribute | CSS hook |
|---|---|---|
| Expanded/collapsed | `aria-expanded="true/false"` | `[aria-expanded="true"]` |
| Selected tab/option | `aria-selected="true/false"` | `[aria-selected="true"]` |
| Current page link | `aria-current="page"` | `[aria-current="page"]` |
| Pressed toggle button | `aria-pressed="true/false"` | `[aria-pressed="true"]` |
| Hidden decorative element | `aria-hidden="true"` | — |
| Loading state | `aria-busy="true"` | `[aria-busy="true"]` |
| Invalid field | `aria-invalid="true"` | `[aria-invalid="true"]` |

**Rule:** JavaScript updates ARIA attributes, not classes, to reflect state changes. CSS reads ARIA attributes as selectors. This makes state visible to assistive technology for free.

---

## 3. Forms — Native Validation First

Forms must use native HTML validation before any JavaScript. The browser provides robust, accessible validation for free.

### 3.1 Form Structure

```html
<form method="post" action="/subscribe" novalidate> <!-- novalidate: use JS-enhanced validation -->
  <fieldset>
    <legend>Contact Information</legend>

    <div class="field">
      <label for="email">
        Email address
        <span class="required" aria-hidden="true">*</span>
      </label>
      <input
        type="email"
        id="email"
        name="email"
        autocomplete="email"
        required
        aria-required="true"
        aria-describedby="email-hint email-error"
        placeholder="you@example.com"
      />
      <p class="hint" id="email-hint">We'll never share your email.</p>
      <p class="error" id="email-error" role="alert" aria-live="polite" hidden>
        Please enter a valid email address.
      </p>
    </div>

  </fieldset>

  <button type="submit">Subscribe</button>
</form>
```

**Rules:**
- Every `<input>` has an associated `<label>` linked via `for`/`id`. Never use `placeholder` as a label.
- `aria-describedby` links the input to both the hint and the error message simultaneously.
- Error messages use `role="alert"` and `aria-live="polite"` — announced by screen readers without focus change.
- The `hidden` attribute removes error messages from the DOM entirely until needed — no `display:none` class required.
- Use `autocomplete` attributes on all personal data fields — this is required for WCAG 1.3.5.

### 3.2 `:has()` for Form State in CSS

The CSS skill's `:has()` patterns require the HTML to be structured correctly. These pairs must align:

```html
<!-- HTML: field wraps label + input -->
<div class="field">
  <label for="username">Username</label>
  <input type="text" id="username" required minlength="3" />
</div>
```

```css
/* CSS: .field:has(input:invalid) triggers error styling */
.field:has(input:user-invalid) {
  --field-color: var(--color-error);
}
```

**Rule:** Every form field must be wrapped in a `.field` container — this is the `:has()` target. Never place bare `<input>` elements without a wrapper.

---

## 4. Images & Media

### 4.1 Responsive Images

Never use a bare `<img>` for content images. Use `srcset` and `sizes` for resolution switching, and `<picture>` for art direction.

```html
<!-- Resolution switching: same image, different densities -->
<img
  src="hero-800.webp"
  srcset="hero-400.webp 400w,
          hero-800.webp 800w,
          hero-1600.webp 1600w"
  sizes="(width >= 1024px) 50vw, 100vw"
  alt="Descriptive alt text describing the content, not the file name"
  width="800"
  height="450"
  loading="lazy"
  decoding="async"
/>

<!-- Art direction: different crops at different viewports -->
<picture>
  <source
    media="(width >= 768px)"
    srcset="hero-wide.webp"
    width="1200" height="600"
  />
  <source
    media="(width < 768px)"
    srcset="hero-square.webp"
    width="600" height="600"
  />
  <img
    src="hero-wide.webp"
    alt="..."
    width="1200" height="600"
    loading="eager"
    fetchpriority="high"
  />
</picture>
```

**Rules:**
- Always set `width` and `height` attributes — prevents layout shift (CLS).
- `loading="lazy"` on all images below the fold. `loading="eager"` + `fetchpriority="high"` on the LCP image.
- `decoding="async"` on all non-critical images.
- Decorative images use `alt=""` (empty, not absent) and `aria-hidden="true"`.
- Never use `<img>` for icons — use inline SVG or `<svg><use>` sprite.

### 4.2 SVG Icons

Inline SVG for interactive or meaningful icons. SVG sprites for repeated icons.

```html
<!-- Meaningful icon with accessible label -->
<button type="button" aria-label="Close dialog">
  <svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24">
    <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2"/>
  </svg>
</button>

<!-- SVG sprite usage (icons defined once in a hidden sprite sheet) -->
<svg aria-hidden="true" focusable="false" width="24" height="24">
  <use href="/icons/sprite.svg#icon-arrow-right" />
</svg>
```

**Rules:**
- Always set `aria-hidden="true"` and `focusable="false"` on decorative SVGs.
- Never use `<img src="icon.svg">` for icons that need to inherit CSS `color` — use inline SVG with `currentColor`.
- Icon-only buttons must have `aria-label` on the button, not on the SVG.

---

## 5. Native Browser Capabilities — No JavaScript Required

Use native HTML elements before reaching for JavaScript implementations.

### 5.1 Native Disclosure — `<details>` / `<summary>`

```html
<!-- Accordion item — no JavaScript -->
<details class="accordion-item">
  <summary class="accordion-trigger">
    <h3 class="accordion-heading">What is your return policy?</h3>
    <span class="accordion-icon" aria-hidden="true"></span>
  </summary>
  <div class="accordion-body">
    <p>You may return any item within 30 days...</p>
  </div>
</details>
```

### 5.2 Native Dialog — `<dialog>`

```html
<!-- Modal dialog — minimal JavaScript needed only for .showModal() -->
<dialog class="modal"
        id="confirm-dialog"
        aria-labelledby="dialog-title"
        aria-describedby="dialog-desc">
  <header class="modal-header">
    <h2 class="modal-title" id="dialog-title">Confirm deletion</h2>
    <button type="button" class="modal-close" aria-label="Close dialog">
      <svg aria-hidden="true" focusable="false">...</svg>
    </button>
  </header>
  <div class="modal-body" id="dialog-desc">
    <p>This action cannot be undone. Are you sure?</p>
  </div>
  <footer class="modal-footer">
    <button type="button" class="action action--secondary">Cancel</button>
    <button type="button" class="action action--danger">Delete</button>
  </footer>
</dialog>
```

### 5.3 Native Popover — `popover` attribute

```html
<!-- Tooltip / popover — zero JavaScript -->
<button type="button"
        popovertarget="info-popover"
        popovertargetaction="toggle">
  More info
</button>

<div id="info-popover"
     popover="auto"
     class="popover"
     role="tooltip">
  <p>This is additional context.</p>
</div>
```

**Rule:** Exhaust native HTML capabilities before writing JavaScript. `<details>`, `<dialog>`, `popover`, `<input type="date">`, `<datalist>` all provide browser-native behavior for free.

---

## 6. Project File Structure — HTML Only

HTML files are organized by type: layouts define the shell, templates compose full pages, partials are reusable fragments. This mirrors the component structure of the CSS skill.

### 6.1 Directory Structure

```
html/
├── layouts/
│   ├── base.html               ← Root shell: <html>, <head>, <body>, skip link, landmark structure
│   ├── sidebar.html            ← Base + <aside> column layout
│   └── fullwidth.html          ← Base with no sidebar, full-width <main>
│
├── templates/
│   ├── home.html               ← Composes layout + sections for the homepage
│   ├── about.html              ← Composes layout + sections for the about page
│   ├── article.html            ← Composes layout + article-specific sections
│   └── contact.html            ← Composes layout + form sections
│
├── sections/
│   ├── hero.html               ← Full-width hero section (<section> with heading)
│   ├── features.html           ← Feature grid section
│   ├── testimonials.html       ← Testimonials section
│   ├── pricing.html            ← Pricing table section
│   ├── cta.html                ← Call-to-action banner
│   └── contact-form.html       ← Contact form section
│
├── components/
│   ├── card.html               ← Reusable card component (<article class="card">)
│   ├── button.html             ← Button variants
│   ├── modal.html              ← <dialog> modal shell
│   ├── nav.html                ← Site navigation
│   ├── breadcrumb.html         ← <nav aria-label="Breadcrumb"> + <ol>
│   └── pagination.html         ← <nav aria-label="Pagination"> + <ol>
│
└── icons/
    └── sprite.svg              ← SVG symbol sprite — all icons defined once, referenced everywhere
```

### 6.2 Layer Responsibilities — strict

| Folder | Role | Contains |
|---|---|---|
| `layouts/` | Shell | `<html>`, `<head>`, `<body>`, landmarks, skip link, `<link>` to CSS, `<script>` tags. No content. |
| `templates/` | Page assembly | Extends a layout. Composes sections in page order. No component-level markup. |
| `sections/` | Content blocks | `<section>` or `<article>` with a heading. Composed of components. Corresponds 1:1 to a CSS component file. |
| `components/` | Atoms & molecules | The smallest reusable units. A card, a button group, a dialog. Each maps to a `@scope` boundary in CSS. |
| `icons/` | SVG assets | SVG symbol definitions only. Never styled here — styled via `currentColor` in CSS. |

### 6.3 `layouts/base.html` — the canonical shell

The base layout defines everything that is present on every page. Content slots are left empty.

```html
<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="" />  <!-- Filled per template -->

  <!-- Preconnect for external fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />

  <!-- Critical CSS loaded synchronously -->
  <link rel="stylesheet" href="/styles/main.css" />

  <!-- Favicon set -->
  <link rel="icon" type="image/svg+xml" href="/icons/favicon.svg" />
  <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />

  <title><!-- Page title --></title>
</head>
<body>

  <!-- Skip link: first focusable element, always -->
  <a href="#main-content" class="skip-link">Skip to main content</a>

  <!-- SVG sprite: hidden, referenced by <use> throughout the page -->
  <svg aria-hidden="true" style="display:none;">
    <!-- Symbols injected here or loaded via JS -->
  </svg>

  <header class="site-header" role="banner">
    <!-- nav partial injected here -->
  </header>

  <main id="main-content" tabindex="-1">
    <!-- Template content injected here -->
  </main>

  <footer class="site-footer" role="contentinfo">
    <!-- footer nav partial injected here -->
  </footer>

  <!-- Non-critical JS loaded at end of body -->
  <script type="module" src="/js/main.js"></script>
</body>
</html>
```

**Rules:**
- `lang` attribute is always set on `<html>`. Use IETF language tags (`en`, `es`, `fr-CA`).
- `<main id="main-content" tabindex="-1">` — the `tabindex="-1"` allows skip links to programmatically focus it.
- CSS is loaded in `<head>` with `<link rel="stylesheet">` — never deferred.
- JavaScript is loaded at end of `<body>` with `type="module"` — always deferred by default.
- SVG sprite is inlined at the top of `<body>` with `display:none` — available to all `<use>` references on the page.

### 6.4 Component File Pattern — mapping HTML to CSS scope

Each component file contains exactly one root element. Its class name maps directly to the `@scope` boundary in the corresponding CSS file.

```html
<!-- components/card.html -->
<!-- CSS: styles/components/card.css → @scope (.card) { ... } -->

<div class="card-wrapper">                     <!-- CSS: container-type: inline-size -->
  <article class="card"                        <!-- CSS: @scope (.card) :scope { ... } -->
           data-controller="card">             <!-- JS: card controller mounts here -->

    <figure class="image-wrapper">
      <img
        class="image"
        src=""
        alt=""
        width="800"
        height="450"
        loading="lazy"
        decoding="async"
      />
    </figure>

    <div class="body">
      <header class="card-header">
        <h3 class="title"><!-- Card title --></h3>
        <ul class="tag-list" role="list" aria-label="Tags">
          <li><span class="tag"><!-- Tag --></span></li>
        </ul>
      </header>
      <p class="description"><!-- Description --></p>
    </div>

    <footer class="footer">
      <a href="" class="action">Read article</a>
      <button type="button"
              class="save"
              aria-pressed="false"
              aria-label="Save article">
        <svg aria-hidden="true" focusable="false" width="20" height="20">
          <use href="/icons/sprite.svg#icon-bookmark" />
        </svg>
      </button>
    </footer>

  </article>
</div>
```

### 6.5 Section File Pattern — page-level blocks

Sections are composed of components. Each section corresponds to a visual block on the page and maps to a CSS `@scope` boundary.

```html
<!-- sections/features.html -->
<!-- CSS: styles/components/features.css → @scope (.features) { ... } -->

<section class="features" aria-labelledby="features-heading">

  <header class="features-header">
    <h2 class="features-title" id="features-heading">Why choose us</h2>
    <p class="features-subtitle">Everything you need, nothing you don't.</p>
  </header>

  <ul class="features-grid" role="list">
    <li>
      <!-- card.html component injected here -->
    </li>
  </ul>

</section>
```

---

## 7. `<head>` Checklist — Required on Every Page

The `<head>` is not optional scaffolding. Every tag has a purpose.

```html
<head>
  <!-- Encoding: always first -->
  <meta charset="UTF-8" />

  <!-- Viewport: always second -->
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />

  <!-- SEO -->
  <meta name="description" content="150 chars max, unique per page" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="https://example.com/current-page" />

  <!-- Open Graph (social sharing) -->
  <meta property="og:title" content="Page Title" />
  <meta property="og:description" content="Page description" />
  <meta property="og:image" content="https://example.com/og-image.jpg" />
  <meta property="og:url" content="https://example.com/current-page" />
  <meta property="og:type" content="website" />

  <!-- Performance: preconnect before fonts load -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />

  <!-- Preload LCP resource (hero image or font) -->
  <link rel="preload" as="image" href="/images/hero.webp" fetchpriority="high" />
  <link rel="preload" as="font" href="/fonts/DisplayFont-Variable.woff2" type="font/woff2" crossorigin />

  <!-- Stylesheets: synchronous, in <head> -->
  <link rel="stylesheet" href="/styles/main.css" />

  <!-- Favicons -->
  <link rel="icon" type="image/svg+xml" href="/icons/favicon.svg" />
  <link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32.png" />
  <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
  <link rel="manifest" href="/site.webmanifest" />

  <!-- Theme color (browser UI on mobile) -->
  <meta name="theme-color" content="#1a1a2e" />

  <title>Page Title — Site Name</title>
</head>
```

---

## 8. Anti-Patterns — Never Do These

**Semantics:**
- Never use `<div>` or `<span>` for interactive elements — use `<button>` or `<a>`
- Never use `<section>` without a heading — use `<div>` or `<article>` instead
- Never use `<b>` or `<i>` for emphasis — use `<strong>` or `<em>`
- Never use `<br>` for spacing — use CSS `margin` or `gap`
- Never use `<table>` for layout — use CSS Grid or Flexbox
- Never use heading tags (`<h1>`–`<h6>`) for visual sizing — use CSS `font-size`

**Accessibility:**
- Never omit `alt` on `<img>` — use `alt=""` for decorative images, never absent
- Never use `placeholder` as a substitute for `<label>`
- Never use `tabindex` values greater than `0` — it breaks natural focus order
- Never use `aria-label` on non-interactive elements when visible text already labels them
- Never toggle visibility with CSS `visibility: hidden` on focused elements — use `hidden` attribute

**Structure:**
- Never place JavaScript `<script>` tags in `<head>` without `defer` or `type="module"`
- Never use `onclick` attributes in HTML — use `data-action` and event delegation in JS
- Never use CSS classes as JavaScript selectors — use `data-*` attributes
- Never write `<input>` elements without an associated `<label>`
- Never use `<div class="btn">` — use `<button type="button">`

---

**Remember:** HTML is the contract between your content, the browser, and the user. Semantic markup is not a best practice — it is the foundation that makes CSS architecture and JavaScript controllers possible. Every element you choose defines what can be built on top of it.
