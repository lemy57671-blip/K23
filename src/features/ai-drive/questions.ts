import { paths } from '../../data/content.ts'

export const topics = [
  { id: 'understand', label: "Hiểu đúng về AI" },
  { id: 'effective', label: "Sử dụng AI thông minh và hiệu quả" },
  { id: 'independent', label: "Tư duy độc lập và hạn chế phụ thuộc" },
  { id: 'verify', label: "Kiểm chứng thông tin, tin giả và Deepfake" },
  { id: 'privacy', label: "Bảo mật và quyền riêng tư" },
  { id: 'ethics', label: "Đạo đức và trách nhiệm của sinh viên" },
] as const

export type TopicId = (typeof topics)[number]['id']

const story = (id: string) => paths.responsible + '/tinh-huong/' + id
export const lessons = {
  basics: { label: "AI là gì?", to: paths.explore + '#ai-la-gi', sourceReference: 'src/pages/Explore.tsx#L55' },
  limits: { label: "Thử, rồi kiểm chứng", to: paths.explore + '#gioi-han-ai', sourceReference: 'src/pages/Explore.tsx#L62' },
  uses: { label: "Thử trong đời sống", to: paths.explore + '#ung-dung-ai', sourceReference: 'src/data/content.ts#L43' },
  tools: { label: "Chọn công cụ vừa việc", to: paths.explore + '#tools-heading', sourceReference: 'src/data/content.ts#L32' },
  study: { label: "Deadline lúc nửa đêm", to: story('hoc-tap'), sourceReference: 'src/data/scenarios.ts#L6' },
  team: { label: "Bản tóm tắt thiếu tiếng nói", to: story('lam-viec-nhom'), sourceReference: 'src/data/scenarios.ts#L16' },
  verification: { label: "Nguồn trông rất thuyết phục", to: story('kiem-chung'), sourceReference: 'src/data/scenarios.ts#L25' },
  checkSteps: { label: "Kiểm tra điều bạn đọc", to: paths.responsible + '#bai-kiem-chung', sourceReference: 'src/data/scenarios.ts#L76' },
  privacy: { label: "Một tệp quá nhiều thông tin", to: story('rieng-tu'), sourceReference: 'src/data/scenarios.ts#L34' },
  rights: { label: "Bức ảnh cho poster", to: story('ban-quyen'), sourceReference: 'src/data/scenarios.ts#L43' },
  dependence: { label: "Bài tập đầu tiên", to: story('phu-thuoc'), sourceReference: 'src/data/scenarios.ts#L52' },
  voice: { label: "Tin nhắn thoại bất ngờ", to: story('deepfake'), sourceReference: 'src/data/scenarios.ts#L61' },
  home: { label: "AI hỗ trợ tư duy", to: paths.home, sourceReference: 'src/pages/Home.tsx#L37' },
} as const

export type LessonId = keyof typeof lessons
export type Choice = { id: 'a' | 'b' | 'c'; text: string; label: string; reason: string }
export type DriveQuestion = {
  id: string; topic: TopicId; lessonId: LessonId; prompt: string; takeaway: string; sourceReference: string
  options: readonly Choice[]; best: Choice['id']
}

type OptionCopy = [text: string, roadLabel: string, reason: string]
type Entry = readonly [number, LessonId, Choice['id'], string, string, [OptionCopy, OptionCopy, OptionCopy]]

