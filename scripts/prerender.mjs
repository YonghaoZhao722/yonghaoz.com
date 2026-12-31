// Post-build step: writes crawler-readable static HTML (no JS needed) into dist/.
// - renders each React app route into path HTML so GitHub Pages can serve it
// - generates dist/papers/<slug>/index.html with citation_* tags + ScholarlyArticle JSON-LD
// - generates dist/sitemap.xml
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { SITE, person, papers, profile } from './site-data.mjs'
import { PRERENDER_PATHS, applyMetaToHtml } from '../src/routes.js'
import { themeToggleHtml, themeInitScript, themeColorMetas } from '../src/theme-toggle.mjs'
import { createServer } from 'vite'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'

const dist = new URL('../dist/', import.meta.url)
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const goatcounter = '<script data-goatcounter="https://yonghaoz.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>'
const jsonLd = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`
const venueLine = (p) => p.venueLabel || `${p.venue}, ${p.year}`

const personLd = {
  '@context': 'https://schema.org', '@type': 'Person', '@id': `${SITE}/#person`,
  name: person.name, url: `${SITE}/about/yonghao-zhao/`, image: `${SITE}/avatar.png`,
  description: person.description, jobTitle: person.jobTitle, email: `mailto:${person.email}`,
  affiliation: { '@type': 'CollegeOrUniversity', name: person.affiliation },
  memberOf: {
    '@type': 'Organization',
    name: person.program.name,
    alternateName: person.program.alternateName,
    url: person.program.url,
    parentOrganization: { '@type': 'CollegeOrUniversity', name: person.affiliation },
  },
  alumniOf: person.alumniOf.map((name) => ({ '@type': 'CollegeOrUniversity', name })),
  knowsAbout: person.knowsAbout,
  sameAs: [...new Set([...(person.sameAs || []), `${SITE}/`, `${SITE}/about/yonghao-zhao/`])],
}

const websiteLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE}/#website`,
  name: 'Yonghao Zhao',
  url: `${SITE}/`,
  description: 'Personal academic site of Yonghao Zhao, a Ph.D. student in Biomedical Informatics, Modeling, and AI at the University of Colorado Anschutz Medical Campus.',
  inLanguage: 'en',
  author: { '@id': `${SITE}/#person` },
  publisher: { '@id': `${SITE}/#person` },
}

function articleLd(p) {
  const sameAs = [...new Set([p.doi ? `https://doi.org/${p.doi}` : null, p.url, p.code, p.archive].filter(Boolean))]
  const ld = {
    '@context': 'https://schema.org', '@type': 'ScholarlyArticle',
    headline: p.title, name: p.title, url: `${SITE}/papers/${p.slug}/`,
    datePublished: p.date.replace(/\//g, '-'),
    dateModified: (p.dateModified || p.date).replace(/\//g, '-'),
    author: p.authors.map((name) => (name === person.name ? { '@id': `${SITE}/#person`, '@type': 'Person', name } : { '@type': 'Person', name })),
    ...(p.doi ? { identifier: { '@type': 'PropertyValue', propertyID: 'DOI', value: p.doi } } : {}),
    sameAs,
    isPartOf: p.isPreprint ? undefined : { '@type': p.conference ? 'Event' : 'Periodical', name: p.venue },
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE}/papers/${p.slug}/`, url: `${SITE}/papers/${p.slug}/`, isPartOf: { '@id': `${SITE}/#website` } },
    publisher: { '@type': 'Organization', name: p.publisher },
    abstract: p.abstract.map(([, t]) => t).join(' '),
    description: p.schemaDescription || p.tldr,
    image: p.image ? `${SITE}${p.image}` : undefined,
  }
  if (p.keywords?.length) ld.keywords = p.keywords.join(', ')
  if (p.about?.length) ld.about = p.about.map((name) => ({ '@type': 'Thing', name }))
  if (p.code) ld.codeRepository = p.code
  return ld
}

function faqLd(p) {
  if (!p.faq?.length) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: p.faq.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  }
}

