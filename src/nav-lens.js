// Liquid-glass lens for the nav selection pill.
// Builds a displacement map that magnifies the middle of the pill and bends
// the rim, then drives an SVG filter applied to the moving pill.

const SVG_NS = 'http://www.w3.org/2000/svg'

export function sampleLens(x, y, width, height) {
  if (width <= 0 || height <= 0) return { dx: 0, dy: 0 }

  const radius = Math.min(width, height) / 2
  const px = x + 0.5 - width / 2
  const py = y + 0.5 - height / 2
  const qx = Math.abs(px) - (width / 2 - radius)
  const qy = Math.abs(py) - (height / 2 - radius)
  const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - radius
  if (outside > 0.5) return { dx: 0, dy: 0 }

  const depth = Math.max(0, Math.min(1, -outside / Math.max(4, radius * 0.9)))
  const nx = px / (width / 2)
  const ny = py / (height / 2)
  const edge = (1 - depth) ** 1.35
  const magnify = 0.22 * depth * depth
  const bend = 0.62 * edge
  return {
    dx: nx * (-magnify + bend),
    dy: ny * (-magnify * 0.7 + bend * 1.05),
  }
}

export function lensScaleForSize(width, height, mode = 'idle') {
  const basis = Math.max(18, Math.min(width, height))
  if (mode === 'drag') return Math.max(9, Math.round(basis * 0.42))
  if (mode === 'press' || mode === 'slide') return Math.max(7, Math.round(basis * 0.32))
  return Math.max(3, Math.round(basis * 0.12))
}

function supportsBackdropRefraction() {
  if (typeof CSS === 'undefined' || typeof CSS.supports !== 'function') return false
  const ua = navigator.userAgent.toLowerCase()
  if (ua.includes('firefox')) return false
  return CSS.supports('filter', 'url(#nav-lens-probe)')
    || CSS.supports('-webkit-filter', 'url(#nav-lens-probe)')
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
  filter.setAttribute('x', '-30%')
  filter.setAttribute('y', '-30%')
  filter.setAttribute('width', '160%')
  filter.setAttribute('height', '160%')
  filter.setAttribute('color-interpolation-filters', 'sRGB')

  const image = document.createElementNS(SVG_NS, 'feImage')
  image.setAttribute('id', `${id}-map`)
  image.setAttribute('result', 'map')
  image.setAttribute('preserveAspectRatio', 'none')
  image.setAttribute('x', '0')
  image.setAttribute('y', '0')
  image.setAttribute('width', '100%')
  image.setAttribute('height', '100%')

  // One displacement pass keeps labels readable on light pages. A channel-split
  // screen blend muddies the light theme into a dark smear.
  const displace = document.createElementNS(SVG_NS, 'feDisplacementMap')
  displace.setAttribute('in', 'SourceGraphic')
  displace.setAttribute('in2', 'map')
  displace.setAttribute('scale', '12')
  displace.setAttribute('xChannelSelector', 'R')
  displace.setAttribute('yChannelSelector', 'G')

  filter.append(image, displace)
  return filter
}

function renderMap(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(width))
  canvas.height = Math.max(1, Math.round(height))
  const ctx = canvas.getContext('2d')
  const image = ctx.createImageData(canvas.width, canvas.height)
  for (let y = 0; y < canvas.height; y += 1) {
    for (let x = 0; x < canvas.width; x += 1) {
      const { dx, dy } = sampleLens(x, y, canvas.width, canvas.height)
      const i = (y * canvas.width + x) * 4
      image.data[i] = Math.max(0, Math.min(255, Math.round(128 + dx * 127)))
      image.data[i + 1] = Math.max(0, Math.min(255, Math.round(128 + dy * 127)))
      image.data[i + 2] = 128
      image.data[i + 3] = 255
    }
  }
  ctx.putImageData(image, 0, 0)
  return canvas.toDataURL()
}

function setFilterScale(filter, scale) {
  filter.querySelector('feDisplacementMap')?.setAttribute('scale', String(scale))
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
  let lastKey = ''
  let frame = 0

  const sync = () => {
    frame = 0
    const width = pill.offsetWidth
    const height = pill.offsetHeight
    if (width < 2 || height < 2) return
    const mode = pill.dataset.lens || 'idle'
    const key = `${width}x${height}:${mode}`
    if (key === lastKey) return
    lastKey = key
    mapNode.setAttribute('href', renderMap(width, height))
    setFilterScale(filter, lensScaleForSize(width, height, mode))
    pill.style.setProperty('--lens-filter', `url(#${filterId})`)
  }

  const schedule = () => {
    if (frame) return
    frame = requestAnimationFrame(sync)
  }

  const observer = new ResizeObserver(schedule)
  observer.observe(pill)
  const modeObserver = new MutationObserver(schedule)
  modeObserver.observe(pill, { attributes: true, attributeFilter: ['data-lens'] })
  schedule()

  return () => {
    observer.disconnect()
    modeObserver.disconnect()
    if (frame) cancelAnimationFrame(frame)
  }
}
