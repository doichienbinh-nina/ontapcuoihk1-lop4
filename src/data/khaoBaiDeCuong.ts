import type { ExamSet, Question } from '../types.ts';

function attachKhaoBaiGuide(questions: Question[], subjectLabel: string): Question[] {
  return questions.map((q) => {
    if (q.kind !== 'essay' || q.essayGuideReference) return q;
    const formattedAnswer = q.explanation.replace(/\s+•\s+/g, '\n• ').trim();
    return {
      ...q,
      essayGuideReference: {
        step1Analysis:
          'Nhớ lại kiến thức đã học trong Đề cương chính thức và tự trình bày câu trả lời trước khi đối chiếu.',
        step2Method: `Đối chiếu từng ý trong bài làm của em với đáp án chuẩn theo Đề cương chính thức ${subjectLabel} 4 cuối HK1.`,
        step3FinalAnswer: formattedAnswer,
      },
    };
  });
}

// ============================================================================
// 1. KHẢO BÀI ĐỀ CƯƠNG – LỊCH SỬ & ĐỊA LÍ 4 (CUỐI HK1)
// Phần I: 12 câu tự nhớ kiến thức (không A/B/C/D) + 3 bảng nối (6,0đ)
// Phần 2: 10 câu tự luận trọng tâm (4,0đ) · Tổng 25 câu = 10,0đ
// ============================================================================
export const LSDL_KHAO_BAI_SET: ExamSet = {
  id: 'lsdl-khao-bai-de-cuong',
  subjectId: 'lich-su-dia-ly',
  title: 'Khảo bài đề cương – Lịch sử & Địa lí 4 (HK1)',
  subtitle:
    'Phần I: 12 câu tự trả lời không gợi ý + 3 bảng nối (6đ) · Phần 2: 10 câu tự luận (4đ) · Đáp án chuẩn theo Đề cương chính thức',
  durationMinutes: 45,
  level: 'Khảo bài đề cương',
  category: 'khao-bai-de-cuong',
  categoryLabel: 'Khảo bài đề cương',
};

