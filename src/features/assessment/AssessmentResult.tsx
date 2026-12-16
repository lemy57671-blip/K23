import { ArrowDown, ArrowUpRight, BookOpenCheck, Compass, Gauge, RotateCcw } from 'lucide-react'
import { useMemo, useRef } from 'react'
import { Link } from 'react-router-dom'
import { paths } from '../../data/content'
import { AnalysisConsent } from './AnalysisConsent'
import { generateFallback, localEmotionNote, suggestedSections } from './fallback'
import { MirrorDimensions } from './MirrorDimensions'
import { useMirrorStory } from './mirrorStory'
import type { MirrorWorld } from './mirrorWorld'
import { maxScore, type Score } from './scoring'
import { ScoreVisualization } from './ScoreVisualization'
import { useAnalysis } from './useAnalysis'
import { assessmentQuestionCount } from './questions'

const destinations = {
  'explore-ai': { path: paths.explore, title: 'Khám phá AI', Icon: Compass },
  'ai-or-human': { path: paths.game, title: 'AI DRIVE', Icon: Gauge },
  'responsible-ai': { path: paths.responsible, title: 'AI có trách nhiệm', Icon: BookOpenCheck },
} as const

export function AssessmentResult({ score, world, quiet, onRestart }: { score: Score; world: MirrorWorld; quiet: boolean; onRestart: () => void }) {
  const scope = useRef<HTMLElement>(null)
  const { state, analyze, cancel, waitingToRetry } = useAnalysis(score)
  const fallback = useMemo(() => generateFallback(score), [score])
  const success = state.status === 'success'
  const analysis = success ? state.data : fallback
  const localEmotion = success ? localEmotionNote(score) : undefined
  useMirrorStory(scope, world, quiet, analysis, success)

  return <article className="mirror-result" ref={scope}>
    <section id="assessment-overview" className="wrap mirror-result-hero" aria-labelledby="mirror-result-title">
      <div className="mirror-result-copy">
        <div className="mirror-mask"><h1 className="mirror-result-label" id="mirror-result-title" tabIndex={-1} data-mirror-line>Kết quả của bạn</h1></div>
        <ScoreVisualization percent={score.percent} quiet={quiet} />
        <p className="result-level" data-mirror-reveal>Xu hướng phụ thuộc {score.level}</p>
        <p className="result-points" data-mirror-reveal>{score.points}/{maxScore} điểm</p>
        <a href="#analysis-consent-title" className="result-jump" data-mirror-reveal>Xem phân tích <ArrowDown size={17} aria-hidden="true" /></a>
      </div>
    </section>
    <div id="mirror-insights-link" className="mirror-reading">
      <MirrorDimensions score={score} />
      <div className="wrap mirror-result-notes">
        <div className="mirror-notes-column">
          {import.meta.env.MODE === 'pages'
            ? <h2 id="analysis-consent-title">Gợi ý theo kết quả của bạn</h2>
            : <AnalysisConsent state={state} waiting={waitingToRetry} onAnalyze={analyze} onCancel={cancel} />}
          <details className="mirror-analysis-notes">
            <summary>Điểm mạnh và điều cần chú ý</summary>
            <h3 id="analysis-strengths" data-analysis-reveal>Điểm mạnh của bạn</h3>
            {analysis.strengths.length > 0
              ? <ul>{analysis.strengths.map((habit, index) => <li key={index}><strong>{habit.title}.</strong> {habit.description}</li>)}</ul>
              : <p>Kết quả này chưa đủ căn cứ để nêu một thói quen tích cực cụ thể.</p>}
            <h3 data-analysis-reveal>Điều bạn cần chú ý</h3>
            {analysis.areasForImprovement.length > 0
              ? <ul>{analysis.areasForImprovement.map((area, index) => <li key={index}><strong>{area.title}.</strong> {area.description}</li>)}</ul>
              : <p>Chưa có hành vi nào cần lưu ý trong hồ sơ này.</p>}
            {localEmotion && <><h3>Gợi ý cục bộ về cảm xúc</h3><p><strong>{localEmotion.title}.</strong> {localEmotion.description}</p></>}
          </details>
          <p className="mirror-disclaimer">Chỉ số này dựa trên {assessmentQuestionCount} tình huống và dùng để tham khảo. Bộ câu hỏi chưa được kiểm định tâm lý học.</p>
        </div>
      </div>

      <section id="assessment-recommendations" className="wrap mirror-recommendations" aria-labelledby="mirror-solutions">
        <h2 id="mirror-solutions" className="mirror-mask"><span data-story-line>Giải pháp dành riêng cho bạn</span></h2>
        <ol className="mirror-recommendation-list" data-analysis-source={success ? 'ai' : 'rules'}>
          {analysis.recommendations.map((solution, index) => <li key={index} className="mirror-study" data-story-study>
            <div className="mirror-study-id" aria-hidden="true"><span className="mirror-study-emblem" data-variant={index} /><span>{String(index + 1).padStart(2, '0')}</span></div>
            <div>
              <div className="mirror-mask"><h3 data-story-line>{solution.title}</h3></div>
              <p>{solution.action}</p>
              <details><summary>Lý do và ví dụ áp dụng</summary><p>{solution.reason}</p><p><strong>Ví dụ.</strong> {solution.example}</p></details>
            </div>
          </li>)}
        </ol>
      </section>
    </div>
    <section className="mirror-close" aria-labelledby="mirror-close-title">
      <div className="wrap mirror-close-inner">
        <div>
          <h2 id="mirror-close-title" className="mirror-mask"><span data-story-line>Hiểu mình.<br />Làm chủ AI.</span></h2>
          <button className="button button--light" type="button" onClick={() => { cancel(); onRestart() }}><RotateCcw size={17} aria-hidden="true" />Đánh giá lại</button>
        </div>
        <div className="mirror-destinations">
          {suggestedSections(score).map(({ sectionId, reason }) => {
            const { path, title, Icon } = destinations[sectionId]
            return <Link className="result-destination" key={sectionId} to={path}><Icon size={20} aria-hidden="true" /><div><h3>{title}</h3><p>{reason}</p></div><ArrowUpRight size={17} aria-hidden="true" /></Link>
          })}
        </div>
      </div>
    </section>
  </article>
}
