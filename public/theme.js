// Day/night theme switch (liquid-glass slider).
// - No stored choice: follow the system (live).
// - Click / tap / Space / Enter on the switch: switch to the opposite of the
//   theme currently shown and store it, unless that equals the current system
//   theme, in which case the stored key is cleared and the page follows the
//   system again.
// - A click animates the change with the View Transitions API, a 200ms
//   cross-fade (same as toolome.bio: --dur-base 200ms, --ease-std
//   cubic-bezier(.2, 0, 0, 1)). Initial load, live OS changes and cross-tab
//   sync switch instantly. prefers-reduced-motion: instant.
// Also handles the theme-color meta for manual choices.
(function () {
  var k = 'yonghaoz-theme'
  var root = document.documentElement
  var mq = window.matchMedia('(prefers-color-scheme: dark)')
  var rm = window.matchMedia('(prefers-reduced-motion: reduce)')
  var colors = { light: '#f7f7f4', dark: '#1c1b19' }

  function stored() {
    try {
      var m = localStorage.getItem(k)
      if (m === 'light' || m === 'dark') return m
    } catch { /* storage unavailable */ }
    return null
  }

  function systemTheme() {
    return mq.matches ? 'dark' : 'light'
  }

  function apply() {
    var s = stored()
    var theme = s || systemTheme()
    root.setAttribute('data-theme', theme)
    root.style.colorScheme = theme
    var active = document.querySelector('meta[name="theme-color"][data-theme-active]')
    if (!s) {
      // Let the media-scoped tags follow the OS natively.
      if (active) active.parentNode.removeChild(active)
    } else {
      if (!active) {
        active = document.createElement('meta')
        active.setAttribute('name', 'theme-color')
        active.setAttribute('data-theme-active', '')
        // Insert first so it takes precedence over the media-scoped tags.
        var first = document.querySelector('meta[name="theme-color"]')
        if (first) first.parentNode.insertBefore(active, first)
        else document.head.appendChild(active)
      }
      active.setAttribute('content', colors[theme])
    }
    var btns = document.querySelectorAll('.theme-toggle')
    for (var j = 0; j < btns.length; j++) {
      btns[j].setAttribute('aria-checked', theme === 'dark' ? 'true' : 'false')
      btns[j].setAttribute('data-synced', '')
    }
  }

  function toggle() {
    var shown = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
    var next = shown === 'dark' ? 'light' : 'dark'
    try {
      if (next === systemTheme()) localStorage.removeItem(k)
      else localStorage.setItem(k, next)
    } catch { /* storage unavailable */ }
    apply()
  }

  var token = 0

  function unlock(t) {
    if (t !== token) return
    root.classList.remove('theme-switching')
    root.removeAttribute('data-switch-hold')
  }

  // Toolome-style cross-fade for user-initiated switches only. While the
  // snapshots cross-fade the live switch is hidden, so the thumb is held at its
  // old position and slides (spring ease) once the cross-fade has finished.
  function toggleAnimated() {
    if (rm.matches || typeof document.startViewTransition !== 'function') {
      toggle()
      return
    }
    var t = ++token
    root.classList.add('theme-switching')
    root.setAttribute('data-switch-hold', root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light')
    try {
      var vt = document.startViewTransition(toggle)
      var done = function () { unlock(t) }
      if (vt.finished) vt.finished.then(done, done)
      else requestAnimationFrame(done)
      setTimeout(done, 1500)
    } catch {
      token++
      root.classList.remove('theme-switching')
      root.removeAttribute('data-switch-hold')
      toggle()
    }
  }

  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('.theme-toggle') : null
    if (!btn) return
    toggleAnimated()
  })

  // React may mount the switch after DOMContentLoaded (hash routes): sync it.
  if (window.MutationObserver) {
    new MutationObserver(function () {
      var b = document.querySelector('.theme-toggle:not([data-synced])')
      if (!b) return
      var dark = root.getAttribute('data-theme') === 'dark'
      var all = document.querySelectorAll('.theme-toggle')
      for (var j = 0; j < all.length; j++) {
        all[j].setAttribute('data-synced', '')
        all[j].setAttribute('aria-checked', dark ? 'true' : 'false')
      }
    }).observe(document.documentElement, { childList: true, subtree: true })
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply)
  else apply()

  if (mq.addEventListener) mq.addEventListener('change', apply)
  else if (mq.addListener) mq.addListener(apply)
  window.addEventListener('storage', function (e) { if (e.key === k || e.key === null) apply() })
})()
