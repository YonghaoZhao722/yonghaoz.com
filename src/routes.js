// Path routing for the GitHub Pages SPA. Hash URLs remain as aliases so old
// links keep working; crawlers read the prerendered HTML at each path.

export const SITE_ORIGIN = 'https://yonghaoz.com'

export const HOME_PATH = '/'
export const EXPERIENCE_PATH = '/experience'
export const BLOG_PATH = '/blog'
export const MISC_PATH = '/misc'
export const POST_PATH = '/blog/automation-moves-at-the-speed-of-verification'
export const COUPLE_POST_PATH = '/blog/couple-implementation-notes'
export const SKYFALL_POST_PATH = '/blog/bilingual-skyfall-stt-and-lora'
export const SKYFALL_ALIAS_PATH = '/blog/bilingual-lora'

export const NAVIGATE_EVENT = 'yonghao:navigate'

const PATH_ALIASES = {
  [SKYFALL_ALIAS_PATH]: SKYFALL_POST_PATH,
}

const PAGE_BY_PATH = {
  [HOME_PATH]: 'home',
  [EXPERIENCE_PATH]: 'experience',
  [BLOG_PATH]: 'blog',
  [MISC_PATH]: 'misc',
  [POST_PATH]: 'post',
  [COUPLE_POST_PATH]: 'couple-post',
  [SKYFALL_POST_PATH]: 'skyfall-post',
  [SKYFALL_ALIAS_PATH]: 'skyfall-post',
}

const LEGACY_HASH_PATHS = {
  '#': HOME_PATH,
  '#/': HOME_PATH,
  '#/experience': EXPERIENCE_PATH,
  '#experience': EXPERIENCE_PATH,
  '#education': `${EXPERIENCE_PATH}#education`,
  '#/misc': MISC_PATH,
  '#/blog': BLOG_PATH,
  [`#${POST_PATH}`]: POST_PATH,
  [`#${COUPLE_POST_PATH}`]: COUPLE_POST_PATH,
  [`#${SKYFALL_POST_PATH}`]: SKYFALL_POST_PATH,
  [`#${SKYFALL_ALIAS_PATH}`]: SKYFALL_POST_PATH,
}

const HOME_META = {
  title: 'Yonghao Zhao | PhD Student in Biomedical Informatics & AI, CU Anschutz',
  description:
    'Yonghao Zhao, Ph.D. student in Biomedical Informatics, Modeling, and AI at CU Anschutz. Deep learning for multimodal genomics, survival analysis and representation learning. First author of YeastSAM, DeSCENT and TSF.',
  canonicalPath: HOME_PATH,
  ogType: 'profile',
  ogTitle: 'Yonghao Zhao',
  ogDescription:
    'Ph.D. student in Biomedical Informatics, Modeling, and AI at CU Anschutz. Deep learning for multimodal genomics and survival analysis.',
}