const RAW_LSDL_KHAO_BAI_QUESTIONS: Question[] = [
  // PHẦN I – Câu 1 đến Câu 12: Tự nhớ & điền kiến thức (12 × 3 = 36 pts)
  {
    id: 'lsdl-kb-p1-q1',
    subjectId: 'lich-su-dia-ly',
    examSetId: 'lsdl-khao-bai-de-cuong',
    topicId: 'lsdl-cd-phuongtien',
    lessonId: 'lsdl-bai-1',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt:
      'Phần I – Câu 1 (Khảo bài). Phương tiện nào sau đây giúp chúng ta biết được vị trí các quốc gia trên thế giới?',
    explanation: '• Bản đồ, quả địa cầu.',
    points: 3,
    difficulty: 'co-ban',
  },
  {
    id: 'lsdl-kb-p1-q2',
    subjectId: 'lich-su-dia-ly',
    examSetId: 'lsdl-khao-bai-de-cuong',
    topicId: 'lsdl-cd-diaphuong',
    lessonId: 'lsdl-bai-2-3',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt:
      'Phần I – Câu 2 (Khảo bài). Thành phố Hồ Chí Minh là một trung tâm quan trọng của cả nước về lĩnh vực nào sau đây?',
    explanation: '• Thương mại, dịch vụ, công nghiệp.',
    points: 3,
    difficulty: 'co-ban',
  },
  {
    id: 'lsdl-kb-p1-q3',
    subjectId: 'lich-su-dia-ly',
    examSetId: 'lsdl-khao-bai-de-cuong',
    topicId: 'lsdl-cd-trungdu',
    lessonId: 'lsdl-bai-4-5',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt:
      'Phần I – Câu 3 (Khảo bài). Địa hình chủ yếu của vùng Trung du và miền núi phía Bắc là gì?',
    explanation: '• Núi và đồi (hoặc Đồi núi).',
    points: 3,
    difficulty: 'co-ban',
  },
  {
    id: 'lsdl-kb-p1-q4',
    subjectId: 'lich-su-dia-ly',
    examSetId: 'lsdl-khao-bai-de-cuong',
    topicId: 'lsdl-cd-dongbang',
    lessonId: 'lsdl-bai-11',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt: 'Phần I – Câu 4 (Khảo bài). Sông Hồng còn có tên gọi khác là gì?',
    explanation: '• Sông Cái.',
    points: 3,
    difficulty: 'co-ban',
  },
  {
    id: 'lsdl-kb-p1-q5',
    subjectId: 'lich-su-dia-ly',
    examSetId: 'lsdl-khao-bai-de-cuong',
    topicId: 'lsdl-cd-phuongtien',
    lessonId: 'lsdl-bai-1',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt:
      'Phần I – Câu 5 (Khảo bài). Phương tiện nào sau đây có thể giúp em tìm hiểu bản đồ và hình ảnh địa lí trên thiết bị số?',
    explanation: '• Bản đồ số.',
    points: 3,
    difficulty: 'co-ban',
  },
  {
    id: 'lsdl-kb-p1-q6',
    subjectId: 'lich-su-dia-ly',
    examSetId: 'lsdl-khao-bai-de-cuong',
    topicId: 'lsdl-cd-diaphuong',
    lessonId: 'lsdl-bai-2-3',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt: 'Phần I – Câu 6 (Khảo bài). Thành phố Hồ Chí Minh thuộc vùng nào của nước ta?',
    explanation: '• Nam Bộ.',
    points: 3,
    difficulty: 'co-ban',
  },
  {
    id: 'lsdl-kb-p1-q7',
    subjectId: 'lich-su-dia-ly',
    examSetId: 'lsdl-khao-bai-de-cuong',
    topicId: 'lsdl-cd-trungdu',
    lessonId: 'lsdl-bai-4-5',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt:
      'Phần I – Câu 7 (Khảo bài). Địa hình chủ yếu của vùng Trung du và miền núi phía Bắc là gì?',
    explanation: '• Đồi núi (hoặc Núi và đồi).',
    points: 3,
    difficulty: 'co-ban',
  },
  {
    id: 'lsdl-kb-p1-q8',
    subjectId: 'lich-su-dia-ly',
    examSetId: 'lsdl-khao-bai-de-cuong',
    topicId: 'lsdl-cd-dongbang',
    lessonId: 'lsdl-bai-8-10',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt:
      'Phần I – Câu 8 (Khảo bài). Hai con sông lớn gắn liền với vùng Đồng bằng Bắc Bộ là gì?',
    explanation: '• Sông Hồng và sông Thái Bình.',
    points: 3,
    difficulty: 'co-ban',
  },
  {
    id: 'lsdl-kb-p1-q9',
    subjectId: 'lich-su-dia-ly',
    examSetId: 'lsdl-khao-bai-de-cuong',
    topicId: 'lsdl-cd-phuongtien',
    lessonId: 'lsdl-bai-1',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt:
      'Phần I – Câu 9 (Khảo bài). Nhóm nào dưới đây gồm các phương tiện hỗ trợ học tập môn Lịch sử và Địa lí?',
    explanation: '• Bản đồ, lược đồ, biểu đồ, tranh ảnh, hiện vật.',
    points: 3,
    difficulty: 'co-ban',
  },
  {
    id: 'lsdl-kb-p1-q10',
    subjectId: 'lich-su-dia-ly',
    examSetId: 'lsdl-khao-bai-de-cuong',
    topicId: 'lsdl-cd-diaphuong',
    lessonId: 'lsdl-bai-2-3',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt:
      'Phần I – Câu 10 (Khảo bài). Trên bản đồ hành chính Việt Nam, Thành phố Hồ Chí Minh nằm ở vùng nào của nước ta?',
    explanation: '• Vùng Nam Bộ.',
    points: 3,
    difficulty: 'co-ban',
  },
  {
    id: 'lsdl-kb-p1-q11',
    subjectId: 'lich-su-dia-ly',
    examSetId: 'lsdl-khao-bai-de-cuong',
    topicId: 'lsdl-cd-trungdu',
    lessonId: 'lsdl-bai-4-5',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt:
      'Phần I – Câu 11 (Khảo bài). Ở vùng Trung du và miền núi phía Bắc, dãy núi cao và đồ sộ nhất nước ta có đỉnh Phan-xi-păng cao 3.143 m là dãy núi nào?',
    explanation: '• Dãy Hoàng Liên Sơn.',
    points: 3,
    difficulty: 'co-ban',
  },
  {
    id: 'lsdl-kb-p1-q12',
    subjectId: 'lich-su-dia-ly',
    examSetId: 'lsdl-khao-bai-de-cuong',
    topicId: 'lsdl-cd-dongbang',
    lessonId: 'lsdl-bai-12-13',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt:
      'Phần I – Câu 12 (Khảo bài). Trong lịch sử, ngoài tên gọi Hà Nội, thủ đô nước ta còn từng có những tên gọi nào?',
    explanation: '• Thăng Long, Đông Đô, Đông Quan, Đông Kinh.',
    points: 3,
    difficulty: 'co-ban',
  },

  // PHẦN I – Câu 13: 3 bảng nối drag-and-drop (3 × 8 = 24 pts)
  {
    id: 'lsdl-kb-p1-q13a',
    subjectId: 'lich-su-dia-ly',
    examSetId: 'lsdl-khao-bai-de-cuong',
    topicId: 'lsdl-cd-dongbang',
    lessonId: 'lsdl-bai-11',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt: 'Phần I – Câu 13 (Bảng 1). Nối thông tin ở cột A với thông tin ở cột B cho phù hợp:',
    matching: {
      leftTitle: 'Cột A',
      rightTitle: 'Cột B',
      dragAndDrop: true,
      leftItems: [
        { id: '1', text: 'Hệ thống đê sông Hồng' },
        { id: '2', text: 'Làng nghề truyền thống Bát Tràng' },
        { id: '3', text: 'Đời sống của người Việt cổ' },
        { id: '4', text: 'Quốc Tử Giám' },
      ],
      rightItems: [
        {
          id: 'a',
          text: 'Là nơi học tập của các hoàng tử, con gia đình quý tộc, quan lại và những người giỏi trong nước.',
        },
        {
          id: 'b',
          text: 'Ở nhà sàn, đi lại chủ yếu bằng thuyền, có tục nhuộm răng đen, ăn trầu và thờ cúng tổ tiên.',
        },
        {
          id: 'c',
          text: 'Ngăn lũ lụt và giúp người dân có thể trồng lúa nhiều vụ trong năm.',
        },
        {
          id: 'd',
          text: 'Chuyên làm đồ gốm, sứ từ đất sét qua quá trình phơi sấy, nung và tráng men.',
        },
      ],
    },
    blanks: [
      { id: 'm1', label: '1 –', prefix: 'Hệ thống đê sông Hồng', correctAnswer: 'c', answerMode: 'text', placeholder: 'a–d' },
      { id: 'm2', label: '2 –', prefix: 'Làng nghề truyền thống Bát Tràng', correctAnswer: 'd', answerMode: 'text', placeholder: 'a–d' },
      { id: 'm3', label: '3 –', prefix: 'Đời sống của người Việt cổ', correctAnswer: 'b', answerMode: 'text', placeholder: 'a–d' },
      { id: 'm4', label: '4 –', prefix: 'Quốc Tử Giám', correctAnswer: 'a', answerMode: 'text', placeholder: 'a–d' },
    ],
    explanation: '1 – c; 2 – d; 3 – b; 4 – a.',
    points: 8,
    difficulty: 'van-dung',
  },
  {
    id: 'lsdl-kb-p1-q13b',
    subjectId: 'lich-su-dia-ly',
    examSetId: 'lsdl-khao-bai-de-cuong',
    topicId: 'lsdl-cd-dongbang',
    lessonId: 'lsdl-bai-12-13',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt: 'Phần I – Câu 13 (Bảng 2). Nối thông tin ở cột A với thông tin ở cột B cho phù hợp:',
    matching: {
      leftTitle: 'Cột A',
      rightTitle: 'Cột B',
      dragAndDrop: true,
      leftItems: [
        { id: '1', text: 'Địa hình vùng Đồng bằng Bắc Bộ' },
        { id: '2', text: 'Đình làng ở Đồng bằng Bắc Bộ' },
        { id: '3', text: 'Thành Đại La' },
        { id: '4', text: 'Bia Tiến sĩ ở Văn Miếu – Quốc Tử Giám' },
      ],
      rightItems: [
        {
          id: 'a',
          text: 'Mặt đất rộng mà bằng phẳng, thế đất cao mà sáng sủa, ở chính giữa Nam Bắc Đông Tây.',
        },
        {
          id: 'b',
          text: 'Tương đối bằng phẳng, thuận lợi cho giao thông, sinh hoạt và sản xuất của người dân.',
        },
        {
          id: 'c',
          text: 'Khắc tên những người đỗ Tiến sĩ nhằm khuyến khích tinh thần hiếu học trong nhân dân.',
        },
        {
          id: 'd',
          text: 'Là nơi thờ Thành hoàng; sân đình là nơi diễn ra các sinh hoạt văn hoá chung của làng.',
        },
      ],
    },
    blanks: [
      { id: 'm1', label: '1 –', prefix: 'Địa hình vùng Đồng bằng Bắc Bộ', correctAnswer: 'b', answerMode: 'text', placeholder: 'a–d' },
      { id: 'm2', label: '2 –', prefix: 'Đình làng ở Đồng bằng Bắc Bộ', correctAnswer: 'd', answerMode: 'text', placeholder: 'a–d' },
      { id: 'm3', label: '3 –', prefix: 'Thành Đại La', correctAnswer: 'a', answerMode: 'text', placeholder: 'a–d' },
      { id: 'm4', label: '4 –', prefix: 'Bia Tiến sĩ ở Văn Miếu – Quốc Tử Giám', correctAnswer: 'c', answerMode: 'text', placeholder: 'a–d' },
    ],
    explanation: '1 – b; 2 – d; 3 – a; 4 – c.',
    points: 8,
    difficulty: 'van-dung',
  },
  {
    id: 'lsdl-kb-p1-q13c',
    subjectId: 'lich-su-dia-ly',
    examSetId: 'lsdl-khao-bai-de-cuong',
    topicId: 'lsdl-cd-dongbang',
    lessonId: 'lsdl-bai-12-13',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt: 'Phần I – Câu 13 (Bảng 3). Nối thông tin ở cột A với thông tin ở cột B cho phù hợp:',
    matching: {
      leftTitle: 'Cột A',
      rightTitle: 'Cột B',
      dragAndDrop: true,
      leftItems: [
        { id: '1', text: 'Đất đai vùng Đồng bằng Bắc Bộ' },
        { id: '2', text: 'Hệ thống đê điều' },
        { id: '3', text: 'Thành Đại La sau này chính là tiền thân của' },
        { id: '4', text: 'Bia Tiến sĩ ở Văn Miếu – Quốc Tử Giám' },
      ],
      rightItems: [
        { id: 'a', text: 'Thăng Long – Hà Nội ngày nay.' },
        { id: 'b', text: 'Giúp người dân trồng lúa nước rất tốt.' },
        {
          id: 'c',
          text: 'Khắc tên những người đỗ Tiến sĩ qua các kì thi nhằm khuyến khích tinh thần hiếu học trong nhân dân.',
        },
        { id: 'd', text: 'Chống lũ cho người dân sinh sống.' },
      ],
    },
    blanks: [
      { id: 'm1', label: '1 –', prefix: 'Đất đai vùng Đồng bằng Bắc Bộ', correctAnswer: 'b', answerMode: 'text', placeholder: 'a–d' },
      { id: 'm2', label: '2 –', prefix: 'Hệ thống đê điều', correctAnswer: 'd', answerMode: 'text', placeholder: 'a–d' },
      { id: 'm3', label: '3 –', prefix: 'Thành Đại La sau này chính là tiền thân của', correctAnswer: 'a', answerMode: 'text', placeholder: 'a–d' },
      { id: 'm4', label: '4 –', prefix: 'Bia Tiến sĩ ở Văn Miếu – Quốc Tử Giám', correctAnswer: 'c', answerMode: 'text', placeholder: 'a–d' },
    ],
    explanation: '1 – b; 2 – d; 3 – a; 4 – c.',
    points: 8,
    difficulty: 'van-dung',
  },

  // PHẦN 2 – 10 câu tự luận (10 × 4 = 40 pts) · Đáp án chuẩn theo Đề cương chính thức
  {
    id: 'lsdl-kb-p2-q1',
    subjectId: 'lich-su-dia-ly',
    examSetId: 'lsdl-khao-bai-de-cuong',
    topicId: 'lsdl-cd-trungdu',
    lessonId: 'lsdl-bai-4-5',
    kind: 'essay',
    matrixSection: 'essay',
    prompt: 'Phần 2 – Câu 1. Em hãy kể tên 4 dân tộc sinh sống ở vùng Trung du và miền núi phía Bắc.',
    explanation: '• Mường, Thái, Dao, Mông, Tày, Nùng… (chọn 4 dân tộc đúng, không trùng nhau).',
    points: 4,
    difficulty: 'co-ban',
  },
  {
    id: 'lsdl-kb-p2-q2',
    subjectId: 'lich-su-dia-ly',
    examSetId: 'lsdl-khao-bai-de-cuong',
    topicId: 'lsdl-cd-diaphuong',
    lessonId: 'lsdl-bai-2-3',
    kind: 'essay',
    matrixSection: 'essay',
    prompt: 'Phần 2 – Câu 2. Trình bày 2 hoạt động kinh tế nổi bật của Thành phố Hồ Chí Minh.',
    explanation:
      '• Công nghiệp: phát triển mạnh với nhiều khu công nghiệp, khu công nghệ cao.\n• Dịch vụ: thương mại, ngân hàng, tài chính, du lịch, giao thông vận tải...',
    points: 4,
    difficulty: 'van-dung',
  },
  {
    id: 'lsdl-kb-p2-q3',
    subjectId: 'lich-su-dia-ly',
    examSetId: 'lsdl-khao-bai-de-cuong',
    topicId: 'lsdl-cd-dongbang',
    lessonId: 'lsdl-bai-12-13',
    kind: 'essay',
    matrixSection: 'essay',
    prompt:
      'Phần 2 – Câu 3. Khu di tích Văn Miếu – Quốc Tử Giám là nơi lưu giữ 82 tấm bia Tiến sĩ – Di sản tư liệu thế giới, biểu tượng cho truyền thống hiếu học của dân tộc ta. Em hãy nêu một số việc làm cụ thể để góp phần giữ gìn và phát huy giá trị của di tích này.',
    explanation:
      '• Tuân thủ nội quy khi đi tham quan di tích, giữ gìn vệ sinh chung, bỏ rác đúng nơi quy định.\n• Không vẽ bậy, khắc chữ, leo trèo hay sờ lên đầu rùa, bia Tiến sĩ và các hiện vật cổ.\n• Tích cực tìm hiểu lịch sử và giới thiệu, tuyên truyền về giá trị của di tích đến bạn bè, người thân.',
    points: 4,
    difficulty: 'van-dung',
  },
  {
    id: 'lsdl-kb-p2-q4',
    subjectId: 'lich-su-dia-ly',
    examSetId: 'lsdl-khao-bai-de-cuong',
    topicId: 'lsdl-cd-dongbang',
    lessonId: 'lsdl-bai-8-10',
    kind: 'essay',
    matrixSection: 'essay',
    prompt:
      'Phần 2 – Câu 4. Vì sao người dân vùng Đồng bằng Bắc Bộ phải xây dựng và bảo vệ hệ thống đê ven sông?',
    explanation:
      '• Người dân xây dựng và bảo vệ hệ thống đê để ngăn nước sông tràn vào đồng ruộng và khu dân cư, hạn chế ngập lụt, bảo vệ sản xuất và đời sống.',
    points: 4,
    difficulty: 'van-dung',
  },
  {
    id: 'lsdl-kb-p2-q5',
    subjectId: 'lich-su-dia-ly',
    examSetId: 'lsdl-khao-bai-de-cuong',
    topicId: 'lsdl-cd-trungdu',
    lessonId: 'lsdl-bai-4-5',
    kind: 'essay',
    matrixSection: 'essay',
    prompt:
      'Phần 2 – Câu 5. Kể tên một số nét văn hóa của các dân tộc ở vùng Trung du và miền núi phía Bắc?',
    explanation: '• Lễ hội Gầu Tào, lễ hội Lồng Tồng,…',
    points: 4,
    difficulty: 'co-ban',
  },
  {
    id: 'lsdl-kb-p2-q6',
    subjectId: 'lich-su-dia-ly',
    examSetId: 'lsdl-khao-bai-de-cuong',
    topicId: 'lsdl-cd-diaphuong',
    lessonId: 'lsdl-bai-2-3',
    kind: 'essay',
    matrixSection: 'essay',
    prompt:
      'Phần 2 – Câu 6. Hãy kể tên một số phong tục tập quán tiêu biểu ở Thành phố Hồ Chí Minh mà em biết.',
    explanation:
      '• Đi chùa cầu bình an, may mắn đầu năm mới.\n• Chưng hoa vào ngày Tết, đi thăm họ hàng, lì xì đầu năm.',
    points: 4,
    difficulty: 'co-ban',
  },
  {
    id: 'lsdl-kb-p2-q7',
    subjectId: 'lich-su-dia-ly',
    examSetId: 'lsdl-khao-bai-de-cuong',
    topicId: 'lsdl-cd-dongbang',
    lessonId: 'lsdl-bai-8-10',
    kind: 'essay',
    matrixSection: 'essay',
    prompt:
      'Phần 2 – Câu 7. Để bảo vệ hệ thống đê ven sông người dân vùng Đồng bằng Bắc Bộ cần làm gì?',
    explanation:
      '• Để bảo vệ hệ thống đê, người dân xây dựng và không đào, khai thác đất ở gần đê.\n• Trồng cây xanh để giữ đất, bảo vệ bờ đê.\n• Phát hiện đê có dấu hiệu hư hỏng báo ngay cho chính quyền địa phương.',
    points: 4,
    difficulty: 'van-dung',
  },
  {
    id: 'lsdl-kb-p2-q8',
    subjectId: 'lich-su-dia-ly',
    examSetId: 'lsdl-khao-bai-de-cuong',
    topicId: 'lsdl-cd-diaphuong',
    lessonId: 'lsdl-bai-2-3',
    kind: 'essay',
    matrixSection: 'essay',
    prompt:
      'Phần 2 – Câu 8. Em hãy kể tên một địa danh hoặc công trình tiêu biểu ở Thành phố Hồ Chí Minh mà em biết.',
    explanation: '• Bến Nhà Rồng, chợ Bến Thành, Dinh Độc Lập, Địa đạo Củ Chi,...',
    points: 4,
    difficulty: 'co-ban',
  },
  {
    id: 'lsdl-kb-p2-q9',
    subjectId: 'lich-su-dia-ly',
    examSetId: 'lsdl-khao-bai-de-cuong',
    topicId: 'lsdl-cd-trungdu',
    lessonId: 'lsdl-bai-4-5',
    kind: 'essay',
    matrixSection: 'essay',
    prompt:
      'Phần 2 – Câu 9. Vì sao người dân vùng Trung du và miền núi phía Bắc thường làm ruộng bậc thang?',
    explanation:
      '• Người dân làm ruộng bậc thang để tận dụng đất ở sườn đồi, sườn núi có độ dốc, thuận lợi cho việc trồng lúa và hạn chế xói mòn đất.',
    points: 4,
    difficulty: 'van-dung',
  },
  {
    id: 'lsdl-kb-p2-q10',
    subjectId: 'lich-su-dia-ly',
    examSetId: 'lsdl-khao-bai-de-cuong',
    topicId: 'lsdl-cd-trungdu',
    lessonId: 'lsdl-bai-7',
    kind: 'essay',
    matrixSection: 'essay',
    prompt:
      'Phần 2 – Câu 10. Ngày 10 tháng Ba (Âm lịch) hằng năm được chọn là ngày Quốc lễ giỗ Tổ Hùng Vương thể hiện truyền thống tốt đẹp nào của dân tộc ta? Em có cảm nghĩ gì về truyền thống đó?',
    explanation:
      '• Truyền thống đó thể hiện đạo lí “uống nước nhớ nguồn”, tôn vinh và ghi nhớ công lao dựng nước của các Vua Hùng.\n• Em thấy tự hào về cội nguồn dân tộc, biết ơn tổ tiên và cố gắng học tập, rèn luyện tốt để góp phần xây dựng quê hương, đất nước.',
    points: 4,
    difficulty: 'nang-cao',
  },
];

