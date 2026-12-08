// Shared theme toggle markup (sun / moon / monitor icons), used by the React
// nav and by the prerendered GEO pages so every page has the same control.
const sun = '<svg class="theme-icon theme-icon--light" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>'
const moon = '<svg class="theme-icon theme-icon--dark" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>'
const monitor = '<svg class="theme-icon theme-icon--system" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12.5" rx="2"/><path d="M8.5 20.5h7M12 16.5v4"/></svg>'

export const themeToggleHtml = `<button type="button" class="theme-toggle" aria-label="System theme, switch to light" title="System theme (click for light)">${sun}${moon}${monitor}</button>`

export const themeInitScript = `(function(){var k='yonghaoz-theme',m=null;try{m=localStorage.getItem(k)}catch(e){}var mode=(m==='light'||m==='dark')?m:'system';var dark=mode==='dark'||(mode==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;r.setAttribute('data-theme',dark?'dark':'light');r.setAttribute('data-theme-mode',mode);r.style.colorScheme=dark?'dark':'light'})()`

export const themeColorMetas = `<meta name="theme-color" content="#f7f7f4" media="(prefers-color-scheme: light)">\n    <meta name="theme-color" content="#1c1b19" media="(prefers-color-scheme: dark)">`
