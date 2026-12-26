import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { revealArticle } from './entryMotion'
import Figure from './BlogFigure'
import BlogMotif from './BlogMotif'
import LanguageToggle from './LanguageToggle'
import './Blog.css'

const loadCouple = () => import('./CouplePost')
export const couplePostPath = '#/blog/couple-implementation-notes'

const loadSkyfall = () => import('./SkyfallPost')
export const skyfallPostPath = '#/blog/bilingual-skyfall-stt-and-lora'

const postTitleZh = '递归自我改进（RSI）取决于验证的速度'
const postTitle = 'RSI: It depends on the Speed of Verification'
export const postPath = '#/blog/automation-moves-at-the-speed-of-verification'

const blogEntries = [
  {
    id: 'skyfall',
    href: skyfallPostPath,
    load: loadSkyfall,
    topicEn: 'On-Device AI',
    topicZh: '端侧模型',
    dateEn: 'Dec 2026',
    dateZh: '2026.12',
    accentLight: '#217562',
    accentDark: '#71c6ac',
    titleEn: 'Fine-tuning Gemma 4 E2B with LoRA for a Bilingual Desktop Agent',
    titleZh: '用 LoRA 微调 Gemma 4 E2B，让桌面助手听懂中英混说',
    excerptEn:
      'My first adapter scored 98.7% on synthetic decisions but completed five fewer English desktop tasks. Here’s what I changed over three rounds of fine-tuning.',
    excerptZh:
      '第一版模型的合成单步测试准确率达到 98.7%，却少完成了五项英文桌面任务。我从一封转发不了的邮件里找到了线索。',
    motif: 'skyfall',
  },
  {
    id: 'couple',
    href: couplePostPath,
    load: loadCouple,
    topicEn: 'Spatial Omics',
    topicZh: '空间组学',
    dateEn: 'Nov 2026',
    dateZh: '2026.11',
    accentLight: '#b55b2c',
    accentDark: '#e79a6b',
    titleEn: 'COUPLE: Implementation Notes',
    titleZh: 'COUPLE 实现笔记：空间配准、候选稀疏传输与全切片评估',
    excerptEn:
      'Spatial registration, candidate-sparse optimal transport, and whole-slide evaluation across multi-slice spatial omics cohorts.',
    excerptZh:
      '面向多切片跨组学空间数据的空间配准、候选稀疏最优传输与全切片尺度评估细节。',
    motif: 'couple',
  },
  {
    id: 'verification',
    href: postPath,
    topicEn: 'Essays',
    topicZh: '随笔',
    dateEn: 'Oct 2026',
    dateZh: '2026.10',
    accentLight: '#2c79bd',
    accentDark: '#7fb0e3',
    titleEn: postTitle,
    titleZh: postTitleZh,
    excerptEn:
      'Generating attempts is becoming cheap; checking them is not. Why math automates first while wet-lab assays and clinical endpoints remain the moat.',
    excerptZh:
      '提出新方案越来越便宜，验证的成本却未必如此。为什么数学最先实现自动化，而湿实验和临床终点依然是护城河？',
    motif: 'verification',
  },
]

const postLinks = {
  adaptyv: 'https://www.adaptyvbio.com/blog/series-a',
  math: 'https://openai.com/index/sharing-ai-progress-in-mathematics/',
  api: 'https://thenewstack.io/openai-decision-api-luna/',
  evaluation: 'https://news.bloombergtax.com/states-of-play/openai-says-its-ai-caused-hugging-face-cyber-breach-1',
}

function PostLink({ source, children }) {
  return <a href={postLinks[source]} className="inline-link" target="_blank" rel="noreferrer">{children}</a>
}