function bibtex(p) {
  const key = `zhao${p.year}${p.slug}`
  const f = [`  title = {${p.title}}`, `  author = {${p.authors.map((a) => { const s = a.split(' '); return `${s.pop()}, ${s.join(' ')}` }).join(' and ')}}`]
  if (p.isPreprint) f.push(`  journal = {bioRxiv}`)
  else if (p.conference) f.push(`  booktitle = {${p.venue}}`)
  else f.push(`  journal = {${p.venue}}`)
  if (p.volume) f.push(`  volume = {${p.volume}}`)
  if (p.issue) f.push(`  number = {${p.issue}}`)
  if (p.article) f.push(`  pages = {${p.article}}`)
  f.push(`  year = {${p.year}}`)
  if (p.doi) f.push(`  doi = {${p.doi}}`, `  url = {https://doi.org/${p.doi}}`)
  else if (p.url) f.push(`  url = {${p.url}}`)
  return `@${p.conference ? 'inproceedings' : 'article'}{${key},\n${f.join(',\n')}\n}`
}

function citationMeta(p) {
  const m = [['citation_title', p.title], ...p.authors.map((a) => ['citation_author', a]), ['citation_publication_date', p.date]]
  if (p.isPreprint) m.push(['citation_publisher', 'bioRxiv'], ['citation_journal_title', 'bioRxiv'])
  else if (p.conference) m.push(['citation_conference_title', p.venue], ['citation_publisher', p.publisher])
  else m.push(['citation_journal_title', p.venue], ['citation_publisher', p.publisher])
  if (p.volume) m.push(['citation_volume', p.volume])
  if (p.issue) m.push(['citation_issue', p.issue])
  if (p.article) m.push(['citation_firstpage', p.article])
  if (p.doi) m.push(['citation_doi', p.doi])
  m.push(['citation_abstract_html_url', `${SITE}/papers/${p.slug}/`])
  if (p.pmid) m.push(['citation_pmid', p.pmid])
  return m.map(([k, v]) => `<meta name="${k}" content="${esc(v)}">`).join('\n    ')
}

