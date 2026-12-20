import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSessionOptionOrders,
  buildSortedSummaryRows,
  canUnlockEssayGuide,
  computeSessionStats,
  evaluateMcqSelection,
  evaluateTrueFalse,
  isSameOrder,
  keyToOptionIndex,
  shuffleOptionsDifferentOrder,
} from './quizEngine';
import type { AttemptAnswer, Question, QuizOption } from '../types';
import { SEED_QUESTION_BANK } from '../data/seedQuestionBank';

const sampleOptions: QuizOption[] = [
  { id: 'opt-1', text: 'Đáp án đúng 425' },
  { id: 'opt-2', text: '4025' },
  { id: 'opt-3', text: '42500' },
  { id: 'opt-4', text: '65' },
];

const sampleMcq: Question = {
  id: 'q-math-1',
  subjectId: 'toan',
  examSetId: 'set-1',
  topicId: 't-1',
  lessonId: 'l-1',
  kind: 'mcq',
  prompt: '$4\\text{ m}^2\\ 25\\text{ dm}^2 = ?$',
  options: sampleOptions,
  correctOptionId: 'opt-1',
  explanation: '400 + 25 = 425',
  points: 10,
  difficulty: 'co-ban',
};

const sampleMcq2: Question = {
  ...sampleMcq,
  id: 'q-math-2',
  prompt: 'Câu 2',
};

const sampleEssay: Question = {
  id: 'q-essay-1',
  subjectId: 'toan',
  examSetId: 'set-1',
  topicId: 't-1',
  lessonId: 'l-1',
  kind: 'essay',
  prompt: 'Tính diện tích hình chữ nhật...',
  explanation: '493 m²',
  points: 20,
  difficulty: 'van-dung',
};

test('shuffleOptionsDifferentOrder always produces a different order than previous attempt', () => {
  const prevOrder = ['opt-1', 'opt-2', 'opt-3', 'opt-4'];
  // Even with a pathological RNG returning 0.9999 every time (which makes Fisher-Yates identity),
  // the deterministic cyclic rotation guarantees a different order.
  const shuffled = shuffleOptionsDifferentOrder(sampleOptions, prevOrder, () => 0.9999);
  assert.equal(shuffled.length, 4);
  assert.equal(
    isSameOrder(
      shuffled.map((o) => o.id),
      prevOrder
    ),
    false
  );
  // Ensure all original IDs are preserved
  assert.deepEqual(
    shuffled.map((o) => o.id).sort(),
    ['opt-1', 'opt-2', 'opt-3', 'opt-4']
  );
});

test('buildSessionOptionOrders guarantees every MCQ changes order on retry', () => {
  const firstRound = buildSessionOptionOrders([sampleMcq, sampleMcq2, sampleEssay]);
  const prevOrderMap: Record<string, string[]> = {
    'q-math-1': firstRound['q-math-1'].map((o) => o.id),
    'q-math-2': firstRound['q-math-2'].map((o) => o.id),
  };

  const retryRound = buildSessionOptionOrders(
    [sampleMcq, sampleMcq2, sampleEssay],
    prevOrderMap
  );

  assert.equal(
    isSameOrder(
      retryRound['q-math-1'].map((o) => o.id),
      prevOrderMap['q-math-1']
    ),
    false
  );
  assert.equal(
    isSameOrder(
      retryRound['q-math-2'].map((o) => o.id),
      prevOrderMap['q-math-2']
    ),
    false
  );
});

test('evaluateMcqSelection matches A/B/C/D keys and grading to the NEW shuffled positions', () => {
  // Suppose after retry, the correct option 'opt-1' moved to slot index 2 (key 'C')
  const shuffled: QuizOption[] = [
    { id: 'opt-3', text: '42500' },
    { id: 'opt-4', text: '65' },
    { id: 'opt-1', text: 'Đáp án đúng 425' },
    { id: 'opt-2', text: '4025' },
  ];

  const keyIdxA = keyToOptionIndex('A')!;
  const resA = evaluateMcqSelection(sampleMcq, shuffled, keyIdxA);
  assert.ok(resA);
  assert.equal(resA.selectedLabel, 'A');
  assert.equal(resA.selectedOptionId, 'opt-3');
  assert.equal(resA.isCorrect, false);
  assert.equal(resA.correctLabel, 'C');

  const keyIdxC = keyToOptionIndex('c')!;
  const resC = evaluateMcqSelection(sampleMcq, shuffled, keyIdxC);
  assert.ok(resC);
  assert.equal(resC.selectedLabel, 'C');
  assert.equal(resC.selectedOptionId, 'opt-1');
  assert.equal(resC.isCorrect, true);
  assert.equal(resC.correctLabel, 'C');
});

test('canUnlockEssayGuide stays locked until student writes and submits work', () => {
  assert.equal(canUnlockEssayGuide('', false), false);
  assert.equal(canUnlockEssayGuide('   ', true), false);
  assert.equal(canUnlockEssayGuide('ab', true), false);
  assert.equal(canUnlockEssayGuide('Chiều dài là 29m', false), false);
  assert.equal(canUnlockEssayGuide('Chiều dài là 29m', true), true);
});

test('buildSortedSummaryRows strictly places wrong answers at the very top', () => {
  const questions = [sampleMcq, sampleMcq2, sampleEssay];
  const shownMap: Record<string, QuizOption[]> = {
    'q-math-1': sampleOptions,
    'q-math-2': [sampleOptions[1], sampleOptions[0], sampleOptions[2], sampleOptions[3]],
  };
  const answers: Record<string, AttemptAnswer> = {
    // Q1 is CORRECT
    'q-math-1': {
      questionId: 'q-math-1',
      kind: 'mcq',
      selectedOptionId: 'opt-1',
      isCorrect: true,
    },
    // Q2 is WRONG (selected index 0 = opt-2)
    'q-math-2': {
      questionId: 'q-math-2',
      kind: 'mcq',
      selectedOptionId: 'opt-2',
      isCorrect: false,
    },
    // Q3 essay completed
    'q-essay-1': {
      questionId: 'q-essay-1',
      kind: 'essay',
      essayText: 'Chiều dài 29m, chiều rộng 17m, diện tích 493m2.',
      essaySubmitted: true,
      isCorrect: null,
    },
  };

  const sorted = buildSortedSummaryRows(questions, answers, shownMap);
  assert.equal(sorted[0].question.id, 'q-math-2');
  assert.equal(sorted[0].status, 'wrong');
  assert.equal(sorted[0].selectedLabel, 'A');
  assert.equal(sorted[0].correctLabel, 'B');

  assert.equal(sorted[1].question.id, 'q-essay-1');
  assert.equal(sorted[1].status, 'essay');

  assert.equal(sorted[2].question.id, 'q-math-1');
  assert.equal(sorted[2].status, 'correct');
});

test('computeSessionStats computes points, accuracy, and stars accurately', () => {
  const questions = [sampleMcq, sampleMcq2, sampleEssay];
  const answers: Record<string, AttemptAnswer> = {
    'q-math-1': { questionId: 'q-math-1', kind: 'mcq', selectedOptionId: 'opt-1', isCorrect: true },
    'q-math-2': { questionId: 'q-math-2', kind: 'mcq', selectedOptionId: 'opt-2', isCorrect: false },
    'q-essay-1': {
      questionId: 'q-essay-1',
      kind: 'essay',
      essayText: 'Bài làm tự luận đầy đủ',
      essaySubmitted: true,
      isCorrect: null,
    },
  };

  const stats = computeSessionStats(questions, answers);
  assert.equal(stats.mcqCorrect, 1);
  assert.equal(stats.mcqWrong, 1);
  assert.equal(stats.essayCompleted, 1);
  assert.equal(stats.earnedPoints, 30);
  assert.equal(stats.maxPoints, 40);
  assert.equal(stats.accuracyPercent, 75);
  assert.equal(stats.starsEarned, 2);
});

test('evaluateTrueFalse, buildSortedSummaryRows, and computeSessionStats handle 4-statement true-false questions', () => {
  const sampleTf: Question = {
    id: 'kh-tf-1',
    subjectId: 'khoa-hoc',
    examSetId: 'kh-de-01',
    topicId: 'kh-cd-thucvat-dongvat',
    lessonId: 'kh-bai-16',
    kind: 'true-false',
    prompt: 'Chọn Đ/S về đàn thỏ',
    statements: [
      { id: 'st-a', label: 'a', text: 'Ý a', isTrue: true, explanation: 'Đúng' },
      { id: 'st-b', label: 'b', text: 'Ý b', isTrue: false, explanation: 'Sai' },
      { id: 'st-c', label: 'c', text: 'Ý c', isTrue: false, explanation: 'Sai' },
      { id: 'st-d', label: 'd', text: 'Ý d', isTrue: true, explanation: 'Đúng' },
    ],
    explanation: 'a) Đ – b) S – c) S – d) Đ',
    points: 20,
    difficulty: 'van-dung',
  };

  // 3 of 4 right => 15 points, not allCorrect => sorted as 'wrong' at top
  const partialChoices = { 'st-a': true, 'st-b': true, 'st-c': false, 'st-d': true };
  const evalPartial = evaluateTrueFalse(sampleTf, partialChoices);
  assert.equal(evalPartial.correctCount, 3);
  assert.equal(evalPartial.earnedPoints, 15);
  assert.equal(evalPartial.allCorrect, false);

  const answers: Record<string, AttemptAnswer> = {
    'q-math-1': { questionId: 'q-math-1', kind: 'mcq', selectedOptionId: 'opt-1', isCorrect: true },
    'kh-tf-1': {
      questionId: 'kh-tf-1',
      kind: 'true-false',
      trueFalseChoices: partialChoices,
      trueFalseSubmitted: true,
      isCorrect: false,
    },
  };

  const rows = buildSortedSummaryRows([sampleMcq, sampleTf], answers, {
    'q-math-1': sampleOptions,
  });
  assert.equal(rows[0].question.id, 'kh-tf-1');
  assert.equal(rows[0].status, 'wrong');
  assert.equal(rows[0].selectedText, 'a) Đ · b) Đ · c) S · d) Đ');
  assert.equal(rows[0].correctText, 'a) Đ · b) S · c) S · d) Đ');
  assert.equal(rows[1].question.id, 'q-math-1');
  assert.equal(rows[1].status, 'correct');

  const stats = computeSessionStats([sampleMcq, sampleTf], answers);
  assert.equal(stats.earnedPoints, 25); // 10 + 15
  assert.equal(stats.maxPoints, 30);
  assert.equal(stats.earnedMatrixPoints, 2.5);
  assert.equal(stats.maxMatrixPoints, 3);
  assert.equal(stats.mcqWrong, 1);
  assert.equal(stats.mcqCorrect, 1);
  assert.equal(stats.isPerfectScore, false);
});