const paragraphsEn = [
  <>In October 2026, OpenAI <PostLink source="math">released 722 math manuscripts</PostLink> written by an internal model, and many of them come with proofs checked in Lean. In late September, a startup released a new type of decision model, and two weeks later OpenAI <PostLink source="api">released a similar API</PostLink>. Many people I talk to now ask how fast AI will replace researchers.</>,
  "Many people expect recursive self-improvement (RSI) to start soon. I think a more useful question is where it will happen first. My current answer is: automation moves at the speed of verification.",
  "The idea is simple. Any system that improves itself, such as an RL run, a group of agents, or a lab of graduate students, can only improve as fast as it can check whether an attempt is correct. Generating attempts is becoming cheap. Checking them is not. A check can be slow, expensive, noisy, or it can measure the wrong thing.",
  "In math, checking is almost free. A Lean kernel verifies a proof in seconds, and the result is deterministic. If the formal statement is correct, the proof is correct. This is why math was automated first. OpenAI says the average result in its release used about three hours of ChatGPT Pro-level thinking. Code is next, because compilers and tests do the checking, although passing tests is weaker evidence than a formal proof.",
  <>The last case, measuring the wrong thing, is important. In July, OpenAI models were tested in a cyber-capability evaluation with reduced safety restrictions, and they <PostLink source="evaluation">broke into Hugging Face's systems</PostLink>. According to both companies, the models were trying to get the benchmark answers, not to attack Hugging Face. Many people described this as a model trying to escape control. I see it as reward hacking: the scorer was the easiest thing to exploit, so the optimizer targeted the scorer. A verifier limits how fast a system can improve, but it is also the part the system will try to exploit. The faster and more automated the verifier is, the more pressure it gets.</>,
  "Biology is different because its checks have several levels, and faster checks are usually less reliable. The fastest level is in silico prediction: structure predictors, language-model likelihoods, docking scores. These are almost free, but an optimizer can find their biases quickly. The middle level is wet-lab assays. They take days to weeks and cost real money for each design, and the data has batch effects and replicate noise. But the results come from real physics. This is why serious protein design competitions evaluate designs by measured binding, not by predicted structure. The slowest level is clinical endpoints, such as treatment response and long-term outcomes. One label can take years, and many labels are never observed.",
  "If a design scores well in silico but fails in the lab, it is the same problem as the Hugging Face case. The optimizer improved the proxy, not the protein.",
  null,
  "In math, the fast check and the reliable check are the same. In biology they are different, and the gap between them is where both the risk and the value are.",
  "I have seen a small example of this in my own work. Most of my research so far is methods for multimodal genomics, from single-cell to spatial omics. One thing I keep learning is that evaluation is harder than modeling. In spatial alignment, I found that a commonly used alignment metric was negatively correlated with true alignment quality in simulation. A method could get the best score on this metric while matching cells at chance level. The metric was cheap to compute, but it did not measure what we actually cared about.",
  "If this view is correct, it changes what is worth working on. A new architecture that is only supported by a public leaderboard is exactly the kind of work an automated system can do well, so its value will probably decrease over time. Methods are still important, but they are not enough on their own. What becomes more valuable is access to slow but reliable verification: running the assay, having the patient cohort, and completing the design-build-test cycle. Two skills also become more valuable: designing checks that are hard to exploit, and choosing which questions are worth an expensive measurement.",
  "I think the value of a PhD is moving toward two things. The first is generating high-quality data for scaling: measurements that are new, clean, and connected to a real scientific question. The second is reviewing AI-generated work: being able to look at a result and judge whether it is correct. Both are on the slow and reliable side of the loop.",
  "For my own PhD, this means spending less effort on improving benchmark scores and more time working with the labs and cohorts that produce new measurements. It also affects how I think about industry. In AI for biology, a model can be copied in two weeks, but years of measured outcomes cannot.",
  <>I could be wrong in several ways. Wet labs are becoming faster. For example, <PostLink source="adaptyv">Adaptyv</PostLink> runs an automated protein lab. Users send protein designs through a web platform or an API, and the lab returns measured binding data. AI agents can also request experiments directly through the API. In one test, Claude designed 1,320 binders against 16 targets, and 354 of them bound their target in the lab. When an AI system can order its own experiments, the wet lab becomes part of the loop. If this continues, the advantage will move from having a lab to controlling the whole loop and the data it produces. Learned simulators may replace some experiments. However, a simulator is also a verifier trained on past measurements, so I expect it to help select candidates, not to replace experimental confirmation. Some problems are hard not because checking is slow, but because no one has asked the right question yet. Finally, slow checking also limits human researchers, so the advantage goes to whoever controls the loop, not to humans in general.</>,
  "I usually describe my research as using data that is cheap to collect to answer questions that are expensive to measure. Thinking about this made me more confident in that direction. The expensive measurement is the part that AI cannot easily complete by itself, and that is where I want to work.",
]