// Source numbers stay with the supplied situations even if sections or entries are reordered.
const entries: Record<TopicId, readonly Entry[]> = {
  understand: [
    [1, 'limits', 'b', "AI trả lời một câu hỏi rất tự tin và chuyên nghiệp. Điều đó chứng minh điều gì?",
      "Rà thông tin quan trọng dựa trên nguồn, kể cả khi câu trả lời nghe rất tự tin.", [
        ["Thông tin đã được xác minh.", "Đã xác minh", "Sự tự tin trong câu chữ chưa cho thấy ai đã kiểm tra thông tin."],
        ["Câu trả lời được trình bày thuyết phục.", "Trình bày dễ tin", "Cách trình bày có thể thuyết phục ngay cả khi nội dung còn sai."],
        ["AI có chuyên môn về lĩnh vực đó.", "AI có chuyên môn", "Giọng chuyên nghiệp không xác nhận năng lực hay độ tin cậy của câu trả lời."],
      ],
    ],
    [2, 'uses', 'a', "Vai trò phù hợp nhất của AI trong quá trình học tập là gì?",
      "Dùng AI hỗ trợ hiểu bài, rồi tự diễn đạt và vận dụng kiến thức.", [
        ["Hỗ trợ hiểu bài và phát triển tư duy.", "Hỗ trợ hiểu và tư duy", "Gợi ý và tự kiểm tra giúp bạn hiểu bài khi vẫn tự tìm hiểu và giải thích."],
        ["Thay thế quá trình tự nghiên cứu.", "Thay phần tự nghiên cứu", "Giao phần nghiên cứu cho AI khiến bạn khó tự đánh giá lập luận và nguồn."],
        ["Cung cấp đáp án để ghi nhớ.", "Cung cấp đáp án để nhớ", "Ghi nhớ đáp án chưa cho thấy bạn có thể giải thích hoặc vận dụng."],
      ],
    ],
    [3, 'checkSteps', 'c', "Hai công cụ AI đưa ra hai câu trả lời khác nhau cho cùng một vấn đề. Bạn nên làm gì?",
      "Khi hai câu trả lời mâu thuẫn, hãy kiểm tra bằng chứng và ngữ cảnh.", [
        ["Chọn câu trả lời chi tiết hơn.", "Chọn bản chi tiết hơn", "Chi tiết nhiều có thể làm lời giải thuyết phục hơn mà vẫn không đưa ra bằng chứng."],
        ["Chọn công cụ mình thường sử dụng.", "Chọn công cụ quen", "Sự quen thuộc giúp dùng công cụ dễ hơn, không xác nhận nội dung nào đúng."],
        ["Đối chiếu với nguồn đáng tin cậy.", "Đối chiếu nguồn", "Nguồn đáng tin cậy cho phép bạn kiểm tra căn cứ của cả hai câu trả lời."],
      ],
    ],
    [4, 'limits', 'b', "Vì sao một chi tiết AI tạo ra có thể sai dù câu trả lời nghe rất hợp lý?",
      "Phân biệt khả năng tạo nội dung với khả năng xác minh nội dung.", [
        ["Vì người dùng hỏi quá ngắn.", "Do câu hỏi ngắn", "Độ dài của câu hỏi không cho biết dữ kiện có nguồn hỗ trợ hay không."],
        ["Vì chi tiết được tạo ra có thể thiếu căn cứ.", "Thiếu căn cứ", "AI có thể trình bày trôi chảy ngay cả khi dữ kiện thiếu nguồn xác minh."],
        ["Vì công cụ được nhiều người sử dụng.", "Do công cụ phổ biến", "Độ phổ biến của công cụ không xác nhận chi tiết được nêu."],
      ],
    ],
    [5, 'uses', 'a', "Lợi ích nào của AI có ý nghĩa nhất đối với việc học lâu dài?",
      "Đánh giá cách dùng AI bằng điều mình học được và có thể tự làm.", [
        ["Giúp sinh viên hiểu và vận dụng kiến thức.", "Hiểu và vận dụng", "Hiểu và vận dụng được giúp bạn làm bài tương tự khi không có gợi ý."],
        ["Giúp sinh viên hoàn thành mọi bài tập nhanh.", "Hoàn thành bài nhanh", "Hoàn thành nhanh chưa cho thấy bạn hiểu cách giải."],
        ["Giúp sinh viên giảm thời gian tự suy nghĩ.", "Giảm phần tự suy nghĩ", "Bỏ bớt phần tự suy nghĩ làm giảm cơ hội luyện tập."],
      ],
    ],
    [6, 'limits', 'c', "Khi AI đưa ra một lời khuyên quan trọng, ai nên đưa ra quyết định cuối cùng?",
      "Giữ quyền quyết định và chịu trách nhiệm với lựa chọn của mình.", [
        ["Công cụ AI được đánh giá cao nhất.", "AI được đánh giá cao", "Đánh giá chung về công cụ không thay cho việc cân nhắc hoàn cảnh cụ thể."],
        ["Công cụ AI đưa ra nhiều lập luận nhất.", "AI lập luận nhiều nhất", "Nhiều lập luận vẫn có thể dựa trên thông tin thiếu hoặc sai."],
        ["Người sử dụng sau khi đánh giá thông tin.", "Bạn sau khi đánh giá", "Bạn hiểu hoàn cảnh và có thể kiểm tra thông tin trước khi quyết định."],
      ],
    ],
    [7, 'dependence', 'b', "Một sinh viên sử dụng AI thường xuyên có đồng nghĩa với việc sử dụng AI thiếu trách nhiệm không?",
      "Nhìn vào thói quen tự làm và kiểm chứng khi đánh giá cách dùng AI.", [
        ["Có, vì sử dụng nhiều luôn gây phụ thuộc.", "Dùng nhiều là phụ thuộc", "Tần suất chưa cho biết người học có giữ được thói quen tự làm hay không."],
        ["Không, cần xem xét mục đích và cách sử dụng.", "Xem mục đích và cách dùng", "Cách bạn tự suy nghĩ, kiểm chứng và dùng gợi ý cho biết nhiều hơn số lần dùng."],
        ["Không, vì AI luôn cải thiện năng suất.", "Tần suất giúp tăng năng suất", "Dùng AI thường xuyên không bảo đảm công việc hiệu quả hoặc có trách nhiệm."],
      ],
    ],
    [8, 'basics', 'a', "Trong hoạt động phân loại ảnh lá, nhận định nào mô tả đúng vai trò của mô hình AI?",
      "Nhận dạng hình ảnh là một khả năng của AI và có giới hạn.", [
        ["Mô hình có thể hỗ trợ nhận dạng loại lá.", "Có thể nhận dạng lá", "Nhận dạng hình ảnh là một nhiệm vụ AI có thể hỗ trợ."],
        ["Mô hình bảo đảm dự đoán đúng mọi ảnh.", "Luôn dự đoán đúng", "Mô hình có thể dự đoán sai, nhất là khi đầu vào khác các ví dụ đã học."],
        ["Dùng mô hình thay được bước xem xét chất lượng dữ liệu.", "Thay bước xem dữ liệu", "Dữ liệu và cách xây dựng đều ảnh hưởng đến khả năng của hệ thống."],
      ],
    ],
  ],

  effective: [
    [9, 'tools', 'c', "Bạn có đề tài thuyết trình và muốn AI hỗ trợ bước lập dàn ý. Cách dùng nào giúp bạn vẫn làm chủ nội dung?",
      "Nhờ công cụ gợi ý dàn ý, rồi tự triển khai nội dung bạn có thể giải thích.", [
        ["Nhờ AI viết sẵn toàn bộ phần trình bày.", "Nhờ viết lời trình bày", "Dùng nguyên bài nói do AI viết làm bạn khó tự triển khai và giải thích luận điểm."],
        ["Nhờ AI biên tập theo một bài thuyết trình mẫu rồi dùng bố cục đó.", "Nhờ biên tập theo bài mẫu", "Bắt đầu từ bài mẫu chưa giúp nhóm xác định phần nào phù hợp với đề tài của mình."],
        ["Xin gợi ý dàn ý rồi tự chọn và triển khai các luận điểm.", "Xin gợi ý dàn ý", "Gợi ý dàn ý tạo điểm bắt đầu để bạn tự phát triển và kiểm tra các ý."],
      ],
    ],
    [10, 'tools', 'b', "Bạn có một bộ tài liệu được phép chia sẻ và muốn hỏi đáp dựa trên chính bộ tài liệu này. Nên chọn công cụ nào?",
      "Chỉ tải tài liệu được phép chia sẻ và đối chiếu câu trả lời với bản gốc.", [
        ["Dùng Canva AI để thử bố cục.", "Thử bố cục với Canva AI", "Canva AI được giới thiệu cho việc thử hình ảnh và bố cục."],
        ["Dùng NotebookLM để hỏi đáp trên tài liệu.", "Hỏi đáp với NotebookLM", "NotebookLM hỗ trợ hỏi đáp và ôn tập dựa trên tài liệu bạn cung cấp."],
        ["Dùng Perplexity để tìm thêm nguồn đọc.", "Tìm thêm nguồn qua Perplexity", "Perplexity được giới thiệu cho việc tìm hướng đọc thêm qua nguồn được dẫn."],
      ],
    ],
    [11, 'tools', 'a', "Nhóm chuẩn bị poster cho một sự kiện sinh viên và muốn thử nhiều hướng hình ảnh, bố cục. Công cụ nào phù hợp nhất cho bước này?",
      "Chọn công cụ phù hợp với giai đoạn thiết kế và kiểm tra quyền tài nguyên.", [
        ["Thử hướng hình ảnh và bố cục với Canva AI.", "Thử hướng với Canva AI", "Canva AI được giới thiệu cho việc thử nhiều hướng hình ảnh và bố cục."],
        ["Ôn nội dung tài liệu sự kiện với NotebookLM.", "Ôn tài liệu bằng NotebookLM", "Hỏi đáp theo tài liệu không đáp ứng bước thử bố cục trực quan của poster."],
        ["Rà cách diễn đạt phần chữ với Grammarly.", "Rà câu chữ bằng Grammarly", "Rà cách diễn đạt tiếng Anh có thể hữu ích với phần chữ, chưa đáp ứng việc thử hướng hình ảnh."],
      ],
    ],
    [12, 'uses', 'c', "AI gợi ý từ khóa cho bài nghiên cứu nhưng kết quả tìm được chưa sát đề. Bạn nên làm gì tiếp theo?",
      "Dùng từ khóa AI gợi ý để bắt đầu tìm, sau đó đọc và đánh giá tài liệu gốc.", [
        ["Xin AI viết thêm kết luận về đề tài.", "Xin thêm kết luận", "Kết luận do AI gợi ra chưa giúp tìm tài liệu sát với câu hỏi nghiên cứu."],
        ["Tiếp tục tìm bằng đúng bộ từ khóa đã dùng.", "Giữ nguyên bộ từ khóa cũ", "Giữ nguyên từ khóa khi kết quả lệch đề dễ dẫn bạn quay lại cùng nhóm tài liệu."],
        ["Rà từ khóa theo đề tài rồi đọc những nguồn sơ cấp liên quan.", "Rà từ khóa, đọc nguồn gốc", "Đối chiếu từ khóa với mục tiêu rồi đọc nguồn sơ cấp giúp kiểm tra tài liệu có sát đề."],
      ],
    ],
    [13, 'tools', 'b', "Khi dùng AI để học tiếng Anh, cách nào giúp bạn tiến bộ tốt hơn?",
      "Dùng gợi ý để sửa và hiểu câu của mình, đồng thời giữ sắc thái phù hợp.", [
        ["Yêu cầu AI làm toàn bộ bài tập.", "Nhờ AI làm toàn bộ", "Giao toàn bộ thao tác cho AI làm bạn mất cơ hội tự dùng ngôn ngữ."],
        ["Tự làm rồi nhờ AI sửa và giải thích.", "Tự làm, hỏi về lỗi", "Tự viết rồi xem gợi ý giúp bạn hiểu lỗi và cân nhắc cách sửa."],
        ["Ghi nhớ nguyên văn câu trả lời của AI.", "Học thuộc câu mẫu AI", "Ghi nhớ nguyên văn khó giúp bạn biết khi nào cần dùng một cách diễn đạt."],
      ],
    ],
    [14, 'tools', 'a', "Bạn muốn AI góp ý cho bài viết của mình. Yêu cầu nào phù hợp nhất?",
      "Dùng AI góp ý cách diễn đạt và cấu trúc, rồi tự quyết định phương án sửa.", [
        ["Chỉ ra điểm yếu và giải thích cách cải thiện.", "Góp ý có giải thích", "Gợi ý có giải thích giúp bạn đánh giá cấu trúc và chỉnh bài bằng lựa chọn của mình."],
        ["Viết lại toàn bộ mà không cần giải thích.", "Nhờ viết lại toàn bộ", "Bản viết lại cho bạn một sản phẩm khác, chưa giúp nhận ra phần cần cải thiện."],
        ["Thay tất cả các từ bằng từ chuyên ngành.", "Thay toàn bộ thuật ngữ", "Thêm từ chuyên ngành không giải quyết những điểm yếu trong cấu trúc hoặc cách diễn đạt."],
      ],
    ],
    [15, 'uses', 'c', "AI đưa ra một kế hoạch vượt quá ngân sách của nhóm. Bạn nên làm gì?",
      "Xem kế hoạch AI đưa ra như bản nháp để điều chỉnh theo nhu cầu và nguồn lực.", [
        ["Thực hiện vì AI đã tối ưu kế hoạch.", "Làm theo kế hoạch AI", "Kế hoạch do AI gợi ý có thể chưa tính tới nguồn lực mà nhóm thực sự có."],
        ["Giữ kế hoạch và tìm thêm ngân sách.", "Tìm thêm ngân sách", "Tìm thêm tiền giúp giữ đề xuất cũ nhưng chưa chứng minh đó là cách phù hợp nhất."],
        ["Điều chỉnh theo nguồn lực thực tế.", "Sửa theo nguồn lực", "Điều chỉnh theo nguồn lực thực tế giúp biến đề xuất thành kế hoạch khả thi."],
      ],
    ],
    [16, 'tools', 'b', "Khi lựa chọn một công cụ AI mới, yếu tố nào nên được ưu tiên?",
      "Bắt đầu từ việc cần làm, rồi kiểm tra công dụng và giới hạn của công cụ.", [
        ["Mức độ nổi tiếng trên mạng xã hội.", "Độ nổi tiếng", "Độ nổi tiếng chưa nói lên công cụ có hỗ trợ nhiệm vụ mình cần hay không."],
        ["Sự phù hợp với mục đích và yêu cầu.", "Khớp mục đích sử dụng", "Mục tiêu giúp bạn so công dụng, giới hạn và lưu ý sử dụng của từng công cụ."],
        ["Số lượng tính năng mà công cụ cung cấp.", "Số lượng tính năng", "Nhiều tính năng chưa chắc hữu ích với đúng nhiệm vụ đang làm."],
      ],
    ],
  ],

  independent: [
    [17, 'dependence', 'a', "Giảng viên giao một bài tập yêu cầu sinh viên tự xây dựng quan điểm. Nếu được phép sử dụng AI, bạn nên làm gì?",
      "Tự hình thành quan điểm trước khi dùng AI để xem thêm góc nhìn.", [
        ["Tự lập luận rồi nhờ AI phản biện.", "Tự lập luận, nhờ phản biện", "Tự lập luận rồi xem gợi ý giúp bạn rèn tư duy và nhận ra điểm chưa vững."],
        ["Nhờ AI lập luận rồi sửa cách diễn đạt.", "Nhờ AI lập luận trước", "Sửa câu chữ vẫn để AI thay phần tự hình thành lập luận mà đề bài yêu cầu."],
        ["Tổng hợp quan điểm từ nhiều chatbot.", "Tổng hợp nhiều chatbot", "Nhiều công cụ có thể thêm góc nhìn nhưng không thể hiện quan điểm bạn tự xây dựng."],
      ],
    ],
    [18, 'dependence', 'c', "Bạn nhận được một lời giải đúng từ AI nhưng chưa hiểu cách giải. Bạn nên làm gì?",
      "Gập lời giải và tự làm lại bằng cách trình bày của mình.", [
        ["Ghi nhớ lời giải để sử dụng lại.", "Ghi nhớ lời giải", "Ghi nhớ trình tự chưa cho thấy bạn biết vì sao mỗi bước cần thiết."],
        ["Yêu cầu AI rút gọn lời giải.", "Nhờ rút gọn lời giải", "Bản ngắn hơn có thể bỏ luôn bước bạn đang vướng."],
        ["Tìm hiểu từng bước và tự giải lại.", "Hiểu từng bước, tự giải", "Tự tái tạo lời giải buộc bạn kiểm tra xem mình hiểu từng bước hay chưa."],
      ],
    ],
    [19, 'dependence', 'b', "Bạn cảm thấy khó bắt đầu một bài tập nếu không hỏi AI. Cách cải thiện phù hợp là gì?",
      "Giữ một khoảng thời gian để tự thử trước khi mở công cụ.", [
        ["Chuyển sang sử dụng công cụ AI khác.", "Đổi công cụ AI", "Đổi công cụ chưa thay đổi thói quen hỏi AI trước khi bắt đầu."],
        ["Dành thời gian tự suy nghĩ trước khi hỏi AI.", "Tự suy nghĩ trước", "Tự phân tích đề trước cho bạn một điểm xuất phát của riêng mình."],
        ["Yêu cầu AI chuẩn bị thêm nhiều gợi ý.", "Xin thêm nhiều gợi ý", "Thêm gợi ý cũng không tạo được khoảng thời gian tự suy nghĩ nếu bạn vẫn hỏi ngay."],
      ],
    ],
    [20, 'checkSteps', 'a', "AI đưa ra quan điểm trái ngược với suy nghĩ của bạn. Bạn nên làm gì?",
      "Đánh giá lập luận bằng bằng chứng rồi tự quyết định có cần đổi ý.", [
        ["So sánh lập luận và bằng chứng của hai bên.", "So lập luận, bằng chứng", "So bằng chứng cho phép bạn đánh giá cả hai lập luận bằng cùng một tiêu chí."],
        ["Thay đổi quan điểm theo AI.", "Đổi ý theo AI", "Một góc nhìn mới cần được cân nhắc cùng bằng chứng trước khi bạn đổi ý."],
        ["Yêu cầu AI đồng ý với mình.", "Yêu cầu AI đồng ý", "Sự đồng ý của AI không cung cấp bằng chứng cho quan điểm của bạn."],
      ],
    ],
    [21, 'limits', 'b', "Bạn đã hoàn thành bài báo cáo nhưng vẫn liên tục yêu cầu AI chỉnh sửa. Khi nào nên dừng lại?",
      "Dùng tiêu chí nhiệm vụ để tự quyết định lúc hoàn thành.", [
        ["Khi AI không còn đưa ra phương án mới.", "Đợi AI hết phương án mới", "Công cụ còn đưa được phương án mới không quyết định chất lượng bản đã có."],
        ["Khi nội dung đạt yêu cầu đã xác định.", "Dừng khi đạt yêu cầu", "Yêu cầu của bài và mục tiêu của bạn là tiêu chí để kiểm tra bản hiện tại."],
        ["Khi đã sử dụng hết lượt yêu cầu.", "Đợi hết lượt dùng", "Giới hạn lượt hỏi không liên quan đến việc bài đã đạt tiêu chí hay chưa."],
      ],
    ],
    [22, 'dependence', 'c', "AI đột nhiên không hoạt động khi bạn đang làm bài tập. Hành động phù hợp nhất là gì?",
      "Tự bắt đầu với phần mình làm được, rồi tìm nguồn phù hợp ở phần còn vướng.", [
        ["Chờ AI hoạt động trở lại.", "Chờ AI trở lại", "Chờ khiến phần bạn có thể tự thực hiện cũng bị đình lại."],
        ["Hoãn toàn bộ công việc.", "Hoãn toàn bộ việc", "Hoãn toàn bộ công việc bỏ qua các tài liệu hay bước làm đã sẵn có."],
        ["Tự thực hiện và sử dụng nguồn khác.", "Tự làm, tra nguồn", "Bạn có thể tự khoanh phần đã hiểu rồi đối chiếu giáo trình hoặc nguồn đã kiểm tra."],
      ],
    ],
    [23, 'study', 'a', "Bạn chuẩn bị thuyết trình bằng nội dung có AI hỗ trợ. Điều quan trọng nhất là gì?",
      "Kiểm chứng và tự giải thích được nội dung bạn sẽ trình bày.", [
        ["Hiểu nội dung và có thể tự giải thích.", "Hiểu, tự giải thích", "Tự giải thích cho thấy bạn nắm được lập luận và có thể trả lời khi được hỏi."],
        ["Ghi nhớ chính xác văn bản AI tạo ra.", "Thuộc nguyên văn AI", "Nhớ đúng câu chữ không bảo đảm bạn giải thích được cách đi đến kết luận."],
        ["Sử dụng nhiều thuật ngữ chuyên môn.", "Thêm thuật ngữ", "Thuật ngữ không thay cho việc hiểu và làm rõ luận điểm."],
      ],
    ],
    [24, 'dependence', 'b', "Dấu hiệu nào đáng lưu ý nhất về nguy cơ phụ thuộc AI trong học tập?",
      "Tự hình thành lựa chọn trước khi nhờ AI góp thêm một góc nhìn.", [
        ["Sử dụng nhiều công cụ AI khác nhau.", "Dùng nhiều công cụ", "Dùng nhiều công cụ chưa cho biết bạn có tự cân nhắc được lựa chọn hay không."],
        ["Khó tự quyết định nếu không có AI xác nhận.", "Cần AI để tự quyết", "Thường xuyên phải xin AI xác nhận là dịp để xem lại thói quen tự quyết của mình."],
        ["Thường xuyên dùng AI để sửa ngữ pháp.", "Dùng AI rà ngữ pháp", "Rà ngữ pháp vẫn có thể chỉ là hỗ trợ nếu bạn tự đánh giá và chọn cách sửa."],
      ],
    ],
  ],

  verify: [
    [25, 'verification', 'c', "AI cung cấp một tài liệu tham khảo rất phù hợp nhưng bạn chưa tìm thấy tài liệu gốc. Bạn nên làm gì?",
      "Kiểm tra tác giả, nguồn xuất bản và đoạn hỗ trợ kết luận trước khi trích dẫn.", [
        ["Trích dẫn vì tên tài liệu rất thuyết phục.", "Trích vì tên thuyết phục", "Tên tài liệu có vẻ chuyên nghiệp vẫn có thể do AI tạo hoặc được ghi sai."],
        ["Hỏi một chatbot khác để xác nhận.", "Hỏi chatbot khác", "Một chatbot khác có thể lặp lại cùng một lỗi mà không cung cấp tài liệu gốc."],
        ["Xác minh tài liệu gốc trước khi trích dẫn.", "Xác minh bản gốc", "Bản gốc giúp bạn xác nhận tài liệu tồn tại và thực sự hỗ trợ điều muốn trích."],
      ],
    ],
    [26, 'checkSteps', 'a', "Bạn nhận được một hình ảnh gây sốc trên mạng xã hội và nghi ngờ đó là ảnh AI. Bạn nên làm gì?",
      "Xác minh nguồn và ngữ cảnh trước khi kết luận hoặc chia sẻ hình ảnh.", [
        ["Tìm kiếm nguồn gốc của hình ảnh.", "Tìm nguồn gốc ảnh", "Tìm bản đăng gốc và ngữ cảnh giúp bạn có căn cứ để đánh giá hình ảnh."],
        ["Kết luận dựa trên độ chân thực.", "Kết luận qua vẻ ngoài", "Hình ảnh trông thật vẫn không cho biết nơi và thời điểm nó được tạo hoặc đăng."],
        ["Tin vào bình luận của số đông.", "Tin bình luận đông người", "Bình luận phổ biến chưa cho thấy người bình luận đã kiểm tra nguồn."],
      ],
    ],
    [27, 'voice', 'b', "Một đoạn ghi âm giọng quen yêu cầu bạn gửi thông tin gấp từ số mới. Nhận định nào phù hợp với bài học Deepfake?",
      "Khi bị thúc giục, hãy xác nhận qua số đã biết hoặc gặp trực tiếp.", [
        ["Giọng giống thật đã đủ xác nhận người gửi.", "Giọng giống là đủ", "Nhận ra giọng chưa xác nhận được người gửi hoặc yêu cầu trong tin nhắn."],
        ["Âm thanh vẫn có thể được tổng hợp hoặc cắt ghép.", "Có thể là âm ghép", "Đoạn ghi âm có thể bị tổng hợp hoặc cắt ghép dù giọng nghe rất quen."],
        ["Tin nhắn có số mới thì có thể dùng ngay chính số đó để xác minh.", "Số mới tự xác nhận", "Dùng số mới do chính tin nhắn cung cấp vẫn chưa kiểm tra được qua kênh độc lập."],
      ],
    ],
    [28, 'verification', 'c', "AI cung cấp một số liệu thống kê nhưng không có nguồn. Bạn nên xử lý thế nào?",
      "Tìm đúng nguồn trước khi dùng số liệu do AI gợi ý.", [
        ["Sử dụng nếu số liệu có vẻ hợp lý.", "Dùng nếu thấy hợp lý", "Số liệu hợp lý với dự đoán của bạn vẫn có thể sai hoặc đặt nhầm ngữ cảnh."],
        ["Yêu cầu AI trình bày lại số liệu.", "Nhờ trình bày lại", "Viết lại thay đổi cách trình bày, không thêm bằng chứng cho số liệu."],
        ["Kiểm tra bằng nguồn dữ liệu đáng tin cậy.", "Tra nguồn số liệu", "Nguồn có thể xác minh giúp kiểm tra số liệu, thời điểm và ngữ cảnh."],
      ],
    ],
    [29, 'checkSteps', 'a', "Bạn đọc được một bài đăng có thông tin đáng lo ngại nhưng chưa được xác minh. Bạn nên làm gì?",
      "Tạm dừng chia sẻ cho đến khi kiểm tra được nguồn và bằng chứng.", [
        ["Kiểm chứng trước khi chia sẻ.", "Kiểm chứng trước khi chia sẻ", "Đối chiếu nguồn trước khi đăng giúp giảm việc lan truyền thông tin thiếu căn cứ."],
        ["Chia sẻ kèm dòng chữ “chưa xác minh”.", "Đăng kèm nhãn chưa xác minh", "Ghi chú chưa xác minh vẫn phát tán thông tin sang người đọc khác."],
        ["Chia sẻ nếu nhiều người đã đăng.", "Chia sẻ theo số đông", "Nhiều người đăng lại chưa chứng minh có một nguồn đáng tin."],
      ],
    ],
    [30, 'limits', 'b', "AI tóm tắt một bài đọc và đưa thêm một kết luận nghe hợp lý nhưng bài gốc không có. Điều gì có thể xảy ra?",
      "Đối chiếu chi tiết quan trọng trong bản tóm tắt với tài liệu gốc.", [
        ["AI phản hồi chậm nên bản tóm tắt dài hơn.", "Câu trả lời xử lý chậm", "Tốc độ trả lời không giải thích được việc bản tóm tắt có thêm một kết luận."],
        ["AI có thể tạo một chi tiết sai hoặc thiếu căn cứ.", "AI có thể thêm chi tiết sai", "AI có thể tạo thêm nội dung nghe hợp lý dù bài đọc không hỗ trợ."],
        ["AI đã rút bớt câu chữ nên phần kết luận mới chắc vẫn đúng.", "Rút gọn nên kết luận vẫn đúng", "Cắt bớt lời văn có thể bỏ chi tiết, nhưng ở đây AI đã đưa thêm một kết luận."],
      ],
    ],
    [31, 'verification', 'c', "Khi kiểm chứng một thông tin, nguồn nào nên được ưu tiên?",
      "Ưu tiên nguồn có thể đối chiếu và đọc đúng phần liên quan.", [
        ["Bài đăng có nhiều lượt tương tác.", "Bài nhiều tương tác", "Tương tác đo độ phổ biến, chưa cho thấy bài đăng có bằng chứng."],
        ["Câu trả lời của nhiều chatbot giống nhau.", "Nhiều chatbot đồng ý", "Các công cụ có thể trùng lặp một lời giải mà vẫn chưa xác nhận được dữ kiện."],
        ["Nguồn gốc có bằng chứng và tác giả rõ ràng.", "Nguồn gốc có bằng chứng", "Tác giả và bằng chứng rõ giúp bạn kiểm tra nguồn có hỗ trợ nhận định hay không."],
      ],
    ],
    [32, 'checkSteps', 'a', "Một số liệu là chính xác nhưng đã được công bố từ nhiều năm trước. Trước khi sử dụng, bạn nên làm gì?",
      "Khi trích số liệu cũ, kiểm tra năm, phạm vi và ngữ cảnh trước.", [
        ["Kiểm tra thời điểm và ngữ cảnh.", "Rà năm và ngữ cảnh", "Thời điểm và phạm vi cho biết số liệu còn phù hợp mục đích sử dụng hay không."],
        ["Sử dụng vì số liệu từng chính xác.", "Dùng vì từng chính xác", "Số liệu đúng ở thời điểm cũ chưa mô tả được tình hình hiện tại."],
        ["Yêu cầu AI thay đổi năm công bố.", "Nhờ AI đổi năm", "Đổi năm làm sai thông tin nguồn chứ không biến dữ liệu thành số mới."],
      ],
    ],
  ],

  privacy: [
    [33, 'privacy', 'b', "Bạn muốn AI phân tích bảng khảo sát có họ tên và số điện thoại không cần thiết cho nhiệm vụ. Bạn nên làm gì?",
      "Chỉ chia sẻ phần dữ liệu cần thiết và được phép.", [
        ["Gửi toàn bộ rồi yêu cầu bảo mật.", "Gửi hết, yêu cầu giữ kín", "Yêu cầu giữ kín không làm giảm lượng dữ liệu cá nhân đã được gửi."],
        ["Loại bỏ thông tin cá nhân trước khi gửi.", "Bỏ thông tin cá nhân", "Bỏ định danh giảm dữ liệu lộ ra, và bạn vẫn cần xác nhận phần còn lại được phép dùng."],
        ["Xóa lịch sử trò chuyện sau khi phân tích.", "Xóa lịch sử sau", "Xóa lịch sử sau thao tác không thay thế việc lựa chọn dữ liệu trước khi gửi."],
      ],
    ],
    [34, 'privacy', 'c', "Bạn đã bỏ cột họ tên nhưng có người tự viết tên mình trong một câu trả lời khảo sát. Nên làm gì trước khi gửi phần dữ liệu được phép xử lý?",
      "Kiểm tra cả cột dữ liệu lẫn câu trả lời tự do trước khi chia sẻ.", [
        ["Chỉ rà lại tên các cột trong bảng.", "Chỉ rà tên các cột", "Danh tính có thể nằm trong câu trả lời, dù cột họ tên đã bị xóa."],
        ["Giữ nguyên câu trả lời vì đã bỏ cột họ tên.", "Giữ nguyên đoạn trả lời", "Giữ nguyên dòng chứa tên tự khai vẫn có thể làm lộ người trả lời."],
        ["Rà câu trả lời và bỏ thông tin có thể nhận diện người viết.", "Rà định danh trong câu", "Rà văn bản tự do giúp nhận ra dữ liệu định danh còn nằm trong nội dung."],
      ],
    ],
    [35, 'tools', 'a', "Bạn muốn AI phân tích một tài liệu nội bộ của nhóm chưa được phép công khai. Bạn nên làm gì trước tiên?",
      "Xác nhận quyền trước khi tải tài liệu lên công cụ AI.", [
        ["Kiểm tra quyền chia sẻ trước khi tải tài liệu.", "Kiểm tra quyền chia sẻ", "NotebookLM và các công cụ hỏi đáp chỉ nên nhận tài liệu bạn có quyền chia sẻ."],
        ["Tải tài liệu lên bằng tài khoản cá nhân.", "Tải qua tài khoản riêng", "Tài khoản cá nhân không làm thay đổi quyền sử dụng tài liệu nội bộ của nhóm."],
        ["Yêu cầu AI không tiết lộ nội dung.", "Dặn AI giữ kín", "Lời nhắc giữ kín không thay thế được sự cho phép của người quản lý tài liệu."],
      ],
    ],
    [36, 'privacy', 'b', "Nhóm muốn tải ảnh có mặt một bạn lên công cụ AI để làm poster. Ảnh từng được đăng công khai nhưng nhóm chưa rõ quyền sử dụng. Nên làm gì?",
      "Chỉ dùng và chia sẻ hình ảnh cá nhân trong phạm vi đã được cho phép.", [
        ["Dùng ảnh luôn vì đã thấy nó đăng công khai.", "Dùng vì ảnh đã công khai", "Ảnh từng được đăng công khai chưa cho thấy bạn có quyền tải lên và dùng cho mục đích mới."],
        ["Xin phép trước khi tải và dùng ảnh cho poster.", "Xin phép trước khi dùng", "Xin phép giúp làm rõ người trong ảnh đồng ý với cách dùng và phạm vi chia sẻ nào."],
        ["Bỏ tên người đó rồi dùng ảnh.", "Bỏ tên rồi dùng ảnh", "Dù thiếu tên, khuôn mặt vẫn có thể giúp nhận ra người trong ảnh."],
      ],
    ],
    [37, 'privacy', 'c', "Bạn lỡ gửi tệp phản hồi của lớp ra ngoài phạm vi người trả lời đã đồng ý. Bước xử lý phù hợp nhất là gì?",
      "Khi dữ liệu đã lỡ chia sẻ, dừng việc gửi thêm và báo người phụ trách.", [
        ["Chỉ xóa bản tệp lưu trên máy mình.", "Chỉ xóa bản của mình", "Xóa bản trên máy của bạn chưa xử lý việc tệp đã đi ra ngoài phạm vi đồng ý."],
        ["Chờ đến khi phát hiện dữ liệu bị sử dụng.", "Đợi xem dữ liệu có bị dùng", "Chờ tới khi có dấu hiệu sử dụng tiếp có thể làm chậm việc xử lý sự cố."],
        ["Dừng chia sẻ và trao đổi với người phụ trách dữ liệu.", "Dừng chia sẻ, báo phụ trách", "Dừng chia sẻ và trao đổi với người phụ trách giúp xác định cách xử lý phù hợp."],
      ],
    ],
    [38, 'privacy', 'a', "Bạn chỉ cần đếm số phản hồi theo nhóm, có thể làm ngay trên máy và tệp còn dữ liệu liên hệ. Cách nào giảm việc chia sẻ dữ liệu riêng?",
      "Ưu tiên xử lý tại chỗ khi nhiệm vụ có thể hoàn thành mà không chia sẻ tệp.", [
        ["Đếm và tổng hợp tại chỗ trên máy đang giữ tệp.", "Xử lý tại chỗ", "Xử lý tại chỗ giữ tệp trong phạm vi hiện tại khi phép đếm có thể thực hiện ngay trên máy."],
        ["Tải tệp lên qua tài khoản AI cá nhân.", "Tải qua tài khoản cá nhân", "Tài khoản cá nhân vẫn đưa tệp sang công cụ bên ngoài."],
        ["Gửi tệp kèm lời dặn AI giữ kín.", "Nhờ AI giữ kín tệp", "Một lời nhắc giữ kín không thay cho việc giới hạn dữ liệu gửi đi."],
      ],
    ],
    [39, 'privacy', 'b', "Bạn muốn AI góp ý CV của mình. Cách nào giúp giảm rủi ro quyền riêng tư?",
      "Khi xin góp ý, chia sẻ đúng phần nội dung cần thiết và rà dấu hiệu định danh.", [
        ["Tải toàn bộ giấy tờ cá nhân lên.", "Tải cả giấy tờ cá nhân", "Giấy tờ cá nhân bổ sung dữ liệu không cần thiết để góp ý CV."],
        ["Ẩn thông tin nhận dạng không cần thiết.", "Ẩn định danh không cần", "Chỉ giữ phần hữu ích cho việc góp ý giúp giảm lượng thông tin riêng được gửi."],
        ["Yêu cầu AI xóa dữ liệu sau khi đọc.", "Nhờ AI xóa dữ liệu", "Nhờ xóa sau khi đọc không thay cho việc giảm thông tin ngay từ đầu."],
      ],
    ],
    [40, 'privacy', 'c', "Người tham gia khảo sát chỉ đồng ý chia sẻ số liệu tổng hợp. Bạn nên dùng gì để minh họa một xu hướng bằng công cụ bên ngoài?",
      "Chia sẻ đúng mức chi tiết mà người cung cấp dữ liệu đã đồng ý.", [
        ["Gửi từng phản hồi vì cần minh họa cho một xu hướng.", "Gửi từng phản hồi", "Gửi từng dòng vượt mức chi tiết mà người trả lời đã đồng ý."],
        ["Gửi tệp từng dòng sau khi bỏ cột tên.", "Dùng tệp đã bỏ cột tên", "Bỏ tên vẫn để lại dữ liệu từng dòng và có thể giữ dấu hiệu định danh."],
        ["Chỉ dùng số liệu tổng hợp đã được phép chia sẻ.", "Chỉ dùng số tổng hợp", "Số liệu tổng hợp đáp ứng việc minh họa xu hướng trong phạm vi được phép."],
      ],
    ],
  ],

  ethics: [
    [41, 'study', 'a', "Một thành viên đề xuất dùng AI viết toàn bộ báo cáo nhóm vì sắp đến hạn nộp. Bạn nên làm gì?",
      "Dùng AI đúng quy định, tự nghiên cứu và kiểm chứng báo cáo trước khi nộp.", [
        ["Dùng AI hỗ trợ, cả nhóm tự nghiên cứu và kiểm tra.", "AI hỗ trợ, nhóm tự làm", "Nhóm vẫn tự xây dựng lập luận, kiểm tra và chịu trách nhiệm trong phạm vi được phép."],
        ["Đồng ý rồi chỉnh sửa một vài câu.", "Đồng ý, sửa vài câu", "Sửa vài câu không giúp nhóm kiểm chứng nguồn hoặc hiểu nội dung do AI viết thay."],
        ["Cấm sử dụng AI trong mọi công việc.", "Cấm AI cho mọi việc", "Hãy dựa vào quy định môn học để xác định mức hỗ trợ phù hợp với bài báo cáo."],
      ],
    ],
    [42, 'study', 'b', "Giảng viên yêu cầu khai báo việc sử dụng AI trong bài tập. Bạn nên làm gì?",
      "Ghi nhận AI đã hỗ trợ phần nào theo yêu cầu môn học.", [
        ["Chỉ khai báo nếu AI viết phần lớn bài.", "Chỉ khai báo nếu dùng nhiều", "Yêu cầu khai báo của giảng viên không tự thay đổi theo lượng nội dung AI hỗ trợ."],
        ["Khai báo trung thực theo yêu cầu.", "Khai báo đúng yêu cầu", "Ghi rõ sự hỗ trợ đã dùng thể hiện sự trung thực và thực hiện đúng quy định."],
        ["Không khai báo nếu đã chỉnh sửa nội dung.", "Bỏ khai báo vì đã sửa", "Việc chỉnh sửa vẫn là một phần của quá trình có AI hỗ trợ nếu quy định yêu cầu khai báo."],
      ],
    ],
    [43, 'team', 'c', "AI viết biên bản rằng cả nhóm đồng ý, trong khi hai bạn còn băn khoăn về lịch quay. Nhóm nên làm gì trước khi gửi?",
      "Con người xác nhận nội dung thực sự được thống nhất trước khi gửi biên bản.", [
        ["Gửi ngay bản tóm tắt để mọi người kịp đọc.", "Gửi ngay bản tóm tắt", "Gửi ngay có thể khiến thành viên tưởng quyết định đã chính thức được thông qua."],
        ["Giữ câu ‘cả nhóm đồng ý’ vì dự kiến lịch sẽ được chốt.", "Ghi nhóm đã đồng ý", "Giữ câu “cả nhóm đồng ý” làm mất các ý kiến chưa được giải quyết."],
        ["So ghi chú và xác nhận với hai bạn đang băn khoăn.", "So ghi chú, hỏi lại", "So ghi chú và hỏi các bạn liên quan giúp biên bản phản ánh cả đồng thuận lẫn băn khoăn."],
      ],
    ],
    [44, 'study', 'a', "AI tạo ra nội dung quảng bá có chứa thông tin sai. Ai phải kiểm tra và chịu trách nhiệm đối với nội dung đăng tải?",
      "Kiểm chứng trước khi đăng và chịu trách nhiệm với nội dung bạn đã chọn.", [
        ["Người hoặc nhóm công bố nội dung.", "Người hoặc nhóm đăng", "Người công bố có thể kiểm tra, sửa và chịu trách nhiệm về nội dung mình chọn đăng."],
        ["Chỉ nhà phát triển công cụ AI.", "Chỉ bên phát triển công cụ", "Nhà cung cấp công cụ không kiểm tra thay nhóm được đối với tài liệu chuẩn bị công bố."],
        ["Chỉ người đọc thông tin.", "Chỉ người đọc", "Người đọc có thể kiểm chứng, nhưng nhóm vẫn cần kiểm tra phần mình công bố."],
      ],
    ],
    [45, 'rights', 'b', "AI tạo cho bạn một hình ảnh rất giống tác phẩm của người khác. Trước khi sử dụng, bạn nên làm gì?",
      "Xác minh nguồn, giấy phép và quyền sửa trước khi dùng hoặc công bố.", [
        ["Sử dụng vì hình ảnh được AI tạo ra.", "Dùng vì do AI tạo", "Việc dùng AI chưa cho bạn căn cứ về quyền sử dụng tài nguyên gốc."],
        ["Kiểm tra quyền sử dụng và nguy cơ vi phạm.", "Kiểm tra quyền sử dụng", "Kiểm tra nguồn và quyền sử dụng giúp nhóm biết tài nguyên nào có thể dùng cho sản phẩm."],
        ["Thay đổi màu sắc rồi công bố.", "Đổi màu rồi công bố", "Đổi màu không tự tạo quyền dùng hoặc quyền sửa tài nguyên."],
      ],
    ],
    [46, 'privacy', 'c', "Bạn học gửi bản ghi giọng để làm bài tập. Nhóm muốn dùng lại bản ghi đó trong một video giải trí. Cần ưu tiên việc gì?",
      "Dùng bản ghi cá nhân trong phạm vi mục đích mà người nói đã đồng ý.", [
        ["Bỏ tên của người nói trước khi dùng.", "Bỏ tên người nói", "Bỏ tên chưa bảo đảm người khác không nhận ra giọng và không mở rộng quyền sử dụng."],
        ["Chỉ đăng video trong nhóm kín.", "Đăng trong nhóm kín", "Phạm vi nhóm kín vẫn khác với mục đích ban đầu đã được cho phép."],
        ["Xin phép bạn ấy dùng lại bản ghi cho mục đích mới.", "Xin phép đúng mục đích", "Xin phép làm rõ người nói có đồng ý với việc dùng lại bản ghi cho nội dung mới hay không."],
      ],
    ],
    [47, 'study', 'a', "Quy định môn học không cho phép AI viết nội dung bài luận. Bạn nên làm gì?",
      "Xem quy định môn học trước khi dùng AI và tự viết phần được yêu cầu.", [
        ["Tuân thủ giới hạn sử dụng AI.", "Tuân thủ giới hạn", "Tự viết phần được yêu cầu giúp bạn thực hiện đúng giới hạn của môn học."],
        ["Dùng AI viết rồi diễn đạt lại.", "Nhờ viết rồi diễn đạt lại", "Viết lại cách diễn đạt vẫn sử dụng nội dung do AI viết trong tình huống bị cấm đó."],
        ["Dùng nhiều công cụ để tổng hợp bài.", "Tổng hợp nhiều công cụ", "Dùng nhiều công cụ không làm thay đổi quy định về việc ai viết nội dung bài luận."],
      ],
    ],
    [48, 'home', 'b', "Thông điệp nào thể hiện đúng nhất tinh thần của AI SMART?",
      "Giữ tư duy độc lập, kiểm chứng và chịu trách nhiệm khi dùng AI.", [
        ["Sử dụng AI để hoàn thành mọi công việc.", "Giao mọi việc cho AI", "Giao mọi việc cho AI bỏ phần tự học và tự quyết định mà trang chủ nhấn mạnh."],
        ["Sử dụng AI hỗ trợ, con người làm chủ tư duy.", "AI hỗ trợ, bạn làm chủ", "Dùng AI làm công cụ hỗ trợ giúp bạn tận dụng gợi ý mà vẫn tự suy nghĩ và lựa chọn."],
        ["Hạn chế AI trong mọi hoạt động học tập.", "Hạn chế AI mọi lúc", "Loại bỏ mọi cách dùng AI không phản ánh vai trò hỗ trợ phù hợp mà website đề xuất."],
      ],
    ],
  ],
}
const choiceIds = ['a', 'b', 'c'] as const

