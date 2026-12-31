import { GlassLayer } from './liquid-glass/glass-layer'
import { useResolvedTheme } from '../theme'

const rimOptics = {
  bendMode: 'bezel', bendDepth: 0.52, refraction: 2.4, dispersion: 0.12,
  rimShine: 0.65, shadow: 0, mirror: 0, pointerLight: false, cursorLight: false,
}

// Only the rim samples the page. The transparent centre and the moving
// selection are independent, so the labels never enter the refraction pass.
export default function FloatingGlass({ className = '' }) {
  const theme = useResolvedTheme()
  return (
    <span className={`floating-glass ${className}`} aria-hidden="true" data-glass-skip="">
      <span className="floating-glass__rim" data-glass-host="">
        <GlassLayer key={theme} swell={false} tint={0.18} optics={rimOptics}
          except=".top-nav, .mobile-menu, .theme-switch, .lang-toggle, .noise-overlay" />
      </span>
    </span>
  )
}