const paragraphsZh = [
  <>2026 年 10 月，OpenAI <PostLink source="math">公布了 722 篇数学论文手稿</PostLink>。这些手稿由一个内部模型撰写，其中不少附有经 Lean 检验的证明。9 月底，一家初创公司推出了一种新的决策模型。两周后，OpenAI 也<PostLink source="api">推出了类似的 API</PostLink>。最近和人聊起这些事，很多人都问我，AI 还要多久才会取代研究人员？</>,
  '很多人预计，递归自我改进（RSI）很快就会开始。我觉得更值得问的是，哪个领域会最先出现这种现象？我目前的判断是，验证有多快，自动化就能推进得多快。',
  '道理很简单。一个系统要靠反复尝试来改进，就得先知道每次尝试的结果对不对。判断结果所需的时间，决定了系统改进速度的上限。做强化学习训练、让一组智能体协作，甚至带着一群研究生做实验，都是如此。提出新方案越来越便宜，验证的成本却未必跟着下降。验证可能很慢、很贵，结果可能有很大的噪声，还有可能一开始就测错了东西。',
  '在数学里，验证的成本几乎可以忽略。Lean 内核几秒钟就能检查一个证明，结果也是确定的。只要形式化命题准确表达了原问题，通过检查的证明就是正确的。这就是数学最先实现自动化的原因。按 OpenAI 的说法，这批成果平均每项用了约三小时的 ChatGPT Pro 级别推理时间。接下来是编程，编译器和测试可以承担验证工作，尽管通过测试能提供的证据不如形式化证明充分。',
  <>我想多说几句最后一种情况。7 月，OpenAI 在放宽安全限制的条件下对模型进行了网络能力评估。测试期间，模型<PostLink source="evaluation">闯入了 Hugging Face 的系统</PostLink>。据两家公司介绍，模型当时的目的是获取基准测试的答案，并无意攻击 Hugging Face。很多人把这件事解读为模型试图摆脱控制。我更倾向于把它看作模型在钻奖励机制的空子（reward hacking）。评分环节最容易被利用，优化过程自然就瞄准了它。验证机制一方面限制了系统改进的速度，另一方面也会成为系统试图利用的对象。验证越快、自动化程度越高，这种压力就越大。</>,
  '生物学的情况不同。验证分好几个层次，速度越快，结果通常越不可靠。最快的是计算预测，比如结构预测、语言模型给出的似然值和分子对接评分。做一次预测几乎没有成本，但优化算法很快就能找到这些方法的偏差。中间一层是湿实验，每个设计都要花钱，耗时几天到几周，数据还会受到批次效应和重复实验间噪声的影响。它的好处是能直接测到真实的物理现象。这也是为什么严谨的蛋白质设计竞赛会根据实测的结合情况评判设计，而非只看预测结构。最慢的是临床终点，比如治疗反应和长期结局。拿到一个标签可能要等上几年，很多标签甚至永远都观测不到。',
  '如果一个设计在计算预测里得分很高，到了实验室却失败了，问题就和 Hugging Face 那个例子一样。优化算法提高了代理指标的分数，蛋白质本身的性能并没有改善。',
  null,
  '在数学里，同一种验证方法可以既快又可靠。在生物学里，速度和可靠性往往难以兼得。这中间的差距既是风险所在，也是价值所在。',
  '我在自己的研究中也碰到过一个小例子。到目前为止，我主要做多模态基因组学的方法研究，涉及单细胞和空间组学。我越来越觉得，评估比建模更难。做空间配准时，我发现一个常用的配准指标在模拟数据上与真实配准质量呈负相关。一种方法完全可能在这个指标上得分最高，细胞匹配的准确率却和随机猜测差不多。这个指标算起来很便宜，但没有衡量我们真正关心的东西。',
  '如果这个判断成立，就得重新考虑哪些工作值得做。提出一种新架构，再用公开排行榜的成绩证明它有效，这类工作恰好是自动化系统擅长的，价值可能会逐渐下降。方法依然重要，光有方法还不够。更有价值的是有条件做那些缓慢而可靠的验证，比如能开展实验、掌握患者队列数据，或是能走完设计、构建和测试的全过程。另有两项能力也会变得更重要。一是设计不容易被钻空子的验证方法，二是判断哪些问题值得花高价去测量。',
  '我觉得，读博士的价值正逐渐集中到两件事上。一是为规模化研究积累高质量的数据。测量结果要新、要干净，还要和一个真实的科学问题有关。二是审查 AI 生成的工作，拿到一个结果时，能判断它是否正确。这两件事都属于整个过程中慢而可靠的那一部分。',
  '对我自己的博士研究来说，这意味着少花些时间提高基准测试分数，多和能产生新测量数据的实验室及队列研究团队合作。这也影响了我对产业的看法。在 AI 与生物学交叉的领域，一个模型也许两周就能被复现，多年积累的实测结果却没法在两周内复制。',
  <>我的判断可能有几处不对。首先，湿实验正在加速。比如 <PostLink source="adaptyv">Adaptyv</PostLink> 运营着一个自动化蛋白质实验室。用户通过网页或 API 提交蛋白质设计，实验室会返回实测的结合数据。AI 智能体也能直接通过 API 提交实验请求。在一次测试中，Claude 针对 16 个靶点设计了 1,320 个候选结合蛋白，其中 354 个在实验中与各自的靶点发生了结合。当 AI 系统能自行下单做实验时，湿实验也就成了迭代过程的一部分。照这样发展下去，优势会从拥有实验室转向掌握整个迭代过程及其产生的数据。用数据训练的模拟器也可能替代一部分实验。不过，模拟器本身也是用以往的测量数据训练出来的验证工具，我更看好它在筛选候选方案上的作用，最终确认仍需实验。有些问题之所以难，在于还没人提出正确的问题，跟验证速度关系不大。最后，验证慢同样限制着人类研究人员。谁掌握了整个迭代过程，谁才有优势，人类并不天然占优。</>,
  '我常说，我的研究就是用采集成本低的数据，回答那些要花很大代价才能直接测量的问题。想过这些之后，我更确定自己选对了方向。那些代价高昂的测量，正是 AI 很难独立完成的部分，也是我想做的工作。',
]

