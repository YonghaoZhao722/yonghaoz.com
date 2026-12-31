# Accepted interface rules for navigation, page motion and Blog

The glass and language controls follow the design accepted in PR #6. The sections below also record site-wide interaction and layout decisions. Preserve these behaviors when changing shared components or adding pages.

Repository paths are relative to the repository root.

## 1. Top-nav liquid-glass lens

When the selected item moves or is dragged, the lens is clear refracting glass: the navigation track and labels underneath are magnified or bent. This holds in light and dark, and on desktop and mobile.

Desktop appearance is the accepted current look, including labels being cut where the lens edge crosses them. Do not change that look, and do not try to stop the slicing.

The mobile menu expands into a centred 302 × 42px capsule that only shrinks if the viewport cannot fit it with 12px margins. Below 608px it replaces the top-left button. From 608px through 800px the menu icon turns into a close icon on a stationary 40px circular plate. Only the active link has a lens once the menu opens. The theme switch hides until the menu closes. Tapping either empty end of the header dismisses the menu on click, keeping the same touch from activating a revealed button.

Scrolling 24px back towards the top opens the mobile menu. Scrolling down 24px closes an automatically opened menu. A menu opened with the button stays open while scrolling.

Current implementation:

- Lens component: `GlassLens` in `src/components/liquid-glass/glass-lens.tsx`. The engine and companion files live in `src/components/liquid-glass/` (`engine.ts`, `dom-snapshot.ts`, `glass-layer.tsx`, `glass-surface.tsx`, `glass-adapt.ts`). Keep the upstream engine and its constants.
- Desktop navigation: `TopNavigation` in `src/App.jsx`. `GlassLens` must be the first child of `[data-glass-host]`, with `orientation="horizontal"`.
- Desktop and mobile navigation, the menu button, the theme switch and both sizes of language toggle use `src/components/FloatingGlass.jsx`. Its stationary `GlassLayer` refracts the outer 18% of the height (up to 8px). The clear centre uses a translucent tint behind the labels without blurring the page. The static paper and profile pages use a CSS tint for their theme switch.
- The trigger and the four links share one `GlassLens` in `.mobile-menu`. The lens moves between the trigger's 32px circle and the active link in 300ms. The leading edge reaches peak speed around 80ms. A slower spring pulls the trailing edge along, so the lens continues stretching as the front slows down. The track opens ahead of the lens and closes behind it. The labels fade over the lens so they remain sharp.
- The mobile track paints the shared tint on two fixed-size halves. They move at different speeds and meet at the centre. The rim and shadow move with them throughout the transition. The lens canvas only extends as far as the last tab plus shadow padding.
- Desktop and mobile navigation, the theme switch and the Blog language toggle use `restingGlass` to keep the WebGL lens behind the selected label or icon at rest. Press and release use the same spring in opposite directions. The CSS highlight serves as a fallback until the first frame renders.
- Without WebGL2, or when reduced motion is on, the highlight jumps to the target item (`glass-lens.tsx`, `engine.ts`).

## 2. Navigation label font and weight

Navigation labels use the original `var(--font-curriculum)`.

- Desktop and mobile use 14px labels at weight 400. The active item changes color only.

Current implementation:

- `--font-curriculum`: `:root` in `src/App.css`.
- `.top-nav a` and `.mobile-menu a` share a single typography rule.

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

- `ThemeSwitch` in `src/App.jsx` uses `GlassLens` with `restingGlass`. Each 40px hit area surrounds a 32px circular lens, matching the mobile menu button. The lens uses the same radius on both axes throughout the press and release.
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
- Desktop and mobile navigation, the theme switch and the Blog language toggle use `updateGlassReflection` in `src/glassReflection.js` to track non-touch pointers. Their `::after` highlights in `src/App.css` sit below the labels.
- `prefers-reduced-motion`: page transitions, entrance motion, the menu, the theme cross-fade, and the lens spring all respect reduced motion. Related locations include page transitions in `src/App.jsx`, reduce rules in `src/App.css` and `src/Blog.css`, `src/components/liquid-glass/glass-lens.tsx`, `src/components/liquid-glass/engine.ts`, and `public/theme.js`.

