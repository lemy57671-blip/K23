import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { findOption, getQuestion, type OptionId } from './questions'
import type { Draft } from './session'

type Props = {
  draft: Draft; onSelect: (answer: OptionId) => void; onMove: (step: number) => void; onComplete: () => void; onExit: () => void
}

export function AssessmentQuestion({ draft, onSelect, onMove, onComplete, onExit }: Props) {
  const { step, answers, questionOrder } = draft
  const reduced = useReducedMotion()
  const question = getQuestion(questionOrder[step])
  const selected = answers[question.id]
  const orderedOptions = draft.optionOrder[question.id]!.map((id) => findOption(question, id)!)
  const answered = Object.keys(answers).length
  const count = questionOrder.length
  const finished = step === count - 1

  return <section className="wrap mirror-question" aria-label="Bài tự đánh giá">
    <div className="mirror-question-index" data-mirror-reveal>
      <p className="mirror-question-number" aria-label={`Câu ${step + 1} trên ${count}`}>
        <span aria-hidden="true">{String(step + 1).padStart(2, '0')}</span><small aria-hidden="true"> / {count}</small>
      </p>
    </div>
    <form className="mirror-question-form" onSubmit={(event) => {
      event.preventDefault()
      if (!selected) return
      if (finished) onComplete()
      else onMove(step + 1)
    }}>
      <div className="mirror-question-tools">
        <div className="mirror-progress-wrap">
          <p id="assessment-progress-caption">Đã trả lời {answered}/{count} tình huống</p>
          <div className="assessment-progress" role="progressbar" aria-labelledby="assessment-progress-caption" aria-valuemin={0} aria-valuemax={count} aria-valuenow={answered}>
            <span style={{ transform: `scaleX(${answered / count})` }} />
          </div>
        </div>
        <button type="button" className="mirror-exit" onClick={onExit}><X size={16} aria-hidden="true" />Thoát bài</button>
      </div>
      <div className="question-copy">
        <div className="mirror-mask"><h1 id={`question-${question.id}`} data-mirror-line tabIndex={-1}>{question.title}</h1></div>
        <p className="question-prompt" id={`prompt-${question.id}`} data-mirror-reveal>{question.prompt}</p>
      </div>
      <fieldset className="assessment-options" aria-labelledby={`question-${question.id}`} aria-describedby={`prompt-${question.id}`}>
        {orderedOptions.map((option, index) => <div key={option.id} data-mirror-option>
          <motion.label className="assessment-option" whileTap={reduced ? undefined : { scale: .987 }}
            transition={{ type: 'spring', stiffness: 480, damping: 31 }}>
            <input type="radio" name={`assessment-question-${question.id}`} checked={selected === option.id} onChange={() => onSelect(option.id)} />
            <span className="assessment-option-key" aria-hidden="true">{'ABCDE'[index]}</span>
            <span className="assessment-option-text">{option.text}</span>
          </motion.label>
        </div>)}
      </fieldset>
      <div className="mirror-question-actions">
        <button className="button button--outline" type="button" onClick={() => onMove(step - 1)} disabled={step === 0}><ArrowLeft size={17} aria-hidden="true" />Quay lại</button>
        <button className="button button--primary" type="submit" disabled={!selected}>{finished ? 'Xem kết quả' : 'Tiếp tục'}<ArrowRight size={17} aria-hidden="true" /></button>
      </div>
    </form>
  </section>
}