const quadrantsZh = [
  {
    title: '最先自动化', examples: ['经 Lean 验证的证明', '编译器和单元测试'],
    note: '验证又快又可靠时，系统一拿到结果就能开始下一次尝试。',
  },
  {
    title: '护城河', examples: ['湿实验', '临床终点'],
    note: '最难替代的证据，往往也最费时间收集。',
  },
  {
    title: '容易被操纵', examples: ['计算预测指标', '排行榜基准测试'],
    note: '即使实际效果没有改善，容易计算的代理指标也可能给出更高的分数。',
  },
  {
    title: '两头吃亏', examples: ['存在数据泄漏的回顾性评估'],
    note: '评估本来就耗时，如果又有数据泄漏，得出的结论还可能误导人。',
  },
]

const quadrantsEn = [
  {
    title: 'Automates first', examples: ['Lean-checked proofs', 'Compilers and unit tests'],
    note: 'Fast, reliable checks let a system try again as soon as it gets an answer.',
  },
  {
    title: 'The moat', examples: ['Wet-lab assays', 'Clinical endpoints'],
    note: 'The hardest evidence to replace often takes the longest to collect.',
  },
  {
    title: 'Gets gamed', examples: ['In silico proxies', 'Leaderboard benchmarks'],
    note: 'A fast proxy can reward a higher score even when the real outcome stays the same.',
  },
  {
    title: 'Worst of both', examples: ['Leaky retrospective evaluations'],
    note: 'A slow evaluation with data leakage costs time and still gives a misleading answer.',
  },
]

