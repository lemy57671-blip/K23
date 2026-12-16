import { LockKeyhole, Sparkles } from 'lucide-react'
import type { AnalysisState } from './useAnalysis'

const messages = {
  configuration: 'Tính năng phân tích bằng AI hiện chưa sẵn sàng.',
  busy: 'Dịch vụ phân tích đang nhận nhiều yêu cầu.',
  provider: 'Dịch vụ phân tích bằng AI tạm thời gián đoạn.',
  response: 'Chưa nhận được bản phân tích phù hợp cho lượt này.',
  timeout: 'Phân tích mất nhiều thời gian hơn dự kiến.',
  network: 'Kết nối bị gián đoạn khi gửi yêu cầu phân tích.',
  request: 'Chưa thể gửi hồ sơ này để phân tích.',
}

export function AnalysisConsent({ state, waiting, onAnalyze, onCancel }: {
  state: AnalysisState; waiting: boolean; onAnalyze: () => void; onCancel: () => void
}) {
  const { status } = state
  const error = status === 'fallback' ? state.failure.kind : undefined
  const canAnalyze = error !== 'configuration' && error !== 'request'
  const message = status === 'success'
    ? 'Nhận xét được hỗ trợ bởi AI.'
    : status === 'loading' ? 'Đang phân tích kết quả của bạn…'
      : error ? `${messages[error]} Gợi ý theo quy tắc vẫn có sẵn.${waiting ? ' Bạn có thể thử lại sau ít phút.' : ''}` : ''
  return <aside className="analysis-consent" aria-labelledby="analysis-consent-title" data-analysis-status={status}>
    <LockKeyhole className="analysis-lock" size={21} aria-hidden="true" />
    <div className="analysis-consent-content">
      <h2 id="analysis-consent-title">Phân tích dành riêng cho bạn</h2>
      {status === 'idle' && <p>Gợi ý theo quy tắc đã sẵn sàng. Bạn có thể đồng ý chia sẻ một số chỉ số để AI phân tích thêm.</p>}
      {status !== 'success' && <details className="analysis-privacy">
        <summary>Thông tin quyền riêng tư</summary>
        <p>Google xử lý bốn điểm nhóm về tư duy độc lập, học tập và công việc, kiểm chứng thông tin, và tự kiểm soát, cùng tối đa hai chủ đề thực hành. Câu trả lời, tổng điểm và điểm nhóm cảm xúc ở lại trên thiết bị. Bài đánh giá không thu thập danh tính.</p>
        <p><a href="https://ai.google.dev/gemini-api/terms#paid-services" target="_blank" rel="noreferrer">Điều khoản xử lý dữ liệu của Google</a>.</p>
      </details>}
      <p className="analysis-status" role="status" aria-atomic="true">{message}</p>
      {status === 'loading' && <div className="analysis-thinking" aria-hidden="true"><span /><span /></div>}
      {status === 'success' ? <a href="#analysis-strengths" className="result-jump">Đọc nhận xét đã cập nhật</a> :
        <div className="analysis-actions">
          {canAnalyze && <button className="button button--primary" type="button" onClick={onAnalyze} disabled={status === 'loading' || waiting}>
            <Sparkles size={17} aria-hidden="true" />{status === 'loading' ? 'Đang phân tích…' : error ? 'Thử lại phân tích' : 'Đồng ý phân tích'}
          </button>}
          {status === 'loading' && <button className="button button--outline" type="button" onClick={onCancel}>Hủy phân tích</button>}
          {(status === 'idle' || error) && <a href="#assessment-recommendations" className="button button--outline">Dùng gợi ý có sẵn</a>}
        </div>}
    </div>
  </aside>
}
