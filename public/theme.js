// Day/night theme toggle.
// - No stored choice: follow the system (live).
// - Click: switch to the opposite of the theme currently shown and store it,
//   unless that equals the current system theme, in which case the stored key
//   is cleared and the page follows the system again.
// Also handles cross-tab sync and the theme-color meta for manual choices.
(function () {
  var k = 'yonghaoz-theme'
  var root = document.documentElement
  var mq = window.matchMedia('(prefers-color-scheme: dark)')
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
    var target = theme === 'dark' ? 'light' : 'dark'
    var btns = document.querySelectorAll('.theme-toggle')
    for (var j = 0; j < btns.length; j++) {
      btns[j].setAttribute('aria-label', 'Switch to ' + target + ' theme')
      btns[j].setAttribute('title', 'Switch to ' + target + ' theme')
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

  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('.theme-toggle') : null
    if (!btn) return
    toggle()
  })

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply)
  else apply()

  if (mq.addEventListener) mq.addEventListener('change', apply)
  else if (mq.addListener) mq.addListener(apply)
  window.addEventListener('storage', function (e) { if (e.key === k || e.key === null) apply() })
})()