test('matrix scale scoring computes exact 10-point decimals and detects perfect score strictly', async () => {
  const {
    computeMatrixStructure,
    formatMatrixPoints,
    getQuestionMatrixPoints,
  } = await import('./quizEngine');

  assert.equal(formatMatrixPoints(10), '10');
  assert.equal(formatMatrixPoints(0.5), '0,5');
  assert.equal(formatMatrixPoints(9.5), '9,5');
  assert.equal(formatMatrixPoints(8.25), '8,25');
  assert.equal(getQuestionMatrixPoints({ points: 5 }), 0.5);
  assert.equal(getQuestionMatrixPoints({ points: 20 }), 2);

  // Simulate official Toán 4 matrix: 5 MCQ (0.5, 0.5, 1, 0.5, 0.5 = 3đ) + 5 Essay (2, 1, 1, 1, 2 = 7đ) = 10đ
  const toanExam: Question[] = [
    { ...sampleMcq, id: 't1', points: 5 },
    { ...sampleMcq, id: 't2', points: 5 },
    { ...sampleMcq, id: 't3', points: 10 },
    { ...sampleMcq, id: 't4', points: 5 },
    { ...sampleMcq, id: 't5', points: 5 },
    { ...sampleEssay, id: 't6', points: 20 },
    { ...sampleEssay, id: 't7', points: 10 },
    { ...sampleEssay, id: 't8', points: 10 },
    { ...sampleEssay, id: 't9', points: 10 },
    { ...sampleEssay, id: 't10', points: 20 },
  ];

  const structure = computeMatrixStructure(toanExam);
  assert.equal(structure.totalMatrixPoints, 10);
  assert.equal(structure.mcqMatrixPoints, 3);
  assert.equal(structure.essayMatrixPoints, 7);

  // Full perfect answers -> 10/10 and isPerfectScore = true
  const perfectAnswers: Record<string, AttemptAnswer> = {};
  for (const q of toanExam) {
    if (q.kind === 'mcq') {
      perfectAnswers[q.id] = {
        questionId: q.id,
        kind: 'mcq',
        selectedOptionId: 'opt-1',
        isCorrect: true,
      };
    } else {
      perfectAnswers[q.id] = {
        questionId: q.id,
        kind: 'essay',
        essayText: 'Lời giải chi tiết chuẩn lớp 4',
        essaySubmitted: true,
        essaySelfScore: 'dat',
        isCorrect: null,
      };
    }
  }

  const perfectStats = computeSessionStats(toanExam, perfectAnswers);
  assert.equal(perfectStats.earnedMatrixPoints, 10);
  assert.equal(perfectStats.maxMatrixPoints, 10);
  assert.equal(perfectStats.mcqEarnedMatrix, 3);
  assert.equal(perfectStats.essayEarnedMatrix, 7);
  assert.equal(perfectStats.isPerfectScore, true);

  // Miss 1 MCQ worth 0.5đ -> 9.5/10 and isPerfectScore = false
  const almostPerfect: Record<string, AttemptAnswer> = {
    ...perfectAnswers,
    t1: { questionId: 't1', kind: 'mcq', selectedOptionId: 'opt-2', isCorrect: false },
  };
  const partialStats = computeSessionStats(toanExam, almostPerfect);
  assert.equal(partialStats.earnedMatrixPoints, 9.5);
  assert.equal(partialStats.mcqEarnedMatrix, 2.5);
  assert.equal(partialStats.essayEarnedMatrix, 7);
  assert.equal(partialStats.isPerfectScore, false);

  // Mark 1 essay (2đ) as 'can-co-gang' -> half credit (1đ) -> 9/10 and isPerfectScore = false
  const reviewEssay: Record<string, AttemptAnswer> = {
    ...perfectAnswers,
    t6: {
      questionId: 't6',
      kind: 'essay',
      essayText: 'Bài làm còn thiếu bước',
      essaySubmitted: true,
      essaySelfScore: 'can-co-gang',
      isCorrect: null,
    },
  };
  const essayHalfStats = computeSessionStats(toanExam, reviewEssay);
  assert.equal(essayHalfStats.earnedMatrixPoints, 9);
  assert.equal(essayHalfStats.essayEarnedMatrix, 6);
  assert.equal(essayHalfStats.isPerfectScore, false);
});

test('interactive fill-in-the-blank and drag-and-drop ordering evaluate accurately and sort wrong answers to top', async () => {
  const {
    evaluateInteractiveEssay,
    isInteractiveEssay,
    isInteractiveEssayReadyToSubmit,
    normalizeNumericAnswer,
    normalizeTextAnswer,
    reorderItems,
  } = await import('./quizEngine');

  assert.equal(normalizeNumericAnswer(' 378 881 '), '378881');
  assert.equal(normalizeNumericAnswer('378.881'), '378881');
  assert.equal(normalizeNumericAnswer('378\\,881'), '378881');
  assert.equal(normalizeTextAnswer('  Bay   Hơi. ', false), 'bay hơi');
  assert.equal(normalizeTextAnswer('Bay hơi', true), 'bay hoi');

  assert.deepEqual(reorderItems(['a', 'b', 'c', 'd'], 3, 0), ['d', 'a', 'b', 'c']);
  assert.deepEqual(reorderItems(['a', 'b', 'c', 'd'], 1, 2), ['a', 'c', 'b', 'd']);

  const datTinhQuestion: Question = {
    ...sampleEssay,
    id: 'toan-d01-q6',
    points: 20,
    blanks: [
      { id: 'a', label: 'a)', prefix: '$100 + 200 =$', correctAnswer: '300', answerMode: 'number' },
      { id: 'b', label: 'b)', prefix: '$500 - 120 =$', correctAnswer: '380', answerMode: 'number' },
      { id: 'c', label: 'c)', prefix: '$12 \\times 4 =$', correctAnswer: '48', answerMode: 'number' },
      { id: 'd', label: 'd)', prefix: '$80 : 4 =$', correctAnswer: '20', answerMode: 'number' },
    ],
  };

  const hybridOrderingQuestion: Question = {
    ...sampleEssay,
    id: 'toan-d01-q8',
    points: 10,
    ordering: {
      label: 'a) Sắp xếp các số theo thứ tự từ bé đến lớn:',
      directionHint: 'Từ bé đến lớn',
      items: [
        { id: 'n1', text: '518 204' },
        { id: 'n2', text: '512 804' },
        { id: 'n3', text: '581 204' },
        { id: 'n4', text: '512 408' },
      ],
      correctOrder: ['n4', 'n2', 'n1', 'n3'],
    },
    blanks: [
      {
        id: 'b',
        label: 'b)',
        prefix: 'Làm tròn số 518 204 đến hàng nghìn được:',
        correctAnswer: '518 000',
        answerMode: 'number',
      },
    ],
  };

  const khoaHocTextBlankQuestion: Question = {
    ...sampleEssay,
    id: 'kh-01-q6',
    subjectId: 'khoa-hoc',
    points: 10,
    blanks: [
      {
        id: 'a',
        label: 'a)',
        prefix: 'Đá tan thành nước lỏng là hiện tượng',
        correctAnswer: 'Nóng chảy',
        answerMode: 'text',
      },
      {
        id: 'b',
        label: 'b)',
        prefix: 'Nước biến thành hơi nước là hiện tượng',
        correctAnswer: 'Bay hơi',
        answerMode: 'text',
      },
    ],
  };

  assert.equal(isInteractiveEssay(datTinhQuestion), true);
  assert.equal(isInteractiveEssay(sampleEssay), false);
  assert.equal(canUnlockEssayGuide('', false, false), false);
  assert.equal(canUnlockEssayGuide('', false, true), true);

  // Missing one blank => not ready to submit
  assert.equal(
    isInteractiveEssayReadyToSubmit(datTinhQuestion, {
      questionId: 'toan-d01-q6',
      kind: 'essay',
      blankAnswers: { a: '300', b: '380', c: '48' },
      isCorrect: null,
    }),
    false
  );

  // 3 of 4 blanks correct => 1.5/2đ, allCorrect = false
  const partialDatTinhAns: AttemptAnswer = {
    questionId: 'toan-d01-q6',
    kind: 'essay',
    blankAnswers: { a: '300', b: '380', c: '48', d: '25' },
    interactiveSubmitted: true,
    isCorrect: false,
  };
  const eval6 = evaluateInteractiveEssay(datTinhQuestion, partialDatTinhAns);
  assert.equal(eval6.correctCount, 3);
  assert.equal(eval6.totalCount, 4);
  assert.equal(eval6.earnedMatrixPoints, 1.5);
  assert.equal(eval6.allCorrect, false);

  // Hybrid ordering correct + rounding correct (with space-stripped input) => 1/1đ, allCorrect = true
  const perfectHybridAns: AttemptAnswer = {
    questionId: 'toan-d01-q8',
    kind: 'essay',
    orderingIds: ['n4', 'n2', 'n1', 'n3'],
    blankAnswers: { b: '518000' },
    interactiveSubmitted: true,
    isCorrect: true,
  };
  const eval8 = evaluateInteractiveEssay(hybridOrderingQuestion, perfectHybridAns);
  assert.equal(eval8.orderingCorrect, true);
  assert.equal(eval8.blankResults.b, true);
  assert.equal(eval8.earnedMatrixPoints, 1);
  assert.equal(eval8.allCorrect, true);

  // Vietnamese diacritic-tolerant matching for Khoa học text blanks
  const khoaHocAns: AttemptAnswer = {
    questionId: 'kh-01-q6',
    kind: 'essay',
    blankAnswers: { a: 'nong chay', b: '  Bay hơi ' },
    interactiveSubmitted: true,
    isCorrect: true,
  };
  const evalKh = evaluateInteractiveEssay(khoaHocTextBlankQuestion, khoaHocAns);
  assert.equal(evalKh.allCorrect, true);
  assert.equal(evalKh.earnedMatrixPoints, 1);

  // Summary sorting places partial-wrong interactive essay at the top
  const rows = buildSortedSummaryRows(
    [hybridOrderingQuestion, datTinhQuestion, khoaHocTextBlankQuestion],
    {
      'toan-d01-q8': perfectHybridAns,
      'toan-d01-q6': partialDatTinhAns,
      'kh-01-q6': khoaHocAns,
    },
    {}
  );
  assert.equal(rows[0].question.id, 'toan-d01-q6');
  assert.equal(rows[0].status, 'wrong');
  assert.equal(rows[0].earnedMatrixPoints, 1.5);
  assert.equal(rows[1].status, 'correct');
  assert.equal(rows[2].status, 'correct');

  const stats = computeSessionStats(
    [hybridOrderingQuestion, datTinhQuestion, khoaHocTextBlankQuestion],
    {
      'toan-d01-q8': perfectHybridAns,
      'toan-d01-q6': partialDatTinhAns,
      'kh-01-q6': khoaHocAns,
    }
  );
  assert.equal(stats.earnedMatrixPoints, 3.5);
  assert.equal(stats.maxMatrixPoints, 4);
  assert.equal(stats.isPerfectScore, false);
});

