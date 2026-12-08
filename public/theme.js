// Theme toggle (system -> light -> dark -> system) + live OS changes + cross-tab sync.
(function () {
  var k = 'yonghaoz-theme'
  var root = document.documentElement
  var mq = window.matchMedia('(prefers-color-scheme: dark)')
  var order = ['system', 'light', 'dark']
  var labels = { system: 'System theme', light: 'Light theme', dark: 'Dark theme' }
  var colors = { light: '#f7f7f4', dark: '#1c1b19' }

  function mode() {
    try {
      var m = localStorage.getItem(k)
      if (m === 'light' || m === 'dark') return m
    } catch { /* storage unavailable */ }
    return 'system'
  }

  function apply(m) {
    var dark = m === 'dark' || (m === 'system' && mq.matches)
    var theme = dark ? 'dark' : 'light'
    root.setAttribute('data-theme', theme)
    root.setAttribute('data-theme-mode', m)
    root.style.colorScheme = theme
    if (m === 'system') {
      // Let the media-scoped tags follow the OS natively.
      var active = document.querySelector('meta[name="theme-color"][data-theme-active]')
      if (active) active.parentNode.removeChild(active)
    } else {
      var el = document.querySelector('meta[name="theme-color"][data-theme-active]')
      if (!el) {
        el = document.createElement('meta')
        el.setAttribute('name', 'theme-color')
        el.setAttribute('data-theme-active', '')
        // Insert first so it takes precedence over the media-scoped tags.
        var first = document.querySelector('meta[name="theme-color"]')
        if (first) first.parentNode.insertBefore(el, first)
        else document.head.appendChild(el)
      }
      el.setAttribute('content', colors[theme])
    }
    var next = order[(order.indexOf(m) + 1) % order.length]
    var btns = document.querySelectorAll('.theme-toggle')
    for (var j = 0; j < btns.length; j++) {
      btns[j].setAttribute('aria-label', labels[m] + ', switch to ' + labels[next].split(' ')[0].toLowerCase())
      btns[j].setAttribute('title', labels[m] + ' (click for ' + labels[next].split(' ')[0].toLowerCase() + ')')
    }
  }

  function setMode(m) {
    try {
      if (m === 'system') localStorage.removeItem(k)
      else localStorage.setItem(k, m)
    } catch { /* storage unavailable */ }
    apply(m)
  }

  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('.theme-toggle') : null
    if (!btn) return
    var m = mode()
    setMode(order[(order.indexOf(m) + 1) % order.length])
  })

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { apply(mode()) })
  else apply(mode())

  var onSystemChange = function () { if (mode() === 'system') apply('system') }
  if (mq.addEventListener) mq.addEventListener('change', onSystemChange)
  else if (mq.addListener) mq.addListener(onSystemChange)
  window.addEventListener('storage', function (e) { if (e.key === k || e.key === null) apply(mode()) })
})()
