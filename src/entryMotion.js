export function revealEntries(root, selector, limit = Infinity) {
  for (const [index, element] of root.querySelectorAll(selector).entries()) {
    if (index === limit) break
    element.style.setProperty('--entry-delay', index * 40 + 'ms')
    element.classList.add('entry-visible')
  }
}

export function revealArticle(article) {
  if (!article) return
  // Keep the body of long posts visible immediately when jumping to a section.
  revealEntries(article, [
    '.blog-back', '.blog-post-header', '.sf-toc', '.sf-topbar', '.sf-header > *',
    '.sf-main > figure', '.blog-article-prose > :not(section)',
    '.blog-article-prose > section > *',
  ].join(', '), 8)
}