export const driveQuestions: DriveQuestion[] = topics.flatMap(({ id: topic }) =>
  entries[topic].map(([number, lessonId, best, prompt, takeaway, rows]) => ({
    id: 'drive-' + String(number).padStart(2, '0'), topic, lessonId, prompt, takeaway, best,
    sourceReference: lessons[lessonId].sourceReference,
    options: rows.map(([text, label, reason], index) => ({ id: choiceIds[index], text, label, reason })),
  })),
)

function validateBank(questions: readonly DriveQuestion[]) {
  const questionsPerTopic = 8
  const normalize = (text: string) => text.trim().toLocaleLowerCase('vi')
  const validCounts = topics.every(({ id }) => questions.filter((question) => question.topic === id).length === questionsPerTopic)
  if (!validCounts || questions.length !== topics.length * questionsPerTopic ||
      new Set(questions.map(({ id }) => id)).size !== questions.length ||
      new Set(questions.map(({ prompt }) => normalize(prompt))).size !== questions.length) {
    throw new Error('AI DRIVE: ngân hàng phải có tám câu riêng biệt cho mỗi nhóm.')
  }
  for (const { id, prompt, lessonId, options, best, takeaway } of questions) {
    if (!prompt.trim() || !takeaway.trim() || !lessons[lessonId] || options.length !== 3 ||
        new Set(options.map((option) => option.id)).size !== 3 ||
        new Set(options.map((option) => normalize(option.label))).size !== 3 ||
        new Set(options.map((option) => normalize(option.text))).size !== 3 ||
        new Set(options.map((option) => normalize(option.reason))).size !== 3 ||
        options.filter((option) => option.id === best).length !== 1 ||
        options.some(({ text, label, reason }) => !text.trim() || !label.trim() || !reason.trim())) {
      throw new Error('AI DRIVE: dữ liệu chưa hợp lệ cho câu ' + id)
    }
  }
}

validateBank(driveQuestions)
