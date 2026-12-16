import type { Choice } from './questions'

export function DriveAnswerDetails({ choice, best, takeaway }: { choice: Choice; best: Choice; takeaway: string }) {
  return <dl className="drive-answer-details">
    <div><dt>Bạn chọn</dt><dd>{choice.text}</dd></div>
    <div><dt>Cách xử lý phù hợp</dt><dd>{best.text}</dd></div>
    <div><dt>Vì sao?</dt><dd className="drive-answer-reason">{choice.reason}</dd></div>
    <div><dt>Ghi nhớ</dt><dd className="drive-takeaway">{takeaway}</dd></div>
  </dl>
}
