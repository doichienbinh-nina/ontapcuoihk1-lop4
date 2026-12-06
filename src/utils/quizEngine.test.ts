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

  // 45 sets (Toán 15, Khoa học 10, LSĐL 10, Công nghệ 10) total 100 internal points (10đ matrix)
  const tenPointSets = SEED_QUESTION_BANK.examSets.filter(
    (s) => s.subjectId !== 'tieng-viet'
  );
  assert.equal(tenPointSets.length, 45, 'Expected 45 10-point exam sets across 4 subjects');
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