## 7. Standing rules from earlier requests

These standing rules come from requests already made on this project:

- Keep the accepted desktop nav look, including labels cut at the lens edge.
- Restore or keep the original nav font unless asked otherwise.
- Blog Chinese must not shift layout.
- Do not merge or deploy unless the owner asks.
- Verify UI changes in the browser in light and dark, desktop and mobile.

## 8. Navigation responds independently of page transitions

The lens follows the selected destination immediately. The previous page can still be fading out when the lens moves. Page rendering and the lens animation must never wait for one another.

- On click or keyboard selection, start moving the lens as soon as the destination changes. On drag, follow the pointer and settle directly on the chosen item at release. Never snap back to the previous item while waiting for content.
- The latest destination wins. Cancel stale transitions on rapid input, including a return to the page still on screen. Back and Forward must keep the lens and final content in sync.
- In `src/App.jsx`, `useNavigationPage` reads the route independently of the displayed page. Keep the 220 ms fade-out and 220 ms fade-in scoped to the content. Neither duration is a delay for the controls.

## 9. Page entry and perceived loading time

Start rendering the whole page on entry. Stagger only the visual entrance, from top to bottom, with a subtle fade and small upward movement. Scrolling must never be required to load or reveal the next section.

- Apply this to Home, Experience, Blog, Misc and every article, including direct visits. Animate every News row individually. Keep the Blog index's existing stagger.
- `src/entryMotion.js` schedules entries together at 40 ms intervals. On long articles, stagger only the first eight eligible elements. Keep everything after them immediately visible so readers can jump straight to a later section.
- With reduced motion enabled, show content immediately and keep selection feedback intact.

## 10. Layout and Blog presentation

- Preserve the tuned Home layout and Experience entry typography. Only the two Experience section headings use the revised heading style. Page fonts must never override navigation labels.
- In dark mode, school logos have transparent outer backgrounds. Preserve white areas inside the Brown and Southwest Jiaotong University marks.
- Keep the Blog heading “Blog & technical notes.” and align the language control with the bottom of the header. Show the unpadded post count and update date, e.g. “3 posts · updated Dec 2026”. Omit topic filters and category lists.
- Keep the row background unchanged on hover. Draw both the top and bottom accent lines from left to right.
- Use the same centered reading column across posts. In `src/Blog.css`, prose is capped at 720 px and figures can extend to 892 px. Both must fit narrow screens.
- In English articles, translate Chinese phrases alongside the original examples. Remove identifying details from examples and figures.

## 11. Figure interactions

Use the site's muted palette and keep labels readable in both themes. Indicate interactivity through the controls themselves. Do not make buttons float or bounce when a chart enters the viewport.

- **LoRA** — Show flow along the connectors from left to right on desktop. Hovering a Figure 2 legend item highlights its line. Keep keyboard focus and tap equivalents.
- **COUPLE** — Give highlighted storage rows enough padding on all sides. Keep “Label agreement on full sections” static on hover. In the index illustration, vary individual point offsets so rotation alone cannot align the clouds.
- **RSI** — Keep the upper-right quadrant emphasized even when another is selected. Strengthen its emphasis subtly when selected. In the index illustration, use short horizontal strokes to represent text in each quadrant.

## 12. Regression checks for motion changes

1. Click across tabs, drag in both directions and release, then reverse a selection during fade-out. Check that the lens responds before the old content disappears and that only the final destination remains selected.
2. Open an article directly and jump to the end immediately. Check that the body is visible and no control bounces. Return Home and check the entrance of the second and last News rows.
3. Repeat on the horizontal mobile menu and with reduced motion. Check that changing language or theme preserves the surrounding layout and navigation typography.
