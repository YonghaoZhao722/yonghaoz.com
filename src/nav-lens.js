// Liquid-glass lens for the nav selection pill.
// The moving droplet is a body-level layer. Chromium will not sample page
// pixels through a backdrop filter that sits inside the transformed nav, so
// the lens lives outside that stacking context and refracts the labels and
// page text behind it.

const SVG_NS = 'http://www.w3.org/2000/svg'

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

export function lensMagnification(mode = 'idle') {
  if (mode === 'drag') return 1.42
  if (mode === 'press' || mode === 'slide') return 1.22
  return 1
}

// Pixel offsets for feDisplacementMap. A negative dx samples toward the
// focus, so the label and the page behind the droplet grow. Magnification
// stays even through the middle of the glass and eases only in the rim, so
// a word scales up without its strokes shearing apart.
export function sampleLens(x, y, width, height, mode = 'drag', focusX = width / 2, focusY = height / 2) {
  if (width <= 0 || height <= 0) return { dx: 0, dy: 0 }

  const radius = Math.min(width, height) / 2
  const cx = x + 0.5 - width / 2
  const cy = y + 0.5 - height / 2
  const qx = Math.abs(cx) - (width / 2 - radius)
  const qy = Math.abs(cy) - (height / 2 - radius)
  const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - radius
  if (outside > 0) return { dx: 0, dy: 0 }

  const magnify = lensMagnification(mode)
  if (magnify <= 1) return { dx: 0, dy: 0 }

  const depth = clamp(-outside / Math.max(radius, 1), 0, 1)
  // Keep magnification even across the word, then ease it off before the
  // rim. A steep shift at the edge tears a letter the droplet only partly
  // covers, and a dome across the whole word shears the strokes.
  const rim = 0.62
  const edge = clamp(depth / rim, 0, 1)
  const dome = edge * edge * (3 - 2 * edge)
  const localMag = 1 + (magnify - 1) * dome
  const px = x + 0.5 - focusX
  const py = y + 0.5 - focusY
  return {
    dx: px * (1 / localMag - 1),
    dy: py * (1 / localMag - 1),
  }
}

export function lensScaleForSize(width, height, mode = 'idle', focusX = width / 2, focusY = height / 2) {
  const w = Math.max(1, Math.round(width))
  const h = Math.max(1, Math.round(height))
  let maxAbs = 0.5
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const { dx, dy } = sampleLens(x, y, w, h, mode, focusX, focusY)
      maxAbs = Math.max(maxAbs, Math.abs(dx), Math.abs(dy))
    }
  }
  // SVG displacement is scale * (channel - 0.5), and the channel spans 0..1,
  // so the scale has to be a little more than twice the largest pixel offset.
  return Math.ceil(maxAbs * 2) + 2
}

function supportsBackdropRefraction() {
  if (typeof navigator === 'undefined') return false
  const brands = navigator.userAgentData?.brands
  if (Array.isArray(brands) && brands.length > 0) {
    return brands.some((entry) => /Chromium/i.test(entry.brand))
  }
  const ua = navigator.userAgent || ''
  if (/Firefox|FxiOS/i.test(ua)) return false
  if (/CriOS|FxiOS|EdgiOS/i.test(ua)) return false
  if (/Safari/i.test(ua) && !/Chrome|Chromium|Edg/i.test(ua)) return false
  return /Chrome|Chromium|Edg/i.test(ua)
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// Desktop labels sit in the middle of the pill. Mobile labels are left
// aligned, so the lens has to magnify around the word rather than the
// middle of the wide menu row.
function labelFocus(pill, rect) {
  const fallback = { x: rect.width / 2, y: rect.height / 2 }
  const list = pill.closest('ul')
  if (!list || rect.width < 2 || rect.height < 2) return fallback
  const links = [...list.querySelectorAll('a')]
  if (links.length === 0) return fallback

  const cx = rect.left + rect.width / 2
  const cy = rect.top + rect.height / 2
  let best = links[0]
  let bestDist = Infinity
  for (const link of links) {
    const box = link.getBoundingClientRect()
    const dist = Math.hypot(box.left + box.width / 2 - cx, box.top + box.height / 2 - cy)
    if (dist < bestDist) {
      bestDist = dist
      best = link
    }
  }

  const range = document.createRange()
  range.selectNodeContents(best)
  const text = range.getBoundingClientRect()
  if (text.width < 2 || text.height < 2) return fallback
  return {
    x: text.left + text.width / 2 - rect.left,
    y: text.top + text.height / 2 - rect.top,
  }
}

function ensureSvgRoot() {
  let svg = document.getElementById('nav-lens-filters')
  if (svg) return svg
  svg = document.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('id', 'nav-lens-filters')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('width', '0')
  svg.setAttribute('height', '0')
  svg.style.position = 'absolute'
  svg.style.width = '0'
  svg.style.height = '0'
  svg.style.overflow = 'hidden'
  document.body.appendChild(svg)
  return svg
}

function buildFilter(id) {
  const filter = document.createElementNS(SVG_NS, 'filter')
  filter.setAttribute('id', id)
  filter.setAttribute('x', '0%')
  filter.setAttribute('y', '0%')
  filter.setAttribute('width', '100%')
  filter.setAttribute('height', '100%')
  filter.setAttribute('primitiveUnits', 'userSpaceOnUse')
  filter.setAttribute('color-interpolation-filters', 'sRGB')

  const image = document.createElementNS(SVG_NS, 'feImage')
  image.setAttribute('id', `${id}-map`)
  image.setAttribute('result', 'map')
  image.setAttribute('preserveAspectRatio', 'none')
  image.setAttribute('x', '0')
  image.setAttribute('y', '0')
  image.setAttribute('width', '1')
  image.setAttribute('height', '1')

  const displace = document.createElementNS(SVG_NS, 'feDisplacementMap')
  displace.setAttribute('in', 'SourceGraphic')
  displace.setAttribute('in2', 'map')
  displace.setAttribute('scale', '12')
  displace.setAttribute('xChannelSelector', 'R')
  displace.setAttribute('yChannelSelector', 'G')

  filter.append(image, displace)
  return filter
}

function renderMap(width, height, mode, focusX, focusY) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(width))
  canvas.height = Math.max(1, Math.round(height))
  const ctx = canvas.getContext('2d')
  const image = ctx.createImageData(canvas.width, canvas.height)
  const scale = lensScaleForSize(canvas.width, canvas.height, mode, focusX, focusY)
  for (let y = 0; y < canvas.height; y += 1) {
    for (let x = 0; x < canvas.width; x += 1) {
      const { dx, dy } = sampleLens(x, y, canvas.width, canvas.height, mode, focusX, focusY)
      const i = (y * canvas.width + x) * 4
      image.data[i] = Math.max(0, Math.min(255, Math.round(127.5 + (dx / scale) * 255)))
      image.data[i + 1] = Math.max(0, Math.min(255, Math.round(127.5 + (dy / scale) * 255)))
      image.data[i + 2] = 128
      image.data[i + 3] = 255
    }
  }
  ctx.putImageData(image, 0, 0)
  return { href: canvas.toDataURL(), scale }
}

