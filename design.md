# RHUEL Design System (`design.md`)

This document defines the visual language, design tokens, layout architecture, component patterns, and motion choreography for **RHUEL**. Any agent or developer adding sections, routes, or components to this repository should follow this specification so new work matches the existing storefront seamlessly.

---

## 1. Design Philosophy & Brand Identity

- **Aesthetic:** High-contrast, warm-monochrome editorial fashion storefront (*RHUEL — New Collection 2026*).
- **Geometry Rule:** Sharp `0px` border radius on all buttons, inputs, cards, badges, dialogs, and slide-over panels. Circular `50%` radius is reserved strictly for icon-only controls (`.panel-close`, `.panel-remove`, `.wishlist-toggle`).
- **Editorial Markers:**
  - Numbered section kickers: `01 / 06`, `02 / COLLECTIONS`, `03 / N E W S E A S O N`, `05 / THE RHUEL EDIT`.
  - Spaced-letter uppercase statements in the hero (e.g., `F A S H I O N / T H A T M O V E S / W I T H Y O U .`) paired with a `42px` horizontal rule (`.short-rule`).
  - Uppercase micro-labels for navigation, CTAs, badges, and metadata.

---

## 2. Color System (OKLCH)

All colors in `src/styles.css` are defined in **OKLCH** format. Never introduce hex, RGB, or HSL literals for theme tokens.

### Brand Palette (`:root` in `src/styles.css`)

| Token | Value | Role |
| :--- | :--- | :--- |
| `--rhu-paper` | `oklch(0.9731 0.0041 91.45)` | Primary page background, product section, modals, light text on dark |
| `--rhu-stone` | `oklch(0.9124 0.0055 95.1)` | Navigation bar & hero background |
| `--rhu-service` | `oklch(0.9246 0.0055 95.1)` | Service benefits strip & product image placeholder surface |
| `--rhu-pale` | `oklch(0.8262 0.0056 95.11)` | Campaign panel background & gradient scrim |
| `--rhu-ink` | `oklch(0.1591 0 89.88)` | Primary foreground text, category section background |
| `--rhu-footer` | `oklch(0.173 0 89.88)` | Footer background, primary CTA hover state, category image backdrop |
| `--rhu-action` | `oklch(0.1344 0 89.88)` | Primary CTA fill (`.hero-shop-button`, `.campaign-button`, `.panel-action`) |
| `--rhu-black` | `oklch(0 0 0)` | Preloader curtain, announcement bar, hero display wordmark, modal backdrop |

### Semantic Tokens & Opacity Mixing

- Semantic shadcn tokens (`--background`, `--foreground`, `--primary`, `--secondary`, `--muted`, `--accent`, `--border`, `--input`, `--ring`) map to the `--rhu-*` palette in `:root` and are exposed to Tailwind v4 utilities via `@theme inline` in `src/styles.css`.
- Translucent text, borders, and overlays use CSS `color-mix(in oklab, <token> <percent>%, transparent)`:
  - Secondary/muted copy: `color-mix(in oklab, var(--rhu-ink) 60%–76%, transparent)` on light, `66%–72%` of `--rhu-paper` on dark.
  - Modal backdrop: `color-mix(in oklab, var(--rhu-black) 58%, transparent)`.
  - Glass/frosted quick-view & wishlist pills: `color-mix(in oklab, var(--rhu-paper) 88%–92%, transparent)`.

### Page Surface Alternation Rhythm

Sections alternate light, mid-tone, and dark surfaces to create clear visual chapters:
1. **Announcement Bar:** `--rhu-black` (text `--rhu-paper`)
2. **Header Nav & Hero:** `--rhu-stone` (text `--rhu-ink`, display wordmark `--rhu-black`)
3. **Category Section:** `--rhu-ink` (text `--rhu-paper`)
4. **Campaign Panel:** `--rhu-pale` (text `--rhu-ink`, caption `--rhu-paper`)
5. **Service Benefits:** `--rhu-service` (text `--rhu-ink`)
6. **Products Grid & Overlays:** `--rhu-paper` (text `--rhu-ink`)
7. **Footer:** `--rhu-footer` (text `--rhu-paper`)

---

## 3. Typography

- **Font Family:**
  - **Display (`--font-display`):** `"Montserrat", "Helvetica Neue", sans-serif` (weights `500`, `600`, `700`) for wordmarks, hero display, and section titles.
  - **UI & Body (`--font-sans`):** `"Plus Jakarta Sans", "Helvetica Neue", sans-serif` (weights `400`, `500`, `600`, `700`) for navigation, body copy, buttons, and metadata.
  - Loaded via Google Fonts `<link>` in `src/routes/__root.tsx` and mapped in `src/styles.css`.

### Type Scale

