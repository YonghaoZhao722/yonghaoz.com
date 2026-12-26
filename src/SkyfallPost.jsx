import { useEffect, useState } from 'react'
import Figure from './BlogFigure'
import { revealArticle } from './entryMotion'
import './SkyfallPost.css'

const LINKS = {
  skyfall: 'https://github.com/PycKamil/skyfall',
  hfModel: 'https://huggingface.co/YonghaoZhao/gemma-4-E2B-skyfall-bilingual-litertlm',
  pr53: 'https://github.com/PycKamil/skyfall/pull/53',
  pr52: 'https://github.com/PycKamil/skyfall/pull/52',
  pr46: 'https://github.com/PycKamil/skyfall/pull/46',
  baseModel: 'https://huggingface.co/google/gemma-4-E2B-it',
}

function Comparison({ rows, selected, onSelect, zh }) {
  const baseline = zh ? '基线' : 'Base'
  return (
    <div>
      <div className="sf-pair sf-pair-head">
        <span className="sf-axis" aria-hidden="true">
          {[0, 25, 50, 75, 100].map(n => <span key={n}>{n}%</span>)}
        </span>
        <span>{baseline}</span>
        <span>LoRA v3</span>
      </div>
      {rows.map((row, i) => (
        <button type="button" className="sf-pair sf-choice" key={row.label}
          aria-label={`${row.label}, ${baseline} ${row.base}%, LoRA v3 ${row.after}%`}
          style={{ '--i': i }} aria-pressed={selected === i} onClick={() => onSelect(i)}>
          <span className="sf-row-label">{row.label}</span>
          <span className="sf-track" aria-hidden="true">
            <span className="sf-interval" style={{ left: row.base + '%', width: (row.after - row.base) + '%' }}>
              <span className="sf-end" />
            </span>
          </span>
          <span>{row.base}%{row.baseRaw && <small>{row.baseRaw}</small>}</span>
          <span>{row.after}%{row.afterRaw && <small>{row.afterRaw}</small>}</span>
        </button>
      ))}
    </div>
  )
}

function AccuracyOverview({ lang }) {
  const zh = lang === 'zh'
  const [selected, setSelected] = useState(0)
  const rows = [
    {
      label: zh ? '中英混说点击' : 'Mixed-language clicks',
      base: 50, after: 100, baseRaw: '3/6', afterRaw: '6/6',
      noteEn: 'The base model tried to type three of the six commands. With LoRA, it clicked the intended item in all six cases.',
      noteZh: '原模型把六条点击指令中的三条当成了文本输入。微调后，六次都点中了目标。',
    },
    {
      label: zh ? '中文指令，英文界面' : 'Mandarin on an English UI',
      base: 50, after: 83.3, baseRaw: '3/6', afterRaw: '5/6',
      noteEn: 'These commands used Mandarin throughout. The model had to match their meaning to an English label on screen.',
      noteZh: '这组指令全程使用中文，模型需要根据语义找到对应的英文控件。',
    },
    {
      label: zh ? '英文多步任务' : 'English multi-step tasks',
      base: 94.2, after: 94.2, baseRaw: '49/52', afterRaw: '49/52',
      noteEn: 'The two points overlap because both models completed 49 of the 52 English tasks.',
      noteZh: '两个模型都完成了 49 项英文任务，因此图中的两个点重合。',
    },
  ]

  const active = rows[selected]
  return (
    <Figure title={zh ? 'Gemma 4 E2B 微调前后' : 'Gemma 4 E2B before and after LoRA'}
      unit={zh ? '成功率' : 'Success rate'}
      caption={zh ? active.noteZh : active.noteEn}>
      <Comparison rows={rows} selected={selected} onSelect={setSelected} zh={zh} />
    </Figure>
  )
}