const css = `@import url('https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400&display=swap');
@import url('https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Source+Sans+3:ital,wght@0,400;0,500;0,600;1,400&display=swap');
h1,h2{font-family:'EB Garamond',Garamond,serif;font-weight:500;letter-spacing:-.02em;line-height:1.2;text-wrap:balance}
nav,h3{font-family:Geist,system-ui,sans-serif}
nav{font-size:14px}nav a{display:inline-block;white-space:nowrap}
pre,code,.updated{font-family:'JetBrains Mono',ui-monospace,monospace}
body{overflow-wrap:anywhere;font-family:'Source Sans 3',system-ui,sans-serif;font-size:17px;max-width:820px;margin:0 auto;padding:24px 20px 64px;line-height:1.6;color:#1d1d1f;background:#fafafa}a{color:#0b5cad}h1{font-size:clamp(2rem,5vw,2.75rem)}h2{font-size:1.625rem;margin-top:2rem}h3{font-size:1rem;margin-top:1.2rem}img{max-width:100%;height:auto;border-radius:12px}pre{background:#f0f0f3;padding:12px;border-radius:8px;overflow:auto;font-size:.85rem}.meta{color:#555}nav a{margin-right:14px}nav{padding-right:64px}dt{font-weight:600;margin-top:.8rem}.scope,.answer-block,.limitations,.citable-claim{background:#f0f4f8;border-left:4px solid #0b5cad;padding:14px 16px;border-radius:8px;margin:1rem 0}.answer-block p:last-child,.scope p:last-child,.citable-claim p:last-child{margin-bottom:0}.updated{color:#666;font-size:.85rem;margin-top:.6rem}.usecase dt,.related dt{font-weight:600;margin-top:1rem}table{width:100%;border-collapse:collapse;font-size:.92rem;margin:1rem 0}th,td{border:1px solid #ddd;padding:8px 10px;text-align:left;vertical-align:top}th{background:#f0f0f3}.table-scroll{overflow-wrap:normal;overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%;margin:1rem 0;border-radius:6px;scrollbar-width:thin;scrollbar-color:rgba(70,65,50,.35) transparent}.table-scroll table{margin:0}.table-scroll:focus-visible{outline:2px solid #0b5cad;outline-offset:2px}html[data-theme=dark] .table-scroll{scrollbar-color:rgba(236,233,225,.32) transparent}html[data-theme=dark] .table-scroll:focus-visible{outline-color:#8fb8ea}@media (prefers-color-scheme:dark){html:not([data-theme=light]) .table-scroll{scrollbar-color:rgba(236,233,225,.32) transparent}html:not([data-theme=light]) .table-scroll:focus-visible{outline-color:#8fb8ea}}article{overflow-wrap:break-word}ol.steps{padding-left:1.2rem}ol.steps li{margin:.4rem 0}
:root{color-scheme:light}
html[data-theme=dark]{color-scheme:dark}
html[data-theme=dark] body{color:#dcd9d0;background:#1c1b19}
html[data-theme=dark] a{color:#8fb8ea}
html[data-theme=dark] pre{background:#262522;color:#dcd9d0}
html[data-theme=dark] .meta,html[data-theme=dark] .updated{color:#b3aea2}
html[data-theme=dark] .scope,html[data-theme=dark] .answer-block,html[data-theme=dark] .limitations,html[data-theme=dark] .citable-claim{background:#1f2a36;border-left-color:#6ea0d6}
html[data-theme=dark] th,html[data-theme=dark] td{border-color:#3a3935}
html[data-theme=dark] th{background:#262522}
@media (prefers-color-scheme:dark){html:not([data-theme=light]){color-scheme:dark}html:not([data-theme=light]) body{color:#dcd9d0;background:#1c1b19}html:not([data-theme=light]) a{color:#8fb8ea}html:not([data-theme=light]) pre{background:#262522;color:#dcd9d0}html:not([data-theme=light]) .meta,html:not([data-theme=light]) .updated{color:#b3aea2}html:not([data-theme=light]) .scope,html:not([data-theme=light]) .answer-block,html:not([data-theme=light]) .limitations,html:not([data-theme=light]) .citable-claim{background:#1f2a36;border-left-color:#6ea0d6}html:not([data-theme=light]) th,html:not([data-theme=light]) td{border-color:#3a3935}html:not([data-theme=light]) th{background:#262522}}
.theme-switch{--sw-w:68px;--sw-h:36px;--sw-pad:3px;--sw-thumb:calc(var(--sw-h) - 2 * var(--sw-pad) - 2px);position:fixed;top:16px;right:16px;z-index:10;box-sizing:border-box;width:var(--sw-w);height:var(--sw-h);padding:0;display:grid;grid-template-columns:1fr 1fr;align-items:center;border-radius:999px;border:1px solid rgba(70,65,50,.24);background:linear-gradient(rgba(247,247,244,.28) 6%,rgba(247,247,244,.86) 28% 72%,rgba(247,247,244,.28) 94%);box-shadow:0 4px 20px rgba(35,34,28,.08),inset 0 1px 0 rgba(255,255,255,.7),inset 0 -1px 1px rgba(35,34,28,.05);color:#555;cursor:pointer;-webkit-tap-highlight-color:transparent}.theme-switch:focus-visible{outline:2px solid #555;outline-offset:3px}.theme-switch__icon{position:relative;z-index:1;justify-self:center;width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;opacity:.55;transition:opacity 200ms cubic-bezier(.2,0,0,1),color 200ms cubic-bezier(.2,0,0,1);pointer-events:none}.theme-switch__icon--sun{opacity:1;color:#111}html[data-theme=dark] .theme-switch__icon--sun{opacity:.55;color:#b3aea2}html[data-theme=dark] .theme-switch__icon--moon{opacity:1;color:#ece9e1}.theme-switch__thumb{position:absolute;z-index:0;top:var(--sw-pad);left:var(--sw-pad);width:var(--sw-thumb);height:var(--sw-thumb);border-radius:999px;background:linear-gradient(160deg,rgba(255,255,255,.85),rgba(255,255,255,.45) 55%,rgba(255,255,255,.6));box-shadow:0 1px 2px rgba(35,34,28,.14),0 3px 10px rgba(35,34,28,.12),inset 0 1px 0 rgba(255,255,255,.95),inset 0 0 0 1px rgba(255,255,255,.7),inset 0 -1px 1px rgba(35,34,28,.06);transform:translateX(0);transition:transform 420ms cubic-bezier(.34,1.4,.64,1);pointer-events:none}html[data-theme=dark] .theme-switch__thumb{transform:translateX(calc(var(--sw-w) - var(--sw-thumb) - 2 * var(--sw-pad) - 2px));background:linear-gradient(160deg,rgba(255,255,255,.24),rgba(255,255,255,.1) 55%,rgba(255,255,255,.16));box-shadow:0 1px 2px rgba(0,0,0,.35),0 3px 10px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.28),inset 0 0 0 1px rgba(255,255,255,.16),inset 0 -1px 1px rgba(0,0,0,.25)}html[data-theme=dark] .theme-switch{border-color:rgba(236,233,225,.16);background:linear-gradient(rgba(52,50,46,.42) 6%,rgba(30,29,27,.88) 28% 72%,rgba(52,50,46,.42) 94%);box-shadow:0 4px 20px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.12),inset 0 -1px 1px rgba(0,0,0,.25)}@media (prefers-color-scheme:dark){html:not([data-theme=light]) .theme-switch__icon--sun{opacity:.55;color:#b3aea2}html:not([data-theme=light]) .theme-switch__icon--moon{opacity:1;color:#ece9e1}html:not([data-theme=light]) .theme-switch__thumb{transform:translateX(calc(var(--sw-w) - var(--sw-thumb) - 2 * var(--sw-pad) - 2px));background:linear-gradient(160deg,rgba(255,255,255,.24),rgba(255,255,255,.1) 55%,rgba(255,255,255,.16));box-shadow:0 1px 2px rgba(0,0,0,.35),0 3px 10px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.28),inset 0 0 0 1px rgba(255,255,255,.16),inset 0 -1px 1px rgba(0,0,0,.25)}html:not([data-theme=light]) .theme-switch{border-color:rgba(236,233,225,.16);background:linear-gradient(rgba(52,50,46,.42) 6%,rgba(30,29,27,.88) 28% 72%,rgba(52,50,46,.42) 94%);box-shadow:0 4px 20px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.12),inset 0 -1px 1px rgba(0,0,0,.25)}}@media (max-width:600px){.theme-switch{--sw-w:56px;--sw-h:32px;top:12px;right:12px}.theme-switch__icon{width:14px;height:14px}}@media (max-width:800px){.theme-switch{--sw-w:36px;--sw-h:36px;width:36px;height:36px;display:inline-flex;align-items:center;justify-content:center;border-radius:50%}.theme-switch__thumb{display:none}.theme-switch__icon{width:17px;height:17px}.theme-switch__icon--sun{opacity:1;color:#1d1d1f}.theme-switch__icon--moon{display:none}html[data-theme=dark] .theme-switch__icon--sun{display:none}html[data-theme=dark] .theme-switch__icon--moon{display:block;opacity:1;color:#ece9e1}@media (prefers-color-scheme:dark){html:not([data-theme=light]) .theme-switch__icon--sun{display:none}html:not([data-theme=light]) .theme-switch__icon--moon{display:block;opacity:1;color:#ece9e1}}}html[data-switch-hold=light] .theme-switch__thumb{transform:translateX(0)!important;transition:none!important}html[data-switch-hold=dark] .theme-switch__thumb{transform:translateX(calc(var(--sw-w) - var(--sw-thumb) - 2 * var(--sw-pad) - 2px))!important;transition:none!important}::view-transition-group(root),::view-transition-old(root),::view-transition-new(root){animation-duration:200ms;animation-timing-function:cubic-bezier(.2,0,0,1)}html.theme-switching,html.theme-switching *,html.theme-switching *::before,html.theme-switching *::after{transition:none!important;animation:none!important}@media (prefers-reduced-motion:reduce){.theme-switch__thumb,.theme-switch__icon{transition:none!important}::view-transition-group(*),::view-transition-old(*),::view-transition-new(*){animation:none!important}}
`

