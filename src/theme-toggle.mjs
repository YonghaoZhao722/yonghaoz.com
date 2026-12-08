// Shared theme toggle markup (sun / moon icons), used by the React app and by
// the prerendered GEO pages so every page has the same control.
// Day/night button: the icon shows the theme a click will switch to
// (moon while light is shown, sun while dark is shown).
const sun = '<svg class="theme-icon theme-icon--sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>'
const moon = '<svg class="theme-icon theme-icon--moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>'

export const themeToggleHtml = `<button type="button" class="theme-toggle" aria-label="Switch to dark theme" title="Switch to dark theme">${sun}${moon}</button>`

// Blocking head script: resolves the theme before first paint (no flash).
// Stored choice: localStorage 'yonghaoz-theme' = 'light' | 'dark'. No stored choice = follow system.
export const themeInitScript = `(function(){var k='yonghaoz-theme',m=null;try{m=localStorage.getItem(k)}catch(e){}var dark=(m==='light'||m==='dark')?m==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;var r=document.documentElement;r.setAttribute('data-theme',dark?'dark':'light');r.style.colorScheme=dark?'dark':'light'})()`

export const themeColorMetas = `<meta name="theme-color" content="#f7f7f4" media="(prefers-color-scheme: light)">\n    <meta name="theme-color" content="#1c1b19" media="(prefers-color-scheme: dark)">`

