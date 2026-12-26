import { useEffect, useRef, useState } from 'react'
import 'katex/dist/katex.min.css'
import article from './couple-article.html?raw'
import { revealArticle } from './entryMotion'
import { BLOG_PATH } from './routes'
import './CouplePost.css'

function enhanceArticle(html) {
  // This is a bundled, locally authored article, not remote HTML input.
  const template = document.createElement('template')
  template.innerHTML = html
  template.content.querySelectorAll('.couple-scores td').forEach(cell => {
    cell.style.setProperty('--score', cell.textContent)
  })
  template.content.querySelectorAll('img').forEach(image => {
    image.decoding = 'async'
    const link = image.closest('a')
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'couple-image-open'
    button.dataset.fullSrc = link?.getAttribute('href') || image.getAttribute('src')
    button.setAttribute('aria-label', `Enlarge ${image.alt}`)
    if (link) link.replaceWith(button)
    else image.replaceWith(button)
    button.append(image)
  })
  return template.innerHTML
}

export default function CouplePost() {
  const lightbox = useRef(null)
  const lightboxImage = useRef(null)
  const lightboxTitle = useRef(null)
  // Keep the first client render identical to the prerendered article HTML.
  const [markup, setMarkup] = useState(article)

  useEffect(() => {
    setMarkup(enhanceArticle(article))
    return () => document.documentElement.classList.remove('couple-lightbox-open')
  }, [])

  function handleArticleClick(event) {
    const stage = event.target.closest('.couple-stages button')
    if (stage) {
      const figure = stage.closest('figure')
      const caption = figure.querySelector('figcaption')
      caption.dataset.overview ??= caption.textContent
      const selected = stage.getAttribute('aria-pressed') === 'false'
      figure.querySelectorAll('.couple-stages button').forEach((button, index) => {
        button.setAttribute('aria-pressed', selected && button === stage)
        if (button === stage) figure.style.setProperty('--panel', index)
      })
      caption.textContent = selected ? stage.dataset.note : caption.dataset.overview
      return
    }
    const imageButton = event.target.closest('.couple-image-open')
    if (imageButton) {
      const image = imageButton.querySelector('img')
      lightboxImage.current.src = imageButton.dataset.fullSrc
      lightboxImage.current.alt = image.alt
      lightboxTitle.current.textContent = image.alt
      document.documentElement.classList.add('couple-lightbox-open')
      lightbox.current.showModal()
      return
    }
    const link = event.target.closest('a[href^="#"]')
    if (!link) return
    const target = document.getElementById(link.hash.slice(1))
    if (!target) return
    event.preventDefault()
    target.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'start',
    })
  }

  return (
    <article ref={revealArticle} className="blog-post couple-post">
      <a href={BLOG_PATH} className="blog-back inline-link">← All posts</a>
      <header className="blog-post-header">
        <p className="blog-date">COUPLE · Technical notes</p>
        <h1>COUPLE: Implementation Notes</h1>
      </header>
      <div
        className="blog-article-prose couple-prose"
        onClick={handleArticleClick}
        dangerouslySetInnerHTML={{ __html: markup }}
      />
      <dialog
        ref={lightbox}
        className="couple-image-lightbox"
        aria-labelledby="couple-lightbox-title"
        onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close() }}
        onClose={() => {
          document.documentElement.classList.remove('couple-lightbox-open')
          lightboxImage.current.removeAttribute('src')
        }}
      >
        <header>
          <h2 ref={lightboxTitle} id="couple-lightbox-title">COUPLE figure</h2>
          <button type="button" onClick={() => lightbox.current.close()} aria-label="Close enlarged image">×</button>
        </header>
        <img ref={lightboxImage} alt="" />
      </dialog>
    </article>
  )
}