test('source matrix answer keys are present on all essay questions across all 5 subjects', () => {
  const essayQuestions = SEED_QUESTION_BANK.questions.filter((q) => q.kind === 'essay');
  assert.ok(essayQuestions.length > 0, 'Expected essay questions in seed bank');

  for (const q of essayQuestions) {
    assert.ok(
      q.explanation.trim().length > 0,
      `Essay question ${q.id} is missing explanation`
    );
    assert.ok(
      q.essayGuideReference?.step3FinalAnswer &&
        q.essayGuideReference.step3FinalAnswer.trim().length > 0,
      `Essay question ${q.id} is missing essayGuideReference.step3FinalAnswer`
    );
  }

  // All 15 Toán Câu 9 (Tính bằng cách thuận tiện) and Câu 10 (Toán có lời văn) include per-step (0,5 điểm) matrix scoring
  const toanQ9Q10 = essayQuestions.filter(
    (q) => q.subjectId === 'toan' && /-q(9|10)$/.test(q.id)
  );
  assert.equal(toanQ9Q10.length, 30, 'Expected 15 Toán Q9 + 15 Toán Q10 questions');
  for (const q of toanQ9Q10) {
    assert.match(
      q.essayGuideReference!.step3FinalAnswer,
      /\(0,5 điểm\)/,
      `Toán question ${q.id} should include (0,5 điểm) matrix breakdown`
    );
  }

  // 70 sets (Toán 15, Khoa học 15, LSĐL 15, Công nghệ 15, Tiếng Anh 10) total 100 internal points (10đ matrix)
  const tenPointSets = SEED_QUESTION_BANK.examSets.filter(
    (s) => s.subjectId !== 'tieng-viet'
  );
  assert.equal(tenPointSets.length, 70, 'Expected 70 10-point exam sets across 5 subjects');
  for (const examSet of tenPointSets) {
    const qs = SEED_QUESTION_BANK.questions.filter((q) => q.examSetId === examSet.id);
    const totalPoints = qs.reduce((sum, q) => sum + q.points, 0);
    assert.equal(
      totalPoints,
      100,
      `Exam set ${examSet.id} (${examSet.title}) should total 100 internal points (10đ), got ${totalPoints}`
    );
  }

  // Tiếng Việt 6 main sets: Phần A-II (Đọc hiểu 5đ + KTTV 3đ = 8đ) + Phần B (Kiểm tra Viết = 10đ) = 18đ (180 internal)
  const tvMainSets = SEED_QUESTION_BANK.examSets.filter(
    (s) => s.subjectId === 'tieng-viet' && s.id !== 'tv-doc-thanh-tieng'
  );
  assert.equal(tvMainSets.length, 6, 'Expected 6 main Tiếng Việt exam sets');
  for (const examSet of tvMainSets) {
    const qs = SEED_QUESTION_BANK.questions.filter((q) => q.examSetId === examSet.id);
    assert.equal(qs.length, 11, `${examSet.id} should have 11 questions`);
    const partASum = qs.slice(0, 10).reduce((sum, q) => sum + q.points, 0);
    const partBSum = qs[10].points;
    assert.equal(partASum, 80, `${examSet.id} Phần A-II (Câu 1–10) should total 8đ (80)`);
    assert.equal(partBSum, 100, `${examSet.id} Phần B (Câu 11 Kiểm tra Viết) should equal 10đ (100)`);
    for (const q of qs.filter((item) => item.kind === 'essay')) {
      assert.match(
        q.essayGuideReference!.step3FinalAnswer,
        /(0,5 điểm|1,0 điểm)/,
        `${q.id} Step 3 should include explicit source point breakdown`
      );
    }
  }
});

test('Tiếng Việt Kiểm tra Viết uses Viết bài văn miêu tả con vật everywhere', () => {
  const forbidden = /(cây cối|cây bóng mát|cây ăn quả|cây hoa|thuật lại)/i;

  const writingTopic = SEED_QUESTION_BANK.topics.find((t) => t.id === 'tv-cd-tap-lam-van');
  assert.ok(writingTopic, 'Missing tv-cd-tap-lam-van topic');
  assert.match(writingTopic.title, /miêu tả con vật/i);
  assert.doesNotMatch(`${writingTopic.title} ${writingTopic.description}`, forbidden);

  const writingLesson = SEED_QUESTION_BANK.lessons.find((l) => l.id === 'tv-bai-kiem-tra-viet');
  assert.ok(writingLesson, 'Missing tv-bai-kiem-tra-viet lesson');
  assert.match(writingLesson.title, /miêu tả con vật/i);
  assert.doesNotMatch(writingLesson.title, forbidden);

  const writingIds = [
    'tv-d101-q11',
    'tv-d102-q11',
    'tv-d103-q11',
    'tv-d104-q11',
    'tv-d105-q11',
    'tv-d106-q11',
  ];
  for (const id of writingIds) {
    const q = SEED_QUESTION_BANK.questions.find((item) => item.id === id);
    assert.ok(q, `Missing Tiếng Việt writing question ${id}`);
    assert.match(
      q.prompt,
      /miêu tả\s+(một\s+)?con vật/i,
      `${id} prompt should ask to describe an animal`
    );
    const combinedText = [
      q.prompt,
      q.explanation,
      q.essayGuideReference?.step1Analysis ?? '',
      q.essayGuideReference?.step2Method ?? '',
      q.essayGuideReference?.step3FinalAnswer ?? '',
    ].join('\n');
    assert.doesNotMatch(combinedText, forbidden, `${id} still contains old writing topic text`);
  }
});

test('Khoa học Mã đề 11–13 are tagged as Ôn tập dựa theo đề cương chính thức with 6đ Trắc nghiệm + 4đ Tự luận', async () => {
  const { computeMatrixStructure, evaluateInteractiveEssay } = await import('./quizEngine');

  const outlineSetIds = ['kh-de-11', 'kh-de-12', 'kh-de-13'];
  for (const setId of outlineSetIds) {
    const examSet = SEED_QUESTION_BANK.examSets.find((s) => s.id === setId);
    assert.ok(examSet, `Missing exam set ${setId}`);
    assert.equal(examSet.category, 'de-cuong-chinh-thuc');
    assert.equal(examSet.categoryLabel, 'Ôn tập dựa theo đề cương chính thức');

    const qs = SEED_QUESTION_BANK.questions.filter((q) => q.examSetId === setId);
    assert.equal(qs.length, 11, `${setId} should contain 11 questions`);

    const structure = computeMatrixStructure(qs);
    assert.equal(structure.totalMatrixPoints, 10, `${setId} total should be 10đ`);
    assert.equal(structure.mcqMatrixPoints, 6, `${setId} Trắc nghiệm should be 6đ`);
    assert.equal(structure.essayMatrixPoints, 4, `${setId} Tự luận should be 4đ`);
  }

  // Verify Đề 11 Câu 3 (matching 4x0.25đ) & Câu 4 (word-bank cloze 4x0.25đ) credit under Trắc nghiệm
  const de11Qs = SEED_QUESTION_BANK.questions.filter((q) => q.examSetId === 'kh-de-11');
  const q3 = de11Qs.find((q) => q.id === 'kh-11-q3')!;
  const q4 = de11Qs.find((q) => q.id === 'kh-11-q4')!;

  const q3Ans: AttemptAnswer = {
    questionId: q3.id,
    kind: 'essay',
    blankAnswers: { m1: 'b', m2: 'd', m3: 'a', m4: 'c' },
    interactiveSubmitted: true,
    isCorrect: true,
  };
  const q4Ans: AttemptAnswer = {
    questionId: q4.id,
    kind: 'essay',
    blankAnswers: { b1: 'khong khi', b2: 'nhiệt độ', b3: 'phat trien', b4: 'yếu tố' },
    interactiveSubmitted: true,
    isCorrect: true,
  };

  const eval3 = evaluateInteractiveEssay(q3, q3Ans);
  const eval4 = evaluateInteractiveEssay(q4, q4Ans);
  assert.equal(eval3.allCorrect, true);
  assert.equal(eval3.earnedMatrixPoints, 1);
  assert.equal(eval4.allCorrect, true);
  assert.equal(eval4.earnedMatrixPoints, 1);

  const stats = computeSessionStats(de11Qs, {
    [q3.id]: q3Ans,
    [q4.id]: q4Ans,
  });
  assert.equal(stats.mcqMaxMatrix, 6);
  assert.equal(stats.essayMaxMatrix, 4);
  assert.equal(stats.mcqEarnedMatrix, 2);
  assert.equal(stats.essayEarnedMatrix, 0);
  assert.equal(stats.earnedMatrixPoints, 2);
});