export const LSDL_KHAO_BAI_QUESTIONS: Question[] = attachKhaoBaiGuide(
  RAW_LSDL_KHAO_BAI_QUESTIONS,
  'Lịch sử & Địa lí'
);

// ============================================================================
// 2. KHẢO BÀI ĐỀ CƯƠNG – CÔNG NGHỆ 4 (CUỐI HK1)
// Phần 1: 15 câu (Câu 1–6 tự nhớ a/b, Câu 7 đánh dấu ✓, Câu 8–10 điền từ,
//                 Câu 11–12 nối, Câu 13–14 Đ/S, Câu 15 nối + điền bước) = 5,0đ
// Phần 2: 10 câu tự luận & nối hình gốc = 5,0đ · Tổng 25 câu = 10,0đ
// ============================================================================
export const CONG_NGHE_KHAO_BAI_SET: ExamSet = {
  id: 'cn-khao-bai-de-cuong',
  subjectId: 'cong-nghe',
  title: 'Khảo bài đề cương – Công nghệ 4 (HK1)',
  subtitle:
    'Phần 1: 15 câu khảo bài (tự nhớ a/b, đánh dấu ✓, điền từ, nối, Đ/S) (5đ) · Phần 2: 10 câu tự luận & nối hình (5đ) · Đáp án chuẩn theo Đề cương chính thức',
  durationMinutes: 45,
  level: 'Khảo bài đề cương',
  category: 'khao-bai-de-cuong',
  categoryLabel: 'Khảo bài đề cương',
};

