import FloatingGlass from './components/FloatingGlass'
import { GlassLens } from './components/liquid-glass/glass-lens'
import { updateGlassReflection } from './glassReflection'
import { useResolvedTheme } from './theme'

const LANGUAGE_OPTIONS = [
  { value: 'en', label: 'EN', titleEn: 'English', titleZh: '英文' },
  { value: 'zh', label: '中文', titleEn: 'Chinese', titleZh: '中文' },
]

export default function LanguageToggle({ lang, setLang, compact = false, className = '' }) {
  const theme = useResolvedTheme()
  const zh = lang === 'zh'

  return (
    <div
      className={`lang-toggle${compact ? ' lang-toggle--compact' : ''}${className ? ` ${className}` : ''}`}
      onPointerEnter={updateGlassReflection}
      onPointerMove={updateGlassReflection}
    >
      <FloatingGlass />
      <div
        className="lang-toggle__items"
        role="radiogroup"
        aria-orientation="horizontal"
        aria-label={zh ? '语言切换' : 'Language'}
        data-glass-host=""
        onDragStart={(event) => event.preventDefault()}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
          event.preventDefault()
          setLang(zh ? 'en' : 'zh')
        }}
      >
        <GlassLens key={theme} value={lang} orientation="horizontal" restingGlass />
        {LANGUAGE_OPTIONS.map((option) => {
          const selected = lang === option.value
          return (
            <button
              key={option.value}
              type="button"
              lang={option.value}
              role="radio"
              aria-checked={selected}
              className={`lang-toggle__option${selected ? ' active' : ''}`}
              title={zh ? option.titleZh : option.titleEn}
              onClick={() => setLang(option.value)}
            >
              {selected && <span aria-hidden="true" data-glass-highlight="" className="nav-glass-highlight" />}
              <span className="nav-glass-label">{option.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