function ArchitectureDiagram({ lang }) {
  const zh = lang === 'zh'
  const [selected, setSelected] = useState('router')
  const notes = {
    qwen: zh
      ? 'Qwen3-ASR 在 80 段混说音频中正确识别了 66 段。它的输出是文本，接下来由 Gemma 决定动作。'
      : 'Qwen3-ASR transcribed 66 of 80 mixed-language clips correctly. Gemma then chooses an action from the transcript.',
    apple: zh
      ? 'Apple 的识别器可以参考屏幕上的词汇。即使识别出了正确的按钮名称，模型仍需判断用户想做什么。'
      : 'Apple’s recognizer can use words from the screen as hints. Recognizing a button label still leaves the intended action open.',
    router: zh
      ? 'Gemma 先判断用户想点击、输入还是执行其他操作。如果选了输入，后面就不会再去找要点击的控件。'
      : 'Gemma first chooses an action, such as clicking or typing. If it chooses typing, it never looks for the item to click.',
    decide: zh
      ? '模型从当前界面中选择目标。有时得先选中一封邮件，转发按钮才会出现。'
      : 'The model picks a target from the current interface. Sometimes it has to select a message before the Forward button appears.',
    verify: zh
      ? '执行前，模型再判断候选控件是否符合指令。打乱候选顺序，可以检查模型是否过度依赖位置。'
      : 'Before acting, the model checks whether the proposed target fits the request. Shuffling the choices tests whether it relies on their order.',
    vision: zh
      ? '界面列出的控件不完整时，Skyfall 还可以通过截图寻找目标。微调期间我冻结了视觉和音频编码器。'
      : 'When an item is missing from the list of controls, Skyfall can look for it in a screenshot. I kept the vision and audio encoders frozen.',
  }

  const step = (key, label, detail) => (
    <button type="button" className="sf-step" aria-pressed={selected === key}
      onClick={() => setSelected(key)}>
      {label}
      {detail && <small>{detail}</small>}
    </button>
  )

  return (
    <Figure title={zh ? '图 1 · 端侧语音与操作流程' : 'Figure 1 · From speech to action'}
      unit={zh ? '选择步骤查看说明' : 'Select a step'} caption={notes[selected]}>
      <div className="sf-pipeline">
        <div className="sf-engines">
          {step('qwen', 'Qwen3-ASR', zh ? '无热词 · 66/80' : 'No hotwords · 66/80')}
          {step('apple', 'Apple Speech', zh ? '屏幕提示 · 34/80' : 'Screen hints · 34/80')}
        </div>
        <span className="sf-arrow" aria-hidden="true">→</span>
        <div className="sf-cascade">
          {step('router', zh ? '判断意图' : 'Route', zh ? '选择动作' : 'Action')}
          <span className="sf-arrow" aria-hidden="true">→</span>
          {step('decide', zh ? '选择目标' : 'Decide', zh ? '界面控件' : 'Target')}
          <span className="sf-arrow" aria-hidden="true">→</span>
          {step('verify', zh ? '校验' : 'Verify', zh ? '是 / 否' : 'Yes / No')}
          {step('vision', zh ? '视觉兜底 · 冻结视觉和音频编码器' : 'Vision fallback · Frozen vision and audio encoders')}
        </div>
      </div>
    </Figure>
  )
}

function SttBenchmarkChart({ lang }) {
  const zh = lang === 'zh'
  const [selected, setSelected] = useState(0)

  const items = [
    {
      name: zh ? 'Qwen3-ASR 0.6B（无热词）' : 'Qwen3-ASR 0.6B (no hints)',
      score: 66, tone: 'best',
      note: zh ? '不加热词时，Qwen3-ASR 在这组混说指令上的得分最高。' : 'Qwen3-ASR did best on these clips without a list of suggested words.',
    },
    {
      name: zh ? 'Qwen3-ASR 0.6B（30 个热词）' : 'Qwen3-ASR 0.6B (30 hints)',
      score: 60, tone: 'warn',
      note: zh ? '加入应用名后，模型有时会复述提示词，正确识别的指令少了 6 条。' : 'Adding app names led the model to repeat some hints. It transcribed six fewer commands correctly.',
    },
    {
      name: 'SenseVoice Small',
      score: 36, tone: 'muted',
      note: zh ? '夹在中文里的英文应用名有时会被漏掉。' : 'The recognizer sometimes dropped English app names embedded in Mandarin.',
    },
    {
      name: 'Apple SpeechAnalyzer',
      score: 34, tone: 'muted',
      note: zh ? '在同一组混说指令上，Apple 的识别器答对了 34 条。' : 'Apple’s recognizer transcribed 34 of the same 80 clips correctly.',
    },
  ]

  const active = items[selected]
  return (
    <Figure title={zh ? '混说语音识别对比' : 'Mixed-language transcription'}
      unit={zh ? '正确识别数 / 80' : 'Correct out of 80'}
      caption={active.note}>
      {items.map((item, i) => (
        <button key={item.name} type="button" className="sf-choice sf-stt" style={{ '--i': i }}
          aria-pressed={i === selected} onClick={() => setSelected(i)}>
          <span className="sf-row-label">{item.name}</span>
          <span className="sf-track" aria-hidden="true">
            <span className={'sf-bar sf-bar--' + item.tone} style={{ width: item.score / 80 * 100 + '%' }} />
          </span>
          <span>{item.score}/80 <small>{item.score / 80 * 100}%</small></span>
        </button>
      ))}
    </Figure>
  )
}

