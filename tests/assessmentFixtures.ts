import type { Analysis } from '../src/features/assessment/analysisSchema.ts'

// Local test response to exercise rendering and diagnostics without spending API quota.
export const mockAnalysis = {
  strengths: [{ title: 'Giữ điểm dừng', description: 'Các lựa chọn của bạn gợi ý rằng bạn biết khi nào nên chốt bản làm.', relatedDimensionIds: ['control'] }],
  areasForImprovement: [{ title: 'Kiểm tra tài liệu gốc', description: 'Hãy đối chiếu một thông tin quan trọng trước khi dùng.', relatedDimensionIds: ['verification'] }],
  recommendations: [
    { title: 'Mở nguồn công bố', reason: 'Hồ sơ gợi ý việc đối chiếu nguồn đáng được ưu tiên.', action: 'Tra tài liệu của đơn vị công bố rồi đối chiếu nội dung.', example: 'Kiểm tra năm công bố và nhóm khảo sát trước khi trích một tỷ lệ.', relatedDimensionIds: ['verification'] },
    { title: 'Giải thích bằng lời của mình', reason: 'Thử giải thích sẽ giúp xác định phần bạn chưa hiểu.', action: 'Tóm tắt nội dung bằng hai câu và ghi riêng chỗ chưa rõ.', example: 'Thử áp dụng một phương pháp vào bài tập mới trước buổi học.', relatedDimensionIds: ['verification'] },
    { title: 'Tự viết phần ý chính', reason: 'Bạn có thể luyện thêm vai trò chủ động trong bài làm.', action: 'Viết bản nháp ngắn rồi yêu cầu AI góp ý một đoạn.', example: 'Tự phác phần kết luận và nhờ AI chỉ ra luận điểm chưa có dẫn chứng.', relatedDimensionIds: ['work'] },
  ],
} satisfies Analysis
