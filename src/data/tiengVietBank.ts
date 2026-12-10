import type { ExamSet, Question, TextbookLesson, TopicItem } from '../types';

export const TIENG_VIET_TOPICS: TopicItem[] = [
  {
    id: 'tv-cd-doc-hieu',
    subjectId: 'tieng-viet',
    title: 'Đọc hiểu văn bản truyện & Cảm thụ',
    description:
      'Đọc thầm truyện cổ Việt Nam, truyện cổ An-đéc-xen, truyện thiếu nhi; nắm chi tiết, đặc điểm nhân vật, bài học ý nghĩa và vận dụng ứng xử.',
  },
  {
    id: 'tv-cd-kien-thuc-tv',
    subjectId: 'tieng-viet',
    title: 'Kiến thức Tiếng Việt (Từ loại, Dấu câu, Nhân hoá)',
    description:
      'Nhận biết và đặt câu với Danh từ, Động từ, Tính từ; công dụng dấu gạch ngang và viết câu có biện pháp nhân hoá.',
  },
  {
    id: 'tv-cd-tap-lam-van',
    subjectId: 'tieng-viet',
    title: 'Kiểm tra Viết (Viết bài văn miêu tả con vật)',
    description:
      'Lập dàn ý và viết bài văn miêu tả con vật em yêu thích (mở bài, tả bao quát, ngoại hình, hoạt động, thói quen và tình cảm với con vật) theo Rubric 10 điểm.',
  },
  {
    id: 'tv-cd-doc-thanh-tieng',
    subjectId: 'tieng-viet',
    title: 'Luyện đọc thành tiếng & Trả lời câu hỏi',
    description:
      'Luyện đọc đoạn văn 80–90 tiếng (tốc độ 80–90 tiếng/phút, ngắt nghỉ đúng ngữ điệu) kèm câu hỏi kiểm tra hiểu nội dung.',
  },
];

export const TIENG_VIET_LESSONS: TextbookLesson[] = [
  {
    id: 'tv-bai-doc-thanh-tieng',
    subjectId: 'tieng-viet',
    chapter: 'Phần A-I: Đọc thành tiếng (2 điểm)',
    lessonCode: 'Đọc diễn cảm',
    title: 'Phiếu đọc minh hoạ 80–90 tiếng: Rừng tràm, Dế Mèn, Vườn nhà',
  },
  {
    id: 'tv-bai-doc-hieu-truyen',
    subjectId: 'tieng-viet',
    chapter: 'Phần A-II: Kiểm tra Đọc hiểu (5 điểm)',
    lessonCode: 'Đọc hiểu',
    title: 'Đọc thầm văn bản truyện, trả lời trắc nghiệm và câu hỏi vận dụng',
  },
  {
    id: 'tv-bai-tu-loai',
    subjectId: 'tieng-viet',
    chapter: 'Phần A-II: Kiến thức Tiếng Việt (3 điểm)',
    lessonCode: 'LTVC 1',
    title: 'Danh từ, Động từ, Tính từ và đặt câu theo chủ đề',
  },
  {
    id: 'tv-bai-nhan-hoa-dau-cau',
    subjectId: 'tieng-viet',
    chapter: 'Phần A-II: Kiến thức Tiếng Việt (3 điểm)',
    lessonCode: 'LTVC 2',
    title: 'Công dụng dấu gạch ngang và Biện pháp nhân hoá',
  },
  {
    id: 'tv-bai-kiem-tra-viet',
    subjectId: 'tieng-viet',
    chapter: 'Phần B: Kiểm tra Viết (10 điểm)',
    lessonCode: 'Viết văn',
    title: 'Viết bài văn miêu tả con vật',
  },
];

export const TIENG_VIET_EXAM_SETS: ExamSet[] = [
  {
    id: 'tv-de-101',
    subjectId: 'tieng-viet',
    title: 'Tiếng Việt 4 – Đề số 01',
    subtitle: 'Đọc hiểu “Ông tổ nghề thêu” · LTVC · Tả con vật nuôi',
    durationMinutes: 40,
    level: 'Đề số 01',
  },
  {
    id: 'tv-de-102',
    subjectId: 'tieng-viet',
    title: 'Tiếng Việt 4 – Đề số 02',
    subtitle: 'Đọc hiểu “Vịt con xấu xí” · LTVC · Tả con vật yêu thích',
    durationMinutes: 40,
    level: 'Đề số 02',
  },
  {
    id: 'tv-de-103',
    subjectId: 'tieng-viet',
    title: 'Tiếng Việt 4 – Đề số 03',
    subtitle: 'Đọc hiểu “Bức tranh của em gái tôi” · LTVC · Tả con vật',
    durationMinutes: 40,
    level: 'Đề số 03',
  },
  {
    id: 'tv-de-104',
    subjectId: 'tieng-viet',
    title: 'Tiếng Việt 4 – Đề số 04',
    subtitle: 'Đọc hiểu “Ba điều ước” · LTVC · Tả con vật nuôi',
    durationMinutes: 40,
    level: 'Đề số 04',
  },
  {
    id: 'tv-de-105',
    subjectId: 'tieng-viet',
    title: 'Tiếng Việt 4 – Đề số 05',
    subtitle: 'Đọc hiểu “Khối đá bị bỏ quên” · LTVC · Tả con vật',
    durationMinutes: 40,
    level: 'Đề số 05',
  },
  {
    id: 'tv-de-106',
    subjectId: 'tieng-viet',
    title: 'Tiếng Việt 4 – Đề số 06',
    subtitle: 'Đọc hiểu “Tấm thiệp hoa lá” · LTVC · Tả con vật yêu thích',
    durationMinutes: 40,
    level: 'Đề số 06',
  },
  {
    id: 'tv-doc-thanh-tieng',
    subjectId: 'tieng-viet',
    title: 'Phiếu luyện Đọc thành tiếng',
    subtitle: '3 phiếu đọc diễn cảm (80–90 tiếng): Rừng tràm, Dế Mèn, Vườn nhà',
    durationMinutes: 15,
    level: 'Đọc thành tiếng',
  },
];

const PASSAGE_101 = `ÔNG TỔ NGHỀ THÊU

Ngày xưa, ở làng Quất Động có một cậu bé tên là Trần Quốc Khái rất ham học. Cậu học cả khi đi đốn củi, lúc kéo vó tôm. Nhà nghèo không có đèn, tối đến, cậu bắt đom đóm bỏ vào vỏ trứng, lấy ánh sáng đọc sách. Lớn lên, Trần Quốc Khái đỗ tiến sĩ, làm quan to trong triều.

Một lần, ông được cử đi sứ sang Trung Quốc. Vua Trung Quốc muốn thử tài sứ thần nước Việt nên cho dựng một cái lầu thật cao, mời ông lên chơi rồi sai người cất thang đi. Trên lầu chỉ có:
– Hai pho tượng Phật;
– Hai cái lọng;
– Một bức trướng thêu và một vò nước.

Ở trên lầu mấy ngày, bụng đói mà không có gì ăn, ông vẫn bình tĩnh. Bên dưới, vua Trung Quốc vẫn tưởng sứ thần nước Việt sẽ phải xin chịu thua. Ông bẻ thử một cánh tay tượng Phật nếm thì thấy ngọt, mới biết tượng được nặn bằng bột chè lam. Từ đó, ông ăn dần pho tượng mà sống.

Những ngày ấy, ông chăm chú xem kĩ cái lọng, bức trướng thêu rồi nhớ hết cách làm lọng, cách thêu. Một hôm, thấy những con dơi xoè cánh chao đi chao lại như chiếc lá, ông liền ôm lọng nhảy xuống. Chiếc lọng như cánh dơi đưa ông xuống đất bình an. Vua Trung Quốc rất khâm phục, sai người đưa ông về nước.

Về quê, Trần Quốc Khái truyền dạy cho dân nghề thêu và nghề làm lọng. Nghề thêu từ đó lan ra khắp nơi. Nhân dân lập đền thờ, tôn ông là ông tổ nghề thêu. Đến nay, làng Quất Động vẫn nổi tiếng khắp nơi với nghề thêu truyền thống.
(Theo truyện cổ Việt Nam)`;

const PASSAGE_102 = `VỊT CON XẤU XÍ

Ngày xửa ngày xưa, trong một khu nông trại yên bình, một con vịt mẹ đang chăm sóc những quả trứng của mình. Khi trứng nở, tất cả các chú vịt con đều dễ thương, tròn trịa và được mọi người yêu mến. Nhưng có một chú vịt con sinh ra to lớn, xám xịt và khác thường. Các anh chị em vịt và những con vật khác trong trang trại đều chê bai, trêu chọc, khiến chú cảm thấy buồn bã và cô đơn. Ngay cả vịt mẹ cũng phiền lòng, thốt lên: “Giá như con không phải là con của ta!”

Đau lòng và tổn thương, vịt con bỏ đi lang thang khắp nơi. Khi mùa thu đến, chú nhìn thấy một đàn thiên nga trắng muốt, kiêu hãnh bay về phương Nam tránh rét. Nhìn theo với đôi mắt tràn đầy khao khát, chú thầm nghĩ: “Ôi, giá như mình cũng được xinh đẹp và duyên dáng như chúng!”

Mùa đông khắc nghiệt tràn về. Vịt con phải một mình chống chọi với cái đói và giá lạnh. Có lúc, chú gần như chết cóng trên mặt hồ đóng băng, may mắn được một bác nông dân cứu mang về nhà. Nhưng quá sợ hãi, chú lại bỏ chạy, trải qua một mùa đông đầy gian khổ và cô đơn.

Cuối cùng, mùa xuân ấm áp trở lại. Khi vỗ cánh bay, chú ngạc nhiên nhận ra mình mạnh mẽ hơn bao giờ hết. Chú bay đến một hồ nước trong xanh, nơi đàn thiên nga đang bơi lội, và vẫn còn mặc cảm cúi đầu chờ bị chế nhạo. Nhưng khi nhìn xuống mặt nước, chú sửng sốt: chính mình đã biến thành một con thiên nga xinh đẹp. Vịt con xấu xí cuối cùng đã tìm thấy hạnh phúc.
(Theo truyện cổ An-đéc-xen)`;

const PASSAGE_103 = `BỨC TRANH CỦA EM GÁI TÔI

Em gái tôi tên là Kiều Phương, nhưng tôi quen gọi nó là Mèo bởi vì mặt nó luôn bị chính nó bôi bẩn. Nó vui vẻ chấp nhận cái tên tôi tặng cho và hơn thế, còn dùng để xưng hô với bạn bè. Mèo rất hay lục lọi các đồ vật với một sự thích thú đến khó chịu.

Một hôm, tôi bắt gặp nó nhào một thứ bột gì đó đen sì, trông rất sợ, thỉnh thoảng lại bôi bôi ra cổ tay. Trời ạ, thì ra nó chế thuốc vẽ. Thảo nào các đít xoong chảo bị nó cạo trắng cả. Nó lôi trong túi ra ba bốn lọ nhỏ, cái màu đỏ, cái màu vàng, cái màu xanh lục,… đều do nó tự chế. Xong, nó vui vẻ chạy đi làm những việc bố mẹ tôi phân công, vừa làm vừa hát, có vẻ vui lắm.

Hôm đó, chú Tiến Lê, một hoạ sĩ, bạn thân của bố tôi, đưa theo bé Quỳnh đến chơi. Mèo đưa toàn bộ những bức tranh nó vẽ giấu ra cho bé Quỳnh xem. Lát sau, từ ngoài vườn trở vào, mặt chú Tiến Lê rạng rỡ lắm:
– Anh chị có phúc lớn rồi. Anh có biết con gái anh là một thiên tài hội hoạ không?

Chú trải sáu bức tranh do Mèo vẽ ra trước mặt bố tôi. Đến lượt bố tôi ngây người ra như không tin vào mắt mình. Dường như mọi thứ có trong ngôi nhà của chúng tôi đều được nó đưa vào tranh. Mặc dù nó vẽ bằng những nét to tướng, nhưng ngay cả cái bát múc cám lợn, sứt một miếng cũng trở nên ngộ nghĩnh. Con mèo vằn vào tranh, to hơn cả con hổ nhưng nét mặt lại vô cùng dễ mến.
(Theo Tạ Duy Anh – đoạn trích)`;

const PASSAGE_104 = `BA ĐIỀU ƯỚC

Ngày xưa, có một chàng thợ rèn tên là Rít. Ngày ngày, chàng đứng bên lò rèn đỏ rực, quai búa leng keng. Một hôm, chàng gặp một bà tiên. Bà tiên tặng chàng ba điều ước, rồi biến mất.

Đêm ấy, Rít nghĩ: “Làm thợ rèn vất vả quá. Mình sẽ ước làm vua.” Lập tức, chàng trở thành vua, ngồi trong cung điện lộng lẫy. Các quan đứng hầu hai bên, cơm bưng nước rót tận nơi. Nhưng chỉ ít ngày sau, Rít thấy chán. Chàng muốn rèn thử một con dao nhưng các quan vội ngăn lại, bảo rằng vua không được làm việc ấy. Suốt ngày chàng ăn không ngồi rồi, chẳng làm được việc gì có ích.

Chàng bèn ước có thật nhiều vàng. Lập tức, trước mặt chàng hiện ra mấy hòm vàng sáng chói. Rít sung sướng lắm. Nhưng từ hôm ấy, đêm nào chàng cũng thao thức, lo kẻ trộm đến lấy mất vàng. Chàng cứ phải canh chừng, chẳng ngủ yên được giấc nào. Vàng nhiều mà chẳng mang lại cho chàng chút niềm vui nào.

Một buổi chiều, ngồi nhìn ra cánh đồng, Rít nhớ đến lò rèn nhỏ ở làng, nhớ tiếng búa leng keng, nhớ những người hàng xóm. Chàng liền ước điều thứ ba:
– Tôi muốn được trở lại làm thợ rèn ở làng!

Thế là Rít lại đứng bên lò rèn quen thuộc. Bà con trong làng mang dao, cuốc, lưỡi cày đến nhờ chàng rèn giúp. Mỗi lần nhận được chiếc cuốc mới sắc ngọt, ai cũng tươi cười cảm ơn chàng. Rít thấy lòng vui phơi phới.

Chàng hiểu ra rằng niềm vui thật sự là được làm việc và có ích cho mọi người.
(Theo truyện cổ tích)`;