test('Lịch sử & Địa lí official-outline sets are numbered Đề thi thử 01, 02, 03 with 6đ Trắc nghiệm + 4đ Tự luận', async () => {
  const { computeMatrixStructure, evaluateInteractiveEssay } = await import('./quizEngine');

  const expectedSets = [
    { id: 'lsdl-de-dc-01', title: 'Lịch sử & Địa lí 4 – Đề thi thử 01', level: 'Đề thi thử 01' },
    { id: 'lsdl-de-dc-02', title: 'Lịch sử & Địa lí 4 – Đề thi thử 02', level: 'Đề thi thử 02' },
    { id: 'lsdl-de-dc-03', title: 'Lịch sử & Địa lí 4 – Đề thi thử 03', level: 'Đề thi thử 03' },
  ];

  for (const spec of expectedSets) {
    const examSet = SEED_QUESTION_BANK.examSets.find((s) => s.id === spec.id);
    assert.ok(examSet, `Missing exam set ${spec.id}`);
    assert.equal(examSet.title, spec.title);
    assert.equal(examSet.level, spec.level);
    assert.equal(examSet.category, 'de-cuong-chinh-thuc');
    assert.equal(examSet.categoryLabel, 'Ôn tập dựa theo đề cương chính thức');

    const qs = SEED_QUESTION_BANK.questions.filter((q) => q.examSetId === spec.id);
    assert.equal(qs.length, 9, `${spec.id} should contain 9 questions`);

    const structure = computeMatrixStructure(qs);
    assert.equal(structure.totalMatrixPoints, 10, `${spec.id} total should be 10đ`);
    assert.equal(structure.mcqMatrixPoints, 6, `${spec.id} Trắc nghiệm should be 6đ`);
    assert.equal(structure.essayMatrixPoints, 4, `${spec.id} Tự luận should be 4đ`);
  }

  // Verify Đề số 01 Câu 5 (4 matching pairs x 0.5đ = 2đ) credits into Trắc nghiệm
  const de01Qs = SEED_QUESTION_BANK.questions.filter((q) => q.examSetId === 'lsdl-de-dc-01');
  const q5 = de01Qs.find((q) => q.id === 'lsdl-dc01-q5')!;
  const q5Ans: AttemptAnswer = {
    questionId: q5.id,
    kind: 'essay',
    blankAnswers: { m1: 'c', m2: 'd', m3: 'b', m4: 'a' },
    interactiveSubmitted: true,
    isCorrect: true,
  };
  const eval5 = evaluateInteractiveEssay(q5, q5Ans);
  assert.equal(eval5.allCorrect, true);
  assert.equal(eval5.earnedMatrixPoints, 2);

  const stats = computeSessionStats(de01Qs, { [q5.id]: q5Ans });
  assert.equal(stats.mcqMaxMatrix, 6);
  assert.equal(stats.essayMaxMatrix, 4);
  assert.equal(stats.mcqEarnedMatrix, 2);
  assert.equal(stats.essayEarnedMatrix, 0);
});

test('Công nghệ official-outline sets 01–03 have 5đ Trắc nghiệm + 5đ Tự luận and support swapped blank rows in Câu 6', async () => {
  const {
    computeMatrixStructure,
    evaluateInteractiveEssay,
    isInteractiveEssayReadyToSubmit,
  } = await import('./quizEngine');

  const expectedSets = [
    { id: 'cn-de-dc-01', title: 'Công nghệ 4 – Đề thi thử 01', level: 'Đề thi thử 01' },
    { id: 'cn-de-dc-02', title: 'Công nghệ 4 – Đề thi thử 02', level: 'Đề thi thử 02' },
    { id: 'cn-de-dc-03', title: 'Công nghệ 4 – Đề thi thử 03', level: 'Đề thi thử 03' },
  ];

  for (const spec of expectedSets) {
    const examSet = SEED_QUESTION_BANK.examSets.find((s) => s.id === spec.id);
    assert.ok(examSet, `Missing exam set ${spec.id}`);
    assert.equal(examSet.title, spec.title);
    assert.equal(examSet.level, spec.level);
    assert.equal(examSet.category, 'de-cuong-chinh-thuc');
    assert.equal(examSet.categoryLabel, 'Ôn tập dựa theo đề cương chính thức');

    const qs = SEED_QUESTION_BANK.questions.filter((q) => q.examSetId === spec.id);
    assert.equal(qs.length, 11, `${spec.id} should contain 11 items`);

    const structure = computeMatrixStructure(qs);
    assert.equal(structure.totalMatrixPoints, 10, `${spec.id} total should be 10đ`);
    assert.equal(structure.mcqMatrixPoints, 5, `${spec.id} Trắc nghiệm should be 5đ`);
    assert.equal(structure.essayMatrixPoints, 5, `${spec.id} Tự luận should be 5đ`);
  }

  // Verify Đề 01 Câu 3 (word-bank), Câu 4 (2-pair match), Câu 5 (2-item Đ/S), Câu 6 (hybrid fill + match)
  const de01Qs = SEED_QUESTION_BANK.questions.filter((q) => q.examSetId === 'cn-de-dc-01');
  const q3 = de01Qs.find((q) => q.id === 'cn-dc01-q3')!;
  const q4 = de01Qs.find((q) => q.id === 'cn-dc01-q4')!;
  const q5 = de01Qs.find((q) => q.id === 'cn-dc01-q5')!;
  const q6 = de01Qs.find((q) => q.id === 'cn-dc01-q6')!;

  // Câu 6 cannot submit if Cột B blank rows are empty
  assert.equal(
    isInteractiveEssayReadyToSubmit(q6, {
      questionId: q6.id,
      kind: 'essay',
      blankAnswers: { m1: 'd', m2: 'c', m3: 'a', m4: 'b' },
      isCorrect: null,
    }),
    false
  );

  // Câu 6 with SWAPPED Cột B rows (b = Cho giá thể vào chậu, c = Tưới nước) and matching links (2->b, 4->c) gets full 1đ!
  const q6SwappedAns: AttemptAnswer = {
    questionId: q6.id,
    kind: 'essay',
    blankAnswers: {
      'right-b': 'Cho giá thể vào chậu',
      'right-c': 'Tưới nước',
      m1: 'd',
      m2: 'b',
      m3: 'a',
      m4: 'c',
    },
    interactiveSubmitted: true,
    isCorrect: true,
  };
  assert.equal(isInteractiveEssayReadyToSubmit(q6, q6SwappedAns), true);
  const eval6 = evaluateInteractiveEssay(q6, q6SwappedAns);
  assert.equal(eval6.allCorrect, true);
  assert.equal(eval6.earnedMatrixPoints, 1);

  const q3Ans: AttemptAnswer = {
    questionId: q3.id,
    kind: 'essay',
    blankAnswers: { b1: 'cắt tỉa', b2: 'phát triển', b3: 'bảo vệ', b4: 'phá hoại' },
    interactiveSubmitted: true,
    isCorrect: true,
  };
  const q4Ans: AttemptAnswer = {
    questionId: q4.id,
    kind: 'essay',
    blankAnswers: { m1: 'b', m2: 'a' },
    interactiveSubmitted: true,
    isCorrect: true,
  };
  const q5Ans: AttemptAnswer = {
    questionId: q5.id,
    kind: 'true-false',
    trueFalseChoices: { 'st-a': true, 'st-b': false },
    trueFalseSubmitted: true,
    isCorrect: true,
  };

  const stats = computeSessionStats(de01Qs, {
    [q3.id]: q3Ans,
    [q4.id]: q4Ans,
    [q5.id]: q5Ans,
    [q6.id]: q6SwappedAns,
  });
  assert.equal(stats.mcqMaxMatrix, 5);
  assert.equal(stats.essayMaxMatrix, 5);
  assert.equal(stats.mcqEarnedMatrix, 3); // Câu 3 (1đ) + Câu 4 (1đ) + Câu 5 (1đ)
  assert.equal(stats.essayEarnedMatrix, 1); // Câu 6 (1đ)
  assert.equal(stats.earnedMatrixPoints, 4);
});

test('Công nghệ official source outline (Đề cương chính thức) is prioritized first with 31 questions and 5 authentic images', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    computeMatrixStructure,
    evaluateInteractiveEssay,
    evaluateTrueFalse,
    isInteractiveEssayReadyToSubmit,
  } = await import('./quizEngine');

  const cnSets = SEED_QUESTION_BANK.examSets.filter((s) => s.subjectId === 'cong-nghe');
  assert.equal(cnSets[0]?.id, 'cn-de-cuong-chinh-thuc');
  assert.equal(cnSets[0]?.category, 'de-cuong-goc');
  assert.equal(cnSets[0]?.categoryLabel, 'Đề cương chính thức');

  const outlineQs = SEED_QUESTION_BANK.questions.filter(
    (q) => q.examSetId === 'cn-de-cuong-chinh-thuc'
  );
  assert.equal(outlineQs.length, 31, 'Expected 21 Part 1 + 10 Part 2 questions');

  const structure = computeMatrixStructure(outlineQs);
  assert.equal(structure.totalMatrixPoints, 10);
  assert.equal(structure.mcqMatrixPoints, 5);
  assert.equal(structure.essayMatrixPoints, 5);

  // Verify all 5 extracted images exist on disk
  const imagePaths = new Set<string>();
  for (const q of outlineQs) {
    if (q.imageUrl) imagePaths.add(q.imageUrl);
    for (const b of q.blanks ?? []) {
      if (b.imageUrl) imagePaths.add(b.imageUrl);
    }
  }
  assert.equal(imagePaths.size, 5, 'Expected 5 authentic images in Công nghệ Đề cương chính thức');
  for (const rel of imagePaths) {
    const abs = path.join(process.cwd(), 'public', rel.replace(/^\//, ''));
    assert.ok(fs.existsSync(abs), `Missing Công nghệ image asset: ${rel}`);
  }

  // Verify Câu 16 (7-item ✓/× giá thể)
  const q16 = outlineQs.find((q) => q.id === 'cn-dcg-p1-q16')!;
  const eval16 = evaluateTrueFalse(q16, {
    'st-1': true,
    'st-2': true,
    'st-3': false,
    'st-4': false,
    'st-5': true,
    'st-6': true,
    'st-7': false,
  });
  assert.equal(eval16.allCorrect, true);

  // Verify Câu 21 (swapped Cột B blanks)
  const q21 = outlineQs.find((q) => q.id === 'cn-dcg-p1-q21')!;
  const q21Ans: AttemptAnswer = {
    questionId: q21.id,
    kind: 'essay',
    blankAnswers: {
      'right-b': 'Tưới nước',
      'right-c': 'Cho giá thể vào chậu',
      m1: 'd',
      m2: 'c',
      m3: 'a',
      m4: 'b',
    },
    interactiveSubmitted: true,
    isCorrect: true,
  };
  assert.equal(isInteractiveEssayReadyToSubmit(q21, q21Ans), true);
  assert.equal(evaluateInteractiveEssay(q21, q21Ans).allCorrect, true);

  // Verify Phần 2 Câu 3 (4 pot picture drag-and-drop)
  const p2q3 = outlineQs.find((q) => q.id === 'cn-dcg-p2-q3')!;
  const p2q3Eval = evaluateInteractiveEssay(p2q3, {
    questionId: p2q3.id,
    kind: 'essay',
    blankAnswers: {
      'pot-1': 'Chậu bằng nhựa',
      'pot-2': 'Chậu bằng gốm sứ',
      'pot-3': 'Chậu bằng gỗ',
      'pot-4': 'Chậu bằng thuỷ tinh',
    },
    interactiveSubmitted: true,
    isCorrect: true,
  });
  assert.equal(p2q3Eval.allCorrect, true);
  assert.equal(p2q3Eval.earnedMatrixPoints, 0.5);
});

