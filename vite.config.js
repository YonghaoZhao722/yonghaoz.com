import { readFile } from 'node:fs/promises'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import katex from 'katex'

// The article is static. Typeset its math once so readers never have to load KaTeX JS.
const coupleMath = {
  name: 'couple-math',
  enforce: 'pre',
  async load(id) {
    if (!id.endsWith('/couple-article.html?raw')) return
    const source = await readFile(id.split('?')[0], 'utf8')
    const html = source.replace(/<span class="math"( data-display="true")?\s*>([^<]*)<\/span\s*>/g,
      (_, display, tex) => {
        const formula = katex.renderToString(tex.replaceAll('&amp;', '&'), { displayMode: Boolean(display) })
        return `<span class="math"${display || ''}>${formula}</span>`
      })
    return `export default ${JSON.stringify(html)}`
  },
}

export default defineConfig({
  plugins: [react(), coupleMath],
})
