export default function Figure({ title, unit, children, label, caption }) {
  return (
    <figure className="sf-figure">
      <div className="sf-plot" role="group" aria-label={title}>
        <div className="sf-plot-head">
          <strong>{title}</strong>
          <span>{unit}</span>
        </div>
        {children}
      </div>
      <figcaption aria-live="polite" aria-atomic="true">
        <div key={caption} className="sf-caption">
          {label && <strong>{label} · </strong>}
          {caption}
        </div>
      </figcaption>
    </figure>
  )
}