test('Khoa học and Lịch sử & Địa lí official source outlines (Đề cương chính thức) are prioritized first with accurate grading', async () => {
  const {
    computeMatrixStructure,
    evaluateInteractiveEssay,
    evaluateTrueFalse,
  } = await import('./quizEngine');

  // 1. Khoa học Đề cương chính thức
  const khSets = SEED_QUESTION_BANK.examSets.filter((s) => s.subjectId === 'khoa-hoc');
  assert.equal(khSets[0]?.id, 'kh-de-cuong-chinh-thuc');
  assert.equal(khSets[0]?.category, 'de-cuong-goc');
  assert.equal(khSets[0]?.categoryLabel, 'Đề cương chính thức');

  const khQs = SEED_QUESTION_BANK.questions.filter(
    (q) => q.examSetId === 'kh-de-cuong-chinh-thuc'
  );
  assert.equal(khQs.length, 29, 'Expected 18 Part I + 11 Part II questions in Khoa học Đề cương');
  const khMatrix = computeMatrixStructure(khQs);
  assert.equal(khMatrix.totalMatrixPoints, 10);

  // Verify Khoa học Câu 17 (Bảng 3 Thực vật / Động vật)
  const kh17c = khQs.find((q) => q.id === 'kh-dcg-p1-q17c')!;
  const eval17c = evaluateTrueFalse(kh17c, {
    'st-1': true,
    'st-2': false,
    'st-3': true,
    'st-4': false,
  });
  assert.equal(eval17c.allCorrect, true);

  // 2. Lịch sử & Địa lí Đề cương chính thức
  const lsdlSets = SEED_QUESTION_BANK.examSets.filter(
    (s) => s.subjectId === 'lich-su-dia-ly'
  );
  assert.equal(lsdlSets[0]?.id, 'lsdl-de-cuong-chinh-thuc');
  assert.equal(lsdlSets[0]?.category, 'de-cuong-goc');
  assert.equal(lsdlSets[0]?.categoryLabel, 'Đề cương chính thức');

  const lsdlQs = SEED_QUESTION_BANK.questions.filter(
    (q) => q.examSetId === 'lsdl-de-cuong-chinh-thuc'
  );
  assert.equal(lsdlQs.length, 25, 'Expected 15 Part I + 10 Part 2 questions in LSĐL Đề cương');
  const lsdlMatrix = computeMatrixStructure(lsdlQs);
  assert.equal(lsdlMatrix.totalMatrixPoints, 10);
  assert.equal(lsdlMatrix.mcqMatrixPoints, 6);
  assert.equal(lsdlMatrix.essayMatrixPoints, 4);

  // Verify LSĐL Câu 13 (Bảng 1 matching)
  const lsdl13a = lsdlQs.find((q) => q.id === 'lsdl-dcg-p1-q13a')!;
  const eval13a = evaluateInteractiveEssay(lsdl13a, {
    questionId: lsdl13a.id,
    kind: 'essay',
    blankAnswers: { m1: 'c', m2: 'd', m3: 'b', m4: 'a' },
    interactiveSubmitted: true,
    isCorrect: true,
  });
  assert.equal(eval13a.allCorrect, true);
  assert.equal(eval13a.earnedMatrixPoints, 0.8);
});