| Element / Class | Desktop Size | Mobile (`<=760px`) | Weight | Line Height |
| :--- | :--- | :--- | :--- | :--- |
| `.hero-wordmark` | `244px` (`214px` `<=1120px`) | `100px` (`80px` `<=430px`) | `700` | `0.84` |
| `.campaign-copy h2` | `68px` | `58px` | `700` | `0.98` |
| `.rhu-preloader__text` | `132px` | `96px` | `700` | `1` |
| `.rhu-wordmark` / `.footer-wordmark` | `30px` (`38px` `<=1120px`) | `34px` / `39px` | `600` | `1` |
| `.products-heading-row h2` | `30px` | `23px` | `600` | `1.08` |
| `.quick-view-copy h2` | `28px` | `23px` | `600` | `1.1` |
| `.category-heading h2` | `26px` | `24px` | `600` | `1.08` |
| `.panel-heading h2` / `.dialog-heading h2` | `23px` | `23px` | `600` | — |
| `.category-copy h3` | `19px` | `17px` | `600` | — |
| `.campaign-description` / `.panel-empty p` | `16px` | `16px` | `400` | `1.32` |
| `.product-name-button` / `.panel-item-copy h3` | `14px` | `12px` (`.product-name-button`) | `600` | — |
| `.hero-statement` / `.hero-collection` | `14px` / `13px` | `10px` (`9px` `<=430px`) | `500` | `1.9–2.15` |
| `.nav-categories` | `12px` (`10px` `<=1120px`) | `12px` (drawer) | `500` | — |
| `.section-kicker` / CTAs / utility labels | `9px–11px` | `8px–10px` | `500–600` | — |
| `.product-badge` / `.footer-bottom` | `8px–9px` | `7px–9px` | `600` / `400` | — |

---

## 4. Layout, Containers & Breakpoints

- **Primary Container Width** (`.section-inner`, `.products-inner`, `.campaign-copy`, `.footer-main`, `.footer-bottom`):
  - Desktop: `min(100% - 112px, 1360px)`
  - Tablet (`<= 1120px`): `min(100% - 72px, 1360px)`
  - Mobile (`<= 760px`): `calc(100% - 40px)`
- **Service Grid Width** (`.service-grid`): `min(100% - 112px, 1250px)` desktop → `min(100% - 72px, 1250px)` tablet → `calc(100% - 40px)` mobile.
- **Navigation** (`.rhu-nav`): 3-column grid (`1fr auto 1fr`), `min-height: 88px` desktop (`70px` mobile), horizontal padding `clamp(24px, 5.6vw, 90px)`.

### Responsive Breakpoints

- **`<= 1120px` (Tablet):** Scales down `.hero-wordmark`, `.rhu-wordmark`, nav gaps, container margins, and `.category-tile` thumbnail width (`116px` → `100px`).
- **`<= 760px` (Mobile):**
  - `.nav-categories` collapses into a full-width dropdown drawer (`.nav-categories--open`) toggled by `.mobile-menu-toggle`; utility labels hide, keeping icon buttons (`LOGIN` hidden).
  - `.category-grid` switches from 3 columns to `1fr`.
  - `.service-grid` switches from 4 columns to `repeat(2, minmax(0, 1fr))`.
  - `.product-grid` switches from 4 columns to `repeat(2, minmax(0, 1fr))`.
  - `.quick-view-dialog` stacks from 2 columns to `1fr`.
- **`<= 430px` (Compact Mobile):** Hides `.announcement-links`, shrinks `.hero-wordmark` to `80px`, tightens hero CTA gaps and `.category-tile` thumbnail to `88px`.

---

## 5. Imagery & Iconography

### Photography Treatment

- **Monochrome Filter:** All category, campaign, product, search, cart, wishlist, and quick-view images use `filter: grayscale(1)` and `object-fit: cover`.
- **Hero Cutout:** `.hero-model` uses `object-fit: contain` centered at `left: 50%; transform: translateX(-50%)` above `.hero-wordmark` (`z-index: 2` vs `0`), grounded by a blurred radial ellipse on `.rhu-hero::after`.
- **Campaign Blend:** `.campaign-photo` uses `mix-blend-mode: multiply` over `--rhu-pale`, masked on the left by a linear gradient scrim (`.campaign-panel::before`) so headline copy stays legible.
- **Aspect Ratios:**
  - Category tile: `0.72` (`0.79` on `<= 760px`)
  - Product card: `0.76` (`0.72` on `<= 760px`)
  - Quick-view mobile image: `1.15`

### Iconography

- **Library:** `lucide-react` (`"iconLibrary": "lucide"` in `components.json`).
- **Stroke Style:** Thin architectural strokes (`stroke-width: 1.2` to `1.6`), e.g. `1.45` on `.nav-utility svg`, `1.35` on `.service-item > svg`, `1.6` on `.wishlist-toggle svg`.
- **Directional Arrows:** `ArrowRight` for inline links/CTAs, `ArrowDownRight` for hero scroll CTA, `ArrowUpRight` for quick-view/category/back-to-top actions.

---

## 6. Component & Overlay Patterns