const RAW_CONG_NGHE_KHAO_BAI_QUESTIONS: Question[] = [
  // PHẦN 1 – Câu 1 đến Câu 6: 6 cặp câu a/b tự nhớ không A/B/C/D (6 × 4 = 24 pts)
  {
    id: 'cn-kb-p1-q1',
    subjectId: 'cong-nghe',
    examSetId: 'cn-khao-bai-de-cuong',
    topicId: 'cn-cd-hoacaycanh',
    lessonId: 'cn-bai-1',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt: 'Phần 1 – Câu 1 (Khảo bài). Điền câu trả lời ngắn gọn cho từng ý a, b:',
    essaySubQuestions: [
      {
        id: 'a',
        label: 'a)',
        prompt: 'Đặc điểm của hoa hồng là:',
        modelAnswer: 'Nở quanh năm.',
        placeholder: 'Nhập đặc điểm của hoa hồng...',
      },
      {
        id: 'b',
        label: 'b)',
        prompt: 'Chậu trồng cây có thể khác nhau về:',
        modelAnswer: 'Hình dạng, màu sắc, kích thước.',
        placeholder: 'Nhập các yếu tố khác nhau của chậu...',
      },
    ],
    explanation: '• a) Nở quanh năm.\n• b) Hình dạng, màu sắc, kích thước.',
    points: 4,
    difficulty: 'co-ban',
  },
  {
    id: 'cn-kb-p1-q2',
    subjectId: 'cong-nghe',
    examSetId: 'cn-khao-bai-de-cuong',
    topicId: 'cn-cd-hoacaycanh',
    lessonId: 'cn-bai-1',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt: 'Phần 1 – Câu 2 (Khảo bài). Điền câu trả lời ngắn gọn cho từng ý a, b:',
    essaySubQuestions: [
      {
        id: 'a',
        label: 'a)',
        prompt: 'Loại hoa, cây cảnh có khả năng làm sạch không khí là:',
        modelAnswer: 'Cây phát lộc.',
        placeholder: 'Nhập tên loại cây cảnh...',
      },
      {
        id: 'b',
        label: 'b)',
        prompt:
          'Loài hoa có đặc điểm thường nở rộ vào lúc 10 giờ sáng; hoa có nhiều màu như: tím, đỏ, vàng, cam, ...; khi nở, cánh hoa xòe tròn, nhị hoa vàng óng là:',
        modelAnswer: 'Hoa mười giờ.',
        placeholder: 'Nhập tên loài hoa...',
      },
    ],
    explanation: '• a) Cây phát lộc.\n• b) Hoa mười giờ.',
    points: 4,
    difficulty: 'co-ban',
  },
  {
    id: 'cn-kb-p1-q3',
    subjectId: 'cong-nghe',
    examSetId: 'cn-khao-bai-de-cuong',
    topicId: 'cn-cd-hoacaycanh',
    lessonId: 'cn-bai-1',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt: 'Phần 1 – Câu 3 (Khảo bài). Điền câu trả lời ngắn gọn cho từng ý a, b:',
    essaySubQuestions: [
      {
        id: 'a',
        label: 'a)',
        prompt: 'Chọn đặc điểm của cây mai?',
        modelAnswer: 'Là loại cây gắn liền với Tết Nguyên đán ở Việt Nam.',
        placeholder: 'Nhập đặc điểm của cây mai...',
      },
      {
        id: 'b',
        label: 'b)',
        prompt: 'Chúng ta không cần chuẩn bị vật liệu gì để gieo trồng hoa, cây cảnh?',
        modelAnswer: 'Kéo cắt tỉa.',
        placeholder: 'Nhập vật không phải vật liệu gieo trồng...',
      },
    ],
    explanation:
      '• a) Là loại cây gắn liền với Tết Nguyên đán ở Việt Nam.\n• b) Kéo cắt tỉa (là dụng cụ chăm sóc cây, không phải vật liệu gieo trồng).',
    points: 4,
    difficulty: 'co-ban',
  },
  {
    id: 'cn-kb-p1-q4',
    subjectId: 'cong-nghe',
    examSetId: 'cn-khao-bai-de-cuong',
    topicId: 'cn-cd-vatlieu-dungcu',
    lessonId: 'cn-bai-2',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt: 'Phần 1 – Câu 4 (Khảo bài). Điền câu trả lời ngắn gọn cho từng ý a, b:',
    essaySubQuestions: [
      {
        id: 'a',
        label: 'a)',
        prompt: 'Hoa nào sau đây thường có mùi thơm, cánh hoa màu trắng, hay nở vào buổi tối?',
        modelAnswer: 'Hoa nhài.',
        placeholder: 'Nhập tên loài hoa...',
      },
      {
        id: 'b',
        label: 'b)',
        prompt: 'Giá thể trấu hun, xơ dừa hợp với loại cây cảnh nào sau đây?',
        modelAnswer: 'Cây trầu bà, cây phú quý.',
        placeholder: 'Nhập tên các loại cây cảnh...',
      },
    ],
    explanation: '• a) Hoa nhài.\n• b) Cây trầu bà, cây phú quý.',
    points: 4,
    difficulty: 'co-ban',
  },
  {
    id: 'cn-kb-p1-q5',
    subjectId: 'cong-nghe',
    examSetId: 'cn-khao-bai-de-cuong',
    topicId: 'cn-cd-gieohat-trongcay',
    lessonId: 'cn-bai-3',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt: 'Phần 1 – Câu 5 (Khảo bài). Điền câu trả lời ngắn gọn cho từng ý a, b:',
    essaySubQuestions: [
      {
        id: 'a',
        label: 'a)',
        prompt:
          'Loại dụng cụ trồng hoa, cây cảnh có tác dụng phun nước, phun sương giữ ẩm cho cây là:',
        modelAnswer: 'Bình tưới cây.',
        placeholder: 'Nhập tên dụng cụ...',
      },
      {
        id: 'b',
        label: 'b)',
        prompt: 'Có mấy bước gieo hạt hoa, cây cảnh trong chậu?',
        modelAnswer: '4 bước.',
        placeholder: 'Nhập số bước...',
      },
    ],
    explanation: '• a) Bình tưới cây.\n• b) 4 bước.',
    points: 4,
    difficulty: 'co-ban',
  },
  {
    id: 'cn-kb-p1-q6',
    subjectId: 'cong-nghe',
    examSetId: 'cn-khao-bai-de-cuong',
    topicId: 'cn-cd-gieohat-trongcay',
    lessonId: 'cn-bai-4',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt: 'Phần 1 – Câu 6 (Khảo bài). Điền câu trả lời ngắn gọn cho từng ý a, b:',
    essaySubQuestions: [
      {
        id: 'a',
        label: 'a)',
        prompt: 'Dụng cụ nào không cần dùng cho việc trồng hoa và cây cảnh trong chậu?',
        modelAnswer: 'Cưa.',
        placeholder: 'Nhập tên dụng cụ không cần dùng...',
      },
      {
        id: 'b',
        label: 'b)',
        prompt: 'Có mấy bước trồng hoa, cây cảnh trong chậu?',
        modelAnswer: '5 bước.',
        placeholder: 'Nhập số bước...',
      },
    ],
    explanation: '• a) Cưa.\n• b) 5 bước.',
    points: 4,
    difficulty: 'co-ban',
  },

  // PHẦN 1 – Câu 7: Đánh dấu ✓ vào giá thể (2 pts)
  {
    id: 'cn-kb-p1-q7',
    subjectId: 'cong-nghe',
    examSetId: 'cn-khao-bai-de-cuong',
    topicId: 'cn-cd-vatlieu-dungcu',
    lessonId: 'cn-bai-2',
    kind: 'true-false',
    matrixSection: 'mcq',
    prompt:
      'Phần 1 – Câu 7. Em hãy đánh dấu ✓ vào những giá thể có thể dùng để trồng cây hoa, cây cảnh trong chậu (và chọn × với vật liệu không phải giá thể phù hợp):',
    trueFalseLabels: {
      trueLabel: '✓ Đánh dấu',
      falseLabel: '× Không chọn',
      trueShort: '✓',
      falseShort: '×',
    },
    statements: [
      {
        id: 'st-1',
        label: '1',
        text: 'Đất vườn',
        isTrue: true,
        explanation: 'Đất vườn là giá thể phổ biến để trồng hoa, cây cảnh trong chậu.',
      },
      {
        id: 'st-2',
        label: '2',
        text: 'Vỏ trấu',
        isTrue: true,
        explanation: 'Vỏ trấu giúp giá thể tơi xốp và thoát nước tốt.',
      },
      {
        id: 'st-3',
        label: '3',
        text: 'Đất sét',
        isTrue: false,
        explanation: 'Đất sét bí khí, giữ nước chặt, không dùng trực tiếp làm giá thể trồng hoa trong chậu.',
      },
      {
        id: 'st-4',
        label: '4',
        text: 'Xi măng',
        isTrue: false,
        explanation: 'Xi măng là vật liệu xây dựng/làm chậu, không phải giá thể trồng cây.',
      },
      {
        id: 'st-5',
        label: '5',
        text: 'Xơ dừa',
        isTrue: true,
        explanation: 'Xơ dừa là giá thể hữu cơ giữ ẩm và tơi xốp rất tốt.',
      },
      {
        id: 'st-6',
        label: '6',
        text: 'Than củi',
        isTrue: true,
        explanation: 'Than củi giúp thoáng khí, thoát nước tốt, thường dùng làm giá thể trồng hoa lan và cây cảnh.',
      },
      {
        id: 'st-7',
        label: '7',
        text: 'Cát mịn',
        isTrue: false,
        explanation: 'Cát mịn nghèo dinh dưỡng và dễ nén chặt, không phải giá thể chính trồng hoa trong chậu.',
      },
    ],
    explanation:
      'Đánh dấu ✓ vào: Đất vườn, Vỏ trấu, Xơ dừa, Than củi. Không chọn: Đất sét, Xi măng, Cát mịn.',
    points: 2,
    difficulty: 'van-dung',
  },

  // PHẦN 1 – Câu 8, 9, 10: Điền từ thích hợp (3 × 4 = 12 pts)
  {
    id: 'cn-kb-p1-q8',
    subjectId: 'cong-nghe',
    examSetId: 'cn-khao-bai-de-cuong',
    topicId: 'cn-cd-chamsoc',
    lessonId: 'cn-bai-5',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt:
      'Phần 1 – Câu 8. Điền các từ: “phát triển, cắt tỉa, phá hoại, bảo vệ” vào chỗ chấm trong các câu dưới đây cho phù hợp.',
    wordBank: ['phát triển', 'cắt tỉa', 'phá hoại', 'bảo vệ'],
    fillParagraph:
      'Cần thường xuyên (1), vệ sinh và bắt sâu cho hoa, cây cảnh để cây luôn tươi đẹp và (2) tốt. Ngoài ra, chúng ta cần (3) cây khỏi sự (4) của các động vật khác như ốc sên, vật nuôi trong nhà,…',
    blanks: [
      { id: 'b1', label: '(1)', prefix: 'Cần thường xuyên', suffix: ', vệ sinh và bắt sâu', correctAnswer: 'cắt tỉa', answerMode: 'text', placeholder: 'Chọn/nhập từ...' },
      { id: 'b2', label: '(2)', prefix: 'để cây luôn tươi đẹp và', suffix: 'tốt', correctAnswer: 'phát triển', answerMode: 'text', placeholder: 'Chọn/nhập từ...' },
      { id: 'b3', label: '(3)', prefix: 'Ngoài ra, chúng ta cần', suffix: 'cây khỏi sự', correctAnswer: 'bảo vệ', answerMode: 'text', placeholder: 'Chọn/nhập từ...' },
      { id: 'b4', label: '(4)', prefix: 'khỏi sự', suffix: 'của các động vật khác', correctAnswer: 'phá hoại', answerMode: 'text', placeholder: 'Chọn/nhập từ...' },
    ],
    explanation: 'Đáp án đúng theo thứ tự: (1) cắt tỉa; (2) phát triển; (3) bảo vệ; (4) phá hoại.',
    points: 4,
    difficulty: 'co-ban',
  },
  {
    id: 'cn-kb-p1-q9',
    subjectId: 'cong-nghe',
    examSetId: 'cn-khao-bai-de-cuong',
    topicId: 'cn-cd-chamsoc',
    lessonId: 'cn-bai-5',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt:
      'Phần 1 – Câu 9. Điền các từ: “cây cảnh, yếu, mạnh, ánh sáng” vào chỗ chấm trong các câu dưới đây cho phù hợp.',
    wordBank: ['cây cảnh', 'yếu', 'mạnh', 'ánh sáng'],
    fillParagraph:
      'Hoa và (1) cần đủ (2) để quang hợp. Thiếu ánh sáng, cây sẽ (3), vươn dài, dễ đổ. Ánh sáng quá (4) có thể làm cho cây bị vàng hoặc cháy lá.',
    blanks: [
      { id: 'b1', label: '(1)', prefix: 'Hoa và', suffix: 'cần đủ', correctAnswer: 'cây cảnh', answerMode: 'text', placeholder: 'Chọn/nhập từ...' },
      { id: 'b2', label: '(2)', prefix: 'cần đủ', suffix: 'để quang hợp', correctAnswer: 'ánh sáng', answerMode: 'text', placeholder: 'Chọn/nhập từ...' },
      { id: 'b3', label: '(3)', prefix: 'Thiếu ánh sáng, cây sẽ', suffix: ', vươn dài, dễ đổ', correctAnswer: 'yếu', answerMode: 'text', placeholder: 'Chọn/nhập từ...' },
      { id: 'b4', label: '(4)', prefix: 'Ánh sáng quá', suffix: 'có thể làm cho cây bị vàng hoặc cháy lá', correctAnswer: 'mạnh', answerMode: 'text', placeholder: 'Chọn/nhập từ...' },
    ],
    explanation: 'Đáp án đúng theo thứ tự: (1) cây cảnh; (2) ánh sáng; (3) yếu; (4) mạnh.',
    points: 4,
    difficulty: 'co-ban',
  },
  {
    id: 'cn-kb-p1-q10',
    subjectId: 'cong-nghe',
    examSetId: 'cn-khao-bai-de-cuong',
    topicId: 'cn-cd-gieohat-trongcay',
    lessonId: 'cn-bai-3',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt:
      'Phần 1 – Câu 10. Em hãy điền các từ “tưới nước, dụng cụ, giá thể, bón phân” vào chỗ trống phù hợp:',
    wordBank: ['tưới nước', 'dụng cụ', 'giá thể', 'bón phân'],
    fillParagraph:
      'Khi trồng hoa và cây cảnh trong chậu, cần chuẩn bị (1) phù hợp để cây sinh trưởng. Trước khi trồng, phải có (2) thích hợp để xúc đất và trồng cây. Sau khi gieo hạt hoặc trồng cây con, cần (3) để giữ ẩm cho đất. Trong quá trình chăm sóc, người trồng cần (4) cho cây để cây phát triển tốt.',
    blanks: [
      { id: 'b1', label: '(1)', prefix: 'cần chuẩn bị', suffix: 'phù hợp để cây sinh trưởng', correctAnswer: 'giá thể', answerMode: 'text', placeholder: 'Chọn/nhập từ...' },
      { id: 'b2', label: '(2)', prefix: 'Trước khi trồng, phải có', suffix: 'thích hợp để xúc đất và trồng cây', correctAnswer: 'dụng cụ', answerMode: 'text', placeholder: 'Chọn/nhập từ...' },
      { id: 'b3', label: '(3)', prefix: 'Sau khi gieo hạt hoặc trồng cây con, cần', suffix: 'để giữ ẩm cho đất', correctAnswer: 'tưới nước', answerMode: 'text', placeholder: 'Chọn/nhập từ...' },
      { id: 'b4', label: '(4)', prefix: 'Trong quá trình chăm sóc, người trồng cần', suffix: 'cho cây để cây phát triển tốt', correctAnswer: 'bón phân', answerMode: 'text', placeholder: 'Chọn/nhập từ...' },
    ],
    explanation: 'Đáp án đúng theo thứ tự: (1) giá thể; (2) dụng cụ; (3) tưới nước; (4) bón phân.',
    points: 4,
    difficulty: 'co-ban',
  },

  // PHẦN 1 – Câu 11, 12: Nối dụng cụ (2 × 2 = 4 pts)
  {
    id: 'cn-kb-p1-q11',
    subjectId: 'cong-nghe',
    examSetId: 'cn-khao-bai-de-cuong',
    topicId: 'cn-cd-vatlieu-dungcu',
    lessonId: 'cn-bai-2',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt: 'Phần 1 – Câu 11. Hãy nối dụng cụ trồng hoa, cây cảnh sau đây cho phù hợp:',
    matching: {
      leftTitle: 'Dụng cụ',
      rightTitle: 'Công dụng',
      dragAndDrop: true,
      leftItems: [
        { id: '1', text: 'Kéo cắt cành' },
        { id: '2', text: 'Xẻng nhỏ' },
      ],
      rightItems: [
        { id: 'a', text: 'dùng để xúc đất, xới xáo đất, làm cho đất tơi xốp' },
        { id: 'b', text: 'Cắt tỉa những cành, lá hư, vàng úa...' },
      ],
    },
    blanks: [
      { id: 'm1', label: '1 –', prefix: 'Kéo cắt cành', correctAnswer: 'b', answerMode: 'text', placeholder: 'a hoặc b' },
      { id: 'm2', label: '2 –', prefix: 'Xẻng nhỏ', correctAnswer: 'a', answerMode: 'text', placeholder: 'a hoặc b' },
    ],
    explanation:
      '1 – b (Kéo cắt cành: Cắt tỉa những cành, lá hư, vàng úa...); 2 – a (Xẻng nhỏ: dùng để xúc đất, xới xáo đất, làm cho đất tơi xốp).',
    points: 2,
    difficulty: 'co-ban',
  },
  {
    id: 'cn-kb-p1-q12',
    subjectId: 'cong-nghe',
    examSetId: 'cn-khao-bai-de-cuong',
    topicId: 'cn-cd-vatlieu-dungcu',
    lessonId: 'cn-bai-2',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt: 'Phần 1 – Câu 12. Hãy nối dụng cụ trồng hoa, cây cảnh sau đây cho phù hợp:',
    matching: {
      leftTitle: 'Dụng cụ',
      rightTitle: 'Công dụng',
      dragAndDrop: true,
      leftItems: [
        { id: '1', text: 'Găng tay làm vườn' },
        { id: '2', text: 'Xẻng nhỏ' },
      ],
      rightItems: [
        { id: 'a', text: 'dùng để xúc đất, xới xáo đất, làm cho đất tơi xốp' },
        { id: 'b', text: 'bảo vệ đôi tay khỏi đất bẩn, bụi, vi khuẩn' },
      ],
    },
    blanks: [
      { id: 'm1', label: '1 –', prefix: 'Găng tay làm vườn', correctAnswer: 'b', answerMode: 'text', placeholder: 'a hoặc b' },
      { id: 'm2', label: '2 –', prefix: 'Xẻng nhỏ', correctAnswer: 'a', answerMode: 'text', placeholder: 'a hoặc b' },
    ],
    explanation:
      '1 – b (Găng tay làm vườn: bảo vệ đôi tay khỏi đất bẩn, bụi, vi khuẩn); 2 – a (Xẻng nhỏ: dùng để xúc đất, xới xáo đất, làm cho đất tơi xốp).',
    points: 2,
    difficulty: 'co-ban',
  },

  // PHẦN 1 – Câu 13, 14: Đúng/Sai (2 × 2 = 4 pts)
  {
    id: 'cn-kb-p1-q13',
    subjectId: 'cong-nghe',
    examSetId: 'cn-khao-bai-de-cuong',
    topicId: 'cn-cd-hoacaycanh',
    lessonId: 'cn-bai-1',
    kind: 'true-false',
    matrixSection: 'mcq',
    prompt: 'Phần 1 – Câu 13. Đúng ghi Đ, sai ghi S trước mỗi câu dưới đây:',
    statements: [
      {
        id: 'st-a',
        label: 'a',
        text: 'Trồng và chăm sóc hoa, cây cảnh không mang lại lợi ích gì cho con người.',
        isTrue: false,
        explanation:
          'Sai. Hoa và cây cảnh mang lại nhiều lợi ích: làm đẹp không gian sống, làm quà tặng, thanh lọc không khí, làm thực phẩm, hương liệu...',
      },
      {
        id: 'st-b',
        label: 'b',
        text: 'Tặng hoa trong các dịp lễ, Tết để thể hiện sự chúc mừng hoặc bày tỏ tình cảm.',
        isTrue: true,
        explanation:
          'Đúng. Tặng hoa dịp lễ, Tết thể hiện lời chúc mừng và tình cảm với người được tặng.',
      },
    ],
    explanation: 'a) S (Sai); b) Đ (Đúng).',
    points: 2,
    difficulty: 'co-ban',
  },
  {
    id: 'cn-kb-p1-q14',
    subjectId: 'cong-nghe',
    examSetId: 'cn-khao-bai-de-cuong',
    topicId: 'cn-cd-chamsoc',
    lessonId: 'cn-bai-5',
    kind: 'true-false',
    matrixSection: 'mcq',
    prompt:
      'Phần 1 – Câu 14. Đúng ghi Đ, sai ghi S trước mỗi câu dưới đây. Các công việc cần chăm sóc hoa và cây cảnh là:',
    statements: [
      {
        id: 'st-a',
        label: 'a',
        text: 'Cần đảm bảo ánh sáng phù hợp với từng loại hoa và cây cảnh.',
        isTrue: true,
        explanation:
          'Đúng. Mỗi loại hoa và cây cảnh cần lượng ánh sáng phù hợp để quang hợp và phát triển tốt.',
      },
      {
        id: 'st-b',
        label: 'b',
        text: 'Tưới nước một tuần một lần.',
        isTrue: false,
        explanation:
          'Sai. Cần cung cấp lượng nước vừa đủ phù hợp từng loại cây và độ ẩm đất, không cố định một tuần một lần.',
      },
    ],
    explanation: 'a) Đ (Đúng); b) S (Sai).',
    points: 2,
    difficulty: 'co-ban',
  },

  // PHẦN 1 – Câu 15: Nối và điền 4 bước gieo hạt (4 pts)
  {
    id: 'cn-kb-p1-q15',
    subjectId: 'cong-nghe',
    examSetId: 'cn-khao-bai-de-cuong',
    topicId: 'cn-cd-gieohat-trongcay',
    lessonId: 'cn-bai-3',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt:
      'Phần 1 – Câu 15. Hãy nối và điền các phần còn thiếu vào chỗ chấm cho đúng các bước gieo hạt hoa, cây cảnh trong chậu ở cột A và cột B cho phù hợp:',
    wordBank: ['Cho giá thể vào chậu', 'Tưới nước'],
    matching: {
      leftTitle: 'Cột A',
      rightTitle: 'Cột B',
      leftItems: [
        { id: '1', text: 'Bước 1' },
        { id: '2', text: 'Bước 2' },
        { id: '3', text: 'Bước 3' },
        { id: '4', text: 'Bước 4' },
      ],
      rightItems: [
        { id: 'a', text: 'Gieo hạt.' },
        { id: 'b', text: '', isBlank: true },
        { id: 'c', text: '', isBlank: true },
        { id: 'd', text: 'Chuẩn bị vật liệu, vật dụng và dụng cụ.' },
      ],
      expectedStepTextByBlankId: {
        m1: 'Chuẩn bị vật liệu, vật dụng và dụng cụ',
        m2: 'Cho giá thể vào chậu',
        m3: 'Gieo hạt',
        m4: 'Tưới nước',
      },
    },
    blanks: [
      { id: 'm1', label: 'Bước 1 –', prefix: 'nối với mục', correctAnswer: 'd', answerMode: 'text', placeholder: 'a, b, c hoặc d' },
      { id: 'm2', label: 'Bước 2 –', prefix: 'nối với mục', correctAnswer: 'b', answerMode: 'text', placeholder: 'a, b, c hoặc d' },
      { id: 'm3', label: 'Bước 3 –', prefix: 'nối với mục', correctAnswer: 'a', answerMode: 'text', placeholder: 'a, b, c hoặc d' },
      { id: 'm4', label: 'Bước 4 –', prefix: 'nối với mục', correctAnswer: 'c', answerMode: 'text', placeholder: 'a, b, c hoặc d' },
    ],
    explanation:
      'Bước 1 – d: Chuẩn bị vật liệu, vật dụng và dụng cụ.\nBước 2 – b (hoặc c): Cho giá thể vào chậu.\nBước 3 – a: Gieo hạt.\nBước 4 – c (hoặc b): Tưới nước.\n(Chấp nhận hoán đổi hai dòng trống b và c nếu nối đúng bước tương ứng.)',
    points: 4,
    difficulty: 'van-dung',
  },

  // PHẦN 2 – 10 câu tự luận & nối hình gốc (10 × 5 = 50 pts) · Đáp án chuẩn theo Đề cương chính thức
  {
    id: 'cn-kb-p2-q1',
    subjectId: 'cong-nghe',
    examSetId: 'cn-khao-bai-de-cuong',
    topicId: 'cn-cd-hoacaycanh',
    lessonId: 'cn-bai-1',
    kind: 'essay',
    matrixSection: 'essay',
    prompt: 'Phần 2 – Câu 1. Em hãy nêu lợi ích của hoa và cây cảnh trong đời sống?',
    explanation:
      'Mỗi loại hoa và cây cảnh có đặc điểm, ý nghĩa khác nhau. Hoa và cây cảnh có thể được dùng để:\n• Làm đẹp cho không gian sống.\n• Làm quà tặng.\n• Làm thực phẩm, hương liệu.\n• Giúp thanh lọc không khí,…',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'cn-kb-p2-q2',
    subjectId: 'cong-nghe',
    examSetId: 'cn-khao-bai-de-cuong',
    topicId: 'cn-cd-gieohat-trongcay',
    lessonId: 'cn-bai-3',
    kind: 'essay',
    matrixSection: 'essay',
    prompt: 'Phần 2 – Câu 2. Em hãy nêu cách xử lí hạt giống trước khi gieo trồng?',
    explanation:
      '• Xử lí hạt giống bằng cách ngâm hạt giống trong nước ấm (pha theo tỉ lệ 2 phần nước sôi + 3 phần nước lạnh) từ 2 giờ đến 5 giờ trước khi gieo.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'cn-kb-p2-q3a',
    subjectId: 'cong-nghe',
    examSetId: 'cn-khao-bai-de-cuong',
    topicId: 'cn-cd-vatlieu-dungcu',
    lessonId: 'cn-bai-2',
    kind: 'essay',
    matrixSection: 'essay',
    prompt:
      'Phần 2 – Câu 3a. Em hãy nối từ với hình sao cho phù hợp? (Kéo thả hoặc bấm chọn tên chậu gắn vào từng ảnh — nhấn vào ảnh để phóng to)',
    pictureDragChips: [
      { id: 'Chậu bằng gỗ', label: 'Chậu bằng gỗ' },
      { id: 'Chậu bằng thuỷ tinh', label: 'Chậu bằng thuỷ tinh' },
      { id: 'Chậu bằng nhựa', label: 'Chậu bằng nhựa' },
      { id: 'Chậu bằng gốm sứ', label: 'Chậu bằng gốm sứ' },
    ],
    blanksGridCols: 4,
    blanks: [
      {
        id: 'pot-1',
        label: 'Hình 1',
        prefix: '',
        imageUrl: '/assets/cong-nghe/chau_nhua.jpg',
        imageAlt: 'Hình 1: Chậu nhiều màu bằng nhựa',
        correctAnswer: 'Chậu bằng nhựa',
        answerMode: 'text',
      },
      {
        id: 'pot-2',
        label: 'Hình 2',
        prefix: '',
        imageUrl: '/assets/cong-nghe/chau_gom_su.jpg',
        imageAlt: 'Hình 2: Chậu men trắng xanh bằng gốm sứ',
        correctAnswer: 'Chậu bằng gốm sứ',
        answerMode: 'text',
      },
      {
        id: 'pot-3',
        label: 'Hình 3',
        prefix: '',
        imageUrl: '/assets/cong-nghe/chau_go.jpg',
        imageAlt: 'Hình 3: Chậu chữ nhật bằng gỗ',
        correctAnswer: 'Chậu bằng gỗ',
        answerMode: 'text',
      },
      {
        id: 'pot-4',
        label: 'Hình 4',
        prefix: '',
        imageUrl: '/assets/cong-nghe/chau_thuy_tinh.jpg',
        imageAlt: 'Hình 4: Chậu trong suốt bằng thuỷ tinh',
        correctAnswer: 'Chậu bằng thuỷ tinh',
        acceptedAnswers: ['Chậu bằng thủy tinh'],
        answerMode: 'text',
      },
    ],
    explanation:
      '• Hình 1: Chậu bằng nhựa.\n• Hình 2: Chậu bằng gốm sứ.\n• Hình 3: Chậu bằng gỗ.\n• Hình 4: Chậu bằng thuỷ tinh.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'cn-kb-p2-q3b',
    subjectId: 'cong-nghe',
    examSetId: 'cn-khao-bai-de-cuong',
    topicId: 'cn-cd-vatlieu-dungcu',
    lessonId: 'cn-bai-2',
    kind: 'essay',
    matrixSection: 'essay',
    prompt: 'Phần 2 – Câu 3b. Em hãy nêu những tiêu chí khi chọn chậu trồng hoa và cây cảnh?',
    explanation:
      '• Kích thước và kiểu dáng phù hợp với cây trồng.\n• Màu sắc hài hoà với không gian xung quanh.\n• Có lỗ thoát nước phù hợp.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'cn-kb-p2-q4',
    subjectId: 'cong-nghe',
    examSetId: 'cn-khao-bai-de-cuong',
    topicId: 'cn-cd-chamsoc',
    lessonId: 'cn-bai-5',
    kind: 'essay',
    matrixSection: 'essay',
    prompt:
      'Phần 2 – Câu 4. Quan sát hình bên và nêu những việc em cần làm để giúp cây phát triển tốt?',
    imageUrl: '/assets/cong-nghe/cay_heo.jpg',
    imageCaption: 'Hình ảnh chậu cây bị héo úa trong phiếu khảo bài (Nhấn vào ảnh để phóng to)',
    explanation:
      'Em cần:\n• Tưới nước vừa đủ cho cây.\n• Đặt cây ở nơi có ánh sáng.\n• Cắt bỏ lá đã héo.\n• Kiểm tra đất trong chậu.\n• Bón phân để cây có thêm chất dinh dưỡng.',
    points: 5,
    difficulty: 'van-dung',
  },
  {
    id: 'cn-kb-p2-q5',
    subjectId: 'cong-nghe',
    examSetId: 'cn-khao-bai-de-cuong',
    topicId: 'cn-cd-chamsoc',
    lessonId: 'cn-bai-5',
    kind: 'essay',
    matrixSection: 'essay',
    prompt:
      'Phần 2 – Câu 5. Vào mùa đông, em cần chú ý những việc gì khi chăm sóc hoa và cây cảnh?',
    explanation:
      'Em cần:\n• Tưới nước vừa phải cho cây.\n• Che chắn để cây không bị gió lạnh.\n• Đặt cây ở nơi có ánh sáng.\n• Cắt bỏ lá hay hoa đã héo để cây phát triển tốt.\n• Theo dõi cây thường xuyên.',
    points: 5,
    difficulty: 'van-dung',
  },
  {
    id: 'cn-kb-p2-q7',
    subjectId: 'cong-nghe',
    examSetId: 'cn-khao-bai-de-cuong',
    topicId: 'cn-cd-gieohat-trongcay',
    lessonId: 'cn-bai-4',
    kind: 'essay',
    matrixSection: 'essay',
    prompt:
      'Phần 2 – Câu 7. Khi thực hành trồng hoa và cây cảnh trong chậu, em cần lưu ý những yêu cầu nào về an toàn và vệ sinh?',
    explanation:
      '• Đảm bảo an toàn lao động và vệ sinh môi trường trong quá trình trồng hoa, cây cảnh.\n• Thu dọn dụng cụ và vệ sinh sạch sẽ sau khi trồng hoa, cây cảnh.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'cn-kb-p2-q8',
    subjectId: 'cong-nghe',
    examSetId: 'cn-khao-bai-de-cuong',
    topicId: 'cn-cd-chamsoc',
    lessonId: 'cn-bai-5',
    kind: 'essay',
    matrixSection: 'essay',
    prompt:
      'Phần 2 – Câu 8. Để cây cảnh trong nhà luôn xanh và phát triển tốt em cần làm gì?',
    explanation:
      '• Cần đảm bảo đầy đủ ánh sáng thích hợp cho cây.\n• Cung cấp vừa đủ lượng nước cho cây.\n• Bón phân định kỳ cho cây.\n• Phòng bệnh cho cây.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'cn-kb-p2-q9',
    subjectId: 'cong-nghe',
    examSetId: 'cn-khao-bai-de-cuong',
    topicId: 'cn-cd-hoacaycanh',
    lessonId: 'cn-bai-1',
    kind: 'essay',
    matrixSection: 'essay',
    prompt:
      'Phần 2 – Câu 9. Hoa tô điểm cho cuộc sống thêm tươi đẹp, em hãy giới thiệu những sản phẩm được làm từ hoa mà em biết?',
    explanation:
      '• Những sản phẩm được làm từ hoa mà em biết là: nước hoa, vòng hoa đội đầu, trà hoa lài, sản phẩm chăm sóc da,…',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'cn-kb-p2-q10',
    subjectId: 'cong-nghe',
    examSetId: 'cn-khao-bai-de-cuong',
    topicId: 'cn-cd-hoacaycanh',
    lessonId: 'cn-bai-1',
    kind: 'essay',
    matrixSection: 'essay',
    prompt:
      'Phần 2 – Câu 10. Tặng hoa trong các dịp lễ, Tết để thể hiện sự chúc mừng hoặc bày tỏ tình cảm đối với người được tặng. Em hãy nêu tên và đặc điểm một loài hoa thể hiện điều đó.',
    explanation:
      'Gợi ý chọn 1 trong 3 loài hoa sau:\n• 1. Cây hoa hồng: Lá màu xanh, mép lá có hình răng cưa. Hoa có nhiều màu sắc (đỏ, xanh, vàng, hồng, đen, trắng), mọc đơn lẻ hoặc thành chùm, thân cây có gai.\n• 2. Cây hoa đào: Cây hoa đào được trồng phổ biến ở miền Bắc, hoa thường có màu đỏ, màu trắng hoặc màu hồng nhạt, nở vào mùa xuân.\n• 3. Cây hoa mai: Cây hoa mai được trồng phổ biến ở miền Nam, hoa thường có màu vàng, màu trắng, nở vào mùa xuân.',
    points: 5,
    difficulty: 'van-dung',
  },
];