test('Tiếng Anh 4 official-outline bank includes all 25 Parts, valid extracted images, and accurate grading', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { evaluateInteractiveEssay, evaluateTrueFalse } = await import('./quizEngine');

  assert.equal(SEED_QUESTION_BANK.subjects.length, 6, 'Expected 6 subjects including Tiếng Anh');
  const taSubject = SEED_QUESTION_BANK.subjects.find((s) => s.id === 'tieng-anh');
  assert.ok(taSubject, 'Missing tieng-anh subject');

  const taSets = SEED_QUESTION_BANK.examSets.filter((s) => s.subjectId === 'tieng-anh');
  assert.equal(taSets.length, 10, 'Expected 5 Tiếng Anh official-outline sets + 5 mock exams');

  const taOutlineSets = taSets.filter((s) => s.category === 'de-cuong-goc');
  const taMockSets = taSets.filter((s) => s.category === 'de-cuong-chinh-thuc');
  assert.equal(taOutlineSets.length, 5, 'Expected 5 Bước 1 official-outline sets');
  assert.equal(taMockSets.length, 5, 'Expected 5 Bước 2 mock exam sets');
  for (const set of taOutlineSets) {
    assert.equal(set.categoryLabel, 'Đề cương chính thức');
  }
  for (const set of taMockSets) {
    assert.equal(set.categoryLabel, 'Bộ đề thi thử cuối HK1 (Có file nghe)');
  }

  const taQuestions = SEED_QUESTION_BANK.questions.filter((q) => q.subjectId === 'tieng-anh');
  assert.ok(taQuestions.length >= 47, 'Expected all 25 Parts (47+ question entries)');

  // Verify every Part 1 .. Part 25 appears in prompts and no school header leaks
  const allPromptsText = taQuestions.map((q) => `${q.prompt}\n${q.explanation}`).join('\n');
  for (let p = 1; p <= 25; p++) {
    assert.match(allPromptsText, new RegExp(`Part ${p}\\b`), `Missing Part ${p} in Tiếng Anh bank`);
  }
  assert.doesNotMatch(allPromptsText, /vo van tan|võ văn tần/i, 'School header must not appear');

  // Verify every referenced image asset exists on disk in public/
  const referencedImages = new Set<string>();
  for (const q of taQuestions) {
    if (q.imageUrl) referencedImages.add(q.imageUrl);
    for (const b of q.blanks ?? []) {
      if (b.imageUrl) referencedImages.add(b.imageUrl);
      if (b.answerImageUrl) referencedImages.add(b.answerImageUrl);
    }
    for (const st of q.statements ?? []) {
      if (st.imageUrl) referencedImages.add(st.imageUrl);
    }
  }
  assert.equal(referencedImages.size, 57, 'Expected all 57 extracted PDF image assets referenced');
  for (const urlPath of referencedImages) {
    const absPath = path.join(process.cwd(), 'public', urlPath.replace(/^\//, ''));
    assert.ok(fs.existsSync(absPath), `Missing extracted image asset on disk: ${urlPath}`);
  }

  // Test Part 3 contraction & curly-apostrophe tolerance
  const part3 = taQuestions.find((q) => q.id === 'ta-dc1-p3')!;
  const p3Eval = evaluateInteractiveEssay(part3, {
    questionId: part3.id,
    kind: 'essay',
    blankAnswers: {
      'p3-1': 'Nice to see you again',
      'p3-2': 'Where are you from? – I’m from Japan.',
      'p3-3': 'Where is he from? - He is from Australia.',
      'p3-4': "Where's she from? - She's from America.",
      'p3-5': "Where is he from? He's from Singapore",
    },
    interactiveSubmitted: true,
    isCorrect: null,
  });
  assert.equal(p3Eval.allCorrect, true);
  assert.equal(p3Eval.earnedMatrixPoints, 2);

  // Test Part 5 interactive clock drawing grading
  const part5 = taQuestions.find((q) => q.id === 'ta-dc1-p5')!;
  const p5Eval = evaluateInteractiveEssay(part5, {
    questionId: part5.id,
    kind: 'essay',
    blankAnswers: {
      'p5-1': '6:30',
      'p5-2': '10:00',
      'p5-3': '7:15',
      'p5-4': '4:45',
      'p5-5': '11:00',
      'p5-6': '9:15',
    },
    interactiveSubmitted: true,
    isCorrect: null,
  });
  assert.equal(p5Eval.allCorrect, true);
  assert.equal(p5Eval.earnedMatrixPoints, 2);

  // Test Part 24 tick (✓) / cross (×) evaluation and summary label formatting
  const part24 = taQuestions.find((q) => q.id === 'ta-dc5-p24')!;
  const p24Tf = evaluateTrueFalse(part24, {
    'p24-1': true,
    'p24-2': false,
    'p24-3': false,
    'p24-4': true,
  });
  assert.equal(p24Tf.allCorrect, true);
  assert.equal(p24Tf.earnedMatrixPoints, 1.5);
  const summaryRows = buildSortedSummaryRows(
    [part24],
    {
      [part24.id]: {
        questionId: part24.id,
        kind: 'true-false',
        trueFalseChoices: { 'p24-1': true, 'p24-2': false, 'p24-3': false, 'p24-4': true },
        trueFalseSubmitted: true,
        isCorrect: true,
      },
    },
    {}
  );
  assert.equal(summaryRows[0].correctText, '1) ✓ · 2) × · 3) × · 4) ✓');
});

test('Tiếng Anh 4 refined interactive formats (Parts 2, 4, 6, 8, 11, 12, 13, 14, 15, 16, 19, 20, 22, 23)', async () => {
  const { evaluateInteractiveEssay, isInteractiveEssayReadyToSubmit } = await import(
    './quizEngine'
  );
  const byId = (id: string) => {
    const found = SEED_QUESTION_BANK.questions.find((q) => q.id === id);
    assert.ok(found, `Missing question ${id}`);
    return found;
  };

  // 1. Part 2, 13, 14: wordOrderTokens for drag-or-click sentence building
  for (const id of ['ta-dc1-p2', 'ta-dc3-p13', 'ta-dc3-p14']) {
    const q = byId(id);
    assert.ok((q.blanks?.length ?? 0) >= 5, `${id} should have blanks`);
    for (const b of q.blanks!) {
      assert.ok(
        (b.wordOrderTokens?.length ?? 0) >= 4,
        `${id}/${b.id} must define wordOrderTokens`
      );
    }
  }

  // 2. Part 6 & 8: exact missing-letter template length === correctAnswer length, rejects incomplete "_"
  for (const id of ['ta-dc2-p6', 'ta-dc2-p8']) {
    const q = byId(id);
    for (const b of q.blanks!) {
      const tpl = b.letterTemplate ?? '';
      assert.ok(tpl.length > 0, `${id}/${b.id} must define letterTemplate`);
      assert.equal(
        tpl.length,
        b.correctAnswer.length,
        `${id}/${b.id} letterTemplate "${tpl}" length must match "${b.correctAnswer}"`
      );
      for (let i = 0; i < tpl.length; i++) {
        const ch = tpl[i];
        if (ch !== '_') {
          assert.equal(
            ch.toLowerCase(),
            b.correctAnswer[i].toLowerCase(),
            `${id}/${b.id} template char mismatch at index ${i}`
          );
        }
      }
    }
  }
  const part8 = byId('ta-dc2-p8');
  assert.equal(
    isInteractiveEssayReadyToSubmit(part8, {
      questionId: part8.id,
      kind: 'essay',
      blankAnswers: {
        'p8-1': 'MONDA_',
        'p8-2': 'SUNDAY',
        'p8-3': 'PLAY FOOTBALL',
        'p8-4': 'GO SWIMMING',
        'p8-5': 'DO HOMEWORK',
        'p8-6': 'WEDNESDAY',
        'p8-7': 'ENGLISH',
        'p8-8': 'DO HOUSEWORK',
      },
      isCorrect: null,
    }),
    false,
    'Incomplete letterTemplate containing "_" must block submit'
  );

  // 3. Part 11: dedicated answer area under each of the 3 questions
  const part11 = byId('ta-dc3-p11');
  assert.equal(part11.essaySubQuestions?.length, 3);

  // 4. Part 12: drag-and-drop matching enabled
  const part12 = byId('ta-dc3-p12');
  assert.equal(part12.matching?.dragAndDrop, true);

  // 5. Part 15 & 16: source-layout inlineSentences covering every blank
  for (const [id, expectedLines] of [
    ['ta-dc3-p15', 6],
    ['ta-dc4-p16', 4],
  ] as const) {
    const q = byId(id);
    assert.equal(q.inlineSentences?.length, expectedLines);
    const referencedIds = q.inlineSentences!.flatMap((s) =>
      s.segments
        .filter((seg): seg is { blankId: string } => 'blankId' in seg)
        .map((seg) => seg.blankId)
    );
    assert.deepEqual(
      referencedIds,
      q.blanks!.map((b) => b.id),
      `${id} inlineSentences must reference every blank in order`
    );
  }

  // 6. Part 19 & Part 4: never leak answers inside graded blank prefixes/placeholders
  const part19 = byId('ta-dc4-p19');
  assert.equal(part19.blanks?.length, 5, 'Part 19 should test items 2..6 (item 1 is reference example)');
  for (const b of part19.blanks!) {
    assert.doesNotMatch(`${b.prefix} ${b.placeholder ?? ''}`, new RegExp(b.correctAnswer, 'i'));
  }
  const part4 = byId('ta-dc1-p4');
  for (const b of part4.blanks!) {
    assert.doesNotMatch(`${b.prefix} ${b.placeholder ?? ''}`, /eight o['’]clock/i);
  }

  // 7. Part 20: clickable mistakeSelect requires both clicked word + full corrected sentence
  const part20 = byId('ta-dc4-p20');
  assert.equal(part20.blanks?.length, 5);
  assert.equal(
    isInteractiveEssayReadyToSubmit(part20, {
      questionId: part20.id,
      kind: 'essay',
      blankAnswers: {
        'p20-1': 'are -> ',
        'p20-2': 'much -> How many buildings are there at your school?',
        'p20-3': 'is -> There are three computer rooms at my school.',
        'p20-4': 'does -> When do you have English?',
        'p20-5': "is -> What's your name?",
      },
      isCorrect: null,
    }),
    false,
    'mistakeSelect with empty correction must block submit'
  );
  // Single replacement word without full sentence must NOT be graded correct
  const p20ShortWordEval = evaluateInteractiveEssay(part20, {
    questionId: part20.id,
    kind: 'essay',
    blankAnswers: {
      'p20-1': 'are -> is',
      'p20-2': 'much -> many',
      'p20-3': 'is -> are',
      'p20-4': 'does -> do',
      'p20-5': 'is -> bỏ',
    },
    interactiveSubmitted: true,
    isCorrect: null,
  });
  assert.equal(p20ShortWordEval.correctCount, 0);

  const p20Eval = evaluateInteractiveEssay(part20, {
    questionId: part20.id,
    kind: 'essay',
    blankAnswers: {
      'p20-1': 'are -> What is your favorite subject?',
      'p20-2': 'much -> How many buildings are there at your school?',
      'p20-3': 'is -> There are three computer rooms at my school.',
      'p20-4': 'does -> When do you have English?',
      'p20-5': "What's -> What is your name?",
    },
    interactiveSubmitted: true,
    isCorrect: null,
  });
  assert.equal(p20Eval.allCorrect, true);
  assert.equal(p20Eval.earnedMatrixPoints, 2);

  // 8. Part 22: 16 draggable picture chips
  const part22 = byId('ta-dc5-p22');
  assert.equal(part22.pictureDragChips?.length, 16);

  // 9. Part 23: non-wrapping single-line layout flags on all 4 items
  const part23 = byId('ta-dc5-p23');
  assert.equal(part23.blanks?.length, 4);
  for (const b of part23.blanks!) {
    assert.equal(b.noWrapRow, true);
    assert.equal(b.compactInput, true);
  }
});

test('Non-English 5-subject audit refinements: unique set titles, GDPT 2018 spelling, drag-and-drop matching, and lesson ordering', () => {
  // 1. Zero duplicate exam set titles within any subject
  for (const subject of SEED_QUESTION_BANK.subjects) {
    const sets = SEED_QUESTION_BANK.examSets.filter((s) => s.subjectId === subject.id);
    const titles = sets.map((s) => s.title.trim());
    assert.equal(
      new Set(titles).size,
      titles.length,
      `Duplicate exam set titles detected in subject ${subject.id}`
    );
  }

  // 2. Standardized GDPT 2018 spelling "Lịch sử & Địa lí"
  const lsdl = SEED_QUESTION_BANK.subjects.find((s) => s.id === 'lich-su-dia-ly');
  assert.equal(lsdl?.name, 'Lịch sử & Địa lí');
  assert.equal(lsdl?.shortName, 'Lịch sử - Địa lí');

  // 3. All 9 Step 2 pure 1-to-1 matching questions use drag-and-drop
  const dragDropIds = [
    'kh-11-q3',
    'kh-12-q3',
    'kh-13-q3',
    'lsdl-dc01-q5',
    'lsdl-dc02-q5',
    'lsdl-dc03-q5',
    'cn-dc01-q4',
    'cn-dc02-q4',
    'cn-dc03-q4',
  ];
  for (const id of dragDropIds) {
    const q = SEED_QUESTION_BANK.questions.find((item) => item.id === id);
    assert.ok(q, `Missing Step 2 matching question ${id}`);
    assert.equal(q.matching?.dragAndDrop, true, `${id} should enable dragAndDrop`);
  }

  // 4. Toán lessons ordered logically: Bài 7 - 8 before Bài 10 - 15
  const toanLessons = SEED_QUESTION_BANK.lessons.filter((l) => l.subjectId === 'toan');
  const idx78 = toanLessons.findIndex((l) => l.lessonCode.includes('7 - 8'));
  const idx1015 = toanLessons.findIndex((l) => l.lessonCode.includes('10 - 15'));
  assert.ok(idx78 >= 0 && idx1015 >= 0 && idx78 < idx1015, 'Toán Bài 7 - 8 should precede Bài 10 - 15');

  // 5. Tiếng Việt lessons ordered logically: Phần A-I Đọc thành tiếng first
  const tvLessons = SEED_QUESTION_BANK.lessons.filter((l) => l.subjectId === 'tieng-viet');
  assert.match(tvLessons[0]?.chapter ?? '', /Phần A-I/i, 'Tiếng Việt Phần A-I should be first');
});

test('Topics tab across all 6 subjects has clean text, no raw LaTeX, and accurate Tiếng Anh Part mapping', () => {
  // 1. No raw LaTeX delimiters in any topic title or description
  for (const topic of SEED_QUESTION_BANK.topics) {
    assert.ok(
      !topic.title.includes('$') && !topic.description.includes('$'),
      `Topic ${topic.id} contains raw LaTeX $ syntax`
    );
  }

  // 2. Khoa học topics omit redundant "Chủ đề " prefix
  const khTopics = SEED_QUESTION_BANK.topics.filter((t) => t.subjectId === 'khoa-hoc');
  for (const topic of khTopics) {
    assert.ok(
      !topic.title.startsWith('Chủ đề '),
      `Khoa học topic ${topic.id} should not repeat "Chủ đề " prefix`
    );
  }

  // 3. Tiếng Anh topic descriptions list the exact Part numbers present in their outline questions,
  // and ta-topic-listening holds all 20 audio listening items across the 5 mock exams
  const taTopics = SEED_QUESTION_BANK.topics.filter((t) => t.subjectId === 'tieng-anh');
  const listeningTopic = taTopics.find((t) => t.id === 'ta-topic-listening');
  assert.ok(listeningTopic, 'Missing ta-topic-listening topic');
  const listeningQs = SEED_QUESTION_BANK.questions.filter(
    (q) => q.topicId === 'ta-topic-listening'
  );
  assert.equal(listeningQs.length, 20, 'Expected 20 Listening entries across 5 mock exams');
  for (const q of listeningQs) {
    assert.ok(q.audioUrl, `Listening question ${q.id} must have audioUrl`);
  }

  for (const topic of taTopics.filter((t) => t.id !== 'ta-topic-listening')) {
    const descMatch = topic.description.match(/\(Part\s+([^)]+)\)/i);
    assert.ok(descMatch, `Tiếng Anh topic ${topic.id} should list its Parts in description`);
    const listedParts = descMatch[1]
      .split(',')
      .map((n) => Number(n.trim()))
      .sort((a, b) => a - b);
    const actualParts = Array.from(
      new Set(
        SEED_QUESTION_BANK.questions
          .filter((q) => q.topicId === topic.id)
          .map((q) => {
            const m = q.prompt.match(/Part\s+(\d+)/i);
            return m ? Number(m[1]) : -1;
          })
          .filter((n) => n > 0)
      )
    ).sort((a, b) => a - b);
    assert.deepEqual(
      listedParts,
      actualParts,
      `Tiếng Anh topic ${topic.id} description Parts must match actual questions`
    );
  }
});

test('Tiếng Anh 4 mock exams (Codes 101–105) have 5 real WAV tracks, exact 2đ+6đ+2đ = 10đ scoring, and accurate grading', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    computeMatrixStructure,
    evaluateInteractiveEssay,
    evaluateTrueFalse,
  } = await import('./quizEngine');

  const mockIds = [
    'ta-thi-thu-01',
    'ta-thi-thu-02',
    'ta-thi-thu-03',
    'ta-thi-thu-04',
    'ta-thi-thu-05',
  ];

  const uniqueAudioPaths = new Set<string>();

  for (const setId of mockIds) {
    const set = SEED_QUESTION_BANK.examSets.find((s) => s.id === setId);
    assert.ok(set, `Missing mock exam set ${setId}`);
    assert.equal(set.category, 'de-cuong-chinh-thuc');
    assert.equal(set.durationMinutes, 40);

    const qs = SEED_QUESTION_BANK.questions.filter((q) => q.examSetId === setId);
    assert.equal(qs.length, 16, `${setId} should have 16 question cards covering all 25 exam questions`);

    const structure = computeMatrixStructure(qs);
    assert.equal(structure.totalMatrixPoints, 10, `${setId} total should be 10đ`);
    assert.equal(structure.mcqMatrixPoints, 8, `${setId} Listening (2đ) + Reading (6đ) should be 8đ`);
    assert.equal(structure.essayMatrixPoints, 2, `${setId} Writing should be 2đ`);

    const partAPoints = qs
      .filter((q) => q.englishPart === 'listening')
      .reduce((sum, q) => sum + q.points, 0);
    const partBPoints = qs
      .filter((q) => q.englishPart === 'reading')
      .reduce((sum, q) => sum + q.points, 0);
    const partCPoints = qs
      .filter((q) => q.englishPart === 'writing')
      .reduce((sum, q) => sum + q.points, 0);
    assert.equal(partAPoints, 20, `${setId} Part A Listening should be 2.0đ`);
    assert.equal(partBPoints, 60, `${setId} Part B Reading & Language should be 6.0đ`);
    assert.equal(partCPoints, 20, `${setId} Part C Writing should be 2.0đ`);

    for (const q of qs) {
      const fullText = `${set.title}\n${q.prompt}\n${q.passage ?? ''}\n${q.explanation}\n${q.audioTranscript ?? ''}`;
      assert.doesNotMatch(fullText, /vo van tan|võ văn tần/i, `Forbidden school name in ${q.id}`);
      if (q.audioUrl) uniqueAudioPaths.add(q.audioUrl);
    }
  }

  // Verify all 5 distinct WAV files exist on disk in public/
  assert.equal(uniqueAudioPaths.size, 5, 'Expected 5 distinct WAV audio files for Codes 101–105');
  for (const rel of uniqueAudioPaths) {
    const abs = path.join(process.cwd(), 'public', rel.replace(/^\//, ''));
    assert.ok(fs.existsSync(abs), `Missing WAV audio asset on disk: ${rel}`);
    assert.ok(fs.statSync(abs).size > 10000, `Audio asset looks empty: ${rel}`);
  }

  // Test 3-option MCQ shuffling & grading on Code 101 Q1
  const q101_1 = SEED_QUESTION_BANK.questions.find((q) => q.id === 'ta-m101-q1')!;
  assert.equal(q101_1.options?.length, 3);
  const shuffled3 = shuffleOptionsDifferentOrder(q101_1.options!, ['a', 'b', 'c'], () => 0.99);
  assert.equal(shuffled3.length, 3);
  assert.equal(
    isSameOrder(
      shuffled3.map((o) => o.id),
      ['a', 'b', 'c']
    ),
    false
  );
  const correctIdx3 = shuffled3.findIndex((o) => o.id === 'b');
  const eval3 = evaluateMcqSelection(q101_1, shuffled3, correctIdx3);
  assert.ok(eval3?.isCorrect);

  // Test Listening Task 2 blank tolerance (Code 101: 'april', '3'; Code 104: 'forty five', 'painter')
  const q101_45 = SEED_QUESTION_BANK.questions.find((q) => q.id === 'ta-m101-q4-5')!;
  const eval101_45 = evaluateInteractiveEssay(q101_45, {
    questionId: q101_45.id,
    kind: 'essay',
    blankAnswers: { q4: 'april', q5: '3' },
    interactiveSubmitted: true,
    isCorrect: null,
  });
  assert.equal(eval101_45.allCorrect, true);
  assert.equal(eval101_45.earnedMatrixPoints, 0.8);

  const q104_45 = SEED_QUESTION_BANK.questions.find((q) => q.id === 'ta-m104-q4-5')!;
  const eval104_45 = evaluateInteractiveEssay(q104_45, {
    questionId: q104_45.id,
    kind: 'essay',
    blankAnswers: { q4: 'forty five', q5: 'Painter' },
    interactiveSubmitted: true,
    isCorrect: null,
  });
  assert.equal(eval104_45.allCorrect, true);
  assert.equal(eval104_45.earnedMatrixPoints, 0.8);

  // Test Part B Task 3 Reading True/False (Code 101: F, T, T, F, F => 2.0đ)
  const q101_tf = SEED_QUESTION_BANK.questions.find((q) => q.id === 'ta-m101-q16-20')!;
  const eval101_tf = evaluateTrueFalse(q101_tf, {
    q16: false,
    q17: true,
    q18: true,
    q19: false,
    q20: false,
  });
  assert.equal(eval101_tf.allCorrect, true);
  assert.equal(eval101_tf.earnedMatrixPoints, 2);

  // Test Part C Writing wordOrderTokens (Code 105: all 5 sentences => 2.0đ)
  const q105_w = SEED_QUESTION_BANK.questions.find((q) => q.id === 'ta-m105-q21-25')!;
  const eval105_w = evaluateInteractiveEssay(q105_w, {
    questionId: q105_w.id,
    kind: 'essay',
    blankAnswers: {
      q21: "Where's she from?",
      q22: 'I do housework on Saturdays.',
      q23: 'Can you swim?',
      q24: 'I want to be a maths teacher.',
      q25: 'Where were you last summer?',
    },
    interactiveSubmitted: true,
    isCorrect: null,
  });
  assert.equal(eval105_w.allCorrect, true);
  assert.equal(eval105_w.earnedMatrixPoints, 2);
});

test('Khảo bài đề cương packs (LS-ĐL, Công nghệ, Khoa học) use official outline answers, 10đ totals, and aligned scoring', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { computeMatrixStructure, evaluateInteractiveEssay, evaluateTrueFalse } = await import(
    './quizEngine'
  );

  const expectedSpecs = [
    { id: 'lsdl-khao-bai-de-cuong', subjectId: 'lich-su-dia-ly', count: 25, mcqPts: 6, essayPts: 4 },
    { id: 'cn-khao-bai-de-cuong', subjectId: 'cong-nghe', count: 25, mcqPts: 5, essayPts: 5 },
    { id: 'kh-khao-bai-de-cuong', subjectId: 'khoa-hoc', count: 19, mcqPts: 5.6, essayPts: 4.4 },
  ] as const;

  for (const spec of expectedSpecs) {
    const set = SEED_QUESTION_BANK.examSets.find((s) => s.id === spec.id);
    assert.ok(set, `Missing Khảo bài set ${spec.id}`);
    assert.equal(set.category, 'khao-bai-de-cuong');
    assert.equal(set.subjectId, spec.subjectId);

    const qs = SEED_QUESTION_BANK.questions.filter((q) => q.examSetId === spec.id);
    assert.equal(qs.length, spec.count, `${spec.id} should have ${spec.count} questions`);

    // Khảo bài should contain ZERO A/B/C/D MCQ hint options
    assert.equal(
      qs.filter((q) => q.kind === 'mcq').length,
      0,
      `${spec.id} should not expose A/B/C/D MCQ options`
    );

    const structure = computeMatrixStructure(qs);
    assert.equal(structure.totalMatrixPoints, 10, `${spec.id} total must equal 10đ`);
    assert.equal(structure.mcqMatrixPoints, spec.mcqPts, `${spec.id} Phần I mismatch`);
    assert.equal(structure.essayMatrixPoints, spec.essayPts, `${spec.id} Phần II mismatch`);

    // computeSessionStats maxMatrix must stay 100% aligned with computeMatrixStructure
    const emptyStats = computeSessionStats(qs, {});
    assert.equal(emptyStats.maxMatrixPoints, 10);
    assert.equal(emptyStats.mcqMaxMatrix, spec.mcqPts);
    assert.equal(emptyStats.essayMaxMatrix, spec.essayPts);

    // Every essay item has official answer key populated
    for (const q of qs.filter((item) => item.kind === 'essay')) {
      assert.ok(
        q.essayGuideReference?.step3FinalAnswer && q.essayGuideReference.step3FinalAnswer.trim().length > 0,
        `${q.id} missing step3FinalAnswer`
      );
    }
  }

  // Verify LS-ĐL Part I recall self-check scoring credits into mcqEarnedMatrix
  const lsdlQ1 = SEED_QUESTION_BANK.questions.find((q) => q.id === 'lsdl-kb-p1-q1')!;
  const lsdlStats = computeSessionStats([lsdlQ1], {
    [lsdlQ1.id]: {
      questionId: lsdlQ1.id,
      kind: 'essay',
      essayText: 'Bản đồ, quả địa cầu',
      essaySubmitted: true,
      essaySelfScore: 'dat',
      isCorrect: null,
    },
  });
  assert.equal(lsdlStats.mcqEarnedMatrix, 0.3);
  assert.equal(lsdlStats.mcqMaxMatrix, 0.3);
  assert.equal(lsdlStats.isPerfectScore, true);

  // Verify Công nghệ paired a/b recall + 5 image assets + hybrid 4-step seeding grading
  const cnQ1 = SEED_QUESTION_BANK.questions.find((q) => q.id === 'cn-kb-p1-q1')!;
  assert.equal(cnQ1.essaySubQuestions?.length, 2);
  assert.equal(cnQ1.essaySubQuestions?.[0].modelAnswer, 'Nở quanh năm.');

  const cnQ3a = SEED_QUESTION_BANK.questions.find((q) => q.id === 'cn-kb-p2-q3a')!;
  const cnQ4 = SEED_QUESTION_BANK.questions.find((q) => q.id === 'cn-kb-p2-q4')!;
  const cnImageUrls = [
    ...(cnQ3a.blanks ?? []).map((b) => b.imageUrl).filter((v): v is string => Boolean(v)),
    ...(cnQ4.imageUrl ? [cnQ4.imageUrl] : []),
  ];
  assert.equal(cnImageUrls.length, 5);
  for (const url of cnImageUrls) {
    const abs = path.join(process.cwd(), 'public', url.replace(/^\//, ''));
    assert.ok(fs.existsSync(abs), `Missing Công nghệ image asset: ${url}`);
  }

  const cnQ15 = SEED_QUESTION_BANK.questions.find((q) => q.id === 'cn-kb-p1-q15')!;
  const cnQ15Eval = evaluateInteractiveEssay(cnQ15, {
    questionId: cnQ15.id,
    kind: 'essay',
    blankAnswers: {
      'right-b': 'Tưới nước',
      'right-c': 'Cho giá thể vào chậu',
      m1: 'd',
      m2: 'c',
      m3: 'a',
      m4: 'b',
    },
    interactiveSubmitted: true,
    isCorrect: null,
  });
  assert.equal(cnQ15Eval.allCorrect, true);
  assert.equal(cnQ15Eval.earnedMatrixPoints, 0.4);

  // Verify Khoa học Khảo bài cloze + Đ/S grading
  const khQ1 = SEED_QUESTION_BANK.questions.find((q) => q.id === 'kh-kb-p1-q1')!;
  const khQ1Eval = evaluateInteractiveEssay(khQ1, {
    questionId: khQ1.id,
    kind: 'essay',
    blankAnswers: {
      b1: 'nhiệt độ',
      b2: 'cao hơn',
      b3: 'thấp hơn',
      b4: 'nhiệt kế',
    },
    interactiveSubmitted: true,
    isCorrect: null,
  });
  assert.equal(khQ1Eval.allCorrect, true);
  assert.equal(khQ1Eval.earnedMatrixPoints, 0.6);

  const khQ7c = SEED_QUESTION_BANK.questions.find((q) => q.id === 'kh-kb-p1-q7c')!;
  const khQ7cEval = evaluateTrueFalse(khQ7c, {
    'st-1': true,
    'st-2': false,
    'st-3': true,
    'st-4': false,
  });
  assert.equal(khQ7cEval.allCorrect, true);
  assert.equal(khQ7cEval.earnedMatrixPoints, 0.6);
});

test('Khảo bài đề cương answer key parity and interactive grading across all 3 subjects (LSDL, Công nghệ, Khoa học)', async () => {
  const { evaluateInteractiveEssay, evaluateTrueFalse } = await import('./quizEngine');
  const byId = new Map(SEED_QUESTION_BANK.questions.map((q) => [q.id, q]));

  // 1) Lịch sử & Địa lí: 3 DragDropMatchingBoard tables (uppercase A-D emitted by board)
  const lsdlMatches: Array<{ id: string; answers: Record<string, string> }> = [
    { id: 'lsdl-kb-p1-q13a', answers: { m1: 'C', m2: 'D', m3: 'B', m4: 'A' } },
    { id: 'lsdl-kb-p1-q13b', answers: { m1: 'B', m2: 'D', m3: 'A', m4: 'C' } },
    { id: 'lsdl-kb-p1-q13c', answers: { m1: 'B', m2: 'D', m3: 'A', m4: 'C' } },
  ];
  for (const item of lsdlMatches) {
    const q = byId.get(item.id)!;
    const res = evaluateInteractiveEssay(q, {
      questionId: q.id,
      kind: 'essay',
      blankAnswers: item.answers,
      interactiveSubmitted: true,
      isCorrect: null,
    });
    assert.equal(res.allCorrect, true, `${item.id} failed drag-drop evaluation`);
    assert.equal(res.correctCount, 4);
  }

  // LSDL Q6 uses user-confirmed TP.HCM customs answer; Q7 keeps full outline wording
  const lsdlQ6 = byId.get('lsdl-kb-p2-q6')!;
  assert.match(lsdlQ6.explanation, /Đi chùa cầu bình an, may mắn đầu năm mới/);
  assert.match(lsdlQ6.explanation, /Chưng hoa vào ngày Tết, đi thăm họ hàng, lì xì đầu năm/);
  const lsdlQ7 = byId.get('lsdl-kb-p2-q7')!;
  assert.match(lsdlQ7.explanation, /Để bảo vệ hệ thống đê, người dân xây dựng và không đào/);

  // Parity between LSDL Khảo bài and LSDL Đề cương chính thức on Q6/Q7 and matching tables
  assert.equal(byId.get('lsdl-dcg-p2-q6')!.explanation, lsdlQ6.explanation);
  assert.equal(byId.get('lsdl-dcg-p2-q7')!.explanation, lsdlQ7.explanation);

  // 2) Công nghệ: all interactive questions (Q7 T/F, Q8-Q10 cloze, Q11-Q12 matching, Q13-Q14 T/F, Q15 hybrid, Q3a pots)
  const cnQ7Eval = evaluateTrueFalse(byId.get('cn-kb-p1-q7')!, {
    'st-1': true,
    'st-2': true,
    'st-3': false,
    'st-4': false,
    'st-5': true,
    'st-6': true,
    'st-7': false,
  });
  assert.equal(cnQ7Eval.allCorrect, true);

  const cnInteractiveCases: Array<{ id: string; answers: Record<string, string> }> = [
    { id: 'cn-kb-p1-q8', answers: { b1: 'cắt tỉa', b2: 'phát triển', b3: 'bảo vệ', b4: 'phá hoại' } },
    { id: 'cn-kb-p1-q9', answers: { b1: 'cây cảnh', b2: 'ánh sáng', b3: 'yếu', b4: 'mạnh' } },
    { id: 'cn-kb-p1-q10', answers: { b1: 'giá thể', b2: 'dụng cụ', b3: 'tưới nước', b4: 'bón phân' } },
    { id: 'cn-kb-p1-q11', answers: { m1: 'B', m2: 'A' } },
    { id: 'cn-kb-p1-q12', answers: { m1: 'B', m2: 'A' } },
    {
      id: 'cn-kb-p1-q15',
      answers: {
        'right-b': 'Cho giá thể vào chậu',
        'right-c': 'Tưới nước',
        m1: 'd',
        m2: 'b',
        m3: 'a',
        m4: 'c',
      },
    },
    {
      id: 'cn-kb-p2-q3a',
      answers: {
        'pot-1': 'Chậu bằng nhựa',
        'pot-2': 'Chậu bằng gốm sứ',
        'pot-3': 'Chậu bằng gỗ',
        'pot-4': 'Chậu bằng thuỷ tinh',
      },
    },
  ];
  for (const item of cnInteractiveCases) {
    const q = byId.get(item.id)!;
    const res = evaluateInteractiveEssay(q, {
      questionId: q.id,
      kind: 'essay',
      blankAnswers: item.answers,
      interactiveSubmitted: true,
      isCorrect: null,
    });
    assert.equal(res.allCorrect, true, `${item.id} failed evaluation`);
  }

  assert.equal(evaluateTrueFalse(byId.get('cn-kb-p1-q13')!, { 'st-a': false, 'st-b': true }).allCorrect, true);
  assert.equal(evaluateTrueFalse(byId.get('cn-kb-p1-q14')!, { 'st-a': true, 'st-b': false }).allCorrect, true);

  // 3) Khoa học: all interactive questions (Q1-Q3 cloze, Q4-Q5 T/F, Q7a/Q7b matching, Q7c T/F)
  const khInteractiveCases: Array<{ id: string; answers: Record<string, string> }> = [
    { id: 'kh-kb-p1-q1', answers: { b1: 'Nhiệt độ', b2: 'cao hơn', b3: 'thấp hơn', b4: 'nhiệt kế' } },
    { id: 'kh-kb-p1-q2', answers: { b1: 'không khí', b2: 'nhiệt độ', b3: 'phát triển', b4: 'yếu tố' } },
    { id: 'kh-kb-p1-q3', answers: { b1: 'môi trường', b2: 'hô hấp', b3: 'lá', b4: 'ngày đêm' } },
    { id: 'kh-kb-p1-q7a', answers: { m1: 'B', m2: 'D', m3: 'A', m4: 'C' } },
    { id: 'kh-kb-p1-q7b', answers: { m1: 'C', m2: 'A', m3: 'B', m4: 'D' } },
  ];
  for (const item of khInteractiveCases) {
    const q = byId.get(item.id)!;
    const res = evaluateInteractiveEssay(q, {
      questionId: q.id,
      kind: 'essay',
      blankAnswers: item.answers,
      interactiveSubmitted: true,
      isCorrect: null,
    });
    assert.equal(res.allCorrect, true, `${item.id} failed evaluation`);
  }

  assert.equal(
    evaluateTrueFalse(byId.get('kh-kb-p1-q4')!, { 'st-a': true, 'st-b': false, 'st-c': true, 'st-d': true }).allCorrect,
    true
  );
  assert.equal(
    evaluateTrueFalse(byId.get('kh-kb-p1-q5')!, { 'st-a': false, 'st-b': true, 'st-c': false, 'st-d': true }).allCorrect,
    true
  );
});

