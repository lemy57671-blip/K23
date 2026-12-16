export const sourceLabels = ['A', 'B', 'C', 'D', 'E'] as const
export type SourceLabel = (typeof sourceLabels)[number]

// The labels identify the supplied options independently of their on-screen order.
export const scenarioPrompts = {
  q1: {
    title: "Khi đối diện với một vấn đề mới",
    prompt: "Bạn nhận được một đề tài khá thú vị nhưng chưa từng tìm hiểu trước đây. Bạn có đủ thời gian để thực hiện. Bạn thường bắt đầu như thế nào?",
    options: {
      A: "Tham khảo một số hướng tiếp cận từ AI để có thêm cảm hứng, sau đó phát triển ý tưởng riêng.",
      B: "Dành thời gian ghi lại những suy nghĩ ban đầu, kể cả khi chúng chưa hoàn chỉnh.",
      C: "Xem trước cách AI triển khai đề tài để hình dung mình nên bắt đầu từ đâu.",
      D: "Tìm kiếm một vài tài liệu và tự xác định hướng đi, sử dụng AI khi có điểm chưa rõ.",
      E: "Yêu cầu AI xây dựng một hướng triển khai hoàn chỉnh rồi lựa chọn những phần phù hợp để tiếp tục.",
    },
  },
  q2: {
    title: "Khi AI đưa ra quan điểm khác với bạn",
    prompt: "Bạn đã có một ý tưởng mà mình khá hài lòng. Tuy nhiên, AI đưa ra một phương án khác có vẻ rất thuyết phục.\nĐiều gì có khả năng xảy ra nhất?",
    options: {
      A: "Tôi nghiêng về phương án của AI vì nó được trình bày có hệ thống hơn.",
      B: "Tôi giữ cả hai phương án và tự cân nhắc dựa trên những tiêu chí của mình.",
      C: "Tôi tiếp tục trao đổi với AI để tìm ra phương án mà nó đánh giá cao nhất.",
      D: "Tôi kết hợp một số gợi ý của AI với ý tưởng ban đầu.",
      E: "Tôi yêu cầu AI chỉ ra điểm yếu của ý tưởng nhưng vẫn tự đưa ra quyết định cuối cùng.",
    },
  },
  q3: {
    title: "Khi có nhiều cách hoàn thành công việc",
    prompt: "Bạn cần viết một email hoặc tin nhắn khá đơn giản. Công việc này có thể hoàn thành trong khoảng vài phút.\nBạn thường lựa chọn cách nào?",
    options: {
      A: "Viết nội dung chính rồi nhờ AI điều chỉnh cách diễn đạt nếu cần.",
      B: "Đưa một vài từ khóa cho AI và lựa chọn phiên bản phù hợp nhất.",
      C: "Tự viết và gửi nếu nội dung đã đáp ứng mục đích.",
      D: "Xem cách AI diễn đạt trước, sau đó viết lại theo phong cách của mình.",
      E: "Sử dụng AI tạo nhiều phiên bản để chọn được cách diễn đạt khiến mình yên tâm nhất.",
    },
  },
  q4: {
    title: "Khi phải giải thích sản phẩm của chính mình",
    prompt: "Bạn vừa hoàn thành một bài báo cáo có sự hỗ trợ của AI. Một người bất ngờ hỏi bạn về lý do lựa chọn một nội dung trong báo cáo.\nPhản ứng nào gần với bạn nhất?",
    options: {
      A: "Tôi có thể giải thích ý chính nhưng muốn xem lại nội dung AI đã hỗ trợ trước khi trả lời sâu hơn.",
      B: "Tôi muốn tham khảo lại AI để có một cách giải thích đầy đủ và thuyết phục.",
      C: "Tôi có thể trình bày lý do bằng cách diễn đạt của mình, kể cả khi không nhớ chính xác câu chữ.",
      D: "Tôi giải thích phần mình hiểu và thừa nhận những điểm còn chưa chắc chắn.",
      E: "Tôi nhớ nội dung đã chọn nhưng khó giải thích vì sao đó là phương án phù hợp nhất.",
    },
  },
  q5: {
    title: "Khi không chắc chắn về một quyết định",
    prompt: "Bạn đã đưa ra một quyết định cá nhân tương đối hợp lý, nhưng vẫn còn một chút do dự.\nBạn thường làm gì để cảm thấy yên tâm hơn?",
    options: {
      A: "Để bản thân có thêm thời gian cân nhắc và chấp nhận rằng không phải quyết định nào cũng hoàn hảo.",
      B: "Trao đổi với AI nhiều lần cho đến khi nhận được lời giải thích khiến mình cảm thấy chắc chắn.",
      C: "Tham khảo ý kiến AI như một góc nhìn bổ sung.",
      D: "Xem xét những yếu tố thực tế hoặc trao đổi với người có kinh nghiệm trước khi quyết định.",
      E: "Hỏi AI thêm một lần để xác nhận rằng lựa chọn của mình không có vấn đề lớn.",
    },
  },
  q6: {
    title: "Khi AI đột nhiên không khả dụng",
    prompt: "Bạn đang thực hiện một công việc quen thuộc, nhưng công cụ AI thường dùng bất ngờ gặp lỗi và chưa thể truy cập trong vài giờ.\nBạn có khả năng làm gì?",
    options: {
      A: "Chuyển sang công cụ AI khác vì muốn giữ nguyên cách làm việc quen thuộc.",
      B: "Tiếp tục công việc bằng cách khác dù có thể mất nhiều thời gian hơn.",
      C: "Làm những phần mình cảm thấy chắc chắn, để lại các phần còn lại khi AI hoạt động trở lại.",
      D: "Tạm chuyển sang việc khác vì chưa cảm thấy yên tâm khi tiếp tục mà không có AI.",
      E: "Điều chỉnh cách thực hiện và tìm thêm tài liệu hoặc sự hỗ trợ nếu cần.",
    },
  },
  q7: {
    title: "Khi nhận được một thông tin bất ngờ",
    prompt: "AI cung cấp cho bạn một thông tin khá mới lạ, được giải thích rất chi tiết và có vẻ hợp lý. Bạn muốn sử dụng thông tin đó trong bài thuyết trình.\nBạn thường làm gì tiếp theo?",
    options: {
      A: "Hỏi AI thêm về nguồn gốc và sử dụng nếu lời giải thích đủ thuyết phục.",
      B: "Tìm tài liệu gốc hoặc nguồn độc lập để đối chiếu thông tin.",
      C: "Sử dụng một phần thông tin nếu nó phù hợp với những gì mình đã biết.",
      D: "Tham khảo thêm một công cụ AI khác để xem kết quả có tương đồng không.",
      E: "Kiểm tra nguồn được AI cung cấp và cân nhắc sử dụng nếu nguồn đó hỗ trợ đúng nội dung.",
    },
  },
  q8: {
    title: "Khi đã có một câu trả lời hoàn chỉnh",
    prompt: "AI giải thích cho bạn một vấn đề phức tạp. Câu trả lời có cấu trúc rõ ràng, nhưng vẫn còn một số phần bạn chưa thực sự hiểu.\nBạn thường xử lý như thế nào?",
    options: {
      A: "Yêu cầu AI giải thích lại theo cách đơn giản hơn rồi tiếp tục công việc khi đã nắm được ý chính.",
      B: "Lưu lại câu trả lời vì có thể quay lại tìm hiểu sâu hơn khi cần.",
      C: "Thử tự giải thích lại bằng ngôn ngữ của mình và tìm hiểu những phần còn vướng mắc.",
      D: "Yêu cầu AI tạo một phiên bản ngắn gọn, dễ sử dụng hơn để tiếp tục công việc.",
      E: "Tìm thêm ví dụ hoặc tài liệu để hiểu cách áp dụng nội dung đó.",
    },
  },
  q9: {
    title: "Khi công việc đã tương đối hoàn chỉnh",
    prompt: "Bạn đã hoàn thành một nội dung đáp ứng yêu cầu. Tuy nhiên, AI có thể tiếp tục đưa ra những phiên bản khác.\nBạn thường làm gì?",
    options: {
      A: "Thử thêm một vài phiên bản vì có thể vẫn còn cách diễn đạt tốt hơn.",
      B: "Dừng lại khi nội dung đáp ứng những tiêu chí mình đặt ra ban đầu.",
      C: "Tiếp tục điều chỉnh đến khi cảm thấy khó tìm được phiên bản tốt hơn nữa, dù công việc đã đạt yêu cầu.",
      D: "Kiểm tra lại nội dung một lần rồi quyết định dựa trên yêu cầu thực tế.",
      E: "Tiếp tục so sánh các phiên bản vì đôi khi tôi khó xác định phương án nào đủ tốt để dừng lại.",
    },
  },
  q10: {
    title: "Khi nhìn lại thói quen của mình",
    prompt: "Bạn dự định tự thực hiện một công việc quen thuộc mà không sử dụng AI để thử khả năng của bản thân.\nTrong thực tế, điều gì thường xảy ra?",
    options: {
      A: "Tôi tự thực hiện phần lớn công việc và chỉ tham khảo AI khi gặp một trở ngại cụ thể.",
      B: "Tôi bắt đầu tự làm nhưng dần quay lại cách sử dụng AI quen thuộc để cảm thấy yên tâm hơn.",
      C: "Tôi hoàn thành công việc theo dự định, kể cả khi kết quả chưa hoàn hảo.",
      D: "Tôi sử dụng AI sớm hơn dự định vì cảm thấy phương pháp này phù hợp với cách làm việc của mình.",
      E: "Tôi tự thực hiện trước, sau đó dùng AI như một công cụ nhận xét kết quả.",
    },
  },
} as const

export type QuestionId = keyof typeof scenarioPrompts