- **UI Primitives:** Built with shadcn/ui (`new-york` style in `components.json`) in `src/components/ui/`, using `Button` and `Input` in `src/components/rhuel-storefront.tsx` styled via semantic class names in `src/styles.css`.
- **Primary CTAs** (`.hero-shop-button`, `.campaign-button`, `.panel-action`):
  - `min-height: 48px`, `border-radius: 0`, `background: var(--rhu-action)`, `color: var(--rhu-paper)`, `font-size: 10px–11px`, `font-weight: 600`.
  - Hover: `background: var(--rhu-footer)` and `transform: translateY(-2px)` on hero/campaign buttons.
- **Underlined Links** (`.underlined-link`, `.category-link`):
  - `border-bottom: 1px solid currentColor`, opacity fades to `0.58` on hover, trailing icon shifts `translateX(3px)`.
- **Product Card** (`.product-card`):
  - Visual container (`.product-visual`) with top-left index (`01`), top-right circular `.wishlist-toggle` (`--saved` fills heart with `var(--rhu-ink)`), bottom-left `.product-badge` (`NEW COLLECTION`), and hover/focus-revealed `.product-quick-view` bar.
  - Image zooms subtly (`scale(1.035)` over `620ms cubic-bezier(0.2, 0.65, 0.3, 1)`) on hover/focus-within.
- **Interaction Layer** (`.interaction-layer`, `z-index: 100`):
  - Shared `.interaction-backdrop` (`58%` `--rhu-black`, closes on click or `Escape` key).
  - `.side-panel` (Cart / Wishlist): right-docked, `min(480px, 100%)`, slides in via `panel-in` (`360ms cubic-bezier(0.2, 0.75, 0.25, 1)`).
  - `.search-dialog` (`min(670px, 100%)`), `.account-dialog` (`min(470px, 100%)`), `.quick-view-dialog` (`min(900px, 100%)`, 2-column split): enter via `dialog-in` (`300ms cubic-bezier(0.2, 0.75, 0.25, 1)`).
- **Focus States:** Explicit `1px solid currentColor` with `outline-offset: 4px` on `.nav-utility`, `.mobile-menu-toggle`, `.product-name-button`, `.footer-bottom a`, `.underlined-link`, and `.category-link`.

---

## 7. Motion, Scroll & Reduced Motion

- **Preloader Curtain (`.rhu-preloader`):** Fullscreen `--rhu-black` overlay (`z-index: 1000`) with `.rhu-preloader__wordmark` animating via `rhu-wordmark-arrive` (`1.35s cubic-bezier(0.16, 1, 0.3, 1)`), exiting at `1350ms` via `translateY(-101%)` (`760ms cubic-bezier(0.76, 0, 0.24, 1)`), and unmounting at `2150ms`.
- **Smooth Scroll & Scroll Choreography:**
  - Dynamically imports `gsap`, `gsap/ScrollTrigger`, and `lenis` on the client in `src/components/rhuel-storefront.tsx`.
  - **Lenis:** `new Lenis({ anchors: true, smoothWheel: true, lerp: 0.09 })`, synced to `gsap.ticker` (`lagSmoothing(0)`) and `ScrollTrigger.update`.
  - **Hero Entrance:** `.hero-wordmark` (`1.25s`, `delay: 0.2`), `.hero-model` (`1.35s`, `x: -86 -> 0`, `delay: 0.28`), `.intro-reveal` (`0.85s`, `stagger: 0.1`, `delay: 0.52`), all `power3.out`.
  - **Section Reveals:** `[data-reveal]` elements animate `autoAlpha: 0 -> 1, y: 28 -> 0` (`0.8s`, `power2.out`, `ScrollTrigger` at `start: "top 88%"`, `once: true`).
  - **Campaign Parallax:** `.campaign-photo` scrubs `yPercent: 5 -> -5`, `scale: 1.06 -> 1` (`scrub: 0.8`).
- **Reduced Motion:**
  - JS skips GSAP/Lenis setup when `window.matchMedia("(prefers-reduced-motion: reduce)").matches` is true.
  - CSS `@media (prefers-reduced-motion: reduce)` forces `animation-duration`, `transition-duration`, and `scroll-behavior` to minimal/auto values.

---

## 8. Agent Implementation Guardrails

- **Tailwind v4 CSS-First:** All theme tokens and custom styles live in `src/styles.css` (no `tailwind.config.js`). Load external fonts via `<link>` in `src/routes/__root.tsx`, never via `@import` of remote URLs in CSS.
- **Architecture Separation (`AGENTS.md`):** Keep the storefront UI and local shopping state in `src/components/rhuel-storefront.tsx` (or browser-side storefront modules) separate from route metadata in `src/routes/`.
- **Checklist for New Sections / Components:**
  1. Choose a surface token from `--rhu-*` that contrasts with adjacent sections.
  2. Use `Inter Tight` and follow the uppercase micro-kicker + bold heading hierarchy.
  3. Keep corners sharp (`0px`) except for circular icon buttons.
  4. Apply `filter: grayscale(1)` to editorial/product photography.
  5. Add `data-reveal` for scroll entrance and ensure full `prefers-reduced-motion` compatibility.
  6. Test layout at desktop (`>1120px`), tablet (`<=1120px`), mobile (`<=760px`), and compact (`<=430px`).