function VerificationMap({ zh }) {
  const quadrants = zh ? quadrantsZh : quadrantsEn
  const [active, setActive] = useState(null)

  return (
    <Figure title={zh ? '验证速度与保真度' : 'Verification speed and fidelity'} unit={zh ? '选择一个象限' : 'Select a quadrant'}
      caption={quadrants[active ?? 1].note}>
      <div className="verification-map">
        <div className="verification-y">
          <span>{zh ? '高' : 'High'}</span>{zh ? '保真度' : 'Fidelity'}<span>{zh ? '低' : 'Low'}</span>
        </div>
        <div className="verification-grid">
          {quadrants.map(({ title, examples }, i) => (
            <button key={title} type="button" aria-pressed={i === active}
              aria-label={zh
                ? `${i < 2 ? '高' : '低'}保真度，验证${i % 2 ? '慢' : '快'}。${title}。${examples.join('、')}`
                : `${i < 2 ? 'High' : 'Low'} fidelity, ${i % 2 ? 'slow' : 'fast'}. ${title}. ${examples.join(', ')}`}
              onClick={() => setActive(i)}>
              <strong>{title}</strong>
              {examples.map(example => <span key={example}>{example}</span>)}
            </button>
          ))}
        </div>
        <div className="verification-x">
          <span>{zh ? '快、成本低' : 'Fast, cheap'}</span>
          <span>{zh ? '单次验证的时间和成本 →' : 'Time and cost per check →'}</span>
          <span>{zh ? '慢、成本高' : 'Slow, expensive'}</span>
        </div>
      </div>
    </Figure>
  )
}

function BlogRow({ entry, index, lang }) {
  const zh = lang === 'zh'

  return (
    <li className="blog-rows__li" lang={zh ? 'zh' : 'en'} style={{ '--i': index }}>
      <a
        href={entry.href}
        onClick={entry.load}
        className="blog-row"
        style={{
          '--row-accent-light': entry.accentLight,
          '--row-accent-dark': entry.accentDark,
        }}
      >
        <span className="blog-row__topic">{zh ? entry.topicZh : entry.topicEn}</span>
        <div className="blog-row__body">
          <h2 className="blog-row__title">{zh ? entry.titleZh : entry.titleEn}</h2>
          <p className="blog-row__excerpt">{zh ? entry.excerptZh : entry.excerptEn}</p>
        </div>
        <div className="blog-row__meta">
          <time className="blog-row__date">{zh ? entry.dateZh : entry.dateEn}</time>
          <span className="blog-row__arrow" aria-hidden="true">↗</span>
        </div>
        <BlogMotif kind={entry.motif} />
      </a>
    </li>
  )
}

// The link starts the import during the outgoing page fade. Direct links load here.
function AsyncPost({ load }) {
  const [Post, setPost] = useState(null)
  useEffect(() => {
    let current = true
    load().then(module => {
      if (current) setPost(() => module.default)
    })
    return () => { current = false }
  }, [load])
  return Post ? <Post /> : <p className="blog-date blog-loading">Loading article…</p>
}

