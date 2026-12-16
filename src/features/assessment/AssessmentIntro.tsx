import { ArrowUpRight } from 'lucide-react'
import { assessmentQuestionCount } from './questions'

export function AssessmentIntro({ onEnter }: { onEnter: () => void }) {
  return <section className="wrap mirror-opening" aria-labelledby="mirror-title">
    <div className="mirror-opening-copy">
      <p className="mirror-name" data-mirror-reveal>THE MIRROR</p>
      <h1 id="mirror-title" tabIndex={-1} className="mirror-headline">
        <span className="mirror-mask"><span data-mirror-line>Bạn còn làm chủ</span></span>{' '}
        <span className="mirror-mask"><span data-mirror-line>suy nghĩ của mình?</span></span>
      </h1>
      <p className="mirror-opening-tagline" data-mirror-reveal>{assessmentQuestionCount} tình huống. Một góc nhìn mới về chính bạn.</p>
      <button type="button" className="mirror-enter" data-mirror-reveal onClick={onEnter}>Nhìn lại bản thân <span><ArrowUpRight aria-hidden="true" size={21} /></span></button>
      <p className="mirror-disclaimer" data-mirror-reveal>Bài tự đánh giá mang tính giáo dục, chưa được kiểm định tâm lý học và không dùng để chẩn đoán.</p>
    </div>
  </section>
}
