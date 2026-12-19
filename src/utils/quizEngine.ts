import type { AttemptAnswer, Question, QuizOption, SummaryRow } from '../types';

export const OPTION_KEYS = ['A', 'B', 'C', 'D'] as const;
export type OptionKey = (typeof OPTION_KEYS)[number];

/**
 * Checks whether two string arrays have identical order.
 */
export function isSameOrder(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

/**
 * Shuffles multiple-choice options while GUARANTEEING a different order from
 * `previousOrderIds` whenever there are at least 2 options.
 * Preserves each option's stable `id` so grading & A/B/C/D mapping stay accurate.
 */
export function shuffleOptionsDifferentOrder(
  options: QuizOption[],
  previousOrderIds?: string[],
  rng: () => number = Math.random
): QuizOption[] {
  if (options.length <= 1) {
    return options.map((opt) => ({ ...opt }));
  }

  const baselineIds =
    previousOrderIds && previousOrderIds.length === options.length
      ? previousOrderIds
      : null;

  const clone = options.map((opt) => ({ ...opt }));

  const fisherYates = (arr: QuizOption[]): QuizOption[] => {
    const copy = arr.map((o) => ({ ...o }));
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy;
  };

  let candidate = fisherYates(clone);

  if (baselineIds) {
    let attempts = 0;
    while (
      isSameOrder(
        candidate.map((o) => o.id),
        baselineIds
      ) &&
      attempts < 20
    ) {
      candidate = fisherYates(clone);
      attempts++;
    }

    // Deterministic fallback: cyclic rotation guarantees every slot moves
    if (
      isSameOrder(
        candidate.map((o) => o.id),
        baselineIds
      )
    ) {
      candidate = [...candidate.slice(1), candidate[0]];
    }
  }

  return candidate;
}

/**
 * Builds shuffled option arrays for every MCQ question in a quiz session.
 * When retrying ("Luyện lại từ đầu"), passing `previousOrderMap` guarantees
 * every single MCQ displays its options in a different order than last round.
 */
export function buildSessionOptionOrders(
  questions: Question[],
  previousOrderMap?: Record<string, string[]>,
  rng: () => number = Math.random
): Record<string, QuizOption[]> {
  const result: Record<string, QuizOption[]> = {};
  for (const q of questions) {
    if (q.kind === 'mcq' && q.options && q.options.length > 0) {
      const prevIds = previousOrderMap?.[q.id];
      result[q.id] = shuffleOptionsDifferentOrder(q.options, prevIds, rng);
    }
  }
  return result;
}

/**
 * Maps a keyboard key ('A'/'B'/'C'/'D' or '1'/'2'/'3'/'4') to option index 0..3.
 */
export function keyToOptionIndex(key: string): number | null {
  const upper = key.toUpperCase();
  if (upper === 'A' || upper === '1') return 0;
  if (upper === 'B' || upper === '2') return 1;
  if (upper === 'C' || upper === '3') return 2;
  if (upper === 'D' || upper === '4') return 3;
  return null;
}

/**
 * Grades a multiple-choice answer strictly against the CURRENTLY DISPLAYED
 * shuffled option positions (`shownOptions`).
 */
export function evaluateMcqSelection(
  question: Question,
  shownOptions: QuizOption[],
  optionIndex: number
): {
  selectedOptionId: string;
  selectedLabel: OptionKey;
  correctOptionId: string;
  correctLabel: OptionKey;
  isCorrect: boolean;
} | null {
  if (
    question.kind !== 'mcq' ||
    optionIndex < 0 ||
    optionIndex >= shownOptions.length ||
    !question.correctOptionId
  ) {
    return null;
  }

  const chosen = shownOptions[optionIndex];
  const correctIdx = shownOptions.findIndex((o) => o.id === question.correctOptionId);
  const safeCorrectIdx = correctIdx >= 0 ? correctIdx : 0;

  return {
    selectedOptionId: chosen.id,
    selectedLabel: OPTION_KEYS[optionIndex] ?? 'A',
    correctOptionId: question.correctOptionId,
    correctLabel: OPTION_KEYS[safeCorrectIdx] ?? 'A',
    isCorrect: chosen.id === question.correctOptionId,
  };
}

/**
 * Resolves whether a question belongs to Phần I. Trắc nghiệm ('mcq') or Phần II. Tự luận ('essay')
 * according to the official exam matrix.
 */
export function getQuestionMatrixSection(
  question: Pick<Question, 'kind' | 'matrixSection'>
): 'mcq' | 'essay' {
  if (question.matrixSection) return question.matrixSection;
  return question.kind === 'essay' ? 'essay' : 'mcq';
}

/**
 * Checks whether an essay question has interactive fill-in-the-blank or drag-and-drop ordering fields.
 */
export function isInteractiveEssay(
  question: Pick<Question, 'kind' | 'blanks' | 'ordering'>
): boolean {
  return (
    question.kind === 'essay' &&
    ((question.blanks?.length ?? 0) > 0 || Boolean(question.ordering))
  );
}

/**
 * Normalizes Grade 4 whole-number answers by removing spaces, LaTeX spacing (\,),
 * dots, commas, and redundant leading zeros.
 */
export function normalizeNumericAnswer(raw: string): string {
  const cleaned = raw.replace(/\\,|[\s.,_]/g, '').trim();
  if (/^\d+$/.test(cleaned)) {
    return cleaned.replace(/^0+(?=\d)/, '');
  }
  return cleaned.toLowerCase();
}

/**
 * Normalizes short Vietnamese text answers for kid-friendly matching.
 */
export function normalizeTextAnswer(raw: string, stripDiacritics = false): string {
  const base = raw
    .normalize('NFC')
    .trim()
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[–—]/g, '-')
    .replace(/\s*-\s*/g, '-')
    .replace(/[.,;:!?]+$/g, '')
    .replace(/\s+/g, ' ');
  if (!stripDiacritics) return base;
  return base
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

/**
 * Pure helper to move an item from `fromIndex` to `toIndex` for drag-and-drop ordering.
 */
export function reorderItems(
  ids: string[],
  fromIndex: number,
  toIndex: number
): string[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= ids.length ||
    toIndex >= ids.length
  ) {
    return [...ids];
  }
  const next = [...ids];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

/**
 * Enforces the essay lock rule: students CANNOT view hints/AI guided solution
 * unless they have written a real attempt AND submitted it (or submitted an interactive essay).
 */
export function canUnlockEssayGuide(
  essayText: string | undefined,
  essaySubmitted: boolean | undefined,
  interactiveSubmitted?: boolean
): boolean {
  if (interactiveSubmitted) return true;
  if (!essaySubmitted) return false;
  return (essayText ?? '').trim().length >= 3;
}

/**
 * Verifies whether all fill-in-the-blank inputs in an interactive essay are filled in.
 */
export function isInteractiveEssayReadyToSubmit(
  question: Question,
  answer: AttemptAnswer | undefined
): boolean {
  if (!isInteractiveEssay(question)) return false;
  const fillableRightItems =
    question.matching?.rightItems.filter((item) => item.isBlank) ?? [];
  for (const item of fillableRightItems) {
    const val = answer?.blankAnswers?.[`right-${item.id}`] ?? '';
    if (val.trim().length === 0) return false;
  }
  const blanks = question.blanks ?? [];
  for (const blank of blanks) {
    const val = (answer?.blankAnswers?.[blank.id] ?? '').trim();
    if (val.length === 0) return false;
    if (blank.letterTemplate && val.includes('_')) return false;
    if (blank.mistakeSelect) {
      const parts = val.split('->').map((p) => p.trim());
      if (parts.length < 2 || !parts[0] || !parts[1]) return false;
    }
  }
  return true;
}

export interface InteractiveEssayEvaluation {
  blankResults: Record<string, boolean>;
  orderingCorrect: boolean | null;
  orderedIds: string[];
  correctCount: number;
  totalCount: number;
  earnedPoints: number;
  earnedMatrixPoints: number;
  maxMatrixPoints: number;
  allCorrect: boolean;
  studentSummaryText: string;
  correctSummaryText: string;
}

/**
 * Evaluates structured fill-in-the-blank and/or drag-and-drop ordering essay questions
 * with exact fractional matrix credit per sub-item.
 */
export function evaluateInteractiveEssay(
  question: Question,
  answer: AttemptAnswer | undefined
): InteractiveEssayEvaluation {
  const blanks = question.blanks ?? [];
  const ordering = question.ordering;
  const maxMatrixPoints = getQuestionMatrixPoints(question);
  const blankResults: Record<string, boolean> = {};

  let correctCount = 0;
  let totalCount = blanks.length + (ordering ? 1 : 0);

  let orderingCorrect: boolean | null = null;
  let orderedIds: string[] = [];
  const studentParts: string[] = [];
  const correctParts: string[] = [];

  if (ordering) {
    const itemMap = new Map(ordering.items.map((item) => [item.id, item.text]));
    const defaultIds = ordering.items.map((item) => item.id);
    orderedIds =
      answer?.orderingIds && answer.orderingIds.length === ordering.items.length
        ? answer.orderingIds
        : defaultIds;
    orderingCorrect = isSameOrder(orderedIds, ordering.correctOrder);
    if (orderingCorrect) correctCount++;

    const studentOrderText = orderedIds
      .map((id) => itemMap.get(id) ?? id)
      .join(' → ');
    const correctOrderText = ordering.correctOrder
      .map((id) => itemMap.get(id) ?? id)
      .join(' → ');
    studentParts.push(
      blanks.length > 0 ? `Sắp xếp: ${studentOrderText}` : studentOrderText
    );
    correctParts.push(
      blanks.length > 0 ? `Sắp xếp: ${correctOrderText}` : correctOrderText
    );
  }

  const expectedByBlank = question.matching?.expectedStepTextByBlankId;
  const effectiveRightTextById = new Map<string, string>();
  if (expectedByBlank && question.matching) {
    for (const rightItem of question.matching.rightItems) {
      const textVal = rightItem.isBlank
        ? (answer?.blankAnswers?.[`right-${rightItem.id}`] ?? '').trim()
        : rightItem.text.trim();
      effectiveRightTextById.set(rightItem.id.toLowerCase(), textVal);
    }
  }

  for (const blank of blanks) {
    const rawStudent = (answer?.blankAnswers?.[blank.id] ?? '').trim();
    let isMatch = false;
    let resolvedStudentDisplay = rawStudent || '(trống)';
    let resolvedCorrectDisplay = blank.correctAnswer;

    if (expectedByBlank && expectedByBlank[blank.id]) {
      const expectedStepText = expectedByBlank[blank.id];
      const chosenKey = normalizeTextAnswer(rawStudent, true);
      const resolvedText = effectiveRightTextById.get(chosenKey) ?? '';
      if (resolvedText.length > 0) {
        isMatch =
          normalizeTextAnswer(resolvedText, false) ===
            normalizeTextAnswer(expectedStepText, false) ||
          normalizeTextAnswer(resolvedText, true) ===
            normalizeTextAnswer(expectedStepText, true);
        resolvedStudentDisplay = `${rawStudent} (${resolvedText})`;
      }
      resolvedCorrectDisplay = `${blank.correctAnswer} (${expectedStepText.replace(/\.$/, '')})`;
    } else if (rawStudent.length > 0) {
      if (blank.answerMode === 'number') {
        const expectedList = [blank.correctAnswer, ...(blank.acceptedAnswers ?? [])];
        const studentNorm = normalizeNumericAnswer(rawStudent);
        isMatch = expectedList.some(
          (exp) => normalizeNumericAnswer(exp) === studentNorm
        );
      } else {
        const expectedList = [blank.correctAnswer, ...(blank.acceptedAnswers ?? [])];
        const studentAccented = normalizeTextAnswer(rawStudent, false);
        const studentPlain = normalizeTextAnswer(rawStudent, true);
        isMatch = expectedList.some(
          (exp) =>
            normalizeTextAnswer(exp, false) === studentAccented ||
            normalizeTextAnswer(exp, true) === studentPlain
        );
      }
    }
    blankResults[blank.id] = isMatch;
    if (isMatch) correctCount++;

    const tag = blank.label ? `${blank.label} ` : '';
    studentParts.push(`${tag}${resolvedStudentDisplay}`);
    correctParts.push(`${tag}${resolvedCorrectDisplay}`);
  }

  if (totalCount === 0) {
    return {
      blankResults,
      orderingCorrect,
      orderedIds,
      correctCount: 0,
      totalCount: 0,
      earnedPoints: 0,
      earnedMatrixPoints: 0,
      maxMatrixPoints,
      allCorrect: false,
      studentSummaryText: '',
      correctSummaryText: '',
    };
  }

  const earnedPoints = Math.round((question.points * correctCount) / totalCount);
  const earnedMatrixPoints = roundMatrixPoints(
    (maxMatrixPoints * correctCount) / totalCount
  );

  return {
    blankResults,
    orderingCorrect,
    orderedIds,
    correctCount,
    totalCount,
    earnedPoints,
    earnedMatrixPoints,
    maxMatrixPoints,
    allCorrect: correctCount === totalCount,
    studentSummaryText: studentParts.join(' · '),
    correctSummaryText: correctParts.join(' · '),
  };
}

const STATUS_PRIORITY: Record<SummaryRow['status'], number> = {
  wrong: 0,
  unanswered: 1,
  essay: 2,
  correct: 3,
};

export function roundMatrixPoints(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Converts a question's stored integer points (scaled x10 in the question bank,
 * e.g. 5 -> 0.5đ, 10 -> 1đ, 20 -> 2đ) into the official Vietnamese exam matrix scale.
 */
export function getQuestionMatrixPoints(question: Pick<Question, 'points'>): number {
  return roundMatrixPoints(question.points / 10);
}

/**
 * Formats a matrix score cleanly in Vietnamese school notation (e.g. 9.5 -> "9,5", 10 -> "10").
 */
export function formatMatrixPoints(value: number): string {
  const rounded = roundMatrixPoints(value);
  if (Number.isInteger(rounded)) {
    return String(rounded);
  }
  return rounded.toFixed(2).replace(/0+$/, '').replace('.', ',');
}

export interface MatrixStructureSummary {
  totalMatrixPoints: number;
  mcqMatrixPoints: number;
  essayMatrixPoints: number;
  mcqCount: number;
  trueFalseCount: number;
  essayCount: number;
}

export function computeMatrixStructure(questions: Question[]): MatrixStructureSummary {
  let totalRaw = 0;
  let mcqRaw = 0;
  let essayRaw = 0;
  let mcqCount = 0;
  let trueFalseCount = 0;
  let essayCount = 0;

  for (const q of questions) {
    totalRaw += q.points;
    if (q.kind === 'mcq') {
      mcqCount++;
      mcqRaw += q.points;
    } else if (q.kind === 'true-false') {
      trueFalseCount++;
      mcqRaw += q.points;
    } else if (getQuestionMatrixSection(q) === 'mcq') {
      mcqCount++;
      mcqRaw += q.points;
    } else {
      essayCount++;
      essayRaw += q.points;
    }
  }

  return {
    totalMatrixPoints: roundMatrixPoints(totalRaw / 10),
    mcqMatrixPoints: roundMatrixPoints(mcqRaw / 10),
    essayMatrixPoints: roundMatrixPoints(essayRaw / 10),
    mcqCount,
    trueFalseCount,
    essayCount,
  };
}

export function evaluateTrueFalse(
  question: Question,
  choices: Record<string, boolean> | undefined
): {
  correctCount: number;
  totalCount: number;
  earnedPoints: number;
  earnedMatrixPoints: number;
  maxMatrixPoints: number;
  allCorrect: boolean;
} {
  const statements = question.statements ?? [];
  const totalCount = statements.length;
  const maxMatrixPoints = getQuestionMatrixPoints(question);
  if (totalCount === 0 || !choices) {
    return {
      correctCount: 0,
      totalCount,
      earnedPoints: 0,
      earnedMatrixPoints: 0,
      maxMatrixPoints,
      allCorrect: false,
    };
  }
  let correctCount = 0;
  for (const st of statements) {
    if (choices[st.id] === st.isTrue) {
      correctCount++;
    }
  }
  const earnedPoints = Math.round((question.points * correctCount) / totalCount);
  const earnedMatrixPoints = roundMatrixPoints((maxMatrixPoints * correctCount) / totalCount);
  return {
    correctCount,
    totalCount,
    earnedPoints,
    earnedMatrixPoints,
    maxMatrixPoints,
    allCorrect: correctCount === totalCount,
  };
}

/**
 * Single source of truth for computing matrix points earned on a single question.
 */
export function getEarnedQuestionMatrixPoints(
  question: Question,
  answer: AttemptAnswer | undefined
): number {
  const maxMatrix = getQuestionMatrixPoints(question);
  if (!answer) return 0;

  if (question.kind === 'mcq') {
    return answer.selectedOptionId && answer.isCorrect ? maxMatrix : 0;
  }

  if (question.kind === 'true-false') {
    const hasAny = Boolean(
      answer.trueFalseChoices && Object.keys(answer.trueFalseChoices).length > 0
    );
    if (!hasAny) return 0;
    return evaluateTrueFalse(question, answer.trueFalseChoices).earnedMatrixPoints;
  }

  if (isInteractiveEssay(question)) {
    if (!answer.interactiveSubmitted) return 0;
    return evaluateInteractiveEssay(question, answer).earnedMatrixPoints;
  }

  if (answer.essaySubmitted && (answer.essayText ?? '').trim().length >= 3) {
    return answer.essaySelfScore === 'can-co-gang'
      ? roundMatrixPoints(maxMatrix * 0.5)
      : maxMatrix;
  }

  return 0;
}

/**
 * Builds the Results Summary Table rows, ALWAYS sorting incorrect answers
 * strictly to the top of the table ("hiển thị các câu sai phía trên cùng").
 */
export function buildSortedSummaryRows(
  questions: Question[],
  answersMap: Record<string, AttemptAnswer>,
  shownOptionsMap: Record<string, QuizOption[]>
): SummaryRow[] {
  const rows: SummaryRow[] = questions.map((question, idx) => {
    const answer = answersMap[question.id];
    const shownOptions = shownOptionsMap[question.id] ?? question.options ?? [];
    const maxMatrixPoints = getQuestionMatrixPoints(question);
    const earnedMatrixPoints = getEarnedQuestionMatrixPoints(question, answer);

    if (question.kind === 'essay') {
      if (isInteractiveEssay(question)) {
        const evalRes = evaluateInteractiveEssay(question, answer);
        const hasSubmitted = Boolean(answer?.interactiveSubmitted);
        let status: SummaryRow['status'] = 'unanswered';
        if (hasSubmitted) {
          status = evalRes.allCorrect ? 'correct' : 'wrong';
        }
        return {
          questionNumber: idx + 1,
          question,
          answer,
          status,
          selectedText: hasSubmitted ? evalRes.studentSummaryText : undefined,
          correctText: evalRes.correctSummaryText,
          earnedMatrixPoints,
          maxMatrixPoints,
        };
      }

      const hasSubmitted = Boolean(
        answer?.essaySubmitted && (answer.essayText ?? '').trim().length >= 3
      );
      let status: SummaryRow['status'] = 'unanswered';
      if (hasSubmitted) {
        status = answer?.essaySelfScore === 'can-co-gang' ? 'wrong' : 'essay';
      }
      return {
        questionNumber: idx + 1,
        question,
        answer,
        status,
        earnedMatrixPoints,
        maxMatrixPoints,
      };
    }

    if (question.kind === 'true-false') {
      const statements = question.statements ?? [];
      const choices = answer?.trueFalseChoices ?? {};
      const answeredAny = Object.keys(choices).length > 0;
      const evalTf = evaluateTrueFalse(question, choices);
      let status: SummaryRow['status'] = 'unanswered';
      if (answeredAny) {
        status = evalTf.allCorrect ? 'correct' : 'wrong';
      }
      const trueShort = question.trueFalseLabels?.trueShort ?? 'Đ';
      const falseShort = question.trueFalseLabels?.falseShort ?? 'S';
      const selectedSummary = answeredAny
        ? statements
            .map(
              (s) =>
                `${s.label}) ${choices[s.id] === undefined ? '?' : choices[s.id] ? trueShort : falseShort}`
            )
            .join(' · ')
        : undefined;
      const correctSummary = statements
        .map((s) => `${s.label}) ${s.isTrue ? trueShort : falseShort}`)
        .join(' · ');

      return {
        questionNumber: idx + 1,
        question,
        answer,
        status,
        selectedText: selectedSummary,
        correctText: correctSummary,
        earnedMatrixPoints,
        maxMatrixPoints,
      };
    }

    const selectedIdx = answer?.selectedOptionId
      ? shownOptions.findIndex((o) => o.id === answer.selectedOptionId)
      : -1;
    const correctIdx = question.correctOptionId
      ? shownOptions.findIndex((o) => o.id === question.correctOptionId)
      : -1;

    let status: SummaryRow['status'] = 'unanswered';
    if (answer?.selectedOptionId) {
      status = answer.isCorrect ? 'correct' : 'wrong';
    }

    return {
      questionNumber: idx + 1,
      question,
      answer,
      status,
      selectedLabel: selectedIdx >= 0 ? OPTION_KEYS[selectedIdx] : undefined,
      selectedText: selectedIdx >= 0 ? shownOptions[selectedIdx]?.text : undefined,
      correctLabel: correctIdx >= 0 ? OPTION_KEYS[correctIdx] : undefined,
      correctText: correctIdx >= 0 ? shownOptions[correctIdx]?.text : undefined,
      earnedMatrixPoints,
      maxMatrixPoints,
    };
  });

  return rows.sort((a, b) => {
    const diff = STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status];
    if (diff !== 0) return diff;
    return a.questionNumber - b.questionNumber;
  });
}