export const CONG_NGHE_KHAO_BAI_QUESTIONS: Question[] = attachKhaoBaiGuide(
  RAW_CONG_NGHE_KHAO_BAI_QUESTIONS,
  'Công nghệ'
);

// ============================================================================
// 3. KHẢO BÀI ĐỀ CƯƠNG – KHOA HỌC 4 (CUỐI HK1)
// Phần I: 8 bài điền từ, Đ/S & nối 3 bảng (5,6đ)
// Phần II: 11 câu tự luận trọng tâm (4,4đ) · Tổng 19 câu = 10,0đ
// ============================================================================
export const KHOA_HOC_KHAO_BAI_SET: ExamSet = {
  id: 'kh-khao-bai-de-cuong',
  subjectId: 'khoa-hoc',
  title: 'Khảo bài đề cương – Khoa học 4 (Cuối HK1)',
  subtitle:
    'Phần I: 8 bài điền từ, Đúng/Sai & nối 3 bảng (5,6đ) · Phần II: 11 câu tự luận (4,4đ) · Đáp án chuẩn theo Đề cương chính thức',
  durationMinutes: 45,
  level: 'Khảo bài đề cương',
  category: 'khao-bai-de-cuong',
  categoryLabel: 'Khảo bài đề cương',
};

const RAW_KHOA_HOC_KHAO_BAI_QUESTIONS: Question[] = [
  // PHẦN I – Câu 1, 2, 3: Điền từ (3 × 6 = 18 pts)
  {
    id: 'kh-kb-p1-q1',
    subjectId: 'khoa-hoc',
    examSetId: 'kh-khao-bai-de-cuong',
    topicId: 'kh-cd-nangluong',
    lessonId: 'kh-bai-12',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt:
      'Phần I – Câu 1. Điền các từ ngữ “nhiệt kế, cao hơn, nhiệt độ, thấp hơn” thích hợp vào chỗ chấm để hoàn chỉnh nội dung sau:',
    wordBank: ['nhiệt kế', 'cao hơn', 'nhiệt độ', 'thấp hơn'],
    fillParagraph:
      '(1) của một vật cho biết sự nóng, lạnh của vật đó. Vật nóng hơn có nhiệt độ (2), vật lạnh hơn có nhiệt độ (3). Để đo nhiệt độ người ta dùng (4).',
    blanks: [
      {
        id: 'b1',
        label: '(1)',
        prefix: '',
        suffix: 'của một vật cho biết sự nóng, lạnh của vật đó',
        correctAnswer: 'Nhiệt độ',
        acceptedAnswers: ['nhiệt độ'],
        answerMode: 'text',
        placeholder: 'Chọn/nhập từ...',
      },
      {
        id: 'b2',
        label: '(2)',
        prefix: 'Vật nóng hơn có nhiệt độ',
        suffix: '',
        correctAnswer: 'cao hơn',
        answerMode: 'text',
        placeholder: 'Chọn/nhập từ...',
      },
      {
        id: 'b3',
        label: '(3)',
        prefix: 'vật lạnh hơn có nhiệt độ',
        suffix: '',
        correctAnswer: 'thấp hơn',
        answerMode: 'text',
        placeholder: 'Chọn/nhập từ...',
      },
      {
        id: 'b4',
        label: '(4)',
        prefix: 'Để đo nhiệt độ người ta dùng',
        suffix: '',
        correctAnswer: 'nhiệt kế',
        answerMode: 'text',
        placeholder: 'Chọn/nhập từ...',
      },
    ],
    explanation: 'Thứ tự điền đúng: (1) Nhiệt độ; (2) cao hơn; (3) thấp hơn; (4) nhiệt kế.',
    points: 6,
    difficulty: 'co-ban',
  },
  {
    id: 'kh-kb-p1-q2',
    subjectId: 'khoa-hoc',
    examSetId: 'kh-khao-bai-de-cuong',
    topicId: 'kh-cd-thucvat-dongvat',
    lessonId: 'kh-bai-15',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt:
      'Phần I – Câu 2. Điền các từ ngữ “yếu tố, nhiệt độ, phát triển, không khí” thích hợp vào chỗ chấm để hoàn chỉnh nội dung sau:',
    wordBank: ['yếu tố', 'nhiệt độ', 'phát triển', 'không khí'],
    fillParagraph:
      'Thực vật cần đủ nước, chất khoáng, (1), ánh sáng và (2) thích hợp để sống và (3). Khi thiếu một trong các (4) đó, thực vật kém phát triển, thậm chí có thể bị chết.',
    blanks: [
      { id: 'b1', label: '(1)', prefix: 'nước, chất khoáng,', suffix: ', ánh sáng', correctAnswer: 'không khí', answerMode: 'text', placeholder: 'Chọn/nhập từ...' },
      { id: 'b2', label: '(2)', prefix: 'ánh sáng và', suffix: 'thích hợp', correctAnswer: 'nhiệt độ', answerMode: 'text', placeholder: 'Chọn/nhập từ...' },
      { id: 'b3', label: '(3)', prefix: 'để sống và', suffix: '', correctAnswer: 'phát triển', answerMode: 'text', placeholder: 'Chọn/nhập từ...' },
      { id: 'b4', label: '(4)', prefix: 'Khi thiếu một trong các', suffix: 'đó', correctAnswer: 'yếu tố', answerMode: 'text', placeholder: 'Chọn/nhập từ...' },
    ],
    explanation: 'Thứ tự điền đúng: (1) không khí; (2) nhiệt độ; (3) phát triển; (4) yếu tố.',
    points: 6,
    difficulty: 'co-ban',
  },
  {
    id: 'kh-kb-p1-q3',
    subjectId: 'khoa-hoc',
    examSetId: 'kh-khao-bai-de-cuong',
    topicId: 'kh-cd-thucvat-dongvat',
    lessonId: 'kh-bai-15',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt:
      'Phần I – Câu 3. Điền các từ “hô hấp, lá, ngày đêm, môi trường” vào chỗ chấm trong các câu dưới đây:',
    wordBank: ['hô hấp', 'lá', 'ngày đêm', 'môi trường'],
    fillParagraph:
      'Thực vật trao đổi khí với (1) để thực hiện quá trình quang hợp và (2). Quang hợp diễn ra chủ yếu ở (3) và cần có ánh sáng. Hô hấp diễn ra suốt (4) và ở tất cả các bộ phận rễ, thân, lá,…',
    blanks: [
      { id: 'b1', label: '(1)', prefix: 'Thực vật trao đổi khí với', suffix: 'để thực hiện', correctAnswer: 'môi trường', answerMode: 'text', placeholder: 'Chọn/nhập từ...' },
      { id: 'b2', label: '(2)', prefix: 'quá trình quang hợp và', suffix: '', correctAnswer: 'hô hấp', answerMode: 'text', placeholder: 'Chọn/nhập từ...' },
      { id: 'b3', label: '(3)', prefix: 'Quang hợp diễn ra chủ yếu ở', suffix: 'và cần có ánh sáng', correctAnswer: 'lá', answerMode: 'text', placeholder: 'Chọn/nhập từ...' },
      { id: 'b4', label: '(4)', prefix: 'Hô hấp diễn ra suốt', suffix: 'và ở tất cả các bộ phận', correctAnswer: 'ngày đêm', answerMode: 'text', placeholder: 'Chọn/nhập từ...' },
    ],
    explanation: 'Thứ tự điền đúng: (1) môi trường; (2) hô hấp; (3) lá; (4) ngày đêm.',
    points: 6,
    difficulty: 'co-ban',
  },

  // PHẦN I – Câu 4, 5: Đúng ghi Đ, sai ghi S (2 × 8 = 16 pts)
  {
    id: 'kh-kb-p1-q4',
    subjectId: 'khoa-hoc',
    examSetId: 'kh-khao-bai-de-cuong',
    topicId: 'kh-cd-thucvat-dongvat',
    lessonId: 'kh-bai-16',
    kind: 'true-false',
    matrixSection: 'mcq',
    prompt: 'Phần I – Câu 4. Đúng ghi Đ, sai ghi S:',
    statements: [
      {
        id: 'st-a',
        label: 'A',
        text: 'Rễ lấy “thức ăn” từ đất như nước, chất khoáng.',
        isTrue: true,
        explanation: 'Đúng. Rễ cây hút nước và chất khoáng hòa tan từ đất.',
      },
      {
        id: 'st-b',
        label: 'B',
        text: 'Thực vật và động vật đều hấp thụ khí các-bô-níc trong quang hợp.',
        isTrue: false,
        explanation: 'Sai. Chỉ thực vật quang hợp; động vật không quang hợp.',
      },
      {
        id: 'st-c',
        label: 'C',
        text: 'Các động vật khác nhau có nhu cầu về thức ăn khác nhau.',
        isTrue: true,
        explanation: 'Đúng. Nhu cầu thức ăn của các loài động vật không giống nhau.',
      },
      {
        id: 'st-d',
        label: 'D',
        text: 'Động vật cần thức ăn, nước, khí ô-xi để sống và phát triển.',
        isTrue: true,
        explanation: 'Đúng. Thức ăn, nước và khí ô-xi là các yếu tố cần thiết cho sự sống của động vật.',
      },
    ],
    explanation: 'A: Đúng; B: Sai (động vật không quang hợp); C: Đúng; D: Đúng.',
    points: 8,
    difficulty: 'co-ban',
  },
  {
    id: 'kh-kb-p1-q5',
    subjectId: 'khoa-hoc',
    examSetId: 'kh-khao-bai-de-cuong',
    topicId: 'kh-cd-thucvat-dongvat',
    lessonId: 'kh-bai-16',
    kind: 'true-false',
    matrixSection: 'mcq',
    prompt: 'Phần I – Câu 5. Đúng ghi Đ, sai ghi S:',
    statements: [
      {
        id: 'st-a',
        label: 'A',
        text: 'Thực vật và động vật đều hấp thụ khí các-bô-níc trong quang hợp.',
        isTrue: false,
        explanation: 'Sai. Động vật không quang hợp như thực vật.',
      },
      {
        id: 'st-b',
        label: 'B',
        text: 'Động vật và thực vật đều hấp thụ khí ô-xi trong hô hấp.',
        isTrue: true,
        explanation:
          'Đúng. Trong quá trình hô hấp, cả động vật và thực vật đều hấp thụ khí ô-xi và thải khí các-bô-níc.',
      },
      {
        id: 'st-c',
        label: 'C',
        text: 'Thực vật và động vật phải lấy chất dinh dưỡng trong thức ăn.',
        isTrue: false,
        explanation:
          'Sai. Thực vật tự tổng hợp chất dinh dưỡng; chỉ động vật phải lấy chất dinh dưỡng từ thức ăn.',
      },
      {
        id: 'st-d',
        label: 'D',
        text: 'Thực vật có khả năng tự tổng hợp chất dinh dưỡng.',
        isTrue: true,
        explanation: 'Đúng. Thực vật tự tổng hợp chất dinh dưỡng nhờ quá trình quang hợp.',
      },
    ],
    explanation: 'A: Sai; B: Đúng; C: Sai; D: Đúng.',
    points: 8,
    difficulty: 'co-ban',
  },

  // PHẦN I – Câu 7 (3 bảng nối: 8 + 8 + 6 = 22 pts)
  {
    id: 'kh-kb-p1-q7a',
    subjectId: 'khoa-hoc',
    examSetId: 'kh-khao-bai-de-cuong',
    topicId: 'kh-cd-nangluong',
    lessonId: 'kh-bai-12',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt: 'Phần I – Câu 7 (Bảng 1). Nối ý ở cột A với ý ở cột B sao cho phù hợp:',
    matching: {
      leftTitle: 'Cột A',
      rightTitle: 'Cột B',
      dragAndDrop: true,
      leftItems: [
        { id: '1', text: 'Cho thìa kim loại vào cốc nước nóng' },
        { id: '2', text: 'Thả viên đá lạnh vào cốc nước thường' },
        { id: '3', text: 'Gõ vào mặt trống' },
        { id: '4', text: 'Đặt tay vào cổ và hát một câu hát' },
      ],
      rightItems: [
        { id: 'a', text: 'Mặt trống rung động và phát ra âm thanh.' },
        { id: 'b', text: 'Nhiệt độ của thìa tăng lên.' },
        { id: 'c', text: 'Cổ họng rung động khi phát ra âm thanh.' },
        { id: 'd', text: 'Nhiệt độ của nước giảm đi.' },
      ],
    },
    blanks: [
      { id: 'm1', label: '1 –', prefix: 'Cho thìa kim loại vào cốc nước nóng', correctAnswer: 'b', answerMode: 'text', placeholder: 'a–d' },
      { id: 'm2', label: '2 –', prefix: 'Thả viên đá lạnh vào cốc nước thường', correctAnswer: 'd', answerMode: 'text', placeholder: 'a–d' },
      { id: 'm3', label: '3 –', prefix: 'Gõ vào mặt trống', correctAnswer: 'a', answerMode: 'text', placeholder: 'a–d' },
      { id: 'm4', label: '4 –', prefix: 'Đặt tay vào cổ và hát một câu hát', correctAnswer: 'c', answerMode: 'text', placeholder: 'a–d' },
    ],
    explanation: '1 – b; 2 – d; 3 – a; 4 – c.',
    points: 8,
    difficulty: 'van-dung',
  },
  {
    id: 'kh-kb-p1-q7b',
    subjectId: 'khoa-hoc',
    examSetId: 'kh-khao-bai-de-cuong',
    topicId: 'kh-cd-nangluong',
    lessonId: 'kh-bai-12',
    kind: 'essay',
    matrixSection: 'mcq',
    prompt: 'Phần I – Câu 7 (Bảng 2). Nối ý ở cột A với ý ở cột B sao cho phù hợp:',
    matching: {
      leftTitle: 'Cột A',
      rightTitle: 'Cột B',
      dragAndDrop: true,
      leftItems: [
        { id: '1', text: 'Nhiệt độ' },
        { id: '2', text: 'Nhiệt kế' },
        { id: '3', text: 'Nhiệt truyền từ' },
        { id: '4', text: 'Vật nóng hơn' },
      ],
      rightItems: [
        { id: 'a', text: 'là dụng cụ để đo nhiệt độ.' },
        { id: 'b', text: 'vật nóng hơn sang vật lạnh hơn.' },
        { id: 'c', text: 'cho biết mức độ nóng, lạnh của vật.' },
        { id: 'd', text: 'có nhiệt độ cao hơn.' },
      ],
    },
    blanks: [
      { id: 'm1', label: '1 –', prefix: 'Nhiệt độ', correctAnswer: 'c', answerMode: 'text', placeholder: 'a–d' },
      { id: 'm2', label: '2 –', prefix: 'Nhiệt kế', correctAnswer: 'a', answerMode: 'text', placeholder: 'a–d' },
      { id: 'm3', label: '3 –', prefix: 'Nhiệt truyền từ', correctAnswer: 'b', answerMode: 'text', placeholder: 'a–d' },
      { id: 'm4', label: '4 –', prefix: 'Vật nóng hơn', correctAnswer: 'd', answerMode: 'text', placeholder: 'a–d' },
    ],
    explanation: '1 – c; 2 – a; 3 – b; 4 – d.',
    points: 8,
    difficulty: 'van-dung',
  },
  {
    id: 'kh-kb-p1-q7c',
    subjectId: 'khoa-hoc',
    examSetId: 'kh-khao-bai-de-cuong',
    topicId: 'kh-cd-thucvat-dongvat',
    lessonId: 'kh-bai-16',
    kind: 'true-false',
    matrixSection: 'mcq',
    prompt:
      'Phần I – Câu 7 (Bảng 3). Ghép mỗi đặc điểm ở cột B với “Thực vật” hoặc “Động vật” ở cột A cho phù hợp:',
    trueFalseLabels: {
      trueLabel: 'Thực vật',
      falseLabel: 'Động vật',
      trueShort: 'Thực vật',
      falseShort: 'Động vật',
    },
    statements: [
      {
        id: 'st-1',
        label: '1',
        text: 'Cần đủ nước, chất khoáng, không khí, ánh sáng và nhiệt độ để sống và phát triển.',
        isTrue: true,
        explanation: 'Đây là nhu cầu sống của Thực vật.',
      },
      {
        id: 'st-2',
        label: '2',
        text: 'Cần có thức ăn, nước, khí ô-xi, nhiệt độ và ánh sáng thích hợp để sống và phát triển.',
        isTrue: false,
        explanation: 'Đây là nhu cầu sống của Động vật.',
      },
      {
        id: 'st-3',
        label: '3',
        text: 'Trao đổi khí với môi trường để thực hiện quá trình quang hợp và hô hấp.',
        isTrue: true,
        explanation: 'Thực vật trao đổi khí với môi trường để thực hiện cả quang hợp và hô hấp.',
      },
      {
        id: 'st-4',
        label: '4',
        text: 'Lấy thức ăn từ thực vật, động vật khác tổng hợp thành các chất dinh dưỡng để sống và phát triển.',
        isTrue: false,
        explanation: 'Động vật không tự quang hợp mà lấy thức ăn từ thực vật, động vật khác.',
      },
    ],
    explanation:
      'Thực vật: (1) Cần đủ nước, chất khoáng, không khí, ánh sáng và nhiệt độ...; (3) Trao đổi khí với môi trường để thực hiện quá trình quang hợp và hô hấp.\nĐộng vật: (2) Cần có thức ăn, nước, khí ô-xi, nhiệt độ và ánh sáng thích hợp...; (4) Lấy thức ăn từ thực vật, động vật khác...',
    points: 6,
    difficulty: 'van-dung',
  },

  // PHẦN II – 11 câu tự luận (11 × 4 = 44 pts) · Đáp án chuẩn theo Đề cương chính thức
  {
    id: 'kh-kb-p2-q1',
    subjectId: 'khoa-hoc',
    examSetId: 'kh-khao-bai-de-cuong',
    topicId: 'kh-cd-chat',
    lessonId: 'kh-bai-1',
    kind: 'essay',
    matrixSection: 'essay',
    prompt: 'Phần II – Câu 1. Hãy nêu các tính chất của nước.',
    explanation:
      '• Nước có tính chất không màu, không mùi, không vị, không có hình dạng nhất định.\n• Nước chảy từ cao xuống thấp, chảy lan ra khắp mọi phía.\n• Nước thấm qua một số vật và hoà tan một số chất.',
    points: 4,
    difficulty: 'co-ban',
  },
  {
    id: 'kh-kb-p2-q2',
    subjectId: 'khoa-hoc',
    examSetId: 'kh-khao-bai-de-cuong',
    topicId: 'kh-cd-nangluong',
    lessonId: 'kh-bai-10',
    kind: 'essay',
    matrixSection: 'essay',
    prompt:
      'Phần II – Câu 2. Hãy trình bày tác hại của tiếng ồn và một số biện pháp chống ô nhiễm tiếng ồn.',
    explanation:
      '• Tác hại của tiếng ồn: gây mất ngủ, đau đầu, chóng mặt, tổn thương tai,...\n• Một số biện pháp chống ô nhiễm tiếng ồn: không gây tiếng ồn nơi công cộng, sử dụng các vật ngăn cách làm giảm tiếng ồn truyền đến tai,...',
    points: 4,
    difficulty: 'co-ban',
  },
  {
    id: 'kh-kb-p2-q3',
    subjectId: 'khoa-hoc',
    examSetId: 'kh-khao-bai-de-cuong',
    topicId: 'kh-cd-nangluong',
    lessonId: 'kh-bai-10',
    kind: 'essay',
    matrixSection: 'essay',
    prompt: 'Phần II – Câu 3. Hãy trình bày một số biện pháp chống ô nhiễm tiếng ồn.',
    explanation:
      '• Đi nhẹ, nói khẽ, không gây tiếng ồn ở nơi công cộng.\n• Mở ti vi, loa đài với âm lượng vừa đủ nghe.\n• Sử dụng cửa kính, thảm lót sàn dày, trần thạch cao,… để ngăn cản âm thanh…',
    points: 4,
    difficulty: 'co-ban',
  },
  {
    id: 'kh-kb-p2-q4',
    subjectId: 'khoa-hoc',
    examSetId: 'kh-khao-bai-de-cuong',
    topicId: 'kh-cd-nangluong',
    lessonId: 'kh-bai-13',
    kind: 'essay',
    matrixSection: 'essay',
    prompt:
      'Phần II – Câu 4. Vì sao khi cầm vào nồi đang nấu trên bếp, người lớn thường dùng tay cầm bằng nhựa hoặc quấn khăn vải để nhấc nồi ra khỏi bếp?',
    explanation:
      '• Vì nhựa và vải là những vật dẫn nhiệt kém (cách nhiệt tốt), giúp ngăn nhiệt độ cao từ nồi truyền sang tay gây bỏng.',
    points: 4,
    difficulty: 'van-dung',
  },
  {
    id: 'kh-kb-p2-q5',
    subjectId: 'khoa-hoc',
    examSetId: 'kh-khao-bai-de-cuong',
    topicId: 'kh-cd-chat',
    lessonId: 'kh-bai-4',
    kind: 'essay',
    matrixSection: 'essay',
    prompt: 'Phần II – Câu 5. Hãy nêu một số tính chất của không khí.',
    explanation:
      '• Không khí trong suốt, không màu, không mùi, không vị, không có hình dạng nhất định.\n• Không khí có thể bị nén lại hoặc dãn ra.',
    points: 4,
    difficulty: 'co-ban',
  },
  {
    id: 'kh-kb-p2-q6',
    subjectId: 'khoa-hoc',
    examSetId: 'kh-khao-bai-de-cuong',
    topicId: 'kh-cd-nangluong',
    lessonId: 'kh-bai-10',
    kind: 'essay',
    matrixSection: 'essay',
    prompt: 'Phần II – Câu 6. Trình bày ích lợi của âm thanh trong cuộc sống.',
    explanation:
      '• Âm thanh rất cần thiết trong cuộc sống của con người.\n• Âm thanh giúp chúng ta giao tiếp, học tập, nhận biết tín hiệu cảnh báo nguy hiểm, thư giãn và thưởng thức âm nhạc.',
    points: 4,
    difficulty: 'co-ban',
  },
  {
    id: 'kh-kb-p2-q7',
    subjectId: 'khoa-hoc',
    examSetId: 'kh-khao-bai-de-cuong',
    topicId: 'kh-cd-chat',
    lessonId: 'kh-bai-1',
    kind: 'essay',
    matrixSection: 'essay',
    prompt: 'Phần II – Câu 7. Vì sao mái nhà được làm dốc?',
    explanation:
      '• Vì mái nhà được làm dốc để nước mưa chảy nhanh, không bị đọng nước, giúp mái bền và nhà luôn khô ráo.',
    points: 4,
    difficulty: 'van-dung',
  },
  {
    id: 'kh-kb-p2-q8',
    subjectId: 'khoa-hoc',
    examSetId: 'kh-khao-bai-de-cuong',
    topicId: 'kh-cd-nangluong',
    lessonId: 'kh-bai-12',
    kind: 'essay',
    matrixSection: 'essay',
    prompt:
      'Phần II – Câu 8. Vì sao mỗi khi bị sốt, mẹ của em thường lấy khăn mát đắp lên trán và sau ít phút khăn đó ấm lên?',
    explanation:
      '• Vì nhiệt đã truyền từ trán của em sang khăn đắp trên trán, làm khăn ấm lên.',
    points: 4,
    difficulty: 'van-dung',
  },
  {
    id: 'kh-kb-p2-q9',
    subjectId: 'khoa-hoc',
    examSetId: 'kh-khao-bai-de-cuong',
    topicId: 'kh-cd-chat',
    lessonId: 'kh-bai-1',
    kind: 'essay',
    matrixSection: 'essay',
    prompt:
      'Phần II – Câu 9. Em hãy cho biết tính chất nào của nước được ứng dụng để làm ruộng bậc thang? Giải thích.',
    explanation:
      '• Vì nước có tính chất chảy từ cao xuống thấp và lan ra khắp mọi phía.\n• Nhờ tính chất này, các bậc ruộng sẽ giữ được nước, hạn chế xói mòn đất, thuận lợi trồng lúa nước và cây công nghiệp.',
    points: 4,
    difficulty: 'van-dung',
  },
  {
    id: 'kh-kb-p2-q10',
    subjectId: 'khoa-hoc',
    examSetId: 'kh-khao-bai-de-cuong',
    topicId: 'kh-cd-chat',
    lessonId: 'kh-bai-5',
    kind: 'essay',
    matrixSection: 'essay',
    prompt: 'Phần II – Câu 10. Em hãy nêu biện pháp phòng tránh bão phù hợp:',
    explanation:
      '• Dùng bao tải chứa đất, cát để gia cố bờ sông, bờ kè nhằm chống sạt lở khi có sóng lớn vào mùa mưa bão.',
    points: 4,
    difficulty: 'van-dung',
  },
  {
    id: 'kh-kb-p2-q11',
    subjectId: 'khoa-hoc',
    examSetId: 'kh-khao-bai-de-cuong',
    topicId: 'kh-cd-nangluong',
    lessonId: 'kh-bai-13',
    kind: 'essay',
    matrixSection: 'essay',
    prompt:
      'Phần II – Câu 11. Để giữ hộp cơm ấm trong lúc mang đi, Hoa có hai vật liệu: một lớp vải dày và một tấm nhôm mỏng. Nếu chỉ được chọn một vật liệu để bọc quanh hộp, em chọn vật liệu nào? Giải thích.',
    explanation:
      '• Em chọn lớp vải dày.\n• Vì vải dẫn nhiệt kém hơn nhôm nên hạn chế nhiệt từ hộp cơm truyền ra, giúp cơm lâu nguội.',
    points: 4,
    difficulty: 'nang-cao',
  },
];

export const KHOA_HOC_KHAO_BAI_QUESTIONS: Question[] = attachKhaoBaiGuide(
  RAW_KHOA_HOC_KHAO_BAI_QUESTIONS,
  'Khoa học'
);