const PASSAGE_105 = `KHỐI ĐÁ BỊ BỎ QUÊN

Ngày xưa, ở nước Ý có một nhà điêu khắc tên là Mi-ken-lăng-giơ. Ở thành phố nơi ông sống, có một khối đá cẩm thạch rất lớn bị bỏ quên trong sân suốt mấy chục năm. Người thợ trước đã đẽo hỏng một bên, lại để mưa nắng phủ đầy rêu bụi. Ai đi qua cũng lắc đầu:
– Khối đá hỏng rồi, chẳng làm được gì đâu!

Riêng Mi-ken-lăng-giơ thì đứng ngắm khối đá rất lâu. Ông đi vòng quanh, xem xét từng góc cạnh rồi xin được tạc tượng từ khối đá ấy. Nhiều người cười, cho rằng ông chỉ phí công.

Từ hôm ấy, sáng nào ông cũng dậy thật sớm, cầm búa và đục ngồi bên khối đá. Ông đẽo từng nhát nhỏ, đo đi đo lại, có hôm làm việc tới khuya bên ngọn đèn dầu. Bàn tay ông chai sạn, bụi đá bám trắng mái tóc, nhưng ông chẳng hề nản lòng. Có những ngày, ông chỉ ngồi nhìn khối đá, rồi lấy than vẽ đi vẽ lại hình một chàng trai lên giấy. Ông muốn mỗi nhát đục đều thật chính xác, vì chỉ lỡ tay một lần là khối đá sẽ hỏng hẳn.

Ba năm trôi qua, khối đá xấu xí ngày nào đã trở thành bức tượng một chàng trai trẻ đứng hiên ngang, đẹp như đang sống. Người dân cả thành phố kéo đến xem, ai cũng trầm trồ thán phục. Những người từng chê cười ông nay chẳng ai nói được lời nào. Một người hỏi ông:
– Làm sao ông biết trong khối đá hỏng ấy lại có một bức tượng đẹp như thế?

Mi-ken-lăng-giơ mỉm cười:
– Ngay từ lần đầu nhìn thấy, tôi đã thấy chàng trai ấy ở trong khối đá. Tôi chỉ việc đẽo bỏ những phần thừa để chàng bước ra mà thôi.
(Theo Quà tặng cuộc sống)`;

const PASSAGE_106 = `TẤM THIỆP HOA LÁ

Chỉ còn ba ngày nữa là đến ngày Nhà giáo Việt Nam. Các bạn trong lớp háo hức chuẩn bị quà tặng cô Hạnh: bạn mua hoa hồng, bạn mua khung ảnh thật đẹp. Hà cũng muốn tặng cô một món quà, nhưng em không có nhiều tiền. Cả buổi chiều, em cứ băn khoăn không biết nên tặng cô món quà gì.

Tối hôm ấy, Hà ngồi bên cửa sổ, nhìn ra mảnh vườn nhỏ của bà. Những khóm cúc vàng đang nở rộ dưới ánh trăng. Em chợt nghĩ: “Mình sẽ tự làm một tấm thiệp bằng hoa lá tặng cô!”

Sáng sớm hôm sau, Hà ra vườn nhặt những cánh cúc vàng, mấy chiếc lá bàng đỏ và vài nhánh cỏ may. Em ép chúng vào giữa những trang sách cũ. Hai ngày sau, hoa lá đã khô, phẳng phiu mà vẫn giữ nguyên màu sắc. Hà gấp đôi một tấm bìa trắng, cẩn thận dán từng cánh hoa, từng chiếc lá thành hình một bó hoa nhỏ. Bên trong, em nắn nót viết lời chúc cô luôn mạnh khoẻ, vui tươi.

Sáng ngày 20 tháng 11, Hà rụt rè đặt tấm thiệp lên bàn cô, giữa những bó hoa rực rỡ. Em lo cô sẽ chẳng để ý đến món quà nhỏ bé ấy.

Cuối buổi học, cô Hạnh cầm tấm thiệp lên, ngắm thật lâu. Cô nói với cả lớp:
– Tấm thiệp này do chính tay bạn Hà làm. Món quà không đắt tiền nhưng chứa đựng cả tấm lòng của em ấy. Cô rất cảm động!

Cả lớp vỗ tay rào rào. Hà đỏ bừng mặt, lòng vui như mở hội. Tấm thiệp hoa lá được cô kẹp cẩn thận vào cuốn sổ nhỏ luôn mang theo bên mình.
(Theo Phạm Thu Trang)`;

const WRITING_RUBRIC_SUMMARY =
  'Rubric chấm Viết bài văn miêu tả con vật (10 điểm):\n• Mở bài: Giới thiệu con vật, hoàn cảnh quan sát (1,0 điểm).\n• Thân bài (ngoại hình): Tả bao quát, hình dáng và các đặc điểm nổi bật (3,0 điểm).\n• Thân bài (hoạt động): Tả hoạt động, thói quen hoặc đặc điểm sinh động (2,0 điểm).\n• Kết bài: Tình cảm, suy nghĩ đối với con vật (1,0 điểm).\n• Bố cục, trình tự, liên kết ý rõ ràng (1,0 điểm).\n• Dùng từ, đặt câu, chính tả, dấu câu phù hợp (1,5 điểm).\n• Có hình ảnh gợi tả hoặc chi tiết quan sát riêng phù hợp (0,5 điểm).';