function TrajectoryChart({ lang }) {
  const zh = lang === 'zh'
  const [stageIdx, setStageIdx] = useState(1)
  const [highlight, setHighlight] = useState(null)

  const stages = [
    {
      key: 'Base', label: zh ? '原模型' : 'Base model',
      en: 94.2, zhMix: 65, proxy: 56.2,
      note: zh ? '原模型完成了 49 项英文任务，但在 20 个中文与混说案例中只答对了 13 个。'
        : 'The base model completed 49 English tasks and got 13 of the 20 Mandarin and mixed-language cases right.',
    },
    {
      key: 'v1', label: 'LoRA v1',
      en: 84.6, zhMix: 80, proxy: 98.7,
      note: zh ? '模型经常在第一步就停下来。中文与混说得分升至 16/20，英文任务却只完成了 44 项。'
        : 'The model often stopped at the first step. It got 16 of 20 bilingual cases right but completed only 44 English tasks.',
    },
    {
      key: 'v2', label: 'LoRA v2',
      en: 90.4, zhMix: 90, proxy: 99,
      note: zh ? '加入前置操作的训练样本后，英文恢复到 47/52，中文与混说达到 18/20。'
        : 'After I added examples of prerequisite actions, English recovered to 47/52 and bilingual performance reached 18/20.',
    },
    {
      key: 'v3', label: 'LoRA v3',
      en: 94.2, zhMix: 90, proxy: 98,
      note: zh ? '合成测试得分略降，实际完成的英文任务却多了两项，回到 49/52。'
        : 'The synthetic score dipped, yet the model completed two more English tasks, bringing it back to 49/52.',
    },
  ]

  const series = [
    ['en', zh ? '英文多步' : 'English tasks'],
    ['zhMix', zh ? '中文与混说' : 'ZH / mixed'],
    ['proxy', zh ? '合成单步' : 'Synthetic decisions'],
  ]
  const active = stages[stageIdx]
  const y = value => (100 - value) * 2
  const seriesClass = key => {
    const emphasis = highlight === key ? 'sf-highlight' : 'sf-muted'
    return highlight ? `sf-${key} ${emphasis}` : `sf-${key}`
  }

  return (
    <Figure title={zh ? '图 2 · 单步预测与桌面任务表现' : 'Figure 2 · Single decisions and desktop tasks'}
      unit={zh ? '准确率 (%)' : 'Accuracy (%)'}
      label={active.label} caption={active.note}>
      <div className="sf-legend" aria-live="polite">
        {series.map(([key, label]) => (
          <button key={key} type="button" className={'sf-series ' + seriesClass(key)}
            aria-pressed={highlight === key}
            onPointerEnter={e => { if (e.pointerType === 'mouse') setHighlight(key) }}
            onPointerLeave={e => { if (e.pointerType === 'mouse') setHighlight(null) }}
            onFocus={e => { if (e.currentTarget.matches(':focus-visible')) setHighlight(key) }}
            onBlur={() => setHighlight(null)}
            onClick={() => setHighlight(highlight === key ? null : key)}>
            {label} <b>{active[key]}%</b>
          </button>
        ))}
      </div>
      <div className="sf-trend">
        {[100, 90, 80, 70, 60, 50].map(tick => (
          <span key={tick} className="sf-gridline" style={{ top: y(tick) + '%' }}>{tick}</span>
        ))}
        <svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 4 100">
          {series.map(([key]) => (
            <polyline key={key} className={seriesClass(key)} vectorEffect="non-scaling-stroke"
              points={stages.map((stage, i) => [i + 0.5, y(stage[key])].join(',')).join(' ')} />
          ))}
        </svg>
        <span className="sf-guide" aria-hidden="true" style={{ left: (stageIdx + 0.5) * 25 + '%' }} />
        {stages.map((stage, i) => (
          <button type="button" key={stage.key} aria-pressed={stageIdx === i}
            aria-label={[stage.label, ...series.map(([key, label]) => label + ' ' + stage[key] + '%')].join(', ')}
            onClick={() => setStageIdx(i)}
            onPointerEnter={e => { if (e.pointerType === 'mouse') setStageIdx(i) }}>
            {series.map(([key]) => (
              <span key={key} className={'sf-dot ' + seriesClass(key)} style={{ top: y(stage[key]) + '%', '--i': i }} />
            ))}
            <span className="sf-stage">{stage.key}</span>
          </button>
        ))}
      </div>
    </Figure>
  )
}

