# Accepted liquid-glass and Blog language-switch rules

This document records the interface rules that are live and accepted on `main` of `YonghaoZhao722/yonghaoz.com` at `3fb746a` (merge of PR #6). Later changes must keep these rules. A small supporting adjustment is allowed only when a glass integration actually requires it.

Repository paths are relative to the repository root.

## 1. Top-nav liquid-glass lens

When the selected item moves or is dragged, the lens is clear refracting glass: the navigation track and labels underneath are magnified or bent. This holds in light and dark, and on desktop and mobile.

Desktop appearance is the accepted current look, including labels being cut where the lens edge crosses them. Do not change that look, and do not try to stop the slicing.

The mobile menu stays vertical: items stack in a column, keep the original item size and spacing, and the lens travels vertically. Do not turn it into a horizontal bar.

Current implementation:

- Lens component: `GlassLens` in `src/components/liquid-glass/glass-lens.tsx`. The engine and companion files live in `src/components/liquid-glass/` (`engine.ts`, `dom-snapshot.ts`, `glass-layer.tsx`, `glass-surface.tsx`, `glass-adapt.ts`). Keep the upstream engine and its constants.
- Desktop navigation: `TopNavigation` in `src/App.jsx`. `GlassLens` must be the first child of `[data-glass-host]`, with `orientation="horizontal"`. The outer capsule still comes from `NavigationGlass` (`liquid-glass-react`).
- Mobile menu: `MobileMenu` in `src/App.jsx`. `GlassLens` mounts when the menu is open, with `orientation="vertical"`. Layout is in `src/App.css` under `@media (max-width: 800px)`: `.mobile-menu__list` uses `flex-direction: column`.
- Resting selection: `.nav-glass-highlight` in `src/App.css`. The lens color comes from `--nav-lens-fill` (light `#ffffff`, dark `#3a3a3c`).
- Without WebGL2, or when reduced motion is on, the highlight jumps to the target item (`glass-lens.tsx`, `engine.ts`).

## 2. Navigation label font and weight

Navigation labels use the original `var(--font-curriculum)`.

- Desktop: weight 400. The active item changes color only; weight stays 400.
- Mobile menu: weight 500; the active item is 600.

Current implementation:

- `--font-curriculum`: `:root` in `src/App.css`.
- Desktop: `.top-nav a` (`font-family: var(--font-curriculum)`, `font-weight: 400`); `.top-nav a.active` sets `color` only.
- Mobile: `.mobile-menu a` is 500; `.mobile-menu a.active` is 600.

## 3. Blog EN / 中文 toggles

The EN / 中文 toggle on the Blog index and on article pages uses the same sliding `GlassLens` as the top navigation.

Current implementation:

- Control: `src/LanguageToggle.jsx`. `GlassLens` is the first child, `orientation="horizontal"`, host `.lang-toggle__items`.
- Index: `LanguageToggle` in `src/Blog.jsx`, `className="blog-hero__toggle"`.
- Articles: RSI post in `src/Blog.jsx` (`compact`); Skyfall post in `src/SkyfallPost.jsx` (`compact`). The COUPLE post currently has no English/Chinese toggle.
- Styles: `.lang-toggle`, `.lang-toggle__items`, and `.lang-toggle__option` in `src/Blog.css`.

## 4. Top-right light / dark toggle

The top-right light / dark toggle uses the same lens motion as the top navigation.

Current implementation:

- `ThemeSwitch` in `src/App.jsx`: `GlassLens value={theme} orientation="horizontal"`.
- Styles: `.theme-switch`, `.theme-switch__items`, and `.theme-switch__option` in `src/App.css`. This control sits outside `.top-nav` so the nav transform does not trap `position: fixed`.
- Theme read/write: `applySiteTheme` / `useResolvedTheme` in `src/theme.js`; first paint and system following in `public/theme.js`.

## 5. Blog English/Chinese switch keeps font size and surrounding positions

On the Blog index and on article pages that have the English/Chinese toggle, switching between English and Chinese keeps font size unchanged and does not move surrounding elements.

Current implementation:

- List row height: `useMatchedRowHeights` in `src/Blog.jsx` uses a hidden list in the other language (`.blog-rows--measure`) to set each row's `min-height` to the taller of the two languages.
- Chinese list and titles keep the English line-height: `.blog-hero__title:lang(zh)`, `.blog-row__title:lang(zh)`, and `.blog-row__excerpt:lang(zh)` in `src/Blog.css`.
- RSI post: `.rsi-post h1` reserves two lines of height; `.rsi-post:lang(zh) .blog-article-prose` matches the English body at 18px / 1.7 (16.5px on narrow screens).
- Skyfall post: `.sf-post--zh .skyfall-prose` matches the English body at 18px / 1.7 (16.5px on narrow screens); the title line-height stays 1.12.

## 6. Existing behavior to keep

Unless a glass change requires a small adjustment, keep:

- Routes: path routing, via `currentPage` in `src/routes.js`. Home is `/`; Experience is `/experience` (legacy `#/experience`, `#education`, and `#experience` redirect there); Blog is `/blog`; Misc is `/misc`; articles are `/blog/automation-moves-at-the-speed-of-verification`, `/blog/couple-implementation-notes`, and `/blog/bilingual-skyfall-stt-and-lora` (also the old path `/blog/bilingual-lora`). Matching hash URLs such as `#/blog/...` redirect to the path URL. Article pages still highlight Blog in the navigation.
- Theme-switch behavior: choose light or dark; follow the system when there is no stored choice; clear `yonghaoz-theme` when the choice matches the system; use View Transitions for a 200ms cross-fade when the user switches. Implementation: `src/theme.js`, `public/theme.js`, and `ThemeSwitch` in `src/App.jsx`.
- Pointer-following highlight: a non-touch pointer moving over the top navigation updates `--glass-x` / `--glass-y` (`updateGlassReflection` in `src/App.jsx`; the highlight is drawn on `.top-nav__glass::before` in `src/App.css`).
- `prefers-reduced-motion`: page transitions, entrance motion, the menu, the theme cross-fade, and the lens spring all respect reduced motion. Related locations include page transitions in `src/App.jsx`, reduce rules in `src/App.css` and `src/Blog.css`, `src/components/liquid-glass/glass-lens.tsx`, `src/components/liquid-glass/engine.ts`, and `public/theme.js`.

## 7. Standing rules from earlier requests

These standing rules come from requests already made on this project:

- Keep the accepted desktop nav look, including labels cut at the lens edge.
- Keep the mobile menu vertical.
- Restore or keep the original nav font unless asked otherwise.
- Blog Chinese must not shift layout.
- Do not merge or deploy unless the owner asks.
- Verify UI changes in the browser in light and dark, desktop and mobile.