export interface SessionStats {
  totalQuestions: number;
  mcqTotal: number;
  mcqCorrect: number;
  mcqWrong: number;
  essayTotal: number;
  essayCompleted: number;
  unansweredCount: number;
  earnedPoints: number;
  maxPoints: number;
  /** Exact official matrix scale points (e.g. 9.5 / 10) */
  earnedMatrixPoints: number;
  maxMatrixPoints: number;
  mcqEarnedMatrix: number;
  mcqMaxMatrix: number;
  essayEarnedMatrix: number;
  essayMaxMatrix: number;
  accuracyPercent: number;
  starsEarned: number;
  isPerfectScore: boolean;
}

export function computeSessionStats(
  questions: Question[],
  answersMap: Record<string, AttemptAnswer>
): SessionStats {
  let mcqTotal = 0;
  let mcqCorrect = 0;
  let mcqWrong = 0;
  let essayTotal = 0;
  let essayCompleted = 0;
  let unansweredCount = 0;
  let earnedPoints = 0;
  let maxPoints = 0;
  let earnedMatrixRaw = 0;
  let maxMatrixRaw = 0;
  let mcqEarnedMatrixRaw = 0;
  let mcqMaxMatrixRaw = 0;
  let essayEarnedMatrixRaw = 0;
  let essayMaxMatrixRaw = 0;
  let hasEssayNeedsReview = false;

  for (const q of questions) {
    maxPoints += q.points;
    const qMaxMatrix = getQuestionMatrixPoints(q);
    maxMatrixRaw += qMaxMatrix;
    const ans = answersMap[q.id];

    if (q.kind === 'mcq') {
      mcqTotal++;
      mcqMaxMatrixRaw += qMaxMatrix;
      if (ans?.selectedOptionId) {
        if (ans.isCorrect) {
          mcqCorrect++;
          earnedPoints += q.points;
          earnedMatrixRaw += qMaxMatrix;
          mcqEarnedMatrixRaw += qMaxMatrix;
        } else {
          mcqWrong++;
        }
      } else {
        unansweredCount++;
      }
    } else if (q.kind === 'true-false') {
      mcqTotal++;
      mcqMaxMatrixRaw += qMaxMatrix;
      const hasAny = Boolean(ans?.trueFalseChoices && Object.keys(ans.trueFalseChoices).length > 0);
      if (hasAny) {
        const evalTf = evaluateTrueFalse(q, ans?.trueFalseChoices);
        earnedPoints += evalTf.earnedPoints;
        earnedMatrixRaw += evalTf.earnedMatrixPoints;
        mcqEarnedMatrixRaw += evalTf.earnedMatrixPoints;
        if (evalTf.allCorrect) {
          mcqCorrect++;
        } else {
          mcqWrong++;
        }
      } else {
        unansweredCount++;
      }
    } else if (isInteractiveEssay(q) && getQuestionMatrixSection(q) === 'mcq') {
      mcqTotal++;
      mcqMaxMatrixRaw += qMaxMatrix;
      if (ans?.interactiveSubmitted) {
        const evalRes = evaluateInteractiveEssay(q, ans);
        earnedPoints += evalRes.earnedPoints;
        earnedMatrixRaw += evalRes.earnedMatrixPoints;
        mcqEarnedMatrixRaw += evalRes.earnedMatrixPoints;
        if (evalRes.allCorrect) {
          mcqCorrect++;
        } else {
          mcqWrong++;
        }
      } else {
        unansweredCount++;
      }
    } else if (getQuestionMatrixSection(q) === 'mcq') {
      mcqTotal++;
      mcqMaxMatrixRaw += qMaxMatrix;
      if (ans?.essaySubmitted && (ans.essayText ?? '').trim().length >= 3) {
        const isHalf = ans.essaySelfScore === 'can-co-gang';
        if (isHalf) {
          mcqWrong++;
          hasEssayNeedsReview = true;
        } else {
          mcqCorrect++;
        }
        earnedPoints += isHalf ? Math.round(q.points * 0.5) : q.points;
        const recallEarned = isHalf ? roundMatrixPoints(qMaxMatrix * 0.5) : qMaxMatrix;
        earnedMatrixRaw += recallEarned;
        mcqEarnedMatrixRaw += recallEarned;
      } else {
        unansweredCount++;
      }
    } else {
      essayTotal++;
      essayMaxMatrixRaw += qMaxMatrix;
      if (isInteractiveEssay(q)) {
        if (ans?.interactiveSubmitted) {
          essayCompleted++;
          const evalRes = evaluateInteractiveEssay(q, ans);
          if (!evalRes.allCorrect) hasEssayNeedsReview = true;
          earnedPoints += evalRes.earnedPoints;
          earnedMatrixRaw += evalRes.earnedMatrixPoints;
          essayEarnedMatrixRaw += evalRes.earnedMatrixPoints;
        } else {
          unansweredCount++;
        }
      } else if (ans?.essaySubmitted && (ans.essayText ?? '').trim().length >= 3) {
        essayCompleted++;
        const isHalf = ans.essaySelfScore === 'can-co-gang';
        if (isHalf) hasEssayNeedsReview = true;
        earnedPoints += isHalf ? Math.round(q.points * 0.5) : q.points;
        const essayEarned = isHalf ? roundMatrixPoints(qMaxMatrix * 0.5) : qMaxMatrix;
        earnedMatrixRaw += essayEarned;
        essayEarnedMatrixRaw += essayEarned;
      } else {
        unansweredCount++;
      }
    }
  }

  const earnedMatrixPoints = roundMatrixPoints(earnedMatrixRaw);
  const maxMatrixPoints = roundMatrixPoints(maxMatrixRaw);
  const mcqEarnedMatrix = roundMatrixPoints(mcqEarnedMatrixRaw);
  const mcqMaxMatrix = roundMatrixPoints(mcqMaxMatrixRaw);
  const essayEarnedMatrix = roundMatrixPoints(essayEarnedMatrixRaw);
  const essayMaxMatrix = roundMatrixPoints(essayMaxMatrixRaw);

  const accuracyPercent =
    maxMatrixPoints > 0 ? Math.round((earnedMatrixPoints / maxMatrixPoints) * 100) : 0;

  let starsEarned = 1;
  if (accuracyPercent >= 85) starsEarned = 3;
  else if (accuracyPercent >= 55) starsEarned = 2;
  else if (earnedMatrixPoints === 0) starsEarned = 0;

  const isPerfectScore =
    questions.length > 0 &&
    maxMatrixPoints > 0 &&
    earnedMatrixPoints === maxMatrixPoints &&
    mcqWrong === 0 &&
    unansweredCount === 0 &&
    !hasEssayNeedsReview;

  return {
    totalQuestions: questions.length,
    mcqTotal,
    mcqCorrect,
    mcqWrong,
    essayTotal,
    essayCompleted,
    unansweredCount,
    earnedPoints,
    maxPoints,
    earnedMatrixPoints,
    maxMatrixPoints,
    mcqEarnedMatrix,
    mcqMaxMatrix,
    essayEarnedMatrix,
    essayMaxMatrix,
    accuracyPercent,
    starsEarned,
    isPerfectScore,
  };
}

export function getSkyLabRank(totalStars: number): {
  title: string;
  nextThreshold: number;
  level: number;
} {
  if (totalStars >= 30) {
    return { title: 'Thạc sĩ Sky Lab', nextThreshold: 50, level: 4 };
  }
  if (totalStars >= 15) {
    return { title: 'Kỹ sư Ánh sáng', nextThreshold: 30, level: 3 };
  }
  if (totalStars >= 5) {
    return { title: 'Nhà Thám hiểm Mây', nextThreshold: 15, level: 2 };
  }
  return { title: 'Tập sự Không trung', nextThreshold: 5, level: 1 };
}