export const PAGE_META = {
  home: HOME_META,
  experience: {
    title: 'Experience | Yonghao Zhao',
    description:
      'Research experience and education of Yonghao Zhao, including Westlake University, Brown University, CU Anschutz, the University of Leeds, and Southwest Jiaotong University.',
    canonicalPath: EXPERIENCE_PATH,
    ogType: 'website',
    ogTitle: 'Experience | Yonghao Zhao',
    ogDescription:
      'Research experience and education of Yonghao Zhao, including Westlake University, Brown University, CU Anschutz, the University of Leeds, and Southwest Jiaotong University.',
  },
  misc: {
    title: 'Misc | Yonghao Zhao',
    description: 'Honors, awards, and academic service of Yonghao Zhao, including reviewing for ICLR 2027 and ACM WWW 2027.',
    canonicalPath: MISC_PATH,
    ogType: 'website',
    ogTitle: 'Misc | Yonghao Zhao',
    ogDescription: 'Honors, awards, and academic service of Yonghao Zhao, including reviewing for ICLR 2027 and ACM WWW 2027.',
  },
  blog: {
    title: 'Blog | Yonghao Zhao',
    description: 'Blog and technical notes by Yonghao Zhao on on-device AI, spatial omics, and research automation.',
    canonicalPath: BLOG_PATH,
    ogType: 'website',
    ogTitle: 'Blog | Yonghao Zhao',
    ogDescription: 'Blog and technical notes by Yonghao Zhao on on-device AI, spatial omics, and research automation.',
  },
  'skyfall-post': {
    title: 'Fine-tuning Gemma 4 E2B with LoRA for a Bilingual Desktop Agent | Yonghao Zhao',
    description:
      'My first adapter scored 98.7% on synthetic decisions but completed five fewer English desktop tasks. Here’s what I changed over three rounds of fine-tuning.',
    canonicalPath: SKYFALL_POST_PATH,
    ogType: 'article',
    ogTitle: 'Fine-tuning Gemma 4 E2B with LoRA for a Bilingual Desktop Agent',
    ogDescription:
      'My first adapter scored 98.7% on synthetic decisions but completed five fewer English desktop tasks. Here’s what I changed over three rounds of fine-tuning.',
  },
  'couple-post': {
    title: 'COUPLE: Implementation Notes | Yonghao Zhao',
    description:
      'Spatial registration, candidate-sparse optimal transport, and whole-slide evaluation across multi-slice spatial omics cohorts.',
    canonicalPath: COUPLE_POST_PATH,
    ogType: 'article',
    ogTitle: 'COUPLE: Implementation Notes',
    ogDescription:
      'Spatial registration, candidate-sparse optimal transport, and whole-slide evaluation across multi-slice spatial omics cohorts.',
  },
  post: {
    title: 'RSI: It depends on the Speed of Verification | Yonghao Zhao',
    description:
      'Generating attempts is becoming cheap; checking them is not. Why math automates first while wet-lab assays and clinical endpoints remain the moat.',
    canonicalPath: POST_PATH,
    ogType: 'article',
    ogTitle: 'RSI: It depends on the Speed of Verification',
    ogDescription:
      'Generating attempts is becoming cheap; checking them is not. Why math automates first while wet-lab assays and clinical endpoints remain the moat.',
  },
}

export const PRERENDER_PATHS = [
  HOME_PATH,
  EXPERIENCE_PATH,
  MISC_PATH,
  BLOG_PATH,
  SKYFALL_POST_PATH,
  SKYFALL_ALIAS_PATH,
  COUPLE_POST_PATH,
  POST_PATH,
]

export function normalizePath(pathname = '/') {
  let path = String(pathname || '/').split('?')[0].split('#')[0]
  if (!path.startsWith('/')) path = `/${path}`
  if (path.length > 1) path = path.replace(/\/+$/, '')
  return path || '/'
}

export function canonicalPath(pathname) {
  const path = normalizePath(pathname)
  return PATH_ALIASES[path] || path
}

export function pageFromPath(pathname) {
  const path = normalizePath(pathname)
  return PAGE_BY_PATH[path] || 'home'
}

export function isAppPath(pathname) {
  return Object.prototype.hasOwnProperty.call(PAGE_BY_PATH, normalizePath(pathname))
}

export function metaForPath(pathname) {
  return PAGE_META[pageFromPath(pathname)] || HOME_META
}

export function canonicalUrl(pathname) {
  const path = metaForPath(pathname).canonicalPath
  return path === HOME_PATH ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${path}`
}

export function legacyHashTarget(hash) {
  if (!hash) return null
  return LEGACY_HASH_PATHS[hash] || null
}

export function currentPage() {
  if (typeof window === 'undefined') {
    return pageFromPath(globalThis.__YONGHAO_PATH__ || HOME_PATH)
  }
  const legacy = legacyHashTarget(window.location.hash)
  if (legacy) return pageFromPath(legacy)
  return pageFromPath(window.location.pathname)
}

export function redirectLegacyHash() {
  if (typeof window === 'undefined') return false
  const target = legacyHashTarget(window.location.hash)
  if (!target) return false
  const current = `${normalizePath(window.location.pathname)}${window.location.search}`
  const nextPath = target.split('#')[0]
  if (normalizePath(nextPath) === normalizePath(window.location.pathname) && !target.includes('#')) {
    window.history.replaceState({}, '', `${nextPath}${window.location.search}`)
    return false
  }
  if (current === '/' && target === HOME_PATH && (window.location.hash === '#' || window.location.hash === '#/')) {
    window.history.replaceState({}, '', `/${window.location.search}`)
    return false
  }
  window.location.replace(`${target}${window.location.search}`)
  return true
}

export function navigateTo(url) {
  const next = new URL(url, window.location.origin)
  const dest = `${next.pathname}${next.search}${next.hash}`
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`
  if (current === dest) return
  window.history.pushState({}, '', dest)
  window.dispatchEvent(new Event(NAVIGATE_EVENT))
}