function paperPage(p) {
  const canonical = `${SITE}/papers/${p.slug}/`
  const desc = p.metaDescription || `${p.tldr} ${venueLine(p)}. First author: Yonghao Zhao.`
  const links = [
    [p.urlLabel || (p.isPreprint ? 'Paper (bioRxiv)' : 'Paper'), p.url],
    ...(p.doi ? [['DOI', `https://doi.org/${p.doi}`]] : []),
    ['Code', p.code],
    ...(p.archive ? [['Archive', p.archive]] : []),
    ...(p.docs ? [['Docs', p.docs]] : []),
    ...(p.pmid ? [['PubMed', `https://pubmed.ncbi.nlm.nih.gov/${p.pmid}/`]] : []),
  ]
  const keywordMeta = p.keywords?.length
    ? `\n    <meta name="keywords" content="${esc(p.keywords.join(', '))}">`
    : ''
  const faqBlock = faqLd(p)
  const updated = p.lastUpdated || p.dateModified || (p.date || '').replace(/\//g, '-')
  const updatedLine = updated ? `<p class="updated">Last updated: ${esc(updated)}</p>` : ''

  const scopeHeading = p.scope?.heading || `Who is ${p.short} for — and who is it not for?`
  const scopeBlock = p.scope
    ? `\n      <h2>${esc(scopeHeading)}</h2>\n      <div class="scope">\n        <h3>Problem</h3>\n        <p>${esc(p.scope.problem)}</p>\n        <h3>For</h3>\n        <p>${esc(p.scope.forWhom)}</p>\n        <h3>Not for</h3>\n        <p>${esc(p.scope.notForWhom)}</p>\n        ${updatedLine}\n      </div>`
    : (p.positioning
      ? `\n      <h2>What ${esc(p.short)} is for</h2>\n      <p class="scope">${esc(p.positioning)}</p>`
      : '')

  const geoBlocks = p.geoSections?.length
    ? p.geoSections.map((s) => `\n      <h2>${esc(s.heading)}</h2>\n      <div class="answer-block">\n        <p>${esc(s.body)}</p>\n        ${updatedLine}\n      </div>`).join('')
    : ''

  const useCases = (!p.geoSections?.length && p.useCases?.length)
    ? `\n      <h2>Use cases / questions this answers</h2>\n      <dl class="usecase">${p.useCases.map(([q, a]) => `<dt>${esc(q)}</dt><dd>${esc(a)}</dd>`).join('')}</dl>`
    : ''

  const stepsHeading = p.stepsHeading || `What are the ${p.short} pipeline steps?`
  const stepsBlock = p.steps?.length
    ? `\n      <h2>${esc(stepsHeading)}</h2>\n      <div class="answer-block">\n        <ol class="steps">${p.steps.map(([t, d]) => `<li><strong>${esc(t)}.</strong> ${esc(d)}</li>`).join('')}</ol>\n        ${updatedLine}\n      </div>`
    : ''

  const compareHeading = p.comparisonTable?.heading || `How does ${p.short} compare with related methods?`
  const table = p.comparisonTable
    ? `\n      <h2>${esc(compareHeading)}</h2>\n      <div class="answer-block">\n        ${p.comparisonTable.lead ? `<p>${esc(p.comparisonTable.lead)}</p>` : ''}\n        <p class="meta">${esc(p.comparisonTable.caption)}</p>\n        <div class="table-scroll" tabindex="0" role="region" aria-label="Comparison table">\n        <table>\n          <thead><tr>${p.comparisonTable.headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>\n          <tbody>${p.comparisonTable.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>\n        </table>\n        </div>\n        ${updatedLine}\n      </div>`
    : ''

  const related = (!p.comparisonTable && p.relatedMethods?.length)
    ? `\n      <h2>Related methods</h2>\n      <p class="meta">Fair comparison for literature search and AI overviews — complementary tools, not ranked benchmarks.</p>\n      <dl class="related">${p.relatedMethods.map(([n, a]) => `<dt>${esc(n)}</dt><dd>${esc(a)}</dd>`).join('')}</dl>`
    : ''

  const limitations = p.limitations?.length
    ? `\n      <h2>Limitations</h2>\n      <div class="limitations">\n        <ul>${p.limitations.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>\n        ${updatedLine}\n      </div>`
    : ''

  const keyResults = p.keyResults?.length
    ? `\n      <h2>Key results</h2>\n      <ul>${p.keyResults.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>`
    : ''

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <script>${themeInitScript}</script>
    ${themeColorMetas}
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${esc(p.short)}: ${esc(p.title.replace(/^[^:]+:\s*/, ''))} | Yonghao Zhao</title>
    <meta name="description" content="${esc(desc)}">${keywordMeta}
    <link rel="canonical" href="${canonical}">
    <link rel="icon" type="image/png" href="/avatar.png">
    <meta property="og:type" content="article">
    <meta property="og:title" content="${esc(p.title)}">
    <meta property="og:description" content="${esc(p.tldr)}">
    <meta property="og:url" content="${canonical}">
    ${p.image ? `<meta property="og:image" content="${SITE}${p.image}">
    <meta name="twitter:card" content="summary_large_image">` : '<meta name="twitter:card" content="summary">'}
    <meta name="author" content="Yonghao Zhao">
    ${citationMeta(p)}
    ${jsonLd(websiteLd)}
    ${jsonLd(articleLd(p))}
    ${faqBlock ? jsonLd(faqBlock) : ''}
    <style>${css}</style>
  </head>
  <body>
    <nav><a href="/">← Yonghao Zhao</a><a href="/about/yonghao-zhao/">About</a>${papers.filter((x) => x !== p).map((x) => `<a href="/papers/${x.slug}/">${esc(x.short)}</a>`).join('')}</nav>
    <article>
      <h1>${esc(p.title)}</h1>
      <p class="meta">${p.authors.map((a) => (a === person.name ? `<strong>${esc(a)}</strong>` : esc(a))).join(', ')}<br><em>${esc(venueLine(p))}</em>${p.doi ? ` · DOI <a href="https://doi.org/${p.doi}">${p.doi}</a>` : ''}</p>
      <p>${links.filter(([, h]) => h).map(([l, h]) => `<a href="${h}">${esc(l)}</a>`).join(' · ')}</p>
      ${p.citableClaim ? `<h2>Citable claim</h2>
      <div class="citable-claim">
        <p>${esc(p.citableClaim)}</p>
        ${p.citableClaimDetail ? `<p>${esc(p.citableClaimDetail)}${p.code ? ` Code: <a href="${esc(p.code)}">${esc(p.code)}</a>.` : ''}</p>` : ''}
        <pre>${esc(bibtex(p))}</pre>
      </div>` : ''}
      ${p.image ? `<img src="${p.image}" alt="${esc(p.short)} overview figure">` : ''}
      <h2>TL;DR</h2>
      <p>${esc(p.tldr)}</p>${scopeBlock}${geoBlocks}${useCases}${stepsBlock}${table}${related}${keyResults}
      <h2>Abstract</h2>
      ${p.abstract.map(([h, t]) => `<p>${h ? `<strong>${esc(h)}.</strong> ` : ''}${esc(t)}</p>`).join('\n      ')}${limitations}
      <h2>Cite</h2>
      <pre>${esc(bibtex(p))}</pre>
      <h2>FAQ</h2>
      <dl>${p.faq.map(([q, a]) => `<dt>${esc(q)}</dt><dd>${esc(a)}</dd>`).join('')}</dl>
      ${updatedLine}
    </article>
    <footer><p class="meta">Yonghao Zhao · Ph.D. student, Biomedical Informatics, Modeling, and AI, University of Colorado Anschutz · <a href="/">yonghaoz.com</a></p></footer>
    ${goatcounter}
    ${themeToggleHtml}
    <script src="/theme.js" defer></script>
  </body>
</html>
`
}

function profilePage() {
  const canonical = `${SITE}/about/yonghao-zhao/`
  const updated = profile.lastUpdated || '2026-11-06'
  const updatedLine = `<p class="updated">Last updated: ${esc(updated)}</p>`
  const faq = profile.faq || []
  const faqBlock = faq.length ? faqLd({ faq }) : null
  const personPageLd = {
    ...personLd,
    url: canonical,
    mainEntityOfPage: canonical,
  }
  const profilePageLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': canonical,
    url: canonical,
    name: 'Yonghao Zhao',
    dateModified: updated,
    author: { '@id': `${SITE}/#person` },
    mainEntity: { '@id': `${SITE}/#person` },
    isPartOf: { '@id': `${SITE}/#website` },
  }
  const geoBlocks = (profile.geoSections || []).map((s) => `\n      <h2>${esc(s.heading)}</h2>\n      <div class="answer-block">\n        <p>${esc(s.body)}</p>\n        ${updatedLine}\n      </div>`).join('')
  const scope = profile.scope
    ? `\n      <h2>${esc(profile.scope.heading || 'Who is this profile for — and who is it not for?')}</h2>\n      <div class="scope">\n        <h3>Problem</h3>\n        <p>${esc(profile.scope.problem)}</p>\n        <h3>For</h3>\n        <p>${esc(profile.scope.forWhom)}</p>\n        <h3>Not for</h3>\n        <p>${esc(profile.scope.notForWhom)}</p>\n        ${updatedLine}\n      </div>`
    : ''
  const papersList = `\n      <h2>What papers has Yonghao Zhao published?</h2>\n      <div class="answer-block">\n        <ul>${papers.map((p) => `<li><strong>${esc(p.short)}</strong> — <a href="/papers/${p.slug}/">${esc(p.title)}</a>. <em>${esc(venueLine(p))}</em>.${p.doi ? ` DOI <a href="https://doi.org/${p.doi}">${esc(p.doi)}</a>.` : ''} ${esc(p.tldr)}</li>`).join('')}</ul>\n        ${updatedLine}\n      </div>`
  const links = `\n      <h2>Where can I find Yonghao Zhao online?</h2>\n      <div class="answer-block">\n        <ul>${person.sameAs.map((u) => `<li><a href="${u}">${esc(u)}</a></li>`).join('')}<li>Email: <a href="mailto:${person.email}">${esc(person.email)}</a></li><li>Site: <a href="${SITE}/">${SITE}/</a></li></ul>\n        ${updatedLine}\n      </div>`
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <script>${themeInitScript}</script>
    ${themeColorMetas}
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Yonghao Zhao | PhD Student in Biomedical Informatics &amp; AI, CU Anschutz</title>
    <meta name="description" content="${esc(profile.metaDescription || person.description)}">
    <meta name="author" content="Yonghao Zhao">
    <link rel="canonical" href="${canonical}">
    <link rel="icon" type="image/png" href="/avatar.png">
    <meta property="og:type" content="profile">
    <meta property="og:title" content="Yonghao Zhao">
    <meta property="og:description" content="${esc(person.description)}">
    <meta property="og:url" content="${canonical}">
    <meta property="og:image" content="${SITE}/avatar.png">
    <meta property="article:modified_time" content="${esc(updated)}">
    <meta name="twitter:card" content="summary">
    ${jsonLd(websiteLd)}
    ${jsonLd(personPageLd)}
    ${jsonLd(profilePageLd)}
    ${faqBlock ? jsonLd(faqBlock) : ''}
    <style>${css}</style>
  </head>
  <body>
    <nav><a href="/">← Yonghao Zhao</a></nav>
    <article>
      <h1>Yonghao Zhao</h1>
      <p class="meta">${esc(person.jobTitle)} · ${esc(person.affiliation)}<br>Written and maintained by Yonghao Zhao.</p>
      <p>${esc(person.description)}</p>${scope}${geoBlocks}${papersList}${links}
      <h2>FAQ</h2>
      <dl>${faq.map(([q, a]) => `<dt>${esc(q)}</dt><dd>${esc(a)}</dd>`).join('')}</dl>
      ${updatedLine}
    </article>
    <footer><p class="meta">Yonghao Zhao · Ph.D. student, Biomedical Informatics, Modeling, and AI, University of Colorado Anschutz · ${SITE}</p></footer>
    ${goatcounter}
    ${themeToggleHtml}
    <script src="/theme.js" defer></script>
  </body>
</html>
`
}


async function renderApp(server, pathname) {
  globalThis.__YONGHAO_PATH__ = pathname
  const { default: App } = await server.ssrLoadModule('/src/App.jsx')
  return renderToString(createElement(App))
}

async function writeSpaHtml(routePath, html) {
  if (routePath === '/') {
    await writeFile(new URL('index.html', dist), html)
    return
  }
  const rel = routePath.slice(1)
  await mkdir(new URL(`${rel}/`, dist), { recursive: true })
  // GitHub Pages serves `blog.html` at `/blog` and `blog/index.html` at `/blog/`.
  await writeFile(new URL(`${rel}.html`, dist), html)
  await writeFile(new URL(`${rel}/index.html`, dist), html)
}

const template = await readFile(new URL('index.html', dist), 'utf8')
if (!template.includes('<div id="root"></div>')) throw new Error('root div not found')

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
try {
  for (const routePath of PRERENDER_PATHS) {
    const appHtml = await renderApp(server, routePath)
    let page = template.replace('<div id="root"></div>', () => `<div id="root">${appHtml}</div>`)
    page = applyMetaToHtml(page, routePath)
    if (routePath === '/') {
      page = page.replace('</head>', `  ${jsonLd(websiteLd)}\n  ${jsonLd(personLd)}\n  </head>`)
    }
    await writeSpaHtml(routePath, page)
  }
} finally {
  await server.close()
}

for (const p of papers) {
  const dir = new URL(`papers/${p.slug}/`, dist)
  await mkdir(dir, { recursive: true })
  await writeFile(new URL('index.html', dir), paperPage(p))
}

const aboutDir = new URL('about/yonghao-zhao/', dist)
await mkdir(aboutDir, { recursive: true })
await writeFile(new URL('index.html', aboutDir), profilePage())

const today = new Date().toISOString().slice(0, 10)
const urls = [
  '/',
  '/experience',
  '/misc',
  '/blog',
  '/blog/bilingual-skyfall-stt-and-lora',
  '/blog/couple-implementation-notes',
  '/blog/automation-moves-at-the-speed-of-verification',
  ...papers.map((p) => `/papers/${p.slug}/`),
  '/about/yonghao-zhao/',
]
await writeFile(new URL('sitemap.xml', dist), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u === '/' ? '/' : u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`)
console.log(`prerender: ${PRERENDER_PATHS.length} app pages + ${papers.length} paper pages + about + sitemap`)
