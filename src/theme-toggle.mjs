// Shared theme switch markup (liquid-glass slider: sun on the left, moon on
// the right, a frosted glass thumb that slides to the theme currently shown),
// used by the React app and by the prerendered GEO pages so every page has
// the same control.
const sun = '<svg class="theme-switch__icon theme-switch__icon--sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>'
const moon = '<svg class="theme-switch__icon theme-switch__icon--moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>'

// role="switch": aria-checked="true" means the dark theme is on.
// The class "theme-toggle" is kept as the click hook for /theme.js.
export const themeToggleHtml = `<button type="button" class="theme-toggle theme-switch" role="switch" aria-checked="false" aria-label="Dark theme" title="Dark theme"><span class="theme-switch__thumb" aria-hidden="true"></span>${sun}${moon}</button>`

// Blocking head script: resolves the theme before first paint (no flash).
// Stored choice: localStorage 'yonghaoz-theme' = 'light' | 'dark'. No stored choice = follow system.
export const themeInitScript = `(function(){var k='yonghaoz-theme',m=null;try{m=localStorage.getItem(k)}catch(e){}var dark=(m==='light'||m==='dark')?m==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;var r=document.documentElement;r.setAttribute('data-theme',dark?'dark':'light');r.style.colorScheme=dark?'dark':'light'})()`

export const themeColorMetas = `<meta name="theme-color" content="#f7f7f4" media="(prefers-color-scheme: light)">\n    <meta name="theme-color" content="#1c1b19" media="(prefers-color-scheme: dark)">`
