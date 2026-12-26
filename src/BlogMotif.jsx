import { useEffect, useRef } from 'react'

// Target x/y and local jitter x/y, fixed so each replay follows the same paths.
const cells = [
  [27, 53, -10, 3], [34, 40, 3, -7], [43, 57, 1, 10], [45, 30, -7, -8],
  [50, 45, -4, 2], [55, 68, 1, 8], [61, 34, -8, -10], [62, 54, -6, 2],
  [72, 44, 0, -8], [76, 62, -9, 8], [79, 28, 6, -4], [86, 50, 6, -3],
  [94, 37, 5, -5], [99, 61, -6, 3], [106, 47, 7, 2],
]

export default function BlogMotif({ kind }) {
  const ref = useRef(null)

  // Touch readers see the illustration once without intercepting the article link.
  useEffect(() => {
    if (!window.matchMedia('(hover: none)').matches || !window.IntersectionObserver) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= 0.6) {
        entry.target.classList.add('blog-row__motif--seen')
        observer.disconnect()
      }
    }, { threshold: 0.6 })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <svg ref={ref} className="blog-row__motif" viewBox="0 0 150 96" aria-hidden="true"
      fill="none" stroke="var(--motif-grey)" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round">
      {kind === 'verification' && (
        <>
          <path d="M75 6V90M8 48H142" strokeWidth="1.8" />
          <path d="m71 10 4-4 4 4m59 34 4 4-4 4" />
          <rect className="motif-map" pathLength="1" x="81" y="10" width="52" height="32" rx="3" />
          <g strokeWidth="2.3">
            <path d="M24 18h27M24 27h37M24 34h23" />
            <path className="motif-lines" d="M89 18h23M89 27h36M89 34h29" />
            <path d="M24 62h24M24 71h35M24 78h29" />
            <path d="M89 62h30M89 71h36M89 78h19" />
          </g>
        </>
      )}
      {kind === 'couple' && (
        <>
          {cells.map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" />)}
          <g className="motif-cloud" fill="currentColor" stroke="none">
            {cells.map(([x, y, dx, dy]) => (
              <circle key={x} cx={x} cy={y} r="3" style={{ '--jitter': `translate(${dx}px, ${dy}px)` }} />
            ))}
          </g>
        </>
      )}
      {kind === 'skyfall' && (
        <>
          <path id="blog-wave" strokeWidth="2.6" d="M9 46v4M15 42v12M21 35v26M27 40v16M33 27v42M39 32v32M45 40v16M51 43v10M57 37v22M63 32v32M69 40v16M75 44v8M81 46v4" />
          <use href="#blog-wave" className="motif-signal" stroke="currentColor" />
          <rect className="motif-target" x="95" y="35" width="42" height="24" rx="5" />
          <circle className="motif-ring" cx="114" cy="46" r="9" stroke="currentColor" opacity="0" />
          <path className="motif-pointer" fill="currentColor" stroke="none" d="M114 46l4 19 4-6 5 7 3-2-5-7 7-1Z" />
        </>
      )}
    </svg>
  )
}