export const TIENG_VIET_QUESTIONS: Question[] = [
  // ==================== MÃ ĐỀ 101: ÔNG TỔ NGHỀ THÊU ====================
  {
    id: 'tv-d101-q1',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-101',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'mcq',
    passage: PASSAGE_101,
    prompt: 'Câu 1. Khi còn nhỏ, Trần Quốc Khái lấy ánh sáng ở đâu để đọc sách vào buổi tối?',
    options: [
      { id: 'opt-1', text: 'Từ đèn dầu.' },
      { id: 'opt-2', text: 'Từ những con đom đóm.' },
      { id: 'opt-3', text: 'Từ bếp lửa.' },
      { id: 'opt-4', text: 'Từ ánh trăng.' },
    ],
    correctOptionId: 'opt-2',
    explanation: 'Đoạn đầu nêu rõ: “Nhà nghèo không có đèn, tối đến, cậu bắt đom đóm bỏ vào vỏ trứng, lấy ánh sáng đọc sách.”',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d101-q2',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-101',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'mcq',
    passage: PASSAGE_101,
    prompt: 'Câu 2. Vua Trung Quốc cho dựng lầu cao rồi cất thang đi nhằm mục đích gì?',
    options: [
      { id: 'opt-1', text: 'Mời ông ngắm cảnh.' },
      { id: 'opt-2', text: 'Giữ ông lại làm quan.' },
      { id: 'opt-3', text: 'Dạy ông nghề thêu.' },
      { id: 'opt-4', text: 'Thử tài sứ thần nước Việt.' },
    ],
    correctOptionId: 'opt-4',
    explanation: 'Đoạn thứ hai nêu trực tiếp: “Vua Trung Quốc muốn thử tài sứ thần nước Việt nên cho dựng một cái lầu thật cao...”',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d101-q3',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-101',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'mcq',
    passage: PASSAGE_101,
    prompt: 'Câu 3. Hành động chăm chú xem cái lọng và bức trướng thêu cho thấy Trần Quốc Khái có đặc điểm gì?',
    options: [
      { id: 'opt-1', text: 'Ham học hỏi.' },
      { id: 'opt-2', text: 'Hay nóng giận.' },
      { id: 'opt-3', text: 'Thiếu kiên nhẫn.' },
      { id: 'opt-4', text: 'Thích khoe khoang.' },
    ],
    correctOptionId: 'opt-1',
    explanation: 'Hành động quan sát tỉ mỉ và ghi nhớ cách làm lọng, cách thêu thể hiện tinh thần ham học hỏi của Trần Quốc Khái.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d101-q4',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-101',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'mcq',
    passage: PASSAGE_101,
    prompt: 'Câu 4. Sự việc nào xảy ra ngay sau khi Trần Quốc Khái ôm lọng nhảy xuống đất bình an?',
    options: [
      { id: 'opt-1', text: 'Ông bắt đom đóm đọc sách.' },
      { id: 'opt-2', text: 'Ông được mời lên lầu cao.' },
      { id: 'opt-3', text: 'Vua Trung Quốc khâm phục, sai người đưa ông về nước.' },
      { id: 'opt-4', text: 'Ông bẻ tượng Phật để ăn.' },
    ],
    correctOptionId: 'opt-3',
    explanation: 'Ngay sau khi chiếc lọng đưa ông xuống đất bình an, “Vua Trung Quốc rất khâm phục, sai người đưa ông về nước.”',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d101-q5',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-101',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'essay',
    passage: PASSAGE_101,
    prompt: 'Câu 5. Khi về quê, Trần Quốc Khái đã truyền dạy cho dân những nghề gì?',
    explanation: 'Ông truyền dạy cho dân nghề thêu và nghề làm lọng (mỗi nghề đúng 0,5 điểm).',
    essayGuideReference: {
      step1Analysis: 'Đề bài yêu cầu tìm chi tiết trực tiếp ở đoạn cuối văn bản về những nghề Trần Quốc Khái truyền dạy cho nhân dân.',
      step2Method: 'Đọc lại câu mở đầu đoạn cuối: “Về quê, Trần Quốc Khái truyền dạy cho dân nghề thêu và nghề làm lọng.”',
      step3FinalAnswer: 'Khi về quê, Trần Quốc Khái đã truyền dạy cho dân hai nghề là **nghề thêu** (0,5 điểm) và **nghề làm lọng** (0,5 điểm).',
    },
    points: 10,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d101-q6',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-101',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'essay',
    passage: PASSAGE_101,
    prompt: 'Câu 6. Từ việc Trần Quốc Khái truyền nghề cho dân, em nhận ra việc chia sẻ kiến thức, kĩ năng có ích gì đối với mọi người? Giải thích ngắn gọn.',
    explanation:
      '• Nêu được một ích lợi phù hợp: chia sẻ giúp người khác biết thêm cách làm việc, học được nghề có ích (0,5 điểm).\n• Giải thích gắn với việc truyền nghề hoặc lợi ích cộng đồng: giúp mọi người cải thiện cuộc sống và cùng tiến bộ (0,5 điểm).',
    essayGuideReference: {
      step1Analysis: 'Câu hỏi gồm 2 vế: nêu được ích lợi của việc chia sẻ kiến thức/kĩ năng (0,5 điểm) và giải thích ngắn gọn gắn với lợi ích cộng đồng (0,5 điểm).',
      step2Method: 'Liên hệ việc nghề thêu lan rộng khắp nơi giúp nhiều người có nghề mưu sinh, từ đó rút ra bài học cho cộng đồng.',
      step3FinalAnswer:
        '• Nêu được một ích lợi phù hợp: chia sẻ giúp người khác biết thêm cách làm việc, có thể học được một nghề có ích (0,5 điểm).\n• Giải thích gắn với việc truyền nghề hoặc lợi ích cộng đồng: giúp mọi người cải thiện cuộc sống và cùng nhau tiến bộ (0,5 điểm).',
    },
    points: 10,
    difficulty: 'van-dung',
  },
  {
    id: 'tv-d101-q7',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-101',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'essay',
    passage: PASSAGE_101,
    prompt: 'Câu 7. Nếu gặp một bài tập khó mà chưa biết cách làm, em sẽ ứng xử thế nào để học theo Trần Quốc Khái? Vì sao?',
    explanation:
      '• Nêu cách ứng xử cụ thể, phù hợp: bình tĩnh đọc lại đề, thử cách làm khác hoặc hỏi thầy cô khi cần (0,5 điểm).\n• Lí giải hợp lí: vì kiên trì học hỏi giúp em hiểu bài sâu hơn và vượt qua khó khăn (0,5 điểm).',
    essayGuideReference: {
      step1Analysis: 'Cần nêu rõ 2 ý: cách ứng xử cụ thể phù hợp (0,5 điểm) và lí giải vì sao (0,5 điểm).',
      step2Method: 'Học tinh thần bình tĩnh, chịu khó quan sát, kiên trì tìm cách giải quyết như Trần Quốc Khái khi ở trên lầu cao.',
      step3FinalAnswer:
        '• Nêu cách ứng xử cụ thể, phù hợp: em sẽ bình tĩnh đọc lại đề, thử cách làm khác hoặc hỏi thầy cô khi cần (0,5 điểm).\n• Lí giải hợp lí: vì sự bình tĩnh và kiên trì học hỏi giúp em vượt qua khó khăn (0,5 điểm).',
    },
    points: 10,
    difficulty: 'nang-cao',
  },
  {
    id: 'tv-d101-q8',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-101',
    topicId: 'tv-cd-kien-thuc-tv',
    lessonId: 'tv-bai-tu-loai',
    kind: 'mcq',
    prompt: 'Câu 8. Trong các từ sau, từ nào là **động từ**?',
    options: [
      { id: 'opt-1', text: 'Cái lọng.' },
      { id: 'opt-2', text: 'Bức trướng.' },
      { id: 'opt-3', text: 'Quan sát.' },
      { id: 'opt-4', text: 'Cao.' },
    ],
    correctOptionId: 'opt-3',
    explanation: '“Quan sát” chỉ hoạt động nên là động từ; “cái lọng”, “bức trướng” là danh ngữ; “cao” là tính từ.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d101-q9',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-101',
    topicId: 'tv-cd-kien-thuc-tv',
    lessonId: 'tv-bai-nhan-hoa-dau-cau',
    kind: 'mcq',
    passage: PASSAGE_101,
    prompt: 'Câu 9. Các dấu gạch ngang ở đầu dòng trong phần liệt kê đồ vật trên lầu có công dụng gì?',
    options: [
      { id: 'opt-1', text: 'Nối các từ trong một liên danh.' },
      { id: 'opt-2', text: 'Đánh dấu các ý liệt kê.' },
      { id: 'opt-3', text: 'Đánh dấu phần chú thích.' },
      { id: 'opt-4', text: 'Đánh dấu lời nói trực tiếp.' },
    ],
    correctOptionId: 'opt-2',
    explanation: 'Các dấu gạch ngang đứng đầu từng dòng (– Hai pho tượng Phật; – Hai cái lọng; – Một bức trướng thêu...) dùng để đánh dấu các ý liệt kê.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d101-q10',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-101',
    topicId: 'tv-cd-kien-thuc-tv',
    lessonId: 'tv-bai-nhan-hoa-dau-cau',
    kind: 'essay',
    prompt: 'Câu 10.\na) Đặt một câu với động từ “học hỏi” nói về hoạt động học tập của em.\nb) Viết một câu có sử dụng biện pháp nhân hoá để tả một đồ vật trong lớp học.',
    explanation:
      'a) Gợi ý: Em học hỏi cách làm bài hay từ các bạn. Dùng đúng từ, đúng nghĩa (0,5 điểm); câu đủ ý, đúng ngữ pháp, phù hợp yêu cầu (0,5 điểm).\nb) Gợi ý: Bác bảng đen chăm chú lắng nghe chúng em đọc bài. Có nhân hoá phù hợp (0,5 điểm); câu rõ nghĩa, đúng ngữ pháp, tả đúng đối tượng (0,5 điểm).',
    essayGuideReference: {
      step1Analysis: 'Gồm 2 yêu cầu (mỗi câu 1 điểm): (a) dùng đúng động từ “học hỏi” trong ngữ cảnh học tập; (b) tả đồ vật lớp học có dùng biện pháp nhân hoá (gọi bằng từ gọi người hoặc gán hoạt động, cảm xúc của người).',
      step2Method: 'Viết câu đủ chủ ngữ – vị ngữ, đầu câu viết hoa, cuối câu có dấu chấm. Chú ý kiểm tra đúng từ khoá “học hỏi” ở câu a và hình ảnh nhân hoá rõ ràng ở câu b.',
      step3FinalAnswer:
        '• a) Gợi ý: Em học hỏi cách làm bài hay từ các bạn. — Dùng đúng từ, đúng nghĩa (0,5 điểm); câu đủ ý, đúng ngữ pháp, phù hợp yêu cầu (0,5 điểm).\n• b) Gợi ý: Bác bảng đen chăm chú lắng nghe chúng em đọc bài. — Có nhân hoá phù hợp (0,5 điểm); câu rõ nghĩa, đúng ngữ pháp, tả đúng đối tượng (0,5 điểm).',
    },
    points: 20,
    difficulty: 'van-dung',
  },
  {
    id: 'tv-d101-q11',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-101',
    topicId: 'tv-cd-tap-lam-van',
    lessonId: 'tv-bai-kiem-tra-viet',
    kind: 'essay',
    prompt: 'Phần B – Kiểm tra Viết:\nViết bài văn miêu tả con vật nuôi trong nhà mà em yêu thích (ví dụ: chú chó, chú mèo, chú gà trống...).',
    explanation: WRITING_RUBRIC_SUMMARY,
    essayGuideReference: {
      step1Analysis: 'Đề bài yêu cầu viết bài văn miêu tả một con vật nuôi trong nhà mà em yêu thích. Bài viết cần đủ 3 phần rõ ràng: Mở bài, Thân bài và Kết bài (chấm theo Rubric 10 điểm).',
      step2Method:
        '• Mở bài: Giới thiệu tên con vật nuôi trong nhà (chó, mèo, gà trống...), hoàn cảnh gắn bó với gia đình em.\n• Thân bài: (1) Tả bao quát vóc dáng, kích thước, màu lông; (2) Tả chi tiết từng bộ phận nổi bật (đầu, đôi mắt, tai, mũi, bốn chân, chiếc đuôi... có dùng so sánh/nhân hoá); (3) Tả hoạt động hằng ngày, thói quen dễ thương hoặc kỉ niệm gắn bó.\n• Kết bài: Bày tỏ tình cảm yêu thương và cách em chăm sóc con vật.',
      step3FinalAnswer: WRITING_RUBRIC_SUMMARY,
    },
    points: 100,
    difficulty: 'nang-cao',
  },

  // ==================== MÃ ĐỀ 102: VỊT CON XẤU XÍ ====================
  {
    id: 'tv-d102-q1',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-102',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'mcq',
    passage: PASSAGE_102,
    prompt: 'Câu 1. Chú vịt con khác thường có vẻ ngoài như thế nào?',
    options: [
      { id: 'opt-1', text: 'Nhỏ bé, vàng óng.' },
      { id: 'opt-2', text: 'Trắng muốt, tròn trịa.' },
      { id: 'opt-3', text: 'Đen tuyền, nhỏ nhắn.' },
      { id: 'opt-4', text: 'To lớn, xám xịt.' },
    ],
    correctOptionId: 'opt-4',
    explanation: 'Đoạn đầu miêu tả: “Nhưng có một chú vịt con sinh ra to lớn, xám xịt và khác thường.”',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d102-q2',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-102',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'mcq',
    passage: PASSAGE_102,
    prompt: 'Câu 2. Ai đã cứu vịt con khi chú gần như chết cóng trên mặt hồ?',
    options: [
      { id: 'opt-1', text: 'Một bác nông dân.' },
      { id: 'opt-2', text: 'Vịt mẹ.' },
      { id: 'opt-3', text: 'Một người đánh cá.' },
      { id: 'opt-4', text: 'Đàn thiên nga.' },
    ],
    correctOptionId: 'opt-1',
    explanation: 'Đoạn kể về mùa đông nêu rõ: “chú gần như chết cóng trên mặt hồ đóng băng, may mắn được một bác nông dân cứu mang về nhà.”',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d102-q3',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-102',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'mcq',
    passage: PASSAGE_102,
    prompt: 'Câu 3. Lời thầm nghĩ khi nhìn đàn thiên nga bay về phương Nam cho thấy vịt con có mong muốn gì?',
    options: [
      { id: 'opt-1', text: 'Có nhiều thức ăn.' },
      { id: 'opt-2', text: 'Được trở về trang trại.' },
      { id: 'opt-3', text: 'Được xinh đẹp, duyên dáng như thiên nga.' },
      { id: 'opt-4', text: 'Được ngủ suốt mùa đông.' },
    ],
    correctOptionId: 'opt-3',
    explanation: 'Vịt con thầm nghĩ: “Ôi, giá như mình cũng được xinh đẹp và duyên dáng như chúng!”',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d102-q4',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-102',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'mcq',
    passage: PASSAGE_102,
    prompt: 'Câu 4. Vì sao vịt con bỏ đi lang thang khắp nơi?',
    options: [
      { id: 'opt-1', text: 'Vì muốn học bay.' },
      { id: 'opt-2', text: 'Vì bị chê bai, trêu chọc nên đau lòng.' },
      { id: 'opt-3', text: 'Vì muốn tìm thức ăn cho mẹ.' },
      { id: 'opt-4', text: 'Vì được bác nông dân rủ đi.' },
    ],
    correctOptionId: 'opt-2',
    explanation: 'Bị các anh chị em và con vật khác chê bai, trêu chọc nên vịt con đau lòng, tổn thương và bỏ đi lang thang.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d102-q5',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-102',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'essay',
    passage: PASSAGE_102,
    prompt: 'Câu 5. Khi nhìn xuống mặt nước vào mùa xuân, vịt con nhận ra điều gì? Chú cảm thấy thế nào?',
    explanation: 'Chú nhận ra chính mình đã biến thành một con thiên nga xinh đẹp (0,5 điểm) và chú cảm thấy sửng sốt/ngạc nhiên, hạnh phúc (0,5 điểm).',
    essayGuideReference: {
      step1Analysis: 'Câu hỏi có 2 vế rõ ràng: (1) Vịt con nhận ra điều gì (0,5 điểm); (2) Cảm xúc của chú thế nào (0,5 điểm).',
      step2Method: 'Đọc câu gần cuối bài: “Nhưng khi nhìn xuống mặt nước, chú sửng sốt: chính mình đã biến thành một con thiên nga xinh đẹp.”',
      step3FinalAnswer: 'Khi nhìn xuống mặt nước, vịt con nhận ra **chính mình đã biến thành một con thiên nga xinh đẹp** (0,5 điểm). Chú cảm thấy vô cùng **sửng sốt, ngạc nhiên** và hạnh phúc (0,5 điểm).',
    },
    points: 10,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d102-q6',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-102',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'essay',
    passage: PASSAGE_102,
    prompt: 'Câu 6. Từ việc vịt con bị trêu chọc, em thấy việc tôn trọng sự khác biệt có ý nghĩa gì đối với các bạn trong lớp? Giải thích ngắn gọn.',
    explanation:
      '• Nêu một ý nghĩa phù hợp: tôn trọng sự khác biệt giúp các bạn không bị tổn thương (0,5 điểm).\n• Giải thích gắn với bạn bè hoặc tình huống bài đọc: giúp các bạn cảm thấy được yêu quý và tự tin hoà nhập (0,5 điểm).',
    essayGuideReference: {
      step1Analysis: 'Cần nêu 1 ý nghĩa đúng (0,5 điểm) và giải thích ngắn gọn gắn với bạn bè hoặc câu chuyện (0,5 điểm).',
      step2Method: 'Từ nỗi buồn cô đơn của vịt con khi bị chê bai, suy ra điều ngược lại nếu mọi người biết yêu thương và tôn trọng điểm khác biệt của nhau.',
      step3FinalAnswer:
        '• Nêu một ý nghĩa phù hợp: tôn trọng sự khác biệt giúp các bạn không bị tổn thương (0,5 điểm).\n• Giải thích gắn với bạn bè hoặc tình huống bài đọc: giúp các bạn cảm thấy được yêu quý, tự tin hoà nhập và gắn bó hơn với tập thể lớp (0,5 điểm).',
    },
    points: 10,
    difficulty: 'van-dung',
  },
  {
    id: 'tv-d102-q7',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-102',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'essay',
    passage: PASSAGE_102,
    prompt: 'Câu 7. Nếu thấy một bạn mới bị các bạn khác trêu vì vẻ ngoài khác biệt, em sẽ làm gì? Vì sao?',
    explanation:
      '• Nêu cách ứng xử cụ thể, an toàn, phù hợp: khuyên các bạn dừng trêu chọc và rủ bạn mới cùng chơi; nếu cần nhờ cô giáo giúp (0,5 điểm).\n• Lí giải hợp lí: vì ai cũng xứng đáng được tôn trọng (0,5 điểm).',
    essayGuideReference: {
      step1Analysis: 'Gồm 2 ý: nêu cách ứng xử cụ thể, an toàn, nhân ái (0,5 điểm) và giải thích lí do (0,5 điểm).',
      step2Method: 'Chọn hành động bảo vệ bạn một cách hoà bình (khuyên ngăn, kết bạn, báo thầy cô khi cần) và lí giải bằng quyền được tôn trọng của mỗi người.',
      step3FinalAnswer:
        '• Nêu cách ứng xử cụ thể, an toàn, phù hợp: em sẽ khuyên các bạn dừng trêu chọc và rủ bạn mới cùng chơi; nếu cần em nhờ cô giáo giúp (0,5 điểm).\n• Lí giải hợp lí: vì mỗi bạn đều có nét đẹp riêng và ai cũng xứng đáng được tôn trọng (0,5 điểm).',
    },
    points: 10,
    difficulty: 'nang-cao',
  },
  {
    id: 'tv-d102-q8',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-102',
    topicId: 'tv-cd-kien-thuc-tv',
    lessonId: 'tv-bai-tu-loai',
    kind: 'mcq',
    prompt: 'Câu 8. Trong các từ sau, từ nào là **tính từ**?',
    options: [
      { id: 'opt-1', text: 'Bơi lội.' },
      { id: 'opt-2', text: 'Thiên nga.' },
      { id: 'opt-3', text: 'Bay.' },
      { id: 'opt-4', text: 'Trắng muốt.' },
    ],
    correctOptionId: 'opt-4',
    explanation: '“Trắng muốt” chỉ đặc điểm màu sắc nên là tính từ; “bơi lội”, “bay” là động từ; “thiên nga” là danh từ.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d102-q9',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-102',
    topicId: 'tv-cd-kien-thuc-tv',
    lessonId: 'tv-bai-nhan-hoa-dau-cau',
    kind: 'mcq',
    prompt: 'Câu 9. Câu nào dưới đây có sử dụng **biện pháp nhân hoá**?',
    options: [
      { id: 'opt-1', text: 'Mặt hồ mỉm cười đón nắng xuân.' },
      { id: 'opt-2', text: 'Mặt hồ rất rộng.' },
      { id: 'opt-3', text: 'Mặt hồ trong xanh.' },
      { id: 'opt-4', text: 'Mặt hồ có nhiều gợn sóng.' },
    ],
    correctOptionId: 'opt-1',
    explanation: '“Mỉm cười” là hoạt động, biểu cảm của con người được dùng để miêu tả mặt hồ → biện pháp nhân hoá.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d102-q10',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-102',
    topicId: 'tv-cd-kien-thuc-tv',
    lessonId: 'tv-bai-nhan-hoa-dau-cau',
    kind: 'essay',
    prompt: 'Câu 10.\na) Đặt một câu với tính từ “dịu dàng” nói về một người mà em yêu quý.\nb) Viết một câu có sử dụng biện pháp nhân hoá để tả một sự vật trong thiên nhiên.',
    explanation:
      'a) Gợi ý: Mẹ em có giọng nói dịu dàng. Dùng đúng từ, đúng nghĩa (0,5 điểm); câu đủ ý, đúng ngữ pháp, phù hợp yêu cầu (0,5 điểm).\nb) Gợi ý: Chị gió nhẹ nhàng vuốt ve những chiếc lá non. Có nhân hoá phù hợp (0,5 điểm); câu rõ nghĩa, đúng ngữ pháp, tả đúng đối tượng (0,5 điểm).',
    essayGuideReference: {
      step1Analysis: 'Gồm 2 yêu cầu (1 điểm/ý): (a) dùng tính từ “dịu dàng” tả người em yêu quý; (b) viết câu có nhân hoá tả sự vật trong thiên nhiên (gió, mây, mặt trời, dòng sông, cây cối...).',
      step2Method: 'Đảm bảo đủ chủ ngữ, vị ngữ, viết hoa đầu câu và có dấu chấm cuối câu.',
      step3FinalAnswer:
        '• a) Gợi ý: Mẹ em có giọng nói dịu dàng. — Dùng đúng từ, đúng nghĩa (0,5 điểm); câu đủ ý, đúng ngữ pháp, phù hợp yêu cầu (0,5 điểm).\n• b) Gợi ý: Chị gió nhẹ nhàng vuốt ve những chiếc lá non. — Có nhân hoá phù hợp (0,5 điểm); câu rõ nghĩa, đúng ngữ pháp, tả đúng đối tượng (0,5 điểm).',
    },
    points: 20,
    difficulty: 'van-dung',
  },
  {
    id: 'tv-d102-q11',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-102',
    topicId: 'tv-cd-tap-lam-van',
    lessonId: 'tv-bai-kiem-tra-viet',
    kind: 'essay',
    prompt: 'Phần B – Kiểm tra Viết:\nViết bài văn miêu tả một con vật mà em yêu thích (có thể là vật nuôi ở nhà hoặc con vật em đã quan sát ở vườn thú, nông trại, qua phim ảnh...).',
    explanation: WRITING_RUBRIC_SUMMARY,
    essayGuideReference: {
      step1Analysis: 'Đề bài yêu cầu viết bài văn miêu tả một con vật mà em yêu thích. Cần trình bày đầy đủ 3 phần: Mở bài, Thân bài, Kết bài và chọn lọc chi tiết tiêu biểu (chấm theo Rubric 10 điểm).',
      step2Method:
        '• Mở bài: Giới thiệu con vật em yêu thích (chú mèo mướp, chú vịt con, chú voi, chú thỏ...) và ấn tượng đầu tiên.\n• Thân bài: (1) Tả bao quát hình dáng, màu sắc; (2) Tả các đặc điểm ngoại hình đặc trưng nhất (đôi mắt, bộ lông, đôi cánh/chân, tiếng kêu...); (3) Tả các hoạt động sinh động khi ăn, chơi, chạy nhảy hoặc bắt mồi, kết hợp hình ảnh so sánh, nhân hoá.\n• Kết bài: Nêu tình cảm yêu mến, ích lợi của con vật và mong muốn bảo vệ, chăm sóc.',
      step3FinalAnswer: WRITING_RUBRIC_SUMMARY,
    },
    points: 100,
    difficulty: 'nang-cao',
  },

  // ==================== MÃ ĐỀ 103: BỨC TRANH CỦA EM GÁI TÔI ====================
  {
    id: 'tv-d103-q1',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-103',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'mcq',
    passage: PASSAGE_103,
    prompt: 'Câu 1. Người anh thường gọi em gái Kiều Phương bằng tên gì?',
    options: [
      { id: 'opt-1', text: 'Quỳnh.' },
      { id: 'opt-2', text: 'Bông.' },
      { id: 'opt-3', text: 'Mèo.' },
      { id: 'opt-4', text: 'Na.' },
    ],
    correctOptionId: 'opt-3',
    explanation: 'Câu đầu tiên của đoạn trích nêu rõ: “Em gái tôi tên là Kiều Phương, nhưng tôi quen gọi nó là Mèo...”',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d103-q2',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-103',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'mcq',
    passage: PASSAGE_103,
    prompt: 'Câu 2. Ai là người đầu tiên trong đoạn trích nhận xét Kiều Phương là một thiên tài hội hoạ?',
    options: [
      { id: 'opt-1', text: 'Bố của Kiều Phương.' },
      { id: 'opt-2', text: 'Chú Tiến Lê.' },
      { id: 'opt-3', text: 'Người anh.' },
      { id: 'opt-4', text: 'Bé Quỳnh.' },
    ],
    correctOptionId: 'opt-2',
    explanation: 'Chú Tiến Lê (hoạ sĩ, bạn thân của bố) đã rạng rỡ nói: “Anh có biết con gái anh là một thiên tài hội hoạ không?”',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d103-q3',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-103',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'mcq',
    passage: PASSAGE_103,
    prompt: 'Câu 3. Việc Kiều Phương vui vẻ làm những việc bố mẹ phân công cho thấy em có đặc điểm gì?',
    options: [
      { id: 'opt-1', text: 'Thích trốn việc.' },
      { id: 'opt-2', text: 'Thường cáu gắt.' },
      { id: 'opt-3', text: 'Hay bỏ dở công việc.' },
      { id: 'opt-4', text: 'Vui vẻ, biết giúp đỡ bố mẹ.' },
    ],
    correctOptionId: 'opt-4',
    explanation: 'Chi tiết “nó vui vẻ chạy đi làm những việc bố mẹ tôi phân công, vừa làm vừa hát” cho thấy Kiều Phương rất vui vẻ, ngoan ngoãn, biết giúp đỡ bố mẹ.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d103-q4',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-103',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'mcq',
    passage: PASSAGE_103,
    prompt: 'Câu 4. Cách xưng hô “em gái tôi” ở đầu đoạn trích cho biết mối quan hệ nào giữa hai nhân vật?',
    options: [
      { id: 'opt-1', text: 'Anh em trong gia đình.' },
      { id: 'opt-2', text: 'Thầy trò ở trường.' },
      { id: 'opt-3', text: 'Bạn bè cùng lớp.' },
      { id: 'opt-4', text: 'Hàng xóm cạnh nhà.' },
    ],
    correctOptionId: 'opt-1',
    explanation: 'Cách xưng hô “em gái tôi” cho biết người kể chuyện là anh trai của Kiều Phương (quan hệ anh em trong gia đình).',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d103-q5',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-103',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'essay',
    passage: PASSAGE_103,
    prompt: 'Câu 5. Kiều Phương tự chế được những lọ màu nào được nhắc đến trong đoạn trích?',
    explanation:
      'Gợi ý: Màu đỏ, màu vàng và màu xanh lục.\nChấm: Nêu đủ ba màu (1,0 điểm); đúng hai màu (0,5 điểm); đúng một màu (0,25 điểm); không đúng (0 điểm).',
    essayGuideReference: {
      step1Analysis: 'Tìm câu văn kể về những lọ màu tự chế của Kiều Phương ở đoạn 2.',
      step2Method: 'Đọc câu: “Nó lôi trong túi ra ba bốn lọ nhỏ, cái màu đỏ, cái màu vàng, cái màu xanh lục,… đều do nó tự chế.”',
      step3FinalAnswer:
        '• Đáp án: **Màu đỏ, màu vàng và màu xanh lục**.\n• Cách chấm: Nêu đủ ba màu (1,0 điểm); đúng hai màu (0,5 điểm); đúng một màu (0,25 điểm); không đúng (0 điểm).',
    },
    points: 10,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d103-q6',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-103',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'essay',
    passage: PASSAGE_103,
    prompt: 'Câu 6. Từ việc chú Tiến Lê phát hiện tài năng của Kiều Phương, em thấy sự động viên của người lớn có ý nghĩa gì đối với trẻ em? Giải thích ngắn gọn.',
    explanation:
      '• Nêu được một ý nghĩa phù hợp: sự động viên giúp trẻ em nhận ra khả năng của mình và tự tin hơn (0,5 điểm).\n• Giải thích gắn với tài năng/sở thích của trẻ: giúp trẻ có thêm động lực rèn luyện sở thích và phát triển tài năng (0,5 điểm).',
    essayGuideReference: {
      step1Analysis: 'Nêu được 1 ý nghĩa đúng (0,5 điểm) và giải thích gắn với sở thích/tài năng của trẻ em (0,5 điểm).',
      step2Method: 'Nhớ lúc chú Tiến Lê khen ngợi Kiều Phương, điều đó giúp gia đình nhận ra tài năng và khích lệ em mạnh dạn theo đuổi đam mê vẽ.',
      step3FinalAnswer:
        '• Nêu được một ý nghĩa phù hợp: sự động viên giúp trẻ em nhận ra khả năng của mình và tự tin hơn (0,5 điểm).\n• Giải thích gắn với tài năng/sở thích của trẻ: giúp trẻ có thêm động lực rèn luyện sở thích, phát triển tài năng (0,5 điểm).',
    },
    points: 10,
    difficulty: 'van-dung',
  },
  {
    id: 'tv-d103-q7',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-103',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'essay',
    passage: PASSAGE_103,
    prompt: 'Câu 7. Nếu em có một người bạn rất thích vẽ nhưng chưa tự tin giới thiệu tranh của mình, em sẽ làm gì? Vì sao?',
    explanation:
      '• Nêu cách ứng xử cụ thể, phù hợp: khích lệ bạn, xin được xem tranh và rủ bạn tham gia hoạt động vẽ của lớp (0,5 điểm).\n• Lí giải hợp lí: vì lời động viên chân thành có thể giúp bạn tự tin hơn (0,5 điểm).',
    essayGuideReference: {
      step1Analysis: 'Gồm 2 vế: nêu cách ứng xử cụ thể (0,5 điểm) và giải thích hợp lí (0,5 điểm).',
      step2Method: 'Đặt mình vào vai người bạn thân: hỏi xem tranh, khen ngợi thật lòng và rủ bạn tham gia hoạt động Mĩ thuật của lớp.',
      step3FinalAnswer:
        '• Nêu cách ứng xử cụ thể, phù hợp: em sẽ khích lệ bạn, xin được xem tranh và rủ bạn tham gia hoạt động vẽ của lớp (0,5 điểm).\n• Lí giải hợp lí: vì lời động viên chân thành có thể giúp bạn tự tin hơn (0,5 điểm).',
    },
    points: 10,
    difficulty: 'nang-cao',
  },
  {
    id: 'tv-d103-q8',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-103',
    topicId: 'tv-cd-kien-thuc-tv',
    lessonId: 'tv-bai-tu-loai',
    kind: 'mcq',
    prompt: 'Câu 8. Trong các từ sau, từ nào là **danh từ**?',
    options: [
      { id: 'opt-1', text: 'Vẽ.' },
      { id: 'opt-2', text: 'Hoạ sĩ.' },
      { id: 'opt-3', text: 'Rạng rỡ.' },
      { id: 'opt-4', text: 'Vui vẻ.' },
    ],
    correctOptionId: 'opt-2',
    explanation: '“Hoạ sĩ” là danh từ chỉ người; “vẽ” là động từ; “rạng rỡ” và “vui vẻ” là tính từ.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d103-q9',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-103',
    topicId: 'tv-cd-kien-thuc-tv',
    lessonId: 'tv-bai-tu-loai',
    kind: 'mcq',
    prompt: 'Câu 9. Từ nào thích hợp nhất để điền vào chỗ trống: “Bạn nhỏ … luyện vẽ mỗi ngày.”?',
    options: [
      { id: 'opt-1', text: 'Chói chang.' },
      { id: 'opt-2', text: 'Ồn ào.' },
      { id: 'opt-3', text: 'Chăm chỉ.' },
      { id: 'opt-4', text: 'Tròn trịa.' },
    ],
    correctOptionId: 'opt-3',
    explanation: 'Tính từ “chăm chỉ” phù hợp nhất với hoạt động “luyện vẽ mỗi ngày”.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d103-q10',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-103',
    topicId: 'tv-cd-kien-thuc-tv',
    lessonId: 'tv-bai-nhan-hoa-dau-cau',
    kind: 'essay',
    prompt: 'Câu 10.\na) Đặt một câu với danh từ “bức tranh” nói về hoạt động ở trường.\nb) Viết một câu có sử dụng biện pháp nhân hoá để tả một đồ dùng học tập.',
    explanation:
      'a) Gợi ý: Chúng em trưng bày bức tranh trong giờ Mĩ thuật. Dùng đúng từ, đúng nghĩa (0,5 điểm); câu đủ ý, đúng ngữ pháp, phù hợp yêu cầu (0,5 điểm).\nb) Gợi ý: Chị bút chì vui vẻ chạy trên trang giấy trắng. Có nhân hoá phù hợp (0,5 điểm); câu rõ nghĩa, đúng ngữ pháp, tả đúng đối tượng (0,5 điểm).',
    essayGuideReference: {
      step1Analysis: 'Gồm 2 câu (mỗi câu 1 điểm): (a) có danh từ “bức tranh” gắn với hoạt động ở trường; (b) tả đồ dùng học tập có biện pháp nhân hoá.',
      step2Method: 'Viết câu trọn vẹn chủ ngữ – vị ngữ, dùng từ chính xác và chọn hình ảnh nhân hoá sinh động cho bút chì, thước kẻ, tẩy, quyển vở...',
      step3FinalAnswer:
        '• a) Gợi ý: Chúng em trưng bày bức tranh trong giờ Mĩ thuật. — Dùng đúng từ, đúng nghĩa (0,5 điểm); câu đủ ý, đúng ngữ pháp, phù hợp yêu cầu (0,5 điểm).\n• b) Gợi ý: Chị bút chì vui vẻ chạy trên trang giấy trắng. — Có nhân hoá phù hợp (0,5 điểm); câu rõ nghĩa, đúng ngữ pháp, tả đúng đối tượng (0,5 điểm).',
    },
    points: 20,
    difficulty: 'van-dung',
  },
  {
    id: 'tv-d103-q11',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-103',
    topicId: 'tv-cd-tap-lam-van',
    lessonId: 'tv-bai-kiem-tra-viet',
    kind: 'essay',
    prompt: 'Phần B – Kiểm tra Viết:\nViết bài văn miêu tả một con vật thân quen với cuộc sống hằng ngày mà em yêu thích (ví dụ: chú mèo, chú chó, chú chim, chú cá cảnh...).',
    explanation: WRITING_RUBRIC_SUMMARY,
    essayGuideReference: {
      step1Analysis: 'Đề bài yêu cầu viết bài văn miêu tả một con vật thân quen mà em yêu thích, đảm bảo bố cục 3 phần và diễn đạt sinh động (chấm theo Rubric 10 điểm).',
      step2Method:
        '• Mở bài: Giới thiệu con vật thân quen mà em định tả (tên gọi, nơi ở, lí do em yêu thích).\n• Thân bài: (1) Tả hình dáng chung và màu sắc nổi bật; (2) Tả kĩ những đặc điểm đáng yêu ở ngoại hình; (3) Kể lại các hoạt động, thói quen thường ngày và kỉ niệm gắn bó giữa em với con vật (sử dụng từ ngữ gợi tả, so sánh hoặc nhân hoá).\n• Kết bài: Khẳng định tình cảm gắn bó và lời hứa chăm sóc, yêu thương con vật.',
      step3FinalAnswer: WRITING_RUBRIC_SUMMARY,
    },
    points: 100,
    difficulty: 'nang-cao',
  },

  // ==================== MÃ ĐỀ 104: BA ĐIỀU ƯỚC ====================
  {
    id: 'tv-d104-q1',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-104',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'mcq',
    passage: PASSAGE_104,
    prompt: 'Câu 1. Bà tiên đã tặng Rít món quà gì?',
    options: [
      { id: 'opt-1', text: 'Một lò rèn mới.' },
      { id: 'opt-2', text: 'Ba điều ước.' },
      { id: 'opt-3', text: 'Một hòm vàng.' },
      { id: 'opt-4', text: 'Một chiếc cuốc mới.' },
    ],
    correctOptionId: 'opt-2',
    explanation: 'Đoạn đầu cho biết bà tiên tặng Rít ba điều ước.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d104-q2',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-104',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'mcq',
    passage: PASSAGE_104,
    prompt: 'Câu 2. Khi có nhiều vàng, Rít lo lắng điều gì?',
    options: [
      { id: 'opt-1', text: 'Lò rèn bị hỏng.' },
      { id: 'opt-2', text: 'Không có người giúp việc.' },
      { id: 'opt-3', text: 'Kẻ trộm đến lấy mất vàng.' },
      { id: 'opt-4', text: 'Bà con không đến nhờ rèn.' },
    ],
    correctOptionId: 'opt-3',
    explanation: 'Đoạn ba nêu Rít sợ kẻ trộm đến lấy mất vàng.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d104-q3',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-104',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'mcq',
    passage: PASSAGE_104,
    prompt: 'Câu 3. Việc Rít trở về làng, rèn dao, cuốc giúp bà con cho thấy chàng có đặc điểm gì?',
    options: [
      { id: 'opt-1', text: 'Thích lao động, muốn giúp đỡ mọi người.' },
      { id: 'opt-2', text: 'Thích sống xa quê hương.' },
      { id: 'opt-3', text: 'Chỉ muốn giữ vàng cho mình.' },
      { id: 'opt-4', text: 'Thích được mọi người hầu hạ.' },
    ],
    correctOptionId: 'opt-1',
    explanation: 'Hành động rèn đồ cho bà con thể hiện sự chăm lao động và tinh thần giúp đỡ.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d104-q4',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-104',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'mcq',
    passage: PASSAGE_104,
    prompt: 'Câu 4. Thứ tự thực hiện ba điều ước của Rít là gì?',
    options: [
      { id: 'opt-1', text: 'Có vàng – làm vua – làm thợ rèn.' },
      { id: 'opt-2', text: 'Làm thợ rèn – có vàng – làm vua.' },
      { id: 'opt-3', text: 'Có vàng – làm thợ rèn – làm vua.' },
      { id: 'opt-4', text: 'Làm vua – có vàng – trở lại làm thợ rèn.' },
    ],
    correctOptionId: 'opt-4',
    explanation: 'Theo trình tự các đoạn 2, 3 và 4: Rít ước làm vua → ước có nhiều vàng → ước trở lại làm thợ rèn ở làng.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d104-q5',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-104',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'essay',
    passage: PASSAGE_104,
    prompt: 'Câu 5. Vì sao Rít thấy chán khi làm vua? Hãy nêu hai chi tiết trong bài.',
    explanation:
      '• Rít muốn rèn dao nhưng bị các quan ngăn lại (0,5 điểm).\n• Suốt ngày ăn không ngồi rồi, không làm được việc gì có ích (0,5 điểm).',
    essayGuideReference: {
      step1Analysis: 'Đề bài yêu cầu tìm đúng hai chi tiết trong đoạn 2 giải thích vì sao Rít thấy chán khi làm vua (mỗi ý đúng 0,5 điểm).',
      step2Method: 'Đọc kĩ ba câu cuối đoạn 2 kể về những ngày Rít sống trong cung điện lộng lẫy.',
      step3FinalAnswer:
        '• Rít muốn rèn dao nhưng bị các quan ngăn lại (0,5 điểm).\n• Suốt ngày ăn không ngồi rồi, không làm được việc gì có ích (0,5 điểm).',
    },
    points: 10,
    difficulty: 'van-dung',
  },
  {
    id: 'tv-d104-q6',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-104',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'essay',
    passage: PASSAGE_104,
    prompt: 'Câu 6. Từ câu chuyện, em nhận ra việc lao động có ích đem lại điều gì cho bản thân và mọi người?',
    explanation:
      '• Lợi ích với bản thân: đem lại niềm vui hoặc cảm thấy mình có ích (0,5 điểm).\n• Lợi ích với mọi người: mọi người có đồ dùng tốt hoặc được giúp đỡ (0,5 điểm).',
    essayGuideReference: {
      step1Analysis: 'Câu hỏi gồm 2 vế rõ ràng: lợi ích với bản thân (0,5 điểm) và lợi ích với mọi người (0,5 điểm).',
      step2Method: 'Liên hệ hai đoạn cuối câu chuyện khi Rít rèn dao, cuốc cho bà con và lòng chàng vui phơi phới.',
      step3FinalAnswer:
        '• Với bản thân: đem lại niềm vui, thấy cuộc sống có ý nghĩa và cảm thấy mình có ích (0,5 điểm).\n• Với mọi người: mọi người có đồ dùng tốt hoặc được giúp đỡ trong cuộc sống (0,5 điểm).',
    },
    points: 10,
    difficulty: 'van-dung',
  },
  {
    id: 'tv-d104-q7',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-104',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'essay',
    passage: PASSAGE_104,
    prompt: 'Câu 7. Nếu bạn em ngại làm việc nhà vì nghĩ đó là việc vất vả, em sẽ khuyên bạn thế nào? Vì sao?',
    explanation:
      '• Lời khuyên phù hợp: khuyên bạn làm những việc vừa sức, giúp đỡ người thân (0,5 điểm).\n• Lí do hợp lí: gắn với ý nghĩa của lao động và sự sẻ chia (0,5 điểm).',
    essayGuideReference: {
      step1Analysis: 'Gồm 2 yêu cầu: nêu lời khuyên cụ thể (0,5 điểm) và giải thích lí do phù hợp (0,5 điểm).',
      step2Method: 'Khuyên bạn nhẹ nhàng nên bắt đầu từ việc nhà vừa sức như quét nhà, gấp quần áo, phụ mẹ dọn cơm và giải thích niềm vui khi giúp đỡ gia đình.',
      step3FinalAnswer:
        '• Lời khuyên phù hợp: khuyên bạn nên làm những việc nhà vừa sức để giúp đỡ bố mẹ và người thân (0,5 điểm).\n• Lí do hợp lí: vì lao động giúp mình rèn tính tự lập, biết sẻ chia và cảm thấy vui vì làm được việc có ích cho gia đình (0,5 điểm).',
    },
    points: 10,
    difficulty: 'nang-cao',
  },
  {
    id: 'tv-d104-q8',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-104',
    topicId: 'tv-cd-kien-thuc-tv',
    lessonId: 'tv-bai-tu-loai',
    kind: 'mcq',
    prompt: 'Câu 8. Từ nào sau đây là **tính từ**?',
    options: [
      { id: 'opt-1', text: 'lò rèn' },
      { id: 'opt-2', text: 'rèn' },
      { id: 'opt-3', text: 'lộng lẫy' },
      { id: 'opt-4', text: 'chàng trai' },
    ],
    correctOptionId: 'opt-3',
    explanation: '“lộng lẫy” chỉ đặc điểm (tính từ); “lò rèn”, “chàng trai” là danh từ/cụm danh từ; “rèn” là động từ chỉ hoạt động.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d104-q9',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-104',
    topicId: 'tv-cd-kien-thuc-tv',
    lessonId: 'tv-bai-nhan-hoa-dau-cau',
    kind: 'mcq',
    prompt: 'Câu 9. Câu nào có sử dụng **biện pháp nhân hoá**?',
    options: [
      { id: 'opt-1', text: 'Chiếc búa nằm trên bàn.' },
      { id: 'opt-2', text: 'Bác lò rèn vui vẻ chào đón Rít.' },
      { id: 'opt-3', text: 'Rít rèn một chiếc cuốc.' },
      { id: 'opt-4', text: 'Hòm vàng rất nặng.' },
    ],
    correctOptionId: 'opt-2',
    explanation: 'Gọi lò rèn là “bác” và tả hành động “vui vẻ chào đón” như người → biện pháp nhân hoá.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d104-q10',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-104',
    topicId: 'tv-cd-kien-thuc-tv',
    lessonId: 'tv-bai-nhan-hoa-dau-cau',
    kind: 'essay',
    prompt: 'Câu 10.\na) Đặt một câu với động từ “giúp đỡ” nói về việc em làm ở nhà.\nb) Viết một câu có sử dụng biện pháp nhân hoá để tả một đồ vật trong nhà.',
    explanation:
      'a) Ví dụ: Em giúp đỡ mẹ dọn bàn ăn. Dùng đúng từ và đúng ngữ cảnh (0,5 điểm); câu đủ ý, đúng ngữ pháp (0,5 điểm).\nb) Ví dụ: Chú đồng hồ chăm chỉ gọi em thức dậy mỗi sáng. Nhân hoá rõ (0,5 điểm); câu phù hợp yêu cầu, đủ ý (0,5 điểm).',
    essayGuideReference: {
      step1Analysis: 'Gồm 2 câu (mỗi câu 1 điểm): (a) có động từ “giúp đỡ” về việc nhà; (b) tả một đồ vật trong nhà có nhân hoá.',
      step2Method: 'Viết câu đủ chủ ngữ – vị ngữ, viết hoa đầu câu, có dấu chấm cuối câu; dùng từ gọi người hoặc từ chỉ hoạt động, tính nết của người cho đồ vật.',
      step3FinalAnswer:
        '• a) Ví dụ: Em giúp đỡ mẹ dọn bàn ăn. — Dùng đúng từ và đúng ngữ cảnh (0,5 điểm); câu đủ ý, đúng ngữ pháp (0,5 điểm).\n• b) Ví dụ: Chú đồng hồ chăm chỉ gọi em thức dậy mỗi sáng. — Nhân hoá rõ (0,5 điểm); câu phù hợp yêu cầu, đủ ý (0,5 điểm).',
    },
    points: 20,
    difficulty: 'van-dung',
  },
  {
    id: 'tv-d104-q11',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-104',
    topicId: 'tv-cd-tap-lam-van',
    lessonId: 'tv-bai-kiem-tra-viet',
    kind: 'essay',
    prompt: 'Phần B – Kiểm tra Viết:\nViết bài văn miêu tả một con vật nuôi mà em yêu quý.',
    explanation:
      WRITING_RUBRIC_SUMMARY +
      '\n\nBài văn tham khảo (chú mèo Mướp):\nNhà em nuôi một chú mèo tên là Mướp. Chú là người bạn nhỏ mà em rất yêu quý.\nMướp có thân hình nhỏ nhắn, bộ lông vàng xen những sọc nâu mềm mại. Đôi mắt tròn xanh biếc của chú sáng lên mỗi khi nhìn thấy đồ chơi. Hai tai lúc nào cũng vểnh lên nghe ngóng. Bốn bàn chân có lớp đệm êm nên chú đi rất nhẹ. Chiếc đuôi dài thường cong lên khi chú vui.\nBuổi sáng, Mướp thích nằm sưởi nắng bên cửa sổ. Hễ em lăn quả bóng giấy, chú lập tức chạy theo, dùng chân khều bóng rồi nhảy lên vồ. Khi em học bài, chú cuộn mình bên chân bàn như đang lặng lẽ làm bạn với em. Em thường cho chú ăn, thay nước và dọn chỗ nằm.\nEm rất yêu Mướp. Em sẽ chăm sóc chú thật tốt để chú luôn khỏe mạnh.',
    essayGuideReference: {
      step1Analysis: 'Đề bài yêu cầu viết bài văn miêu tả một con vật nuôi mà em yêu quý, đảm bảo bố cục 3 phần (Mở bài, Thân bài, Kết bài) theo Rubric 10 điểm.',
      step2Method:
        '• Mở bài: Giới thiệu con vật nuôi (tên gọi, hoàn cảnh nuôi/quan sát).\n• Thân bài: (1) Tả bao quát hình dáng và các đặc điểm ngoại hình nổi bật (lông, mắt, tai, chân, đuôi); (2) Tả hoạt động, thói quen sinh động hằng ngày.\n• Kết bài: Nêu tình cảm yêu quý và cách em chăm sóc con vật.',
      step3FinalAnswer:
        WRITING_RUBRIC_SUMMARY +
        '\n\nBài văn tham khảo (chú mèo Mướp):\nNhà em nuôi một chú mèo tên là Mướp. Chú là người bạn nhỏ mà em rất yêu quý.\nMướp có thân hình nhỏ nhắn, bộ lông vàng xen những sọc nâu mềm mại. Đôi mắt tròn xanh biếc của chú sáng lên mỗi khi nhìn thấy đồ chơi. Hai tai lúc nào cũng vểnh lên nghe ngóng. Bốn bàn chân có lớp đệm êm nên chú đi rất nhẹ. Chiếc đuôi dài thường cong lên khi chú vui.\nBuổi sáng, Mướp thích nằm sưởi nắng bên cửa sổ. Hễ em lăn quả bóng giấy, chú lập tức chạy theo, dùng chân khều bóng rồi nhảy lên vồ. Khi em học bài, chú cuộn mình bên chân bàn như đang lặng lẽ làm bạn với em. Em thường cho chú ăn, thay nước và dọn chỗ nằm.\nEm rất yêu Mướp. Em sẽ chăm sóc chú thật tốt để chú luôn khỏe mạnh.',
    },
    points: 100,
    difficulty: 'nang-cao',
  },

  // ==================== MÃ ĐỀ 105: KHỐI ĐÁ BỊ BỎ QUÊN ====================
  {
    id: 'tv-d105-q1',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-105',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'mcq',
    passage: PASSAGE_105,
    prompt: 'Câu 1. Khối đá bị bỏ quên được làm từ chất liệu gì?',
    options: [
      { id: 'opt-1', text: 'Đá cẩm thạch.' },
      { id: 'opt-2', text: 'Đá vôi.' },
      { id: 'opt-3', text: 'Đất sét.' },
      { id: 'opt-4', text: 'Gỗ quý.' },
    ],
    correctOptionId: 'opt-1',
    explanation: 'Đoạn đầu xác định đó là khối đá cẩm thạch.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d105-q2',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-105',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'mcq',
    passage: PASSAGE_105,
    prompt: 'Câu 2. Sau ba năm, khối đá trở thành vật gì?',
    options: [
      { id: 'opt-1', text: 'Một chiếc ghế đá.' },
      { id: 'opt-2', text: 'Một bức tượng con ngựa.' },
      { id: 'opt-3', text: 'Một đài phun nước.' },
      { id: 'opt-4', text: 'Một bức tượng chàng trai trẻ.' },
    ],
    correctOptionId: 'opt-4',
    explanation: 'Đoạn áp cuối cho biết khối đá trở thành bức tượng một chàng trai trẻ.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d105-q3',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-105',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'mcq',
    passage: PASSAGE_105,
    prompt: 'Câu 3. Việc nhà điêu khắc làm việc từ sáng sớm, có hôm tới khuya cho thấy ông là người thế nào?',
    options: [
      { id: 'opt-1', text: 'Hay thay đổi ý định.' },
      { id: 'opt-2', text: 'Kiên trì, chăm chỉ.' },
      { id: 'opt-3', text: 'Thích khoe tài.' },
      { id: 'opt-4', text: 'Thiếu cẩn thận.' },
    ],
    correctOptionId: 'opt-2',
    explanation: 'Hành động làm việc đều đặn và không nản lòng cho thấy sự kiên trì, chăm chỉ.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d105-q4',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-105',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'mcq',
    passage: PASSAGE_105,
    prompt: 'Câu 4. Sự việc nào xảy ra sau khi bức tượng hoàn thành?',
    options: [
      { id: 'opt-1', text: 'Người thợ trước đẽo hỏng đá.' },
      { id: 'opt-2', text: 'Nhà điêu khắc xin tạc tượng.' },
      { id: 'opt-3', text: 'Người dân kéo đến xem và thán phục.' },
      { id: 'opt-4', text: 'Nhà điêu khắc vẽ hình lên giấy.' },
    ],
    correctOptionId: 'opt-3',
    explanation: 'Đoạn áp cuối kể việc người dân cả thành phố kéo đến xem và ai cũng trầm trồ thán phục sau khi tượng hoàn thành.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d105-q5',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-105',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'essay',
    passage: PASSAGE_105,
    prompt: 'Câu 5. Để chuẩn bị và thực hiện mỗi nhát đục thật chính xác, nhà điêu khắc đã làm những việc gì? Nêu hai việc.',
    explanation:
      'Mỗi chi tiết đúng 0,5 điểm, tối đa 1 điểm:\n• Xem xét từng góc cạnh (0,5 điểm);\n• Đẽo từng nhát nhỏ / đo đi đo lại / vẽ đi vẽ lại hình chàng trai lên giấy (0,5 điểm).',
    essayGuideReference: {
      step1Analysis: 'Đề yêu cầu nêu hai việc làm cụ thể của nhà điêu khắc Mi-ken-lăng-giơ để mỗi nhát đục thật chính xác (mỗi chi tiết đúng 0,5 điểm, tối đa 1 điểm).',
      step2Method: 'Tìm các chi tiết miêu tả quá trình chuẩn bị và tạc tượng ở đoạn 2 và đoạn 3.',
      step3FinalAnswer:
        'Mỗi chi tiết đúng 0,5 điểm, tối đa 1 điểm (chọn 2 trong các ý sau):\n• Xem xét từng góc cạnh;\n• Đẽo từng nhát nhỏ;\n• Đo đi đo lại;\n• Vẽ đi vẽ lại hình chàng trai lên giấy.',
    },
    points: 10,
    difficulty: 'van-dung',
  },
  {
    id: 'tv-d105-q6',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-105',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'essay',
    passage: PASSAGE_105,
    prompt: 'Câu 6. Từ câu chuyện, em nhận ra sự kiên trì có ý nghĩa gì khi thực hiện một công việc khó?',
    explanation:
      '• Nêu được ý nghĩa: giúp vượt qua khó khăn, hoàn thành công việc (0,5 điểm).\n• Giải thích hoặc liên hệ chi tiết nhà điêu khắc bền bỉ ba năm tạo nên tác phẩm (0,5 điểm).',
    essayGuideReference: {
      step1Analysis: 'Gồm 2 ý (mỗi ý 0,5 điểm): nêu ý nghĩa của sự kiên trì và giải thích hoặc liên hệ chi tiết trong truyện.',
      step2Method: 'Nhớ lại việc Mi-ken-lăng-giơ bền bỉ suốt ba năm để biến khối đá hỏng thành tác phẩm tuyệt đẹp.',
      step3FinalAnswer:
        '• Nêu được ý nghĩa: sự kiên trì giúp vượt qua khó khăn, hoàn thành công việc tốt đẹp (0,5 điểm).\n• Giải thích hoặc liên hệ: nhờ bền bỉ suốt ba năm không nản lòng, nhà điêu khắc đã tạo nên bức tượng đẹp như đang sống (0,5 điểm).',
    },
    points: 10,
    difficulty: 'van-dung',
  },
  {
    id: 'tv-d105-q7',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-105',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'essay',
    passage: PASSAGE_105,
    prompt: 'Câu 7. Nếu sản phẩm thủ công của em chưa đẹp và bạn khuyên em bỏ đi, em sẽ làm gì? Vì sao?',
    explanation:
      '• Nêu cách ứng xử phù hợp: tìm chỗ chưa tốt, sửa lại hoặc nhờ góp ý (0,5 điểm).\n• Giải thích hợp lí về tinh thần kiên trì, học hỏi, không vội bỏ cuộc (0,5 điểm).',
    essayGuideReference: {
      step1Analysis: 'Gồm 2 phần (mỗi phần 0,5 điểm): nêu cách xử lí tích cực và lí do hợp lí.',
      step2Method: 'Vận dụng bài học kiên trì của Mi-ken-lăng-giơ vào tình huống làm sản phẩm thủ công chưa hoàn hảo.',
      step3FinalAnswer:
        '• Cách ứng xử phù hợp: em sẽ không vội bỏ đi mà xem lại chỗ chưa tốt, cẩn thận sửa lại hoặc nhờ thầy cô, bạn bè góp ý (0,5 điểm).\n• Giải thích hợp lí: vì kiên trì sửa chữa và học hỏi sẽ giúp sản phẩm đẹp hơn và giúp em tiến bộ hơn, không dễ dàng bỏ cuộc (0,5 điểm).',
    },
    points: 10,
    difficulty: 'nang-cao',
  },
  {
    id: 'tv-d105-q8',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-105',
    topicId: 'tv-cd-kien-thuc-tv',
    lessonId: 'tv-bai-tu-loai',
    kind: 'mcq',
    prompt: 'Câu 8. Từ nào sau đây là **động từ**?',
    options: [
      { id: 'opt-1', text: 'mái tóc' },
      { id: 'opt-2', text: 'khối đá' },
      { id: 'opt-3', text: 'xấu xí' },
      { id: 'opt-4', text: 'đẽo' },
    ],
    correctOptionId: 'opt-4',
    explanation: '“đẽo” chỉ hoạt động (động từ); “mái tóc”, “khối đá” là cụm danh từ; “xấu xí” là tính từ.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d105-q9',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-105',
    topicId: 'tv-cd-kien-thuc-tv',
    lessonId: 'tv-bai-tu-loai',
    kind: 'mcq',
    prompt: 'Câu 9. Chọn từ thích hợp điền vào chỗ trống: “Nhà điêu khắc làm việc rất … để không làm hỏng khối đá.”',
    options: [
      { id: 'opt-1', text: 'vội vàng' },
      { id: 'opt-2', text: 'cẩn thận' },
      { id: 'opt-3', text: 'lơ đãng' },
      { id: 'opt-4', text: 'qua loa' },
    ],
    correctOptionId: 'opt-2',
    explanation: '“cẩn thận” phù hợp nhất với mục đích không làm hỏng khối đá.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d105-q10',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-105',
    topicId: 'tv-cd-kien-thuc-tv',
    lessonId: 'tv-bai-nhan-hoa-dau-cau',
    kind: 'essay',
    prompt: 'Câu 10.\na) Đặt một câu với tính từ “kiên trì” nói về việc học tập của em hoặc bạn em.\nb) Viết một câu có sử dụng biện pháp nhân hoá để tả một đồ dùng học tập.',
    explanation:
      'a) Ví dụ: Em rất kiên trì khi luyện viết chữ đẹp. Dùng đúng từ trong ngữ cảnh học tập (0,5 điểm); câu đủ ý, đúng ngữ pháp (0,5 điểm).\nb) Ví dụ: Anh thước kẻ nằm ngay ngắn chờ em vẽ hình. Nhân hoá rõ (0,5 điểm); câu đúng yêu cầu, đủ ý (0,5 điểm).',
    essayGuideReference: {
      step1Analysis: 'Gồm 2 câu (mỗi câu 1 điểm): (a) có tính từ “kiên trì” gắn với việc học tập; (b) tả đồ dùng học tập có biện pháp nhân hoá.',
      step2Method: 'Viết câu đủ thành phần chủ ngữ – vị ngữ, trình bày đúng quy tắc viết hoa và dấu câu; dùng cách xưng hô hoặc hành động của con người để tả đồ dùng học tập.',
      step3FinalAnswer:
        '• a) Ví dụ: Em rất kiên trì khi luyện viết chữ đẹp. — Dùng đúng từ trong ngữ cảnh học tập (0,5 điểm); câu đủ ý, đúng ngữ pháp (0,5 điểm).\n• b) Ví dụ: Anh thước kẻ nằm ngay ngắn chờ em vẽ hình. — Nhân hoá rõ (0,5 điểm); câu đúng yêu cầu, đủ ý (0,5 điểm).',
    },
    points: 20,
    difficulty: 'van-dung',
  },
  {
    id: 'tv-d105-q11',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-105',
    topicId: 'tv-cd-tap-lam-van',
    lessonId: 'tv-bai-kiem-tra-viet',
    kind: 'essay',
    prompt: 'Phần B – Kiểm tra Viết:\nViết bài văn miêu tả một con vật mà em đã từng quan sát và có ấn tượng sâu sắc.',
    explanation:
      WRITING_RUBRIC_SUMMARY +
      '\n\nBài văn tham khảo (chú sóc nhỏ ở công viên):\nChủ nhật tuần trước, em được bố mẹ đưa đến công viên. Ở đó, em nhìn thấy một chú sóc nhỏ rất đáng yêu.\nChú sóc có thân hình bé xíu, bộ lông nâu mềm và chiếc bụng trắng nhạt. Đôi mắt đen láy lúc nào cũng nhìn quanh. Hai tai nhỏ dựng đứng trên đầu. Nổi bật nhất là chiếc đuôi dài, xù như một chiếc chổi lông. Bốn chân của chú nhanh nhẹn, những móng nhỏ bám chắc vào thân cây.\nChú chạy thoăn thoắt trên cành, rồi dừng lại ôm một hạt nhỏ bằng hai chân trước. Chú nhấm nháp từng chút, thỉnh thoảng lại ngẩng đầu lên nghe động tĩnh. Chỉ một lát sau, chú đã chuyền sang cành khác, chiếc đuôi rung rung theo từng bước nhảy. Em đứng xa quan sát để không làm chú sợ.\nEm rất thích vẻ nhanh nhẹn của chú sóc. Em mong những hàng cây trong công viên luôn xanh tốt để các con vật có nơi sinh sống.',
    essayGuideReference: {
      step1Analysis: 'Đề bài yêu cầu viết bài văn miêu tả một con vật mà em đã từng quan sát và có ấn tượng sâu sắc theo bố cục 3 phần và Rubric 10 điểm.',
      step2Method:
        '• Mở bài: Giới thiệu con vật và hoàn cảnh em được quan sát (ở công viên, vườn thú, nông trại, quê...).\n• Thân bài: (1) Tả bao quát hình dáng và đặc điểm ngoại hình nổi bật; (2) Tả những hoạt động, thói quen sinh động khiến em ấn tượng.\n• Kết bài: Nêu tình cảm, suy nghĩ của em dành cho con vật.',
      step3FinalAnswer:
        WRITING_RUBRIC_SUMMARY +
        '\n\nBài văn tham khảo (chú sóc nhỏ ở công viên):\nChủ nhật tuần trước, em được bố mẹ đưa đến công viên. Ở đó, em nhìn thấy một chú sóc nhỏ rất đáng yêu.\nChú sóc có thân hình bé xíu, bộ lông nâu mềm và chiếc bụng trắng nhạt. Đôi mắt đen láy lúc nào cũng nhìn quanh. Hai tai nhỏ dựng đứng trên đầu. Nổi bật nhất là chiếc đuôi dài, xù như một chiếc chổi lông. Bốn chân của chú nhanh nhẹn, những móng nhỏ bám chắc vào thân cây.\nChú chạy thoăn thoắt trên cành, rồi dừng lại ôm một hạt nhỏ bằng hai chân trước. Chú nhấm nháp từng chút, thỉnh thoảng lại ngẩng đầu lên nghe động tĩnh. Chỉ một lát sau, chú đã chuyền sang cành khác, chiếc đuôi rung rung theo từng bước nhảy. Em đứng xa quan sát để không làm chú sợ.\nEm rất thích vẻ nhanh nhẹn của chú sóc. Em mong những hàng cây trong công viên luôn xanh tốt để các con vật có nơi sinh sống.',
    },
    points: 100,
    difficulty: 'nang-cao',
  },

  // ==================== MÃ ĐỀ 106: TẤM THIỆP HOA LÁ ====================
  {
    id: 'tv-d106-q1',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-106',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'mcq',
    passage: PASSAGE_106,
    prompt: 'Câu 1. Hà làm quà tặng cô Hạnh nhân dịp nào?',
    options: [
      { id: 'opt-1', text: 'Ngày Quốc tế Thiếu nhi.' },
      { id: 'opt-2', text: 'Ngày Tết Trung thu.' },
      { id: 'opt-3', text: 'Ngày Nhà giáo Việt Nam.' },
      { id: 'opt-4', text: 'Ngày khai giảng.' },
    ],
    correctOptionId: 'opt-3',
    explanation: 'Đoạn đầu nêu ngày Nhà giáo Việt Nam; đoạn sau ghi sáng ngày 20 tháng 11.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d106-q2',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-106',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'mcq',
    passage: PASSAGE_106,
    prompt: 'Câu 2. Hà dùng những gì để trang trí tấm thiệp?',
    options: [
      { id: 'opt-1', text: 'Hoa hồng tươi và dây ruy băng.' },
      { id: 'opt-2', text: 'Cánh cúc, lá bàng và nhánh cỏ may.' },
      { id: 'opt-3', text: 'Giấy màu và những hạt cườm.' },
      { id: 'opt-4', text: 'Vỏ sò và những viên sỏi.' },
    ],
    correctOptionId: 'opt-2',
    explanation: 'Đoạn ba nêu rõ ba loại hoa lá được Hà nhặt trong vườn: cánh cúc vàng, lá bàng đỏ và vài nhánh cỏ may.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d106-q3',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-106',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'mcq',
    passage: PASSAGE_106,
    prompt: 'Câu 3. Việc Hà cẩn thận dán từng cánh hoa, từng chiếc lá và nắn nót viết lời chúc cho thấy em có đặc điểm gì?',
    options: [
      { id: 'opt-1', text: 'Vội vàng, thiếu kiên nhẫn.' },
      { id: 'opt-2', text: 'Thích khoe khoang với bạn bè.' },
      { id: 'opt-3', text: 'Chỉ muốn mua quà đắt tiền.' },
      { id: 'opt-4', text: 'Khéo léo, chu đáo với cô giáo.' },
    ],
    correctOptionId: 'opt-4',
    explanation: 'Các hành động cẩn thận, nắn nót thể hiện sự khéo léo và chu đáo với cô giáo.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d106-q4',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-106',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'mcq',
    passage: PASSAGE_106,
    prompt: 'Câu 4. Trước khi dán hoa lá lên tấm bìa, Hà đã làm gì để hoa lá phẳng phiu?',
    options: [
      { id: 'opt-1', text: 'Ép hoa lá vào giữa những trang sách cũ.' },
      { id: 'opt-2', text: 'Ngâm hoa lá vào một chậu nước.' },
      { id: 'opt-3', text: 'Buộc hoa lá thành từng bó.' },
      { id: 'opt-4', text: 'Đặt hoa lá vào khung ảnh.' },
    ],
    correctOptionId: 'opt-1',
    explanation: 'Theo trình tự đoạn ba, Hà ép hoa lá vào giữa những trang sách cũ rồi mới dán lên bìa.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d106-q5',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-106',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'essay',
    passage: PASSAGE_106,
    prompt: 'Câu 5. Cô Hạnh đã nhận xét gì về món quà của Hà? Nêu hai ý.',
    explanation:
      'Mỗi ý đúng, khác nhau được 0,5 điểm, tối đa 1 điểm:\n• Do chính tay Hà làm;\n• Không đắt tiền;\n• Chứa đựng tấm lòng của Hà;\n• Khiến cô rất cảm động.',
    essayGuideReference: {
      step1Analysis: 'Đề yêu cầu nêu đúng hai ý nhận xét của cô Hạnh về tấm thiệp của Hà (mỗi ý đúng khác nhau được 0,5 điểm, tối đa 1 điểm).',
      step2Method: 'Đọc lời nói của cô Hạnh với cả lớp ở đoạn áp cuối bài đọc.',
      step3FinalAnswer:
        'Mỗi ý đúng, khác nhau được 0,5 điểm, tối đa 1 điểm (chọn 2 trong các ý sau):\n• Do chính tay Hà làm;\n• Không đắt tiền;\n• Chứa đựng cả tấm lòng của Hà;\n• Khiến cô rất cảm động.',
    },
    points: 10,
    difficulty: 'van-dung',
  },
  {
    id: 'tv-d106-q6',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-106',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'essay',
    passage: PASSAGE_106,
    prompt: 'Câu 6. Từ câu chuyện, em nhận ra điều gì làm nên ý nghĩa của một món quà? Giải thích ngắn gọn.',
    explanation:
      '• Nêu được tình cảm, sự chân thành hoặc công sức của người tặng là điều quan trọng (0,5 điểm).\n• Giải thích bằng chi tiết tấm thiệp nhỏ khiến cô cảm động hoặc lí lẽ phù hợp (0,5 điểm).',
    essayGuideReference: {
      step1Analysis: 'Gồm 2 yêu cầu (mỗi ý 0,5 điểm): nêu điều làm nên ý nghĩa món quà và giải thích ngắn gọn.',
      step2Method: 'Dựa vào cảm xúc xúc động của cô Hạnh khi nhận tấm thiệp hoa lá tuy không đắt tiền nhưng chứa đựng tấm lòng của Hà.',
      step3FinalAnswer:
        '• Điều làm nên ý nghĩa món quà là tình cảm, sự chân thành và công sức của người tặng, chứ không phải giá tiền (0,5 điểm).\n• Giải thích: tấm thiệp hoa lá nhỏ bé của Hà không đắt tiền nhưng tự tay em làm bằng cả tấm lòng nên đã khiến cô Hạnh rất cảm động và nâng niu (0,5 điểm).',
    },
    points: 10,
    difficulty: 'van-dung',
  },
  {
    id: 'tv-d106-q7',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-106',
    topicId: 'tv-cd-doc-hieu',
    lessonId: 'tv-bai-doc-hieu-truyen',
    kind: 'essay',
    passage: PASSAGE_106,
    prompt: 'Câu 7. Nếu muốn cảm ơn một người đã giúp đỡ em mà không có tiền mua quà, em sẽ làm gì? Vì sao?',
    explanation:
      '• Nêu việc cụ thể phù hợp, như viết lời cảm ơn, làm thiệp hoặc giúp lại bằng việc vừa sức (0,5 điểm).\n• Giải thích thể hiện lòng biết ơn chân thành (0,5 điểm).',
    essayGuideReference: {
      step1Analysis: 'Gồm 2 phần (mỗi phần 0,5 điểm): nêu việc làm cụ thể và giải thích lí do.',
      step2Method: 'Chọn một hành động giản dị nhưng chân thành (tự làm thiệp, viết thư cảm ơn, vẽ tranh tặng hoặc giúp lại việc vừa sức).',
      step3FinalAnswer:
        '• Việc làm cụ thể: em sẽ tự làm một tấm thiệp nhỏ, viết lời cảm ơn chân thành hoặc giúp lại người đó bằng những việc vừa sức (0,5 điểm).\n• Lí do: vì những hành động tuy giản dị nhưng thể hiện tấm lòng biết ơn chân thành và khiến người nhận cảm thấy ấm áp (0,5 điểm).',
    },
    points: 10,
    difficulty: 'nang-cao',
  },
  {
    id: 'tv-d106-q8',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-106',
    topicId: 'tv-cd-kien-thuc-tv',
    lessonId: 'tv-bai-tu-loai',
    kind: 'mcq',
    prompt: 'Câu 8. Từ nào sau đây là **danh từ**?',
    options: [
      { id: 'opt-1', text: 'rụt rè' },
      { id: 'opt-2', text: 'nắn nót' },
      { id: 'opt-3', text: 'hoa' },
      { id: 'opt-4', text: 'rực rỡ' },
    ],
    correctOptionId: 'opt-3',
    explanation: '“hoa” gọi tên sự vật (danh từ); các phương án còn lại chỉ hoạt động/cách thức (“nắn nót”) hoặc đặc điểm (“rụt rè”, “rực rỡ”).',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d106-q9',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-106',
    topicId: 'tv-cd-kien-thuc-tv',
    lessonId: 'tv-bai-nhan-hoa-dau-cau',
    kind: 'mcq',
    prompt:
      'Câu 9. Dấu gạch ngang trong đoạn sau có công dụng gì?\nĐể làm thiệp, Hà chuẩn bị:\n– Một tấm bìa trắng;\n– Hoa lá đã ép khô;\n– Hồ dán.',
    options: [
      { id: 'opt-1', text: 'Đánh dấu các ý liệt kê.' },
      { id: 'opt-2', text: 'Nối các từ trong một liên danh.' },
      { id: 'opt-3', text: 'Đánh dấu lời nói của nhân vật.' },
      { id: 'opt-4', text: 'Đánh dấu phần chú thích.' },
    ],
    correctOptionId: 'opt-1',
    explanation: 'Các dấu gạch ngang ở đầu dòng dùng để đánh dấu từng ý liệt kê các đồ dùng Hà chuẩn bị.',
    points: 5,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-d106-q10',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-106',
    topicId: 'tv-cd-kien-thuc-tv',
    lessonId: 'tv-bai-nhan-hoa-dau-cau',
    kind: 'essay',
    prompt: 'Câu 10.\na) Đặt một câu với tính từ “rực rỡ” để tả cảnh vật.\nb) Viết một câu có sử dụng biện pháp nhân hoá để tả một bông hoa.',
    explanation:
      'a) Ví dụ: Những khóm hoa cúc rực rỡ dưới nắng mai. Dùng đúng từ, tả cảnh vật (0,5 điểm); câu đủ ý, đúng ngữ pháp (0,5 điểm).\nb) Ví dụ: Cô hoa cúc mỉm cười đón nắng sớm. Nhân hoá rõ (0,5 điểm); câu đúng yêu cầu, đủ ý (0,5 điểm).',
    essayGuideReference: {
      step1Analysis: 'Gồm 2 câu (mỗi câu 1 điểm): (a) có tính từ “rực rỡ” tả cảnh vật; (b) tả một bông hoa có biện pháp nhân hoá.',
      step2Method: 'Viết câu trọn vẹn ý, đúng ngữ pháp và dấu câu; sử dụng từ gọi người (“cô”, “chị”, “nàng”) hoặc hoạt động của người (“mỉm cười”, “vươn vai”, “múa hát”) để tả bông hoa.',
      step3FinalAnswer:
        '• a) Ví dụ: Những khóm hoa cúc rực rỡ dưới nắng mai. — Dùng đúng từ, tả cảnh vật (0,5 điểm); câu đủ ý, đúng ngữ pháp (0,5 điểm).\n• b) Ví dụ: Cô hoa cúc mỉm cười đón nắng sớm. — Nhân hoá rõ (0,5 điểm); câu đúng yêu cầu, đủ ý (0,5 điểm).',
    },
    points: 20,
    difficulty: 'van-dung',
  },
  {
    id: 'tv-d106-q11',
    subjectId: 'tieng-viet',
    examSetId: 'tv-de-106',
    topicId: 'tv-cd-tap-lam-van',
    lessonId: 'tv-bai-kiem-tra-viet',
    kind: 'essay',
    prompt: 'Phần B – Kiểm tra Viết:\nViết bài văn miêu tả một con vật mà em yêu thích. Nêu tình cảm của em đối với con vật đó.',
    explanation:
      WRITING_RUBRIC_SUMMARY +
      '\n\nBài văn tham khảo (chú gà trống tên Đỏ):\nMỗi lần về thăm bà, em đều chạy ra sân tìm chú gà trống có tên là Đỏ. Chú là con vật em yêu thích nhất trong đàn gà của bà.\nĐỏ có thân hình chắc khỏe, khoác bộ lông óng mượt pha màu đỏ nâu và vàng. Trên đầu chú là chiếc mào đỏ tươi như một chiếc vương miện. Đôi mắt nhỏ, tròn và tinh nhanh. Chiếc mỏ vàng cứng giúp chú nhặt thóc rất khéo. Hai chân có vảy vàng, bước đi vững chãi. Những chiếc lông đuôi cong dài, ánh xanh đen dưới nắng.\nMỗi sáng, Đỏ nhảy lên bậc cao, vươn cổ gáy vang như đánh thức cả khu vườn. Khi bà rải thóc, chú chạy đến, mổ từng hạt rồi ngẩng lên quan sát xung quanh. Những lúc nghỉ ngơi, chú đứng dưới bóng cây, rỉa từng chiếc lông. Em thích giúp bà mang thóc và nước sạch cho đàn gà.\nEm rất yêu chú Đỏ vì chú vừa đẹp vừa nhanh nhẹn. Mỗi khi nghe tiếng gà gáy, em lại nhớ đến ngôi nhà thân thương của bà.',
    essayGuideReference: {
      step1Analysis: 'Đề bài yêu cầu viết bài văn miêu tả một con vật mà em yêu thích và nêu tình cảm của em đối với con vật đó, đủ 3 phần theo Rubric 10 điểm.',
      step2Method:
        '• Mở bài: Giới thiệu con vật em yêu thích và hoàn cảnh em gặp/nuôi con vật.\n• Thân bài: (1) Tả bao quát hình dáng và những bộ phận ngoại hình nổi bật (lông, mào/tai, mắt, chân, đuôi...); (2) Tả các hoạt động, thói quen sinh động hằng ngày.\n• Kết bài: Bày tỏ tình cảm yêu mến và kỉ niệm gắn bó của em với con vật.',
      step3FinalAnswer:
        WRITING_RUBRIC_SUMMARY +
        '\n\nBài văn tham khảo (chú gà trống tên Đỏ):\nMỗi lần về thăm bà, em đều chạy ra sân tìm chú gà trống có tên là Đỏ. Chú là con vật em yêu thích nhất trong đàn gà của bà.\nĐỏ có thân hình chắc khỏe, khoác bộ lông óng mượt pha màu đỏ nâu và vàng. Trên đầu chú là chiếc mào đỏ tươi như một chiếc vương miện. Đôi mắt nhỏ, tròn và tinh nhanh. Chiếc mỏ vàng cứng giúp chú nhặt thóc rất khéo. Hai chân có vảy vàng, bước đi vững chãi. Những chiếc lông đuôi cong dài, ánh xanh đen dưới nắng.\nMỗi sáng, Đỏ nhảy lên bậc cao, vươn cổ gáy vang như đánh thức cả khu vườn. Khi bà rải thóc, chú chạy đến, mổ từng hạt rồi ngẩng lên quan sát xung quanh. Những lúc nghỉ ngơi, chú đứng dưới bóng cây, rỉa từng chiếc lông. Em thích giúp bà mang thóc và nước sạch cho đàn gà.\nEm rất yêu chú Đỏ vì chú vừa đẹp vừa nhanh nhẹn. Mỗi khi nghe tiếng gà gáy, em lại nhớ đến ngôi nhà thân thương của bà.',
    },
    points: 100,
    difficulty: 'nang-cao',
  },

  // ==================== PHIẾU LUYỆN ĐỌC THÀNH TIẾNG (3 BÀI TRÍCH) ====================
  {
    id: 'tv-doc-q1',
    subjectId: 'tieng-viet',
    examSetId: 'tv-doc-thanh-tieng',
    topicId: 'tv-cd-doc-thanh-tieng',
    lessonId: 'tv-bai-doc-thanh-tieng',
    kind: 'essay',
    passage: `RỪNG TRÀM BUỔI SÁNG (trích – 86 tiếng)

Buổi sáng, đất rừng thật là yên tĩnh. Trời không gió, nhưng không khí vẫn mát lạnh. Cái lành lạnh của hơi nước sông ngòi, mương rạch, của đất ẩm và dưỡng khí thảo mộc thở ra từ bình minh. Ánh sáng trong vắt, hơi gợn một chút óng ánh trên những đầu hoa tràm rung rung, khiến ta nhìn cái gì cũng có cảm giác như là nó bao qua một lớp thuỷ tinh. Con Luốc chạy tung tăng sục sạo trong các bụi cây.
(Theo Đoàn Giỏi, Đất rừng phương Nam)`,
    prompt: 'Phiếu đọc số 1: Hãy đọc thành tiếng đoạn văn trên trong khoảng 1 phút (tốc độ 80–90 tiếng/phút, ngắt nghỉ đúng dấu câu) rồi trả lời câu hỏi:\n**Buổi sáng, đất rừng có không khí như thế nào?**',
    explanation: 'Buổi sáng, đất rừng có không khí mát lạnh, yên tĩnh, trời không gió.',
    essayGuideReference: {
      step1Analysis: 'Đọc rõ ràng, đúng tiếng/từ (0,5đ), tốc độ 80–90 tiếng/phút (0,5đ), ngắt nghỉ đúng ngữ điệu (0,5đ) và trả lời câu hỏi nội dung (0,5đ).',
      step2Method: 'Chú ý ngắt hơi sau các dấu phẩy ở câu dài (“của hơi nước sông ngòi, mương rạch, của đất ẩm...”) và tìm ý trả lời ngay hai câu đầu đoạn văn.',
      step3FinalAnswer:
        'Biểu điểm Đọc thành tiếng (2,0 điểm – mỗi tiêu chí có thể cho 0,25 điểm nếu đạt một phần):\n• Đọc rõ tiếng, đúng từ, đủ nghe (0,5 điểm).\n• Tốc độ phù hợp khoảng 80–90 tiếng/phút (0,5 điểm).\n• Ngắt nghỉ hợp lí, ngữ điệu phù hợp (0,5 điểm).\n• Trả lời đúng ý câu hỏi nội dung (0,5 điểm): Buổi sáng, đất rừng có không khí **mát lạnh, yên tĩnh, trời không gió**.',
    },
    points: 20,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-doc-q2',
    subjectId: 'tieng-viet',
    examSetId: 'tv-doc-thanh-tieng',
    topicId: 'tv-cd-doc-thanh-tieng',
    lessonId: 'tv-bai-doc-thanh-tieng',
    kind: 'essay',
    passage: `DẾ MÈN (trích – 84 tiếng)

Bởi tôi ăn uống điều độ và làm việc có chừng mực nên tôi chóng lớn lắm. Chẳng bao lâu tôi đã trở thành một chàng dế thanh niên cường tráng. Đôi càng tôi mẫm bóng. Những cái vuốt ở chân, ở khoeo cứ cứng dần và nhọn hoắt. Thỉnh thoảng, muốn thử sự lợi hại của những chiếc vuốt, tôi co cẳng lên, đạp phanh phách vào các ngọn cỏ. Những ngọn cỏ gãy rạp, y như có nhát dao vừa lia qua.
(Theo Tô Hoài, Dế Mèn phiêu lưu kí)`,
    prompt: 'Phiếu đọc số 2: Hãy đọc thành tiếng đoạn văn trên với giọng tự hào, dứt khoát (khoảng 1 phút) rồi trả lời câu hỏi:\n**Nhờ đâu Dế Mèn chóng lớn?**',
    explanation: 'Dế Mèn chóng lớn nhờ ăn uống điều độ và làm việc có chừng mực.',
    essayGuideReference: {
      step1Analysis: 'Chú ý phát âm rõ các từ gợi tả như “cường tráng”, “mẫm bóng”, “nhọn hoắt”, “phanh phách”, “gãy rạp”.',
      step2Method: 'Đọc với ngữ điệu tự hào của chú Dế Mèn cường tráng; xem ngay câu đầu tiên của đoạn trích để trả lời câu hỏi.',
      step3FinalAnswer:
        'Biểu điểm Đọc thành tiếng (2,0 điểm – mỗi tiêu chí có thể cho 0,25 điểm nếu đạt một phần):\n• Đọc rõ tiếng, đúng từ, đủ nghe (0,5 điểm).\n• Tốc độ phù hợp khoảng 80–90 tiếng/phút (0,5 điểm).\n• Ngắt nghỉ hợp lí, ngữ điệu phù hợp (0,5 điểm).\n• Trả lời đúng ý câu hỏi nội dung (0,5 điểm): Dế Mèn chóng lớn nhờ **ăn uống điều độ và làm việc có chừng mực**.',
    },
    points: 20,
    difficulty: 'co-ban',
  },
  {
    id: 'tv-doc-q3',
    subjectId: 'tieng-viet',
    examSetId: 'tv-doc-thanh-tieng',
    topicId: 'tv-cd-doc-thanh-tieng',
    lessonId: 'tv-bai-doc-thanh-tieng',
    kind: 'essay',
    passage: `VƯỜN NHÀ (trích – 83 tiếng)

Cây mít sum suê bụ bẫm, đầy cành và lá, ở ngay cạnh vại nước. Bóng nó soi xuống làm cho vại nước suốt ngày thêm trong mát lừ. Khi mưa, hứng cái mo cau vào, nó cho đầy nước mưa. Chúng tôi ai cũng yêu nó. Nhưng mỗi một tội: cái việc chính của nó, nó không làm. Ấy là ra quả. Phải ra quả! Có mùa, nó ra được mấy quả. Cả nhà mừng. Nhưng rồi rụng, chỉ còn một quả.
(Theo Duy Khán, Tuổi thơ im lặng)`,
    prompt: 'Phiếu đọc số 3: Hãy đọc thành tiếng đoạn văn trên với giọng kể nhẹ nhàng, nhấn giọng ở câu cảm “Phải ra quả!” rồi trả lời câu hỏi:\n**Cây mít mọc ở đâu?**',
    explanation: 'Cây mít mọc ngay cạnh vại nước.',
    essayGuideReference: {
      step1Analysis: 'Đọc truyền cảm, ngắt nghỉ đúng ở câu ngắn (“Ấy là ra quả. Phải ra quả!”) và trả lời đúng vị trí của cây mít.',
      step2Method: 'Tìm vị trí cây mít ở ngay câu mở đầu: “Cây mít sum suê bụ bẫm, đầy cành và lá, ở ngay cạnh vại nước.”',
      step3FinalAnswer:
        'Biểu điểm Đọc thành tiếng (2,0 điểm – mỗi tiêu chí có thể cho 0,25 điểm nếu đạt một phần):\n• Đọc rõ tiếng, đúng từ, đủ nghe (0,5 điểm).\n• Tốc độ phù hợp khoảng 80–90 tiếng/phút (0,5 điểm).\n• Ngắt nghỉ hợp lí, ngữ điệu phù hợp (0,5 điểm).\n• Trả lời đúng ý câu hỏi nội dung (0,5 điểm): Cây mít mọc **ngay cạnh vại nước**.',
    },
    points: 20,
    difficulty: 'co-ban',
  },
];