export function subscribeToNavigation(onChange) {
  window.addEventListener('popstate', onChange)
  window.addEventListener('hashchange', onChange)
  window.addEventListener(NAVIGATE_EVENT, onChange)
  return () => {
    window.removeEventListener('popstate', onChange)
    window.removeEventListener('hashchange', onChange)
    window.removeEventListener(NAVIGATE_EVENT, onChange)
  }
}

function setNamedMeta(attr, key, value) {
  let node = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!node) {
    node = document.createElement('meta')
    node.setAttribute(attr, key)
    document.head.appendChild(node)
  }
  node.setAttribute('content', value)
}

export function applyPageMeta(pathname = typeof window === 'undefined' ? HOME_PATH : window.location.pathname) {
  if (typeof document === 'undefined') return
  const meta = metaForPath(pathname)
  const url = canonicalUrl(pathname)
  document.title = meta.title
  setNamedMeta('name', 'description', meta.description)
  setNamedMeta('property', 'og:type', meta.ogType)
  setNamedMeta('property', 'og:title', meta.ogTitle)
  setNamedMeta('property', 'og:description', meta.ogDescription)
  setNamedMeta('property', 'og:url', url)
  setNamedMeta('name', 'twitter:title', meta.ogTitle)
  setNamedMeta('name', 'twitter:description', meta.ogDescription)
  let canonical = document.head.querySelector('link[rel="canonical"]')
  if (!canonical) {
    canonical = document.createElement('link')
    canonical.setAttribute('rel', 'canonical')
    document.head.appendChild(canonical)
  }
  canonical.setAttribute('href', url)
}

const ESCAPE = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
const esc = (value) => String(value).replace(/[&<>"]/g, (char) => ESCAPE[char])

function replaceTag(html, pattern, replacement) {
  if (!pattern.test(html)) throw new Error(`Missing metadata tag: ${pattern}`)
  return html.replace(pattern, replacement)
}

export function applyMetaToHtml(html, pathname) {
  const meta = metaForPath(pathname)
  const url = canonicalUrl(pathname)
  let next = html
  next = replaceTag(next, /<title>[\s\S]*?<\/title>/, `<title>${esc(meta.title)}</title>`)
  next = replaceTag(next, /<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(meta.description)}" />`)
  next = replaceTag(next, /<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${esc(url)}" />`)
  next = replaceTag(next, /<meta property="og:type" content="[^"]*"\s*\/?>/, `<meta property="og:type" content="${esc(meta.ogType)}" />`)
  next = replaceTag(next, /<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${esc(meta.ogTitle)}" />`)
  next = replaceTag(next, /<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${esc(meta.ogDescription)}" />`)
  next = replaceTag(next, /<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${esc(url)}" />`)
  next = replaceTag(next, /<meta name="twitter:title" content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${esc(meta.ogTitle)}" />`)
  next = replaceTag(next, /<meta name="twitter:description" content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${esc(meta.ogDescription)}" />`)
  return next
}

export function installSpaNavigation() {
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
    const link = event.target.closest?.('a[href]')
    if (!link || link.target === '_blank' || link.hasAttribute('download')) return
    const url = new URL(link.href, window.location.href)
    if (url.origin !== window.location.origin) return
    if (!isAppPath(url.pathname)) return
    const samePath = normalizePath(url.pathname) === normalizePath(window.location.pathname)
    if (samePath && url.hash && !legacyHashTarget(url.hash)) return
    event.preventDefault()
    navigateTo(`${url.pathname}${url.search}${url.hash}`)
  })
}