function InteractiveBenchmarks({ lang }) {
  const zh = lang === 'zh'
  const [tab, setTab] = useState('bilingual')
  const [picked, setPicked] = useState(0)

  const handleTab = (next) => {
    setTab(next)
    setPicked(0)
  }

  const bilingualBars = [
    {
      label: zh ? '中英混说点击 (6)' : 'Mixed-language clicks (6)',
      base: 50.0, after: 100.0, baseRaw: '3/6', afterRaw: '6/6',
      noteEn: 'Three commands that previously triggered typing now selected the intended item.', noteZh: '原来触发输入的三条指令，现在都选中了目标。',
    },
    {
      label: zh ? '纯中文 → 英文 UI (6)' : 'Mandarin on an English UI (6)',
      base: 50.0, after: 83.3, baseRaw: '3/6', afterRaw: '5/6',
      noteEn: 'The model selected the correct English control in five cases and asked for clarification in the sixth.', noteZh: '五次选对了英文控件，另一次请求用户澄清。',
    },
    {
      label: zh ? '缺控件防误点 (4)' : 'Missing targets (4)',
      base: 100.0, after: 100.0, baseRaw: '4/4', afterRaw: '4/4',
      noteEn: 'Neither model clicked a nonexistent target in these four cases.', noteZh: '目标不存在时，两版模型都没有误点。',
    },
    {
      label: zh ? '中文屏幕问答 (4)' : 'Screen questions (4)',
      base: 75.0, after: 75.0, baseRaw: '3/4', afterRaw: '3/4',
      noteEn: 'Both models answered three of the four questions about the screen correctly.', noteZh: '两个模型都答对了四道屏幕问答中的三道。',
    },
    {
      label: zh ? '总计 (20 题)' : 'Overall (20 cases)',
      base: 65.0, after: 90.0, baseRaw: '13/20', afterRaw: '18/20',
      noteEn: 'Five more cases passed on the same 20 recorded macOS interfaces.', noteZh: '在同一组 20 个录制的 macOS 界面案例中，多答对了 5 个。',
    },
  ]

  const englishSplits = [
    {
      label: 'dev (21)', base: 19, v1: 18, v2: 18, v3: 19, total: 21,
      noteEn: 'The final version recovered the reminder and pagination tasks.', noteZh: '最终版本重新完成了提醒事项和翻页任务。',
    },
    {
      label: 'test (12)', base: 11, v1: 9, v2: 11, v3: 11, total: 12,
      noteEn: 'Forwarding mail and renaming a file worked again after v1.', noteZh: 'v1 出错的邮件转发和文件重命名任务后来都做对了。',
    },
    {
      label: 'heldout (10)', base: 10, v1: 9, v2: 9, v3: 10, total: 10,
      noteEn: 'The final version matched the base model on all ten held-out tasks.', noteZh: '最终版本和原模型都完成了全部 10 项留出任务。',
    },
    {
      label: 'fresh (9)', base: 9, v1: 8, v2: 9, v3: 9, total: 9,
      noteEn: 'Both the base model and v3 completed all nine new tasks.', noteZh: '原模型和 v3 都完成了全部 9 项新任务。',
    },
  ]

  const logitBars = [
    { label: 'Router (285)', base: 48.07, after: 98.95, noteEn: 'The model chose the correct action in 282 of 285 examples.', noteZh: '285 个样本中有 282 个选对了动作。' },
    { label: 'Router · Mixed (63)', base: 46.03, after: 100.0, noteEn: 'All 63 mixed-language routing decisions were correct.', noteZh: '63 个混说样本全部选对了动作。' },
    { label: 'Decide (102)', base: 59.80, after: 93.14, noteEn: 'The model had to select a control or indicate that none matched.', noteZh: '模型需要选出一个控件，或判断没有匹配项。' },
    { label: 'Decide · none (51)', base: 25.49, after: 88.24, noteEn: 'In these examples, none of the candidate controls matched the request.', noteZh: '这些样本里的候选控件都不符合指令。' },
    { label: 'Verify (102)', base: 75.49, after: 100.0, noteEn: 'The model accepted all 51 correct targets and rejected all 51 incorrect ones.', noteZh: '模型接受了 51 个正确目标，拒绝了 51 个错误目标。' },
    { label: 'Overall (489)', base: 56.24, after: 97.96, noteEn: 'The first predicted token was correct in 479 of 489 examples. Each example tests one decision.', noteZh: '489 个样本中有 479 个首个词元预测正确，每个样本只测试一次决策。' },
  ]

  const views = [
    ['bilingual', zh ? '中文与混说 (20)' : 'ZH / mixed (20)', bilingualBars],
    ['english', zh ? '英文 (52)' : 'English (52)', englishSplits],
    ['logit', zh ? '单步 (489)' : 'Single step (489)', logitBars],
  ]
  const rows = views.find(([key]) => key === tab)[2]
  const active = rows[picked]
  const versions = ['base', 'v1', 'v2', 'v3']

  return (
    <Figure title={zh ? '图 3 · 分项测试结果' : 'Figure 3 · Benchmark breakdown'}
      unit={zh ? 'Apple M4 · 准确率' : 'Apple M4 · Accuracy'}
      label={active.label} caption={zh ? active.noteZh : active.noteEn}>
      <div className="sf-tabs" role="group" aria-label={zh ? '测试集' : 'Benchmark views'}>
        {views.map(([key, label]) => (
          <button key={key} type="button" aria-pressed={tab === key} onClick={() => handleTab(key)}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'english' ? (
        <div>
          <div className="sf-split">
            <span>{zh ? '子集' : 'Split'}</span>
            {versions.map(version => <span key={version}>{version === 'base' ? 'Base' : version}</span>)}
          </div>
          {englishSplits.map((row, i) => (
            <button key={row.label} type="button" className="sf-choice sf-split" style={{ '--i': i }}
              aria-pressed={picked === i} onClick={() => setPicked(i)}>
              <span className="sf-row-label">{row.label}</span>
              {versions.map(version => (
                <span key={version}>
                  {row[version]}/{row.total}
                  <span className="sf-bar" style={{ width: row[version] / row.total * 100 + '%' }} />
                </span>
              ))}
            </button>
          ))}
        </div>
      ) : (
        <Comparison key={tab} rows={rows} selected={picked} onSelect={setPicked} zh={zh} />
      )}
    </Figure>
  )
}

export default function SkyfallPost() {
  const [lang, setLang] = useState('en')
  const [activeSection, setActiveSection] = useState('why')
  const zh = lang === 'zh'

  const toc = [
    { id: 'why', en: 'The wrong action', zh: '转写正确，动作却错了' },
    { id: 'lora', en: 'What I fine-tuned', zh: '微调了什么' },
    { id: 'iterations', en: 'Three rounds of LoRA', zh: '三轮 LoRA 微调' },
    { id: 'benchmarks', en: 'Testing on a Mac', zh: '在 Mac 上验证' },
    { id: 'quickstart', en: 'Quickstart', zh: '快速开始' },
  ]

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const elements = toc.map((t) => document.getElementById(t.id)).filter(Boolean)
    if (!elements.length) return
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id)
        }
      },
      { rootMargin: '-18% 0px -65% 0px', threshold: 0.01 },
    )
    elements.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const jumpTo = (id) => {
    const target = document.getElementById(id)
    if (!target) return
    setActiveSection(id)
    target.scrollIntoView({
      behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'start',
    })
  }

  return (
    <article ref={revealArticle} lang={lang} className={`blog-post skyfall-post${zh ? ' sf-post--zh' : ''}`}>
      <div className="sf-shell">
        <aside className="sf-toc" aria-label="Table of contents">
          <div className="sf-toc__label">{zh ? '目录' : 'On this page'}</div>
          <ul className="sf-toc__list">
            {toc.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="sf-toc__btn"
                  aria-current={activeSection === item.id ? 'true' : undefined}
                  onClick={() => jumpTo(item.id)}
                >
                  {zh ? item.zh : item.en}
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <div className="sf-main">
          <div className="sf-topbar">
            <nav className="sf-breadcrumb" aria-label="Breadcrumb">
              <a href="#/blog">{zh ? '博客' : 'Blog'}</a>
              <span>/</span>
              <span className="sf-breadcrumb__current">skyfall-bilingual</span>
            </nav>
            <div className="sf-lang-toggle" role="group" aria-label="Article language">
              <button type="button" lang="en" title={zh ? '英文' : 'English'} aria-pressed={!zh} onClick={() => setLang('en')}>EN</button>
              <button type="button" lang="zh" title={zh ? '中文' : 'Chinese'} aria-pressed={zh} onClick={() => setLang('zh')}>中文</button>
            </div>
          </div>

          <header className="sf-header">
            <h1>{zh ? '用 LoRA 微调 Gemma 4 E2B，让桌面助手听懂中英混说' : 'Fine-tuning Gemma 4 E2B with LoRA for a Bilingual Desktop Agent'}</h1>
            <p className="sf-lead">
              {zh ? (
                <>“打开 Design review”这条指令，Skyfall 一字没听错，却选择了打字。为了让它点对目标，同时保住原有的英文操作能力，我给 Gemma 4 E2B 做了三轮 LoRA 微调。</>
              ) : (
                <>Skyfall transcribed <span lang="zh">“打开 Design review”</span> (“Open Design review”) perfectly, then chose to type the command. I spent three rounds of LoRA fine-tuning teaching Gemma to pick the right action while preserving its performance on English tasks.</>
              )}
            </p>
            <div className="sf-meta-row">
              <time dateTime="2026-12-25">{zh ? '2026 年 12 月 25 日' : 'Dec 25, 2026'}</time>
              <span>·</span>
              <span>{zh ? '端侧模型微调' : 'On-device fine-tuning'}</span>
              <span>·</span>
              <span>Apple M4</span>
            </div>
          </header>

          <AccuracyOverview lang={lang} />

          <div className="blog-article-prose skyfall-prose">
            <section id="why">
              <h2>{zh ? '转写正确，动作为什么还会错？' : 'Why did the agent type instead of click?'}</h2>
              {zh ? (
                <>
                  <p>我在给 <a href={LINKS.skyfall} className="inline-link">Skyfall</a> 改进本地语音识别时遇到了这个问题。Skyfall 是一个在 Mac 上离线运行的语音助手。在英文界面上用中文发指令时，很自然的说法就是把中文动词和屏幕上的英文名称放在一起。</p>
                  <p>我先排除转写错误，单看模型如何选择动作。六条中英混说的点击指令里，原版 Gemma 有三次选择了输入文字。一旦这一步选错，模型根本不会去找屏幕上的目标。</p>
                </>
              ) : (
                <>
                  <p>I ran into this while working on speech recognition for <a href={LINKS.skyfall} className="inline-link">Skyfall</a>, an open-source voice agent that runs locally on a Mac. When an app is in English, it feels natural to keep the label on screen and say the verb in Mandarin.</p>
                  <p>To isolate the error, I looked at the actions Gemma chose given a correct transcript. On three of six mixed-language click requests, the base model chose to type. Once it took that path, it never looked for a matching item on screen.</p>
                </>
              )}
              <ArchitectureDiagram lang={lang} />
              <details className="sf-supplement">
                <summary>{zh ? '补充实验：80 段中英混说音频的转写结果' : 'Speech recognition results on 80 mixed-language clips'}</summary>
                <SttBenchmarkChart lang={lang} />
              </details>
            </section>

            <section id="lora">
              <h2>{zh ? '我微调了哪些决策？' : 'What I fine-tuned'}</h2>
              {zh ? (
                <>
                  <p>Skyfall 会把当前界面上的控件整理成一份列表，连同指令一起交给 <a href={LINKS.baseModel} className="inline-link">Gemma 4 E2B</a>。模型先选动作，再选目标，最后检查目标是否符合指令。每一步只需要输出一个简短的答案。</p>
                  <p>我用低秩适配（LoRA）微调文本解码器。原模型的权重保持冻结，训练时只更新一小组额外的参数。最终版本的秩为 8，可训练参数约占模型的 0.24%。视觉和音频编码器都保持原样。</p>
                  <p>我沿用了 Skyfall 实际运行时的提示格式，只对模型的回答计算损失。比如用户说“打开 Invoice [ID]”，中文动词“打开”告诉模型要执行点击，英文邮件标题 <em>Invoice [ID]</em> 则告诉它该点哪一封。</p>
                </>
              ) : (
                <>
                  <p>Skyfall gives <a href={LINKS.baseModel} className="inline-link">Gemma 4 E2B</a> a command and a list of controls from the Mac’s accessibility tree. The model chooses an action, picks a target, then checks that the target fits the request. Each decision takes a short answer.</p>
                  <p>I used low-rank adaptation (LoRA) to tune the text decoder. LoRA keeps the original weights frozen and learns a small set of additional weights. In the final run, a rank of 8 left about 0.24% of the model’s parameters trainable. I kept the vision and audio encoders frozen throughout.</p>
                  <p>I used the same prompts Skyfall sends at runtime and computed the loss only on the model’s answers. In <span lang="zh">“打开 Invoice [ID]”</span> (“Open Invoice [ID]”), the Mandarin verb tells the model to click. The English subject line, <em>Invoice [ID]</em>, tells it which email to select.</p>
                </>
              )}
            </section>

            <section id="iterations">
              <h2>{zh ? '三轮微调，一封转发不了的邮件' : 'Three rounds of LoRA and an email that wouldn’t forward'}</h2>
              <h3>{zh ? 'v1 · 模型太早放弃了' : 'v1 · Stopping too soon'}</h3>
              <p>{zh
                ? '第一版训练数据里，约一半的目标选择样本都以“没有匹配项”为正确答案。我想避免模型乱点，却忽略了一个常见场景。要转发邮件，往往得先选中邮件，工具栏里才会出现“转发”。第一版模型在收件箱里找不到这个按钮，就直接停了下来。'
                : 'In my first training set, roughly half the target-selection examples rewarded the answer “none.” I wanted to prevent stray clicks. The problem showed up when I checked a failed email task. The Forward button only appeared after selecting the message. Seeing no button in the inbox, the model stopped.'}</p>
              <aside className="sf-finding">
                <p>{zh ? (
                  <>v1 在合成留出集上的单步预测准确率达到了 <strong>98.66%</strong>，却只完成了 <strong>44/52</strong> 项英文任务，比原模型少了五项。</>
                ) : (
                  <>The first adapter scored <strong>98.66%</strong> on individual decisions in the synthetic test set. On the Mac, it completed <strong>44 of 52</strong> English tasks, five fewer than the base model.</>
                )}</p>
              </aside>
              <h3>{zh ? 'v2 · 先教它选中邮件' : 'v2 · Teaching the first click'}</h3>
              <p>{zh
                ? '第二轮，我把“没有匹配项”的样本比例降到约 8%，加入了先选中邮件、文件或列表项的例子，也降低了 LoRA 的秩和学习率。模型又能转发邮件了，英文任务恢复到 47/52。剩下的错误中，有一类恰好发生在第一次点击之后。'
                : 'I reduced the share of “none” examples to about 8% and added examples where selecting a message, file or list item was the first step. I also lowered the LoRA rank and learning rate. The model could forward mail again, and English performance recovered to 47/52. Some of the remaining failures happened one click later.'}</p>
              <h3>{zh ? 'v3 · 让模型看到点击后的界面' : 'v3 · Training on what happens next'}</h3>
              <p>{zh
                ? '例如，要完成一条提醒，模型先选中了正确的行。接下来，Skyfall 把这行移出候选列表，再用同一句指令提问。模型却转去选了另一行。我把选中后的控件列表也加入训练集，让模型学会找复选框，还加了需要点击“加载更多”才能找到目标的例子。'
                : 'In Reminders, the model selected the right row. Skyfall then removed that row from the candidates and repeated the request. The model picked another row. I added examples with the updated list of controls, where the right target is the checkbox. I also added cases where finding an older item requires clicking “Load more.”'}</p>
              <TrajectoryChart lang={lang} />
            </section>

            <section id="benchmarks">
              <h2>{zh ? '在 Mac 上，哪些任务变好了？' : 'What improved on the Mac?'}</h2>
              {zh ? (
                <>
                  <p>我在同一台 Apple M4 Mac 上比较了原模型和三个微调版本。英文测试让助手实际执行 52 项多步任务。另一组测试使用 20 个录制的 macOS 界面，检查模型能否根据中文或混说指令做出正确决策。</p>
                  <p>最终版本完成了 <strong>49/52</strong> 项英文任务，追平原模型。中文与混说测试从 <strong>13/20 提高到 18/20</strong>。新增的五个正确答案都来自点击任务。六条混说点击指令全部答对，但这组样本很小，也没有覆盖从麦克风到执行的完整流程。</p>
                </>
              ) : (
                <>
                  <p>I compared the base model and all three adapters on the same Apple M4 Mac. The English suite ran 52 multi-step tasks in the actual apps. A separate test used 20 recorded macOS interfaces to check decisions on Mandarin and mixed-language commands.</p>
                  <p>The final adapter completed <strong>49 of 52</strong> English tasks, matching the base model. On the recorded interfaces, the score rose from <strong>13/20 to 18/20</strong>. All five additional successes were clicks. The six mixed-language click examples all passed, but that small test leaves out speech recognition and live execution.</p>
                </>
              )}
              <InteractiveBenchmarks lang={lang} />
              <div className="sf-table-wrap">
                <table className="sf-table">
                  <thead>
                    <tr>
                      <th>{zh ? '指令示例' : 'Example command'}</th>
                      <th>{zh ? '原模型' : 'Base model'}</th>
                      <th>LoRA v3</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><span lang="zh">打开 Design review</span>{!zh && <small>Open Design review</small>}</td>
                      <td>{zh ? '输入文字' : 'Type text'}</td>
                      <td>{zh ? '点击' : 'Click'} “Design review”</td>
                    </tr>
                    <tr>
                      <td><span lang="zh">打开 Invoice [ID]</span>{!zh && <small>Open Invoice [ID]</small>}</td>
                      <td>{zh ? '输入文字' : 'Type text'}</td>
                      <td>{zh ? '点击' : 'Click'} “Invoice [ID]”</td>
                    </tr>
                    <tr>
                      <td><span lang="zh">点一下 [Contact A]</span>{!zh && <small>Click [Contact A]</small>}</td>
                      <td colSpan="2">{zh ? '两版都转向截图定位' : 'Both models switched to a screenshot'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="sf-privacy">{zh ? '示例中的联系人和发票编号已匿名处理。' : 'Contact names and invoice numbers are anonymized.'}</p>
            </section>

            <section id="quickstart">
              <h2>{zh ? '快速开始' : 'Quickstart'}</h2>
              <p>{zh ? (
                <>我在 <a href={LINKS.hfModel} className="inline-link" target="_blank" rel="noreferrer">Hugging Face</a> 上发布了双语版 Gemma 4 E2B。仓库里还有 LoRA 权重、训练脚本和评估报告。</>
              ) : (
                <>I published my bilingual Gemma 4 E2B model on <a href={LINKS.hfModel} className="inline-link" target="_blank" rel="noreferrer">Hugging Face</a> along with the LoRA adapter, training scripts and evaluation report.</>
              )}</p>
              <p>{zh ? (
                <>在 macOS 26 上试用时，下载 <a href={`${LINKS.hfModel}/blob/main/gemma-4-E2B-skyfall-bilingual.litertlm`} className="inline-link" target="_blank" rel="noreferrer">LiteRT-LM 模型文件</a>，运行 <code>skyfall act</code> 时用 <code>--model</code> 指定文件路径即可。模型已合并 LoRA 权重。</>
              ) : (
                <>To try it on macOS 26, download the <a href={`${LINKS.hfModel}/blob/main/gemma-4-E2B-skyfall-bilingual.litertlm`} className="inline-link" target="_blank" rel="noreferrer">LiteRT-LM bundle</a> and pass its path to <code>skyfall act</code> with <code>--model</code>. The bundle already includes the LoRA weights.</>
              )}</p>
              <footer className="sf-resources">
                <p>
                  <a href={LINKS.skyfall} target="_blank" rel="noreferrer" className="inline-link">Skyfall</a>
                  {zh ? ' 相关 PR' : ' PRs'}{' · '}
                  <a href={LINKS.pr53} target="_blank" rel="noreferrer" className="inline-link">#53 Qwen3-ASR</a>
                  {' · '}
                  <a href={LINKS.pr52} target="_blank" rel="noreferrer" className="inline-link">#52 {zh ? '屏幕词汇提示' : 'Screen hints'}</a>
                  {' · '}
                  <a href={LINKS.pr46} target="_blank" rel="noreferrer" className="inline-link">#46 Metal GPU</a>
                </p>
              </footer>
            </section>
          </div>
        </div>
      </div>
    </article>
  )
}