function setFilterGeometry(filter, width, height, scale) {
  const w = String(Math.max(1, Math.round(width)))
  const h = String(Math.max(1, Math.round(height)))
  const image = filter.querySelector('feImage')
  image?.setAttribute('width', w)
  image?.setAttribute('height', h)
  filter.querySelector('feDisplacementMap')?.setAttribute('scale', String(scale))
}

function ensurePortal(filterId) {
  let portal = document.getElementById(`${filterId}-portal`)
  if (portal) return portal
  portal = document.createElement('div')
  portal.id = `${filterId}-portal`
  portal.className = 'nav-lens-portal'
  portal.setAttribute('aria-hidden', 'true')
  document.body.appendChild(portal)
  return portal
}

export function mountNavLens(pill, filterId) {
  if (!pill || typeof document === 'undefined') return () => {}

  const supported = supportsBackdropRefraction()
  document.documentElement.classList.toggle('nav-lens-ready', supported)
  if (!supported) return () => {}

  const svg = ensureSvgRoot()
  let filter = document.getElementById(filterId)
  if (!filter) {
    filter = buildFilter(filterId)
    svg.appendChild(filter)
  }

  const mapNode = document.getElementById(`${filterId}-map`)
  const portal = ensurePortal(filterId)
  let lastKey = ''
  let frame = 0
  let loadToken = 0
  let mapReady = false

  const hide = () => {
    portal.classList.remove('is-on')
    portal.style.opacity = '0'
    pill.removeAttribute('data-lens-portal')
  }

  const showPortal = () => {
    portal.classList.add('is-on')
    portal.style.opacity = '1'
    pill.dataset.lensPortal = 'on'
  }

  const applyBackdrop = () => {
    const value = `url(#${filterId})`
    portal.style.backdropFilter = 'none'
    portal.style.webkitBackdropFilter = 'none'
    // Force Chromium to drop the previous filter before the new map is used.
    portal.getBoundingClientRect()
    portal.style.backdropFilter = value
    portal.style.webkitBackdropFilter = value
  }

  const refreshMap = (width, height, mode, focusX, focusY) => {
    const key = `${Math.round(width)}x${Math.round(height)}:${mode}:${Math.round(focusX)}:${Math.round(focusY)}`
    if (key === lastKey && mapReady) return
    if (key === lastKey && loadToken > 0) return
    lastKey = key
    // Keep the current lens on screen while the next map loads. The pill
    // changes size as it scales into the drag, and dropping the filter for
    // that reload makes the droplet flash off mid-motion.
    const { href, scale } = renderMap(width, height, mode, focusX, focusY)
    setFilterGeometry(filter, width, height, scale)
    const token = ++loadToken
    const probe = new Image()
    probe.onload = () => {
      if (token !== loadToken) return
      mapNode.setAttribute('href', href)
      mapReady = true
      applyBackdrop()
      if ((pill.dataset.lens || 'idle') !== 'idle' && !prefersReducedMotion()) showPortal()
    }
    probe.src = href
  }

  const follow = () => {
    frame = 0
    const mode = pill.dataset.lens || 'idle'
    const rect = pill.getBoundingClientRect()
    const active = mode !== 'idle' && !prefersReducedMotion() && rect.width > 2 && rect.height > 2
    if (!active) {
      hide()
      return
    }

    portal.style.left = `${rect.left}px`
    portal.style.top = `${rect.top}px`
    portal.style.width = `${rect.width}px`
    portal.style.height = `${rect.height}px`
    portal.style.borderRadius = getComputedStyle(pill).borderRadius
    if (mapReady) showPortal()
    const focus = labelFocus(pill, rect)
    refreshMap(rect.width, rect.height, mode, focus.x, focus.y)
    frame = requestAnimationFrame(follow)
  }

  const schedule = () => {
    if (frame) return
    frame = requestAnimationFrame(follow)
  }

  const modeObserver = new MutationObserver(schedule)
  modeObserver.observe(pill, { attributes: true, attributeFilter: ['data-lens', 'style'] })
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const onMotion = () => schedule()
  motion.addEventListener('change', onMotion)
  schedule()

  return () => {
    modeObserver.disconnect()
    motion.removeEventListener('change', onMotion)
    if (frame) cancelAnimationFrame(frame)
    loadToken += 1
    hide()
    portal.remove()
  }
}