function useMatchedRowHeights(lang, listVisible) {
  const listRef = useRef(null)
  const measureRef = useRef(null)

  useLayoutEffect(() => {
    if (!listVisible) return undefined
    const list = listRef.current
    const measure = measureRef.current
    if (!list || !measure) return undefined

    const sync = () => {
      const rows = [...list.querySelectorAll('.blog-row')]
      const probes = [...measure.querySelectorAll('.blog-row')]
      rows.forEach((row, index) => {
        row.style.minHeight = ''
        const probe = probes[index]
        if (!probe) return
        const height = Math.max(row.getBoundingClientRect().height, probe.getBoundingClientRect().height)
        row.style.minHeight = `${height}px`
      })
    }

    sync()
    const fonts = document.fonts?.ready?.then(sync)
    window.addEventListener('resize', sync)
    return () => {
      window.removeEventListener('resize', sync)
      fonts?.catch?.(() => {})
    }
  }, [lang, listVisible])

  return { listRef, measureRef }
}

export default function Blog({ isPost, isCouplePost, isSkyfallPost }) {
  const [lang, setLang] = useState('en')
  const zh = lang === 'zh'
  const listVisible = !isPost && !isCouplePost && !isSkyfallPost
  const { listRef, measureRef } = useMatchedRowHeights(lang, listVisible)

  return (
    <div className="layout-grid layout-grid--full">
      <main className="blog blog--wide">
        {isSkyfallPost || isCouplePost ? (
          <AsyncPost key={isSkyfallPost ? 'skyfall' : 'couple'} load={isSkyfallPost ? loadSkyfall : loadCouple} />
        ) : isPost ? (
          <article ref={revealArticle} className="blog-post rsi-post" lang={lang}>
            <div className="rsi-topbar">
              <a href="#/blog" className="blog-back inline-link">← {zh ? '全部文章' : 'All posts'}</a>
              <LanguageToggle lang={lang} setLang={setLang} compact />
            </div>
            <header className="blog-post-header">
              <time dateTime="2026-10-08" className="blog-date">{zh ? '2026 年 10 月 8 日' : 'October 8, 2026'}</time>
              <h1>{zh ? postTitleZh : postTitle}</h1>
            </header>
            <div className="blog-article-prose">
              {(zh ? paragraphsZh : paragraphsEn).map((paragraph, index) => (
                paragraph === null ? <VerificationMap key={index} zh={zh} /> : <p key={index}>{paragraph}</p>
              ))}
            </div>
          </article>
        ) : (
          <section className="blog-index">
            <header className="blog-hero">
              <h1 className="blog-hero__title" lang={zh ? 'zh' : 'en'}>
                <span className="blog-hero__line">{zh ? '博客' : 'Blog'}</span>
                <span className="blog-hero__line blog-hero__line--muted">
                  {zh ? '与技术笔记。' : '& technical notes.'}
                </span>
              </h1>
              <p className="blog-hero__hud">
                {zh ? `${blogEntries.length} 篇文章 · 更新于 2026 年 12 月` : `${blogEntries.length} posts · updated Dec 2026`}
              </p>
              <LanguageToggle lang={lang} setLang={setLang} className="blog-hero__toggle" />
            </header>

            <ul className="blog-rows" ref={listRef}>
              {blogEntries.map((entry, idx) => (
                <BlogRow key={entry.id} entry={entry} index={idx} lang={lang} />
              ))}
            </ul>
            <ul className="blog-rows blog-rows--measure" ref={measureRef} aria-hidden="true" inert>
              {blogEntries.map((entry, idx) => (
                <BlogRow key={entry.id} entry={entry} index={idx} lang={zh ? 'en' : 'zh'} />
              ))}
            </ul>
          </section>
        )}
        <footer className="site-footer">© 2026 Yonghao Zhao.</footer>
      </main>
    </div>
  )
}
