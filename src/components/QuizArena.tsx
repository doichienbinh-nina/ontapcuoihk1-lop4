import { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  Flag,
  GripVertical,
  Keyboard,
  Lock,
  Send,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import type {
  AttemptAnswer,
  BlankFieldSpec,
  Question,
  QuizOption,
  SubjectMeta,
} from '../types';
import {
  OPTION_KEYS,
  canUnlockEssayGuide,
  computeSessionStats,
  evaluateInteractiveEssay,
  evaluateMcqSelection,
  evaluateTrueFalse,
  formatMatrixPoints,
  getQuestionMatrixPoints,
  getQuestionMatrixSection,
  isInteractiveEssay,
  isInteractiveEssayReadyToSubmit,
  keyToOptionIndex,
  reorderItems,
} from '../utils/quizEngine';
import { soundFx } from '../utils/soundFx';
import {
  DragDropMatchingBoard,
  InlineSentencesBlock,
  MissingLetterInlineInput,
  MistakeSelectInput,
  PictureDragDropBoard,
  WordOrderSentenceInput,
} from './EnglishInteractiveWidgets';
import { InteractiveClockInput } from './InteractiveClockInput';
import { ListeningAudioPlayer } from './ListeningAudioPlayer';
import { MathDiagram } from './MathDiagram';
import { MathText } from './MathText';
import { type MascotMood, PipiMascot } from './SkyLabArt';
import { triggerSkyLabCelebration } from './SkyLabCanvas';
import { ZoomableImage } from './ZoomableImage';

interface QuizArenaProps {
  title: string;
  subtitle: string;
  subjectMeta?: SubjectMeta;
  questions: Question[];
  shownOptionsMap: Record<string, QuizOption[]>;
  answers: Record<string, AttemptAnswer>;
  attemptNumber: number;
  muted: boolean;
  onToggleMute: () => void;
  onAnswerChange: (questionId: string, answer: AttemptAnswer) => void;
  onFinish: () => void;
  onExit: () => void;
}

type FillParagraphSegment =
  | { type: 'text'; text: string }
  | { type: 'blank'; index: number; blank: BlankFieldSpec };

function parseInlineFillParagraph(
  paragraph: string | undefined,
  blanks: BlankFieldSpec[] | undefined
): { hasInlineBlanks: boolean; segments: FillParagraphSegment[] } {
  if (!paragraph || !blanks || blanks.length === 0) {
    return { hasInlineBlanks: false, segments: [] };
  }
  const regex = /\((\d+)\)(?:\s*…+|\s*\.{3,})?/g;
  const segments: FillParagraphSegment[] = [];
  let lastIndex = 0;
  let matchedCount = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(paragraph)) !== null) {
    const num = Number(match[1]);
    const matchedBlank =
      blanks.find((b) => b.label?.trim() === `(${num})`) ?? blanks[num - 1];
    if (!matchedBlank) continue;

    if (match.index > lastIndex) {
      segments.push({ type: 'text', text: paragraph.slice(lastIndex, match.index) });
    }
    segments.push({ type: 'blank', index: num, blank: matchedBlank });
    matchedCount++;
    lastIndex = match.index + match[0].length;
  }

  if (matchedCount === 0) {
    return { hasInlineBlanks: false, segments: [] };
  }
  if (lastIndex < paragraph.length) {
    segments.push({ type: 'text', text: paragraph.slice(lastIndex) });
  }
  return { hasInlineBlanks: true, segments };
}

export function QuizArena({
  title,
  subtitle,
  subjectMeta,
  questions,
  shownOptionsMap,
  answers,
  attemptNumber,
  muted,
  onToggleMute,
  onAnswerChange,
  onFinish,
  onExit,
}: QuizArenaProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [streak, setStreak] = useState(0);
  const [mascotMood, setMascotMood] = useState<MascotMood>('idle');
  const [mascotMessage, setMascotMessage] = useState(
    'Chào nhà thám hiểm! Em có thể bấm phím A, B, C, D hoặc nhấn chuột để trả lời nhé.'
  );

  // Per-question reveal state for unlocked essay source answers
  const [revealedEssayAnswers, setRevealedEssayAnswers] = useState<Record<string, boolean>>({});
  const [essayValidationMsg, setEssayValidationMsg] = useState<string | null>(null);
  const [draggedOrderIndex, setDraggedOrderIndex] = useState<number | null>(null);
  const [dragOverOrderIndex, setDragOverOrderIndex] = useState<number | null>(null);
  const [activeFillBlankId, setActiveFillBlankId] = useState<string | null>(null);
  const [dragOverFillBlankId, setDragOverFillBlankId] = useState<string | null>(null);

  const currentQuestion = questions[currentIndex];
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : undefined;
  const shownOptions = currentQuestion ? shownOptionsMap[currentQuestion.id] ?? currentQuestion.options ?? [] : [];

  const inlineFillData =
    !currentQuestion?.matching &&
    !currentQuestion?.inlineSentences?.length &&
    !currentQuestion?.pictureDragChips?.length
      ? parseInlineFillParagraph(currentQuestion?.fillParagraph, currentQuestion?.blanks)
      : { hasInlineBlanks: false, segments: [] as FillParagraphSegment[] };

  useEffect(() => {
    setActiveFillBlankId(null);
    setDragOverFillBlankId(null);
  }, [currentQuestion?.id]);

  // Reset local index & essay answer reveal state when starting a new attempt / retry
  useEffect(() => {
    setCurrentIndex(0);
    setStreak(0);
    setRevealedEssayAnswers({});
    setEssayValidationMsg(null);
    setActiveFillBlankId(null);
    setDragOverFillBlankId(null);
    setMascotMood('idle');
    setMascotMessage(
      attemptNumber > 1
        ? `Lượt luyện thứ ${attemptNumber}! Thứ tự các phương án trắc nghiệm đã được trộn mới hoàn toàn!`
        : 'Sẵn sàng chinh phục Sky Lab chưa? Chọn đáp án bằng chuột hoặc phím A, B, C, D nhé!'
    );
  }, [attemptNumber, questions]);

  const handleSelectMcq = useCallback(
    (optionIndex: number) => {
      if (!currentQuestion || currentQuestion.kind !== 'mcq') return;
      // Lock choice once answered in this attempt so scoring stays fair
      if (currentAnswer?.selectedOptionId) return;

      const evalResult = evaluateMcqSelection(currentQuestion, shownOptions, optionIndex);
      if (!evalResult) return;

      const nextAnswer: AttemptAnswer = {
        questionId: currentQuestion.id,
        kind: 'mcq',
        selectedOptionId: evalResult.selectedOptionId,
        shownOptionOrder: shownOptions.map((o) => o.id),
        isCorrect: evalResult.isCorrect,
      };
      onAnswerChange(currentQuestion.id, nextAnswer);

      if (evalResult.isCorrect) {
        soundFx.correct();
        triggerSkyLabCelebration('small');
        setStreak((s) => {
          const next = s + 1;
          setMascotMood(next >= 2 ? 'celebrate' : 'happy');
          setMascotMessage(
            next >= 2
              ? `Tuyệt đỉnh! Chuỗi ${next} câu đúng liên tiếp! Nhấn Enter để tiếp tục nhé!`
              : 'Chính xác rồi! Pipi thưởng em thêm điểm năng lượng Sky Lab!'
          );
          return next;
        });
      } else {
        soundFx.wrong();
        setStreak(0);
        setMascotMood('encourage');
        setMascotMessage(
          `Chưa chính xác rồi, đáp án đúng là ${evalResult.correctLabel}. Đọc giải thích ngắn bên dưới để ghi nhớ nhé!`
        );
      }
    },
    [currentAnswer?.selectedOptionId, currentQuestion, onAnswerChange, shownOptions]
  );

  const handleNext = useCallback(() => {
    soundFx.click();
    setEssayValidationMsg(null);
    setDraggedOrderIndex(null);
    setDragOverOrderIndex(null);
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setMascotMood('idle');
      setMascotMessage('Đọc thật kỹ đề bài và quan sát hình vẽ (nếu có) trước khi trả lời nhé!');
    } else {
      onFinish();
    }
  }, [currentIndex, onFinish, questions.length]);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      soundFx.click();
      setEssayValidationMsg(null);
      setDraggedOrderIndex(null);
      setDragOverOrderIndex(null);
      setCurrentIndex((i) => i - 1);
    }
  }, [currentIndex]);

  // Full keyboard navigation & A/B/C/D answering
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTypingField =
        target &&
        (target.tagName === 'TEXTAREA' ||
          target.tagName === 'INPUT' ||
          target.isContentEditable);

      if (isTypingField) return;
      if (document.querySelector('[data-testid="image-zoom-modal"]')) return;

      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        onToggleMute();
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (currentIndex < questions.length - 1) {
          handleNext();
        }
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        handleNext();
        return;
      }

      if (currentQuestion?.kind === 'mcq') {
        const optIdx = keyToOptionIndex(e.key);
        if (optIdx !== null && optIdx < shownOptions.length) {
          e.preventDefault();
          handleSelectMcq(optIdx);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    currentIndex,
    currentQuestion,
    handleNext,
    handlePrev,
    handleSelectMcq,
    onToggleMute,
    questions.length,
    shownOptions.length,
  ]);

  const handleSelectTrueFalseStatement = (statementId: string, value: boolean) => {
    if (!currentQuestion || currentQuestion.kind !== 'true-false') return;
    if (currentAnswer?.trueFalseSubmitted) return;
    soundFx.click();
    const nextChoices = {
      ...(currentAnswer?.trueFalseChoices ?? {}),
      [statementId]: value,
    };
    onAnswerChange(currentQuestion.id, {
      questionId: currentQuestion.id,
      kind: 'true-false',
      trueFalseChoices: nextChoices,
      trueFalseSubmitted: false,
      isCorrect: null,
    });
  };

  const handleSubmitTrueFalse = () => {
    if (!currentQuestion || currentQuestion.kind !== 'true-false') return;
    if (currentAnswer?.trueFalseSubmitted) return;
    const statements = currentQuestion.statements ?? [];
    const choices = currentAnswer?.trueFalseChoices ?? {};
    const allChosen = statements.every((st) => typeof choices[st.id] === 'boolean');
    if (!allChosen) {
      soundFx.wrong();
      setMascotMood('encourage');
      const tfPair = currentQuestion.trueFalseLabels
        ? `${currentQuestion.trueFalseLabels.trueLabel} hoặc ${currentQuestion.trueFalseLabels.falseLabel}`
        : 'Đúng (Đ) hoặc Sai (S)';
      setMascotMessage(
        `Em hãy chọn ${tfPair} cho đủ cả ${statements.length} ý trước khi kiểm tra nhé!`
      );
      return;
    }

    const evalTf = evaluateTrueFalse(currentQuestion, choices);
    onAnswerChange(currentQuestion.id, {
      questionId: currentQuestion.id,
      kind: 'true-false',
      trueFalseChoices: choices,
      trueFalseSubmitted: true,
      isCorrect: evalTf.allCorrect,
    });

    if (evalTf.allCorrect) {
      soundFx.correct();
      triggerSkyLabCelebration('small');
      setStreak((s) => s + 1);
      setMascotMood('celebrate');
      setMascotMessage(
        `Xuất sắc! Em xác định đúng cả ${evalTf.totalCount}/${evalTf.totalCount} ý Đúng/Sai (+${formatMatrixPoints(evalTf.earnedMatrixPoints)}/${formatMatrixPoints(evalTf.maxMatrixPoints)} điểm)!`
      );
    } else {
      soundFx.wrong();
      setStreak(0);
      setMascotMood('encourage');
      setMascotMessage(
        `Em làm đúng ${evalTf.correctCount}/${evalTf.totalCount} ý (+${formatMatrixPoints(evalTf.earnedMatrixPoints)}/${formatMatrixPoints(evalTf.maxMatrixPoints)} điểm). Đọc giải thích từng ý bên dưới để nắm vững nhé!`
      );
    }
  };

  const handleBlankInputChange = (blankId: string, val: string) => {
    if (!currentQuestion || currentAnswer?.interactiveSubmitted) return;
    setEssayValidationMsg(null);
    const defaultOrderIds = currentQuestion.ordering
      ? currentQuestion.ordering.items.map((item) => item.id)
      : undefined;
    onAnswerChange(currentQuestion.id, {
      questionId: currentQuestion.id,
      kind: 'essay',
      blankAnswers: {
        ...(currentAnswer?.blankAnswers ?? {}),
        [blankId]: val,
      },
      orderingIds: currentAnswer?.orderingIds ?? defaultOrderIds,
      interactiveSubmitted: false,
      isCorrect: null,
    });
  };

  const handleBatchBlankChange = (updates: Record<string, string>) => {
    if (!currentQuestion || currentAnswer?.interactiveSubmitted) return;
    setEssayValidationMsg(null);
    const defaultOrderIds = currentQuestion.ordering
      ? currentQuestion.ordering.items.map((item) => item.id)
      : undefined;
    onAnswerChange(currentQuestion.id, {
      questionId: currentQuestion.id,
      kind: 'essay',
      blankAnswers: {
        ...(currentAnswer?.blankAnswers ?? {}),
        ...updates,
      },
      orderingIds: currentAnswer?.orderingIds ?? defaultOrderIds,
      interactiveSubmitted: false,
      isCorrect: null,
    });
  };

  const handleReorderInteractiveItems = (fromIndex: number, toIndex: number) => {
    if (!currentQuestion?.ordering || currentAnswer?.interactiveSubmitted) return;
    const baseIds =
      currentAnswer?.orderingIds &&
      currentAnswer.orderingIds.length === currentQuestion.ordering.items.length
        ? currentAnswer.orderingIds
        : currentQuestion.ordering.items.map((item) => item.id);
    const nextIds = reorderItems(baseIds, fromIndex, toIndex);
    soundFx.click();
    setEssayValidationMsg(null);
    onAnswerChange(currentQuestion.id, {
      questionId: currentQuestion.id,
      kind: 'essay',
      blankAnswers: currentAnswer?.blankAnswers ?? {},
      orderingIds: nextIds,
      interactiveSubmitted: false,
      isCorrect: null,
    });
  };

  const handleSubmitInteractiveEssay = () => {
    if (!currentQuestion || !isInteractiveEssay(currentQuestion)) return;
    if (currentAnswer?.interactiveSubmitted) return;

    const defaultOrderIds = currentQuestion.ordering
      ? currentQuestion.ordering.items.map((item) => item.id)
      : undefined;
    const draftAnswer: AttemptAnswer = {
      questionId: currentQuestion.id,
      kind: 'essay',
      blankAnswers: currentAnswer?.blankAnswers ?? {},
      orderingIds: currentAnswer?.orderingIds ?? defaultOrderIds,
      interactiveSubmitted: false,
      isCorrect: null,
    };

    if (!isInteractiveEssayReadyToSubmit(currentQuestion, draftAnswer)) {
      soundFx.wrong();
      setEssayValidationMsg(
        'Em hãy điền đầy đủ đáp án vào tất cả các chỗ trống trước khi kiểm tra nhé!'
      );
      setMascotMood('encourage');
      setMascotMessage('Vẫn còn ô trống chưa điền kìa! Em điền đủ các ý rồi nhấn kiểm tra nhé.');
      return;
    }

    const evalRes = evaluateInteractiveEssay(currentQuestion, draftAnswer);
    setEssayValidationMsg(null);
    setDraggedOrderIndex(null);
    setDragOverOrderIndex(null);
    onAnswerChange(currentQuestion.id, {
      ...draftAnswer,
      essayText: evalRes.studentSummaryText,
      interactiveSubmitted: true,
      isCorrect: evalRes.allCorrect,
    });

    if (evalRes.allCorrect) {
      soundFx.correct();
      triggerSkyLabCelebration('small');
      setStreak((s) => s + 1);
      setMascotMood('celebrate');
      setMascotMessage(
        `Xuất sắc! Em làm đúng cả ${evalRes.correctCount}/${evalRes.totalCount} ý (+${formatMatrixPoints(evalRes.earnedMatrixPoints)}/${formatMatrixPoints(evalRes.maxMatrixPoints)} điểm)!`
      );
    } else {
      soundFx.wrong();
      setStreak(0);
      setMascotMood('encourage');
      setMascotMessage(
        `Em làm đúng ${evalRes.correctCount}/${evalRes.totalCount} ý (+${formatMatrixPoints(evalRes.earnedMatrixPoints)}/${formatMatrixPoints(evalRes.maxMatrixPoints)} điểm). Hãy xem kỹ đáp án chuẩn bên dưới để rút kinh nghiệm nhé!`
      );
    }
  };

  const handleEssayInputChange = (val: string) => {
    if (!currentQuestion) return;
    setEssayValidationMsg(null);
    onAnswerChange(currentQuestion.id, {
      questionId: currentQuestion.id,
      kind: 'essay',
      essayText: val,
      blankAnswers: currentAnswer?.blankAnswers,
      essaySubmitted: currentAnswer?.essaySubmitted ?? false,
      essaySelfScore: currentAnswer?.essaySelfScore,
      isCorrect: null,
    });
  };

  const handleEssaySubQuestionChange = (subId: string, val: string) => {
    if (!currentQuestion || !currentQuestion.essaySubQuestions) return;
    setEssayValidationMsg(null);
    const nextMap: Record<string, string> = {
      ...(currentAnswer?.blankAnswers ?? {}),
      [subId]: val,
    };
    const combinedText = currentQuestion.essaySubQuestions
      .map((sq) => {
        const ans = (nextMap[sq.id] ?? '').trim();
        return ans ? `${sq.label} ${ans}` : '';
      })
      .filter(Boolean)
      .join('\n');

    onAnswerChange(currentQuestion.id, {
      questionId: currentQuestion.id,
      kind: 'essay',
      blankAnswers: nextMap,
      essayText: combinedText,
      essaySubmitted: currentAnswer?.essaySubmitted ?? false,
      essaySelfScore: currentAnswer?.essaySelfScore,
      isCorrect: null,
    });
  };

  const handleSubmitEssay = () => {
    if (!currentQuestion) return;

    if (currentQuestion.essaySubQuestions && currentQuestion.essaySubQuestions.length > 0) {
      const subMap = currentAnswer?.blankAnswers ?? {};
      const allAnswered = currentQuestion.essaySubQuestions.every(
        (sq) => (subMap[sq.id] ?? '').trim().length >= 1
      );
      if (!allAnswered) {
        soundFx.wrong();
        setEssayValidationMsg(
          `Em hãy nhập câu trả lời vào đủ cả ${currentQuestion.essaySubQuestions.length} ô bên dưới từng câu hỏi trước khi nộp bài nhé!`
        );
        setMascotMood('encourage');
        setMascotMessage(
          'Vẫn còn câu hỏi chưa có câu trả lời! Em viết đầy đủ các ý rồi nộp bài nhé.'
        );
        return;
      }
      const combinedText = currentQuestion.essaySubQuestions
        .map((sq) => `${sq.label} ${(subMap[sq.id] ?? '').trim()}`)
        .join('\n');
      soundFx.unlock();
      setEssayValidationMsg(null);
      onAnswerChange(currentQuestion.id, {
        questionId: currentQuestion.id,
        kind: 'essay',
        blankAnswers: subMap,
        essayText: combinedText,
        essaySubmitted: true,
        essaySelfScore: currentAnswer?.essaySelfScore,
        isCorrect: null,
      });
      setMascotMood('happy');
      setMascotMessage(
        'Giỏi lắm! Em đã nộp bài tự luận. Giờ em có thể nhấn “Xem đáp án & gợi ý chấm” để đối chiếu từng câu nhé!'
      );
      return;
    }

    const text = (currentAnswer?.essayText ?? '').trim();
    if (text.length < 3) {
      soundFx.wrong();
      setEssayValidationMsg(
        'Em hãy viết bài làm tự luận (ít nhất vài từ hoặc phép tính) trước khi nộp bài nhé!'
      );
      setMascotMood('encourage');
      setMascotMessage('Hãy thử tự suy nghĩ và viết câu trả lời vào ô bên dưới trước đã nhé!');
      return;
    }

    soundFx.unlock();
    setEssayValidationMsg(null);
    onAnswerChange(currentQuestion.id, {
      questionId: currentQuestion.id,
      kind: 'essay',
      essayText: currentAnswer?.essayText ?? text,
      essaySubmitted: true,
      essaySelfScore: currentAnswer?.essaySelfScore,
      isCorrect: null,
    });
    setMascotMood('happy');
    setMascotMessage(
      'Giỏi lắm! Em đã nộp bài tự luận. Giờ em có thể nhấn “Xem đáp án & gợi ý chấm” để đối chiếu bài làm nhé!'
    );
  };

  const handleToggleEssayAnswer = () => {
    if (!currentQuestion) return;
    if (
      !canUnlockEssayGuide(
        currentAnswer?.essayText,
        currentAnswer?.essaySubmitted,
        currentAnswer?.interactiveSubmitted
      )
    ) {
      setEssayValidationMsg('Em cần nhập và nộp bài làm trước khi xem đáp án và gợi ý chấm.');
      return;
    }

    soundFx.unlock();
    setRevealedEssayAnswers((prev) => {
      const next = !prev[currentQuestion.id];
      if (next) {
        setMascotMood('happy');
        setMascotMessage(
          'Em hãy đối chiếu kỹ bài làm của mình với đáp án chuẩn theo đề nguồn bên dưới nhé!'
        );
      }
      return { ...prev, [currentQuestion.id]: next };
    });
  };

  const handleEssaySelfScore = (score: 'dat' | 'can-co-gang') => {
    if (!currentQuestion || !currentAnswer) return;
    soundFx.click();
    onAnswerChange(currentQuestion.id, {
      ...currentAnswer,
      essaySelfScore: score,
    });
  };

  if (!currentQuestion) {
    return null;
  }

  const answeredCount = questions.filter((q) => {
    const a = answers[q.id];
    if (q.kind === 'mcq') return Boolean(a?.selectedOptionId);
    if (q.kind === 'true-false') return Boolean(a?.trueFalseSubmitted);
    return Boolean(a?.essaySubmitted || a?.interactiveSubmitted);
  }).length;

  const progressPct = Math.round(((currentIndex + 1) / questions.length) * 100);
  const liveStats = computeSessionStats(questions, answers);
  const currentQuestionMatrixPts = getQuestionMatrixPoints(currentQuestion);
  const currentIsInteractive = isInteractiveEssay(currentQuestion);
  const currentInteractiveEval = currentIsInteractive
    ? evaluateInteractiveEssay(currentQuestion, currentAnswer)
    : null;

  const essayUnlocked = canUnlockEssayGuide(
    currentAnswer?.essayText,
    currentAnswer?.essaySubmitted,
    currentAnswer?.interactiveSubmitted
  );
  const isEssayAnswerShown = Boolean(revealedEssayAnswers[currentQuestion.id]);
  const essaySourceAnswer =
    currentQuestion.essayGuideReference?.step3FinalAnswer?.trim() ||
    currentQuestion.explanation;

  const isEnglishQuestion = currentQuestion.subjectId === 'tieng-anh';
  const isReadingSplit = Boolean(currentQuestion.passage);

  // Tiếng Việt main exam set (11 questions: Phần A-II 8đ + Phần B Viết 10đ = 18đ)
  const isTiengVietDualScale =
    questions.length === 11 &&
    questions[0]?.subjectId === 'tieng-viet' &&
    liveStats.maxMatrixPoints === 18;
  const tvReadingStats = isTiengVietDualScale
    ? computeSessionStats(questions.slice(0, 10), answers)
    : null;
  const tvWritingStats = isTiengVietDualScale
    ? computeSessionStats(questions.slice(10), answers)
    : null;

  const rawPromptText =
    currentIsInteractive && currentQuestion.prompt.includes('\n')
      ? currentQuestion.prompt.split('\n')[0]
      : currentQuestion.prompt;

  let promptKicker: string | undefined;
  let promptHeading = rawPromptText;
  let promptHint: string | undefined;

  if (isEnglishQuestion) {
    const mcqSplitMatch = rawPromptText.match(
      /^(Part\s+(?:\d+|[ABC]\s*·\s*[^:\n]+?)\s*(?:\([^)]+\))?\s*—\s*[^:\n]+):?\n([\s\S]+)$/
    );
    if (mcqSplitMatch) {
      promptKicker = mcqSplitMatch[1].replace(/\s*—\s*/, ' · ').trim();
      promptHeading = mcqSplitMatch[2].trim();
    } else {
      const parenHintMatch = rawPromptText.match(/^(.+?)\s*\(([^()]{10,})\)\s*$/);
      if (parenHintMatch) {
        promptHeading = parenHintMatch[1].trim();
        promptHint = parenHintMatch[2].trim();
      }
    }
  } else {
    // Cleanly separate "Phần I – Câu 1." / "Phần II – Câu 3." / "Phần B – Kiểm tra Viết:" / duplicate "Câu X."
    const outlinePartMatch = rawPromptText.match(
      /^(Phần\s+[IVX0-9]+)\s*[–—-]\s*(Câu\s+\d+(?:\s*\([^)]+\))?)[.:]?\s*([\s\S]+)$/i
    );
    const tvWritingPartMatch = rawPromptText.match(
      /^(Phần\s+[A-Z]\s*[–—-]\s*[^:\n]+):?\s*\n?([\s\S]+)$/i
    );
    const duplicateNumMatch = rawPromptText.match(/^Câu\s+\d+[.:]\s*\n?([\s\S]+)$/i);

    if (outlinePartMatch) {
      promptKicker = `${outlinePartMatch[1].trim()} · ${outlinePartMatch[2].trim()}`;
      promptHeading = outlinePartMatch[3].trim();
    } else if (tvWritingPartMatch) {
      promptKicker = tvWritingPartMatch[1].replace(/\s*[–—-]\s*/, ' · ').trim();
      promptHeading = tvWritingPartMatch[2].trim();
    } else if (duplicateNumMatch && duplicateNumMatch[1].trim().length > 0) {
      promptHeading = duplicateNumMatch[1].trim();
    }
  }

  const questionTypeLabel = (() => {
    if (isEnglishQuestion) {
      if (currentQuestion.audioUrl && currentQuestion.kind === 'mcq') {
        return shownOptions.length === 3
          ? 'Nghe hiểu · Trắc nghiệm (A/B/C)'
          : 'Nghe hiểu · Trắc nghiệm (A/B/C/D)';
      }
      if (currentQuestion.audioUrl && currentQuestion.blanks?.length) {
        return 'Nghe hiểu · Điền 1 từ vào chỗ trống';
      }
      if (currentQuestion.kind === 'mcq') {
        return shownOptions.length === 3
          ? 'Trắc nghiệm (Phím A/B/C)'
          : 'Trắc nghiệm (Phím A/B/C/D)';
      }
      if (currentQuestion.kind === 'true-false') {
        const tfTitle = currentQuestion.trueFalseLabels
          ? `${currentQuestion.trueFalseLabels.trueLabel} / ${currentQuestion.trueFalseLabels.falseLabel}`
          : 'True / False';
        return `${tfTitle} (${currentQuestion.statements?.length ?? 4} ý)`;
      }
      if (currentQuestion.matching?.dragAndDrop) return 'Kéo thả nối hỏi – đáp';
      if (currentQuestion.pictureDragChips?.length) return 'Kéo thả đánh số tranh';
      if (currentQuestion.blanks?.some((b) => b.wordOrderTokens?.length)) {
        return 'Sắp xếp từ thành câu';
      }
      if (currentQuestion.blanks?.some((b) => b.letterTemplate)) {
        return 'Điền chữ cái còn thiếu';
      }
      if (currentQuestion.blanks?.some((b) => b.mistakeSelect)) {
        return 'Tìm & sửa lỗi sai';
      }
      if (currentQuestion.blanks?.some((b) => b.clockDraw)) {
        return 'Đọc giờ & vẽ kim đồng hồ';
      }
      if (currentQuestion.inlineSentences?.length) {
        return currentQuestion.passage ? 'Đọc hiểu & điền từ' : 'Điền từ vào câu';
      }
      if (currentQuestion.essaySubQuestions?.length) return 'Đọc hiểu trả lời câu hỏi';
      if (currentQuestion.blanks?.some((b) => b.imageUrl)) return 'Quan sát tranh & hoàn thành';
      if (currentQuestion.blanks?.length) return 'Hoàn thành câu';
      return 'Tự luận';
    }

    if (currentQuestion.kind === 'mcq') return 'Trắc nghiệm (Phím A/B/C/D)';
    if (currentQuestion.kind === 'true-false') {
      return `${currentQuestion.trueFalseLabels ? `${currentQuestion.trueFalseLabels.trueLabel} / ${currentQuestion.trueFalseLabels.falseLabel}` : 'Trắc nghiệm Đúng / Sai'} (${currentQuestion.statements?.length ?? 4} ý)`;
    }
    if (currentQuestion.matching) {
      return getQuestionMatrixSection(currentQuestion) === 'mcq'
        ? 'Trắc nghiệm nối cột A – B'
        : 'Tự luận nối cột A – B & điền nội dung';
    }
    if (currentQuestion.wordBank && getQuestionMatrixSection(currentQuestion) === 'mcq') {
      return 'Trắc nghiệm điền từ vào chỗ trống';
    }
    if (currentQuestion.ordering && (currentQuestion.blanks?.length ?? 0) > 0) {
      return 'Tự luận kéo thả & điền đáp án';
    }
    if (currentQuestion.ordering) return 'Tự luận kéo thả sắp xếp';
    if ((currentQuestion.blanks?.length ?? 0) > 0) {
      return getQuestionMatrixSection(currentQuestion) === 'mcq'
        ? 'Trắc nghiệm điền đáp án'
        : 'Tự luận điền vào chỗ trống';
    }
    if (getQuestionMatrixSection(currentQuestion) === 'mcq') {
      return 'Khảo bài tự trả lời';
    }
    return 'Phần Tự luận';
  })();

  const passageNode = currentQuestion.passage ? (
    <details
      open
      className={`rounded-2xl bg-gradient-to-b from-[#FFFDF2] to-[#FFF8DB] border-2 border-[#FDE68A] text-[#3B2F14] overflow-hidden shadow-xs group ${
        isReadingSplit ? 'xl:sticky xl:top-20' : 'mb-4'
      }`}
    >
      <summary className="cursor-pointer select-none px-4 py-2.5 bg-[#FEF3C7]/70 border-b border-[#FDE68A] flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-[#92400E]">
        <span>
          {isEnglishQuestion
            ? 'Reading Passage · Đoạn văn đọc hiểu'
            : 'Văn bản đọc thầm'}
        </span>
        <span className="text-[11px] font-semibold text-[#B45309] group-open:hidden">
          Xem toàn bài
        </span>
        <span className="text-[11px] font-semibold text-[#B45309] hidden group-open:inline">
          Thu gọn
        </span>
      </summary>
      <blockquote
        className={`p-4 text-sm sm:text-base leading-relaxed whitespace-pre-line ${
          isReadingSplit
            ? 'max-h-64 xl:max-h-[70vh] overflow-y-auto'
            : 'max-h-64 overflow-y-auto'
        }`}
      >
        <MathText text={currentQuestion.passage} />
      </blockquote>
    </details>
  ) : null;

  return (
    <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
      {/* Compact Sky Lab HUD Bar */}
      <div className="skylab-panel rounded-2xl px-4 py-3 mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              soundFx.click();
              onExit();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EEF6FF] hover:bg-[#DCEEFF] text-[#0C3B6B] font-semibold text-sm border border-[#BBD9F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="Quay về mục lục"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Mục lục</span>
          </button>
          <div className="min-w-0">
            <h1 className="font-display font-bold text-base sm:text-lg text-[#0F2440] truncate">
              {title}
            </h1>
            {(subtitle || attemptNumber > 1) && (
              <p className="text-xs text-[#476788] truncate">
                {subtitle}
                {subtitle && attemptNumber > 1 ? ' · ' : ''}
                {attemptNumber > 1 ? `Lượt luyện #${attemptNumber}` : ''}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-semibold tabular-nums">
          <div className="text-[#0369A1]" data-testid="quiz-hud-matrix-score">
            {isTiengVietDualScale && tvReadingStats && tvWritingStats ? (
              <>
                <span className="text-[#5B7A99] font-normal mr-1">Đọc &amp; LTVC:</span>
                <span className="font-mono font-bold text-base">
                  {formatMatrixPoints(tvReadingStats.earnedMatrixPoints)}/8đ
                </span>
                <span className="text-[#94A3B8] mx-1.5" aria-hidden="true">·</span>
                <span className="text-[#5B7A99] font-normal mr-1">Viết:</span>
                <span className="font-mono font-bold text-base">
                  {formatMatrixPoints(tvWritingStats.earnedMatrixPoints)}/10đ
                </span>
              </>
            ) : (
              <>
                <span className="text-[#5B7A99] font-normal mr-1">Điểm ma trận:</span>
                <span className="font-mono font-bold text-base">
                  {formatMatrixPoints(liveStats.earnedMatrixPoints)}/{formatMatrixPoints(liveStats.maxMatrixPoints)}
                </span>
              </>
            )}
          </div>
          {streak > 0 && (
            <div className="text-[#D97706]">
              <span className="font-mono font-bold">Chuỗi {streak}</span>
            </div>
          )}
          <div className="text-[#0F2440]">
            Câu <span className="font-mono font-bold">{currentIndex + 1}</span>/{questions.length}
          </div>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            title={muted ? 'Bật âm thanh (Phím M)' : 'Tắt âm thanh (Phím M)'}
            className="p-2 rounded-xl bg-[#EEF6FF] hover:bg-[#DCEEFF] text-[#0369A1] border border-[#BBD9F5] transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>

        {/* Energy Progress Bar */}
        <div className="w-full h-2.5 bg-[#E2F0FC] rounded-full overflow-hidden border border-[#C7E0F6]">
          <div
            className="h-full bg-gradient-to-r from-[#38BDF8] via-[#0284C7] to-[#10B981] transition-all duration-300 rounded-full"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Main Split: Wide Question Stage (9 cols) + Sleek Companion Side Dock (3 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Question Card Stage */}
        <div className="lg:col-span-9 skylab-panel rounded-3xl p-5 sm:p-6">
          {/* Quiet unboxed metadata line */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#4B6B8A] mb-3 pb-3 border-b border-[#E1EEF9]">
            <div className="flex flex-wrap items-center gap-2 font-medium">
              <span className="font-bold text-[#0369A1]">
                Câu {currentIndex + 1}
              </span>
              <span aria-hidden="true">·</span>
              <span>{questionTypeLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-bold text-[#0369A1] tabular-nums">
                {formatMatrixPoints(currentQuestionMatrixPts)} điểm
              </span>
            </div>
            <span className="text-xs text-[#5B7A99] tabular-nums">
              Đã làm {answeredCount}/{questions.length}
            </span>
          </div>

          {/* Persistent Listening Audio Player (keyed by audioUrl so moving Q1->Q2->Q3->Task 2 keeps audio playing) */}
          {currentQuestion.audioUrl && (
            <ListeningAudioPlayer
              key={currentQuestion.audioUrl}
              audioUrl={currentQuestion.audioUrl}
              audioTitle={currentQuestion.audioTitle}
              task2StartSeconds={currentQuestion.audioTask2StartSeconds}
              transcript={currentQuestion.audioTranscript}
              transcriptUnlocked={Boolean(
                currentAnswer?.selectedOptionId ||
                  currentAnswer?.interactiveSubmitted ||
                  currentAnswer?.trueFalseSubmitted ||
                  currentAnswer?.essaySubmitted
              )}
            />
          )}

          {/* Question Prompt Header (Natural Reading Order: Title -> Instruction -> Passage -> Task) */}
          <div className="mb-4">
            {promptKicker && (
              <p className="text-xs sm:text-sm font-bold text-[#0369A1] mb-1">
                {promptKicker}
              </p>
            )}
            <h2 className="text-lg sm:text-xl font-bold text-[#0F2440] leading-snug whitespace-pre-line">
              <MathText text={promptHeading} />
            </h2>
            {promptHint && (
              <p className="mt-1 text-xs sm:text-sm text-[#4B6B8A] leading-relaxed">
                {promptHint}
              </p>
            )}
          </div>

          {/* Source Worksheet Image with Zoom Lightbox (skipped for Part 22 where it opens via compact button) */}
          {currentQuestion.imageUrl &&
            !(currentQuestion.pictureDragChips && currentQuestion.pictureDragChips.length > 0) && (
              <div className="my-4 flex justify-center">
                <ZoomableImage
                  src={currentQuestion.imageUrl}
                  alt={currentQuestion.imageCaption || currentQuestion.prompt}
                  caption={currentQuestion.imageCaption}
                  imgClassName="max-h-[380px] w-auto"
                />
              </div>
            )}

          {/* Full Vector SVG Diagram when the question needs one */}
          {currentQuestion.diagramType && (
            <MathDiagram
              type={currentQuestion.diagramType}
              caption={currentQuestion.diagramCaption}
              data={currentQuestion.diagramData}
            />
          )}

          {/* Side-by-Side Split Wrapper for Reading Comprehension (Tiếng Anh & Tiếng Việt) */}
          <div
            className={
              isReadingSplit
                ? 'mt-4 grid grid-cols-1 xl:grid-cols-12 gap-5 items-start'
                : undefined
            }
            data-reading-split={isReadingSplit ? 'true' : undefined}
          >
            {isReadingSplit && (
              <div className="xl:col-span-5">{passageNode}</div>
            )}

            <div className={isReadingSplit ? 'xl:col-span-7 min-w-0' : undefined}>

          {/* MULTIPLE CHOICE OPTIONS */}
          {currentQuestion.kind === 'mcq' && (
            <div className={`${isReadingSplit ? '' : 'mt-5'} space-y-3`} data-testid="mcq-options-list">
              {shownOptions.map((opt, idx) => {
                const keyLabel = OPTION_KEYS[idx] ?? 'A';
                const isSelected = currentAnswer?.selectedOptionId === opt.id;
                const isAnswered = Boolean(currentAnswer?.selectedOptionId);
                const isCorrectOpt = opt.id === currentQuestion.correctOptionId;

                let cardStyle =
                  'bg-white hover:bg-[#F0F8FF] border-[#CBE0F5] text-[#0F2440] shadow-[0_3px_0_#C7DFF4]';
                let keyBadgeStyle = 'bg-[#E6F3FF] text-[#0369A1] border-[#93C5FD]';

                if (isAnswered) {
                  if (isCorrectOpt) {
                    cardStyle =
                      'bg-[#ECFDF5] border-[#10B981] text-[#064E3B] shadow-[0_3px_0_#059669]';
                    keyBadgeStyle = 'bg-[#059669] text-white border-[#047857]';
                  } else if (isSelected && !isCorrectOpt) {
                    cardStyle =
                      'bg-[#FFF1F2] border-[#F43F5E] text-[#881337] shadow-[0_3px_0_#E11D48]';
                    keyBadgeStyle = 'bg-[#E11D48] text-white border-[#BE123C]';
                  } else {
                    cardStyle = 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B] opacity-75';
                    keyBadgeStyle = 'bg-[#E2E8F0] text-[#64748B] border-[#CBD5E1]';
                  }
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isAnswered}
                    data-option-id={opt.id}
                    data-option-key={keyLabel}
                    onClick={() => handleSelectMcq(idx)}
                    className={`w-full text-left flex items-center gap-3.5 p-3.5 sm:p-4 rounded-2xl border-2 transition-all duration-150 cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${cardStyle}`}
                  >
                    <span
                      className={`w-9 h-9 rounded-xl border-2 flex items-center justify-center font-mono font-bold text-base shrink-0 ${keyBadgeStyle}`}
                    >
                      {keyLabel}
                    </span>
                    <span className="flex-1 text-base font-medium leading-snug">
                      <MathText text={opt.text} />
                    </span>
                    {isAnswered && isCorrectOpt && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#059669] shrink-0">
                        <CheckCircle2 className="w-5 h-5" />
                        <span>Đúng</span>
                      </span>
                    )}
                    {isAnswered && isSelected && !isCorrectOpt && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#E11D48] shrink-0">
                        <XCircle className="w-5 h-5" />
                        <span>Chưa đúng</span>
                      </span>
                    )}
                  </button>
                );
              })}

              {/* Immediate Explanation after MCQ Selection */}
              {currentAnswer?.selectedOptionId && (
                <div
                  className={`mt-4 p-4 rounded-2xl border-2 text-sm sm:text-base leading-relaxed ${
                    currentAnswer.isCorrect
                      ? 'bg-[#ECFDF5] border-[#6EE7B7] text-[#064E3B]'
                      : 'bg-[#FFFBEB] border-[#FCD34D] text-[#78350F]'
                  }`}
                >
                  <p className="font-bold mb-1">
                    {currentAnswer.isCorrect
                      ? 'Tuyệt vời! Giải thích ghi nhớ:'
                      : 'Ghi nhớ kiến thức để lần sau làm đúng nhé:'}
                  </p>
                  <MathText text={currentQuestion.explanation} />
                </div>
              )}
            </div>
          )}

          {/* TRUE / FALSE OR TICK / CROSS STATEMENT QUESTION */}
          {currentQuestion.kind === 'true-false' && currentQuestion.statements && (() => {
            const trueLabel = currentQuestion.trueFalseLabels?.trueLabel ?? 'Đúng (Đ)';
            const falseLabel = currentQuestion.trueFalseLabels?.falseLabel ?? 'Sai (S)';
            return (
              <div
                className={`${isReadingSplit ? '' : 'mt-5'} space-y-3`}
                data-testid="true-false-list"
              >
                {currentQuestion.statements.map((st) => {
                  const chosen = currentAnswer?.trueFalseChoices?.[st.id];
                  const isSubmitted = Boolean(currentAnswer?.trueFalseSubmitted);
                  const isRight = isSubmitted && chosen === st.isTrue;
                  const isWrong = isSubmitted && chosen !== st.isTrue;

                  return (
                    <div
                      key={st.id}
                      className={`rounded-2xl border-2 p-4 transition-colors ${
                        isRight
                          ? 'bg-[#ECFDF5] border-[#10B981]'
                          : isWrong
                            ? 'bg-[#FFF1F2] border-[#F43F5E]'
                            : 'bg-[#F8FBFF] border-[#CBE0F5]'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          {st.imageUrl && (
                            <ZoomableImage
                              src={st.imageUrl}
                              alt={st.imageAlt || st.text}
                              compact
                              imgClassName="h-20 w-24 sm:h-24 sm:w-28"
                              className="shrink-0"
                            />
                          )}
                          <p className="text-sm sm:text-base font-medium text-[#0F2440] leading-snug flex-1">
                            <span className="font-mono font-bold text-[#0369A1] mr-2">
                              {st.label})
                            </span>
                            <MathText text={st.text} />
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={isSubmitted}
                            onClick={() => handleSelectTrueFalseStatement(st.id, true)}
                            aria-pressed={chosen === true}
                            aria-label={`Ý ${st.label} chọn ${trueLabel}`}
                            className={`px-4 py-2 rounded-xl font-bold text-sm border-2 transition-all cursor-pointer disabled:cursor-default ${
                              chosen === true
                                ? 'bg-[#0284C7] text-white border-[#0369A1] shadow-[0_2px_0_#075985]'
                                : 'bg-white text-[#2A507A] border-[#BBD9F5] hover:bg-[#EEF6FF]'
                            }`}
                          >
                            {trueLabel}
                          </button>
                          <button
                            type="button"
                            disabled={isSubmitted}
                            onClick={() => handleSelectTrueFalseStatement(st.id, false)}
                            aria-pressed={chosen === false}
                            aria-label={`Ý ${st.label} chọn ${falseLabel}`}
                            className={`px-4 py-2 rounded-xl font-bold text-sm border-2 transition-all cursor-pointer disabled:cursor-default ${
                              chosen === false
                                ? 'bg-[#D97706] text-white border-[#B45309] shadow-[0_2px_0_#92400E]'
                                : 'bg-white text-[#2A507A] border-[#BBD9F5] hover:bg-[#FFFBEB]'
                            }`}
                          >
                            {falseLabel}
                          </button>
                        </div>
                      </div>

                      {isSubmitted && (
                        <div className="mt-2.5 pt-2.5 border-t border-black/10 flex flex-wrap items-start justify-between gap-2 text-xs sm:text-sm">
                          <p className="text-[#1E3A5F] flex-1">
                            <strong className={isRight ? 'text-[#047857]' : 'text-[#BE123C]'}>
                              {isRight
                                ? 'Chính xác'
                                : `Chưa đúng (Đáp án: ${st.isTrue ? trueLabel : falseLabel})`}
                              :{' '}
                            </strong>
                            <MathText text={st.explanation} />
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}

                {!currentAnswer?.trueFalseSubmitted ? (
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs sm:text-sm text-[#4B6B8A]">
                      Đã chọn{' '}
                      <strong className="font-mono text-[#0369A1]">
                        {Object.keys(currentAnswer?.trueFalseChoices ?? {}).length}/
                        {currentQuestion.statements.length}
                      </strong>{' '}
                      ý
                    </span>
                    <button
                      type="button"
                      onClick={handleSubmitTrueFalse}
                      className="skylab-btn-emerald inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-bold text-sm sm:text-base cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Kiểm tra đáp án</span>
                    </button>
                  </div>
                ) : (
                  <div className="mt-3 p-4 rounded-2xl border-2 bg-[#F4FAFF] border-[#7DD3FC] text-sm text-[#0F2440]">
                    <MathText text={currentQuestion.explanation} />
                  </div>
                )}
              </div>
            );
          })()}

          {/* ESSAY SECTION — INTERACTIVE FILL-IN-BLANK / DRAG-DROP OR FREE-TEXT */}
          {currentQuestion.kind === 'essay' && (
            <div className={`${isReadingSplit ? '' : 'mt-4'} space-y-4`}>
              {currentIsInteractive ? (
                <>
                  {/* DRAG-AND-DROP ORDERING BOARD */}
                  {currentQuestion.ordering && (() => {
                    const ordering = currentQuestion.ordering;
                    const itemMap = new Map(ordering.items.map((item) => [item.id, item]));
                    const isSubmitted = Boolean(currentAnswer?.interactiveSubmitted);
                    const orderedIds =
                      currentAnswer?.orderingIds &&
                      currentAnswer.orderingIds.length === ordering.items.length
                        ? currentAnswer.orderingIds
                        : ordering.items.map((item) => item.id);
                    const isOrderRight = Boolean(currentInteractiveEval?.orderingCorrect);

                    return (
                      <div
                        className={`rounded-2xl border-2 p-4 space-y-3 transition-colors ${
                          isSubmitted
                            ? isOrderRight
                              ? 'bg-[#ECFDF5] border-[#10B981]'
                              : 'bg-[#FFF1F2] border-[#F43F5E]'
                            : 'bg-[#F4FAFF] border-[#BBD9F5]'
                        }`}
                        data-testid="ordering-board"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm sm:text-base font-bold text-[#0F2440]">
                            {ordering.label}
                          </p>
                          <span className="text-xs font-bold text-[#0369A1]">
                            {ordering.directionHint}
                          </span>
                        </div>
                        {!isSubmitted && (
                          <p className="text-xs text-[#4B6B8A]">
                            Kéo thả từng thẻ vào đúng vị trí hoặc dùng mũi tên lên/xuống để sắp xếp.
                          </p>
                        )}

                        <div className="space-y-2">
                          {orderedIds.map((itemId, idx) => {
                            const item = itemMap.get(itemId);
                            if (!item) return null;
                            const isDragging = draggedOrderIndex === idx;
                            const isDragOver =
                              dragOverOrderIndex === idx &&
                              draggedOrderIndex !== null &&
                              draggedOrderIndex !== idx;
                            const slotMatches =
                              isSubmitted && ordering.correctOrder[idx] === item.id;

                            return (
                              <div
                                key={item.id}
                                draggable={!isSubmitted}
                                data-order-item-id={item.id}
                                data-order-index={idx}
                                onDragStart={(e) => {
                                  if (isSubmitted) return;
                                  setDraggedOrderIndex(idx);
                                  e.dataTransfer.effectAllowed = 'move';
                                  e.dataTransfer.setData('text/plain', String(idx));
                                }}
                                onDragOver={(e) => {
                                  if (isSubmitted) return;
                                  e.preventDefault();
                                  e.dataTransfer.dropEffect = 'move';
                                  if (dragOverOrderIndex !== idx) {
                                    setDragOverOrderIndex(idx);
                                  }
                                }}
                                onDragLeave={() => {
                                  if (dragOverOrderIndex === idx) {
                                    setDragOverOrderIndex(null);
                                  }
                                }}
                                onDrop={(e) => {
                                  if (isSubmitted) return;
                                  e.preventDefault();
                                  const rawFrom = e.dataTransfer.getData('text/plain');
                                  const fromIdx =
                                    draggedOrderIndex !== null
                                      ? draggedOrderIndex
                                      : Number.parseInt(rawFrom, 10);
                                  if (!Number.isNaN(fromIdx) && fromIdx !== idx) {
                                    handleReorderInteractiveItems(fromIdx, idx);
                                  }
                                  setDraggedOrderIndex(null);
                                  setDragOverOrderIndex(null);
                                }}
                                onDragEnd={() => {
                                  setDraggedOrderIndex(null);
                                  setDragOverOrderIndex(null);
                                }}
                                className={`flex items-center gap-3 rounded-xl border-2 px-3.5 py-2.5 transition-all select-none ${
                                  isSubmitted
                                    ? slotMatches
                                      ? 'bg-white border-[#6EE7B7] text-[#064E3B]'
                                      : 'bg-white border-[#FDA4AF] text-[#881337]'
                                    : isDragOver
                                      ? 'bg-[#E0F2FE] border-[#0284C7] ring-2 ring-[#38BDF8] cursor-grab'
                                      : isDragging
                                        ? 'bg-white border-[#7DD3FC] opacity-55 scale-[0.99] cursor-grabbing'
                                        : 'bg-white border-[#CBE0F5] hover:border-[#38BDF8] shadow-[0_2px_0_#C7DFF4] cursor-grab active:cursor-grabbing'
                                }`}
                              >
                                <span
                                  className={`w-7 h-7 rounded-lg font-mono font-bold text-sm flex items-center justify-center shrink-0 ${
                                    isSubmitted
                                      ? slotMatches
                                        ? 'bg-[#059669] text-white'
                                        : 'bg-[#E11D48] text-white'
                                      : 'bg-[#E6F3FF] text-[#0369A1] border border-[#93C5FD]'
                                  }`}
                                >
                                  {idx + 1}
                                </span>

                                {!isSubmitted && (
                                  <GripVertical
                                    className="w-4 h-4 text-[#7A9BB8] shrink-0"
                                    aria-hidden="true"
                                  />
                                )}

                                <span className="flex-1 text-sm sm:text-base font-bold text-[#0F2440] tabular-nums">
                                  <MathText text={item.text} />
                                </span>

                                {!isSubmitted && (
                                  <div className="flex items-center gap-1 shrink-0">
                                    <button
                                      type="button"
                                      disabled={idx === 0}
                                      onClick={() => handleReorderInteractiveItems(idx, idx - 1)}
                                      aria-label={`Đưa "${item.text}" lên vị trí ${idx}`}
                                      className="p-1.5 rounded-lg bg-[#EEF6FF] hover:bg-[#DCEEFF] text-[#0369A1] border border-[#BBD9F5] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                      <ArrowUp className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={idx === orderedIds.length - 1}
                                      onClick={() => handleReorderInteractiveItems(idx, idx + 1)}
                                      aria-label={`Đưa "${item.text}" xuống vị trí ${idx + 2}`}
                                      className="p-1.5 rounded-lg bg-[#EEF6FF] hover:bg-[#DCEEFF] text-[#0369A1] border border-[#BBD9F5] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                      <ArrowDown className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {isSubmitted && (
                          <div className="pt-2 border-t border-black/10 text-xs sm:text-sm font-semibold">
                            {isOrderRight ? (
                              <span className="inline-flex items-center gap-1.5 text-[#047857]">
                                <CheckCircle2 className="w-4 h-4 shrink-0" />
                                <span>Chính xác! Em đã sắp xếp đúng hoàn toàn thứ tự.</span>
                              </span>
                            ) : (
                              <div className="text-[#9F1239] space-y-1">
                                <span className="inline-flex items-center gap-1.5">
                                  <XCircle className="w-4 h-4 shrink-0" />
                                  <span>Thứ tự chưa chính xác.</span>
                                </span>
                                <p className="text-[#065F46]">
                                  Thứ tự đúng:{' '}
                                  {ordering.correctOrder
                                    .map((id) => itemMap.get(id)?.text ?? id)
                                    .join(' → ')}
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* TWO-COLUMN MATCHING — DRAG-AND-DROP BOARD OR REFERENCE TABLE */}
                  {currentQuestion.matching &&
                    (currentQuestion.matching.dragAndDrop && currentQuestion.blanks ? (
                      <DragDropMatchingBoard
                        key={currentQuestion.id}
                        matching={currentQuestion.matching}
                        blanks={currentQuestion.blanks}
                        blankAnswers={currentAnswer?.blankAnswers ?? {}}
                        blankResults={currentInteractiveEval?.blankResults}
                        disabled={Boolean(currentAnswer?.interactiveSubmitted)}
                        isSubmitted={Boolean(currentAnswer?.interactiveSubmitted)}
                        onBatchChange={handleBatchBlankChange}
                      />
                    ) : (
                      <div
                        className="rounded-2xl border-2 border-[#BBD9F5] bg-[#F8FBFF] overflow-hidden"
                        data-testid="matching-reference-table"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#CBE0F5]">
                          <div className="p-4">
                            <p className="font-display font-bold text-sm text-[#0369A1] mb-2.5">
                              {currentQuestion.matching.leftTitle ?? 'Cột A'}
                            </p>
                            <ul className="space-y-2 text-sm sm:text-base text-[#0F2440]">
                              {currentQuestion.matching.leftItems.map((item) => (
                                <li key={item.id} className="flex items-start gap-2">
                                  {item.id !== item.text && (
                                    <span className="font-mono font-bold text-[#0369A1] shrink-0">
                                      {item.id}.
                                    </span>
                                  )}
                                  <span className="font-semibold">
                                    <MathText text={item.text} />
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="p-4 bg-white/70">
                            <p className="font-display font-bold text-sm text-[#047857] mb-2.5">
                              {currentQuestion.matching.rightTitle ?? 'Cột B'}
                            </p>
                            <ul className="space-y-2 text-sm sm:text-base text-[#0F2440]">
                              {currentQuestion.matching.rightItems.map((item) => {
                                const isSubmitted = Boolean(currentAnswer?.interactiveSubmitted);
                                const rightBlankKey = `right-${item.id}`;
                                const rightVal = currentAnswer?.blankAnswers?.[rightBlankKey] ?? '';

                                return (
                                  <li key={item.id} className="flex items-center gap-2">
                                    <span className="font-mono font-bold text-[#047857] shrink-0">
                                      {item.id}.
                                    </span>
                                    {item.isBlank ? (
                                      <input
                                        type="text"
                                        disabled={isSubmitted}
                                        value={rightVal}
                                        data-right-blank-id={rightBlankKey}
                                        aria-label={`Điền nội dung cột B ý ${item.id}`}
                                        placeholder="Điền nội dung gợi ý còn thiếu..."
                                        onChange={(e) =>
                                          handleBlankInputChange(rightBlankKey, e.target.value)
                                        }
                                        className={`flex-1 min-w-0 rounded-xl border-2 px-3 py-1.5 text-sm font-semibold transition-colors focus:outline-none ${
                                          isSubmitted
                                            ? 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F2440]'
                                            : 'bg-white border-[#6EE7B7] text-[#0F2440] placeholder:text-[#7A9BB8] placeholder:font-normal focus:border-[#059669] focus:ring-2 focus:ring-[#A7F3D0]'
                                        }`}
                                      />
                                    ) : (
                                      <span>
                                        <MathText text={item.text} />
                                      </span>
                                    )}
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        </div>
                      </div>
                    ))}

                  {/* WORD BANK & FILL-IN-THE-BLANK PARAGRAPH / COMPACT EXAMPLE BAR */}
                  {(currentQuestion.wordBank?.length || currentQuestion.fillParagraph) &&
                    (!currentQuestion.wordBank?.length &&
                    currentQuestion.fillParagraph?.startsWith('Ví dụ mẫu') ? (
                      <div
                        className="rounded-xl bg-[#FFFDF2] border border-[#FDE68A] px-3.5 py-2.5 text-xs sm:text-sm text-[#78350F] font-semibold"
                        data-testid="example-banner"
                      >
                        <MathText text={currentQuestion.fillParagraph} />
                      </div>
                    ) : (
                      <div
                        className="rounded-2xl border-2 border-[#CBE0F5] bg-[#F8FBFF] p-3.5 sm:p-4 space-y-3"
                        data-testid="word-bank-panel"
                      >
                        {currentQuestion.wordBank && currentQuestion.wordBank.length > 0 && (
                          <div>
                            <p className="text-xs sm:text-sm font-bold text-[#0369A1] mb-2">
                              Từ gợi ý (bấm chọn nhanh, kéo thả vào chỗ trống hoặc tự gõ):
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {currentQuestion.wordBank.map((word) => {
                                const isSubmitted = Boolean(currentAnswer?.interactiveSubmitted);
                                const alreadyUsed =
                                  !currentQuestion.wordBankReusable &&
                                  Object.values(currentAnswer?.blankAnswers ?? {}).some(
                                    (val) =>
                                      val.trim().toLowerCase() === word.trim().toLowerCase()
                                  );

                                return (
                                  <button
                                    key={word}
                                    type="button"
                                    draggable={!isSubmitted}
                                    onDragStart={(e) => {
                                      if (isSubmitted) return;
                                      e.dataTransfer.setData('text/plain', word);
                                      e.dataTransfer.effectAllowed = 'copy';
                                    }}
                                    disabled={isSubmitted}
                                    onClick={() => {
                                      const fillableRightKeys = (
                                        currentQuestion.matching?.rightItems ?? []
                                      )
                                        .filter((item) => item.isBlank)
                                        .map((item) => `right-${item.id}`);
                                      const nextEmptyRight = fillableRightKeys.find(
                                        (key) => !(currentAnswer?.blankAnswers?.[key] ?? '').trim()
                                      );
                                      if (nextEmptyRight) {
                                        soundFx.click();
                                        handleBlankInputChange(nextEmptyRight, word);
                                        return;
                                      }
                                      const blanksList = currentQuestion.blanks ?? [];
                                      const targetBlank =
                                        (activeFillBlankId
                                          ? blanksList.find((b) => b.id === activeFillBlankId)
                                          : undefined) ??
                                        blanksList.find(
                                          (b) => !(currentAnswer?.blankAnswers?.[b.id] ?? '').trim()
                                        );
                                      if (targetBlank) {
                                        soundFx.click();
                                        handleBlankInputChange(targetBlank.id, word);
                                        const nextAfterFill = blanksList.find(
                                          (b) =>
                                            b.id !== targetBlank.id &&
                                            !(currentAnswer?.blankAnswers?.[b.id] ?? '').trim()
                                        );
                                        setActiveFillBlankId(nextAfterFill?.id ?? null);
                                      }
                                    }}
                                    className={`px-3.5 py-1.5 rounded-xl border-2 text-sm font-bold transition-colors cursor-pointer disabled:cursor-default ${
                                      alreadyUsed
                                        ? 'bg-[#E2E8F0] border-[#CBD5E1] text-[#64748B]'
                                        : 'bg-white border-[#7DD3FC] text-[#0369A1] hover:bg-[#E0F2FE]'
                                    }`}
                                  >
                                    {word}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {currentQuestion.fillParagraph &&
                          (inlineFillData.hasInlineBlanks ? (
                            <div
                              className="rounded-xl bg-white border border-[#D4E6F8] px-4 py-4 sm:px-5 sm:py-5 text-[15px] sm:text-[17px] text-[#0F2440] leading-[2.45]"
                              data-testid="inline-fill-paragraph"
                            >
                              {inlineFillData.segments.map((seg, segIdx) => {
                                if (seg.type === 'text') {
                                  return (
                                    <span key={`txt-${segIdx}`}>
                                      <MathText text={seg.text} />
                                    </span>
                                  );
                                }
                                const blank = seg.blank;
                                const isSubmitted = Boolean(currentAnswer?.interactiveSubmitted);
                                const rawVal = currentAnswer?.blankAnswers?.[blank.id] ?? '';
                                const isRight = Boolean(
                                  currentInteractiveEval?.blankResults[blank.id]
                                );
                                const isActive = !isSubmitted && activeFillBlankId === blank.id;
                                const isDragOver =
                                  !isSubmitted && dragOverFillBlankId === blank.id;
                                const minChars = Math.max(
                                  10,
                                  blank.correctAnswer.length + 2,
                                  rawVal.length + 2
                                );

                                return (
                                  <span
                                    key={blank.id}
                                    className="inline-flex flex-wrap items-center align-baseline mx-1 my-0.5 gap-1"
                                  >
                                    <span
                                      onDragOver={(e) => {
                                        if (isSubmitted) return;
                                        e.preventDefault();
                                        e.dataTransfer.dropEffect = 'copy';
                                        setDragOverFillBlankId(blank.id);
                                      }}
                                      onDragLeave={() => {
                                        setDragOverFillBlankId((prev) =>
                                          prev === blank.id ? null : prev
                                        );
                                      }}
                                      onDrop={(e) => {
                                        if (isSubmitted) return;
                                        e.preventDefault();
                                        const dropped = e.dataTransfer.getData('text/plain').trim();
                                        setDragOverFillBlankId(null);
                                        if (dropped) {
                                          soundFx.click();
                                          handleBlankInputChange(blank.id, dropped);
                                          const blanksList = currentQuestion.blanks ?? [];
                                          const nextEmpty = blanksList.find(
                                            (b) =>
                                              b.id !== blank.id &&
                                              !(currentAnswer?.blankAnswers?.[b.id] ?? '').trim()
                                          );
                                          setActiveFillBlankId(nextEmpty?.id ?? null);
                                        }
                                      }}
                                      className={`relative inline-flex items-center rounded-lg border-b-2 border-x border-t transition-all ${
                                        isSubmitted
                                          ? isRight
                                            ? 'bg-[#ECFDF5] border-[#10B981]'
                                            : 'bg-[#FFF1F2] border-[#F43F5E]'
                                          : isDragOver
                                            ? 'bg-[#E0F2FE] border-[#0284C7] ring-2 ring-[#38BDF8]'
                                            : isActive
                                              ? 'bg-[#F0F9FF] border-[#0284C7] ring-2 ring-[#BAE6FD]'
                                              : rawVal.trim()
                                                ? 'bg-[#F0F9FF] border-[#38BDF8]'
                                                : 'bg-[#F8FBFF] border-[#93C5FD] border-b-dashed hover:border-[#0284C7]'
                                      }`}
                                    >
                                      <input
                                        type="text"
                                        inputMode={
                                          blank.answerMode === 'number' ? 'numeric' : 'text'
                                        }
                                        disabled={isSubmitted}
                                        value={rawVal}
                                        size={Math.min(minChars, 22)}
                                        data-blank-id={blank.id}
                                        aria-label={`Ô điền chỗ trống (${seg.index})`}
                                        placeholder="……………"
                                        onFocus={() => setActiveFillBlankId(blank.id)}
                                        onChange={(e) =>
                                          handleBlankInputChange(blank.id, e.target.value)
                                        }
                                        className={`bg-transparent px-2.5 py-0.5 text-sm sm:text-base font-bold text-center focus:outline-none min-w-[116px] sm:min-w-[132px] ${
                                          !isSubmitted && rawVal.trim() ? 'pr-7' : ''
                                        } ${
                                          isSubmitted
                                            ? isRight
                                              ? 'text-[#065F46]'
                                              : 'text-[#9F1239] line-through'
                                            : 'text-[#0369A1] placeholder:text-[#94A3B8] placeholder:font-normal'
                                        }`}
                                      />
                                      {!isSubmitted && rawVal.trim() && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            soundFx.click();
                                            handleBlankInputChange(blank.id, '');
                                            setActiveFillBlankId(blank.id);
                                          }}
                                          aria-label={`Xoá từ ở chỗ trống (${seg.index})`}
                                          className="absolute right-1.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#DBEAFE] hover:bg-[#BFDBFE] text-[#0369A1] flex items-center justify-center cursor-pointer"
                                        >
                                          <X className="w-3 h-3" />
                                        </button>
                                      )}
                                      {isSubmitted && (
                                        <span className="pr-2 flex items-center shrink-0">
                                          {isRight ? (
                                            <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                                          ) : (
                                            <XCircle className="w-4 h-4 text-[#E11D48]" />
                                          )}
                                        </span>
                                      )}
                                    </span>

                                    {isSubmitted && !isRight && (
                                      <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-[#ECFDF5] border border-[#6EE7B7] text-xs sm:text-sm font-bold text-[#065F46]">
                                        → {blank.correctAnswer}
                                      </span>
                                    )}
                                  </span>
                                );
                              })}
                            </div>
                          ) : (
                            <p className="rounded-xl bg-white border border-[#D4E6F8] p-3.5 text-sm sm:text-base text-[#0F2440] leading-relaxed">
                              <MathText text={currentQuestion.fillParagraph} />
                            </p>
                          ))}
                      </div>
                    ))}

                  {/* FILL-IN-THE-BLANK INPUT ROWS / PICTURE DRAG-DROP / INLINE SENTENCES */}
                  {currentQuestion.blanks &&
                    currentQuestion.blanks.length > 0 &&
                    !currentQuestion.matching?.dragAndDrop &&
                    !inlineFillData.hasInlineBlanks &&
                    (currentQuestion.pictureDragChips &&
                    currentQuestion.pictureDragChips.length > 0 ? (
                      <PictureDragDropBoard
                        chips={currentQuestion.pictureDragChips}
                        blanks={currentQuestion.blanks}
                        blankAnswers={currentAnswer?.blankAnswers ?? {}}
                        blankResults={currentInteractiveEval?.blankResults}
                        disabled={Boolean(currentAnswer?.interactiveSubmitted)}
                        isSubmitted={Boolean(currentAnswer?.interactiveSubmitted)}
                        referenceGridImageUrl={currentQuestion.imageUrl}
                        referenceGridCaption={currentQuestion.imageCaption}
                        onBatchChange={handleBatchBlankChange}
                      />
                    ) : currentQuestion.inlineSentences &&
                      currentQuestion.inlineSentences.length > 0 ? (
                      <InlineSentencesBlock
                        sentences={currentQuestion.inlineSentences}
                        blanks={currentQuestion.blanks}
                        blankAnswers={currentAnswer?.blankAnswers ?? {}}
                        blankResults={currentInteractiveEval?.blankResults}
                        disabled={Boolean(currentAnswer?.interactiveSubmitted)}
                        isSubmitted={Boolean(currentAnswer?.interactiveSubmitted)}
                        onChange={handleBlankInputChange}
                      />
                    ) : (
                      <div
                        className={
                          currentQuestion.blanksGridCols === 4
                            ? 'grid grid-cols-2 sm:grid-cols-4 gap-3'
                            : currentQuestion.blanksGridCols === 3
                              ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3'
                              : currentQuestion.blanksGridCols === 2
                                ? 'grid grid-cols-1 md:grid-cols-2 gap-3'
                                : 'space-y-3'
                        }
                        data-testid="blanks-list"
                      >
                        {currentQuestion.blanks.map((blank) => {
                          const isSubmitted = Boolean(currentAnswer?.interactiveSubmitted);
                          const rawVal = currentAnswer?.blankAnswers?.[blank.id] ?? '';
                          const isRight = Boolean(currentInteractiveEval?.blankResults[blank.id]);
                          const matchingChoices = currentQuestion.matching?.rightItems;
                          const isGridCard =
                            currentQuestion.blanksGridCols === 4 ||
                            currentQuestion.blanksGridCols === 3;

                          if (isGridCard) {
                            return (
                              <div
                                key={blank.id}
                                className={`rounded-2xl border-2 p-2.5 flex flex-col items-center gap-2 transition-colors ${
                                  isSubmitted
                                    ? isRight
                                      ? 'bg-[#ECFDF5] border-[#10B981]'
                                      : 'bg-[#FFF1F2] border-[#F43F5E]'
                                    : 'bg-[#F8FBFF] border-[#CBE0F5]'
                                }`}
                              >
                                {blank.imageUrl && (
                                  <ZoomableImage
                                    src={blank.imageUrl}
                                    alt={blank.imageAlt || blank.prefix || `Hình ${blank.label ?? blank.id}`}
                                    compact
                                    imgClassName="h-24 w-24 sm:h-28 sm:w-28"
                                  />
                                )}
                                <div className="w-full flex items-center gap-1.5">
                                  {blank.label && (
                                    <span className="font-mono font-bold text-xs sm:text-sm text-[#0369A1] shrink-0">
                                      {blank.label}
                                    </span>
                                  )}
                                  <input
                                    type="text"
                                    inputMode={blank.answerMode === 'number' ? 'numeric' : 'text'}
                                    disabled={isSubmitted}
                                    value={rawVal}
                                    data-blank-id={blank.id}
                                    aria-label={`Ô điền đáp án ${blank.label ?? blank.id}`}
                                    placeholder={blank.placeholder ?? 'Đáp án...'}
                                    onChange={(e) => handleBlankInputChange(blank.id, e.target.value)}
                                    className={`w-full min-w-0 rounded-xl border-2 px-2.5 py-1.5 text-sm font-bold text-center transition-colors focus:outline-none ${
                                      blank.answerMode === 'number' ? 'font-mono tabular-nums' : ''
                                    } ${
                                      isSubmitted
                                        ? isRight
                                          ? 'bg-white border-[#10B981] text-[#065F46]'
                                          : 'bg-white border-[#F43F5E] text-[#9F1239]'
                                        : 'bg-white border-[#93C5FD] text-[#0F2440] placeholder:text-[#8BA5BF] placeholder:font-normal focus:border-[#0284C7] focus:ring-2 focus:ring-[#BAE6FD]'
                                    }`}
                                  />
                                </div>
                                {isSubmitted && (
                                  <div className="text-xs font-bold text-center">
                                    {isRight ? (
                                      <span className="inline-flex items-center gap-1 text-[#047857]">
                                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                        <span>Đúng</span>
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1 text-[#BE123C]">
                                        <XCircle className="w-3.5 h-3.5 shrink-0" />
                                        <span className="font-mono text-[#065F46]">
                                          {blank.correctAnswer}
                                        </span>
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          }

                          return (
                            <div
                              key={blank.id}
                              className={`rounded-2xl border-2 p-3.5 sm:p-4 transition-colors ${
                                isSubmitted
                                  ? isRight
                                    ? 'bg-[#ECFDF5] border-[#10B981]'
                                    : 'bg-[#FFF1F2] border-[#F43F5E]'
                                  : 'bg-[#F8FBFF] border-[#CBE0F5]'
                              }`}
                            >
                              {blank.clockDraw ? (
                                <div className="space-y-2.5">
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 min-w-0">
                                      {blank.imageUrl && (
                                        <ZoomableImage
                                          src={blank.imageUrl}
                                          alt={blank.imageAlt || blank.prefix}
                                          compact
                                          imgClassName="h-11 w-11"
                                          className="shrink-0"
                                        />
                                      )}
                                      <div className="min-w-0">
                                        <div className="flex items-center gap-1.5">
                                          {blank.label && (
                                            <span className="font-mono font-bold text-sm text-[#0369A1]">
                                              {blank.label}
                                            </span>
                                          )}
                                          <span className="text-base font-extrabold text-[#0F2440] truncate">
                                            <MathText text={blank.prefix} />
                                          </span>
                                        </div>
                                        {isSubmitted && (
                                          <div className="text-xs font-bold mt-0.5">
                                            {isRight ? (
                                              <span className="inline-flex items-center gap-1 text-[#047857]">
                                                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                                <span>Đúng ({blank.correctAnswer})</span>
                                              </span>
                                            ) : (
                                              <span className="inline-flex items-center gap-1 text-[#BE123C]">
                                                <XCircle className="w-3.5 h-3.5 shrink-0" />
                                                <span>
                                                  Đáp án:{' '}
                                                  <strong className="font-mono text-[#065F46]">
                                                    {blank.correctAnswer}
                                                  </strong>
                                                </span>
                                              </span>
                                            )}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                    {isSubmitted && blank.answerImageUrl && (
                                      <ZoomableImage
                                        src={blank.answerImageUrl}
                                        alt={`Đáp án đồng hồ ${blank.prefix}`}
                                        compact
                                        imgClassName="h-12 w-12"
                                        className="shrink-0"
                                      />
                                    )}
                                  </div>

                                  <InteractiveClockInput
                                    blankId={blank.id}
                                    value={rawVal}
                                    disabled={isSubmitted}
                                    isSubmitted={isSubmitted}
                                    isRight={isRight}
                                    onChange={(nextVal) =>
                                      handleBlankInputChange(blank.id, nextVal)
                                    }
                                  />
                                </div>
                              ) : blank.wordOrderTokens && blank.wordOrderTokens.length > 0 ? (
                                <WordOrderSentenceInput
                                  blankId={blank.id}
                                  label={blank.label}
                                  tokens={blank.wordOrderTokens}
                                  value={rawVal}
                                  disabled={isSubmitted}
                                  isSubmitted={isSubmitted}
                                  isRight={isRight}
                                  correctAnswer={blank.correctAnswer}
                                  onChange={(nextVal) =>
                                    handleBlankInputChange(blank.id, nextVal)
                                  }
                                />
                              ) : blank.letterTemplate ? (
                                <MissingLetterInlineInput
                                  blankId={blank.id}
                                  label={blank.label}
                                  template={blank.letterTemplate}
                                  value={rawVal}
                                  disabled={isSubmitted}
                                  isSubmitted={isSubmitted}
                                  isRight={isRight}
                                  correctAnswer={blank.correctAnswer}
                                  onChange={(nextVal) =>
                                    handleBlankInputChange(blank.id, nextVal)
                                  }
                                />
                              ) : blank.mistakeSelect ? (
                                <MistakeSelectInput
                                  blankId={blank.id}
                                  label={blank.label}
                                  words={blank.mistakeSelect.words}
                                  allowDeleteWord={blank.mistakeSelect.allowDeleteWord}
                                  correctionPlaceholder={blank.mistakeSelect.correctionPlaceholder}
                                  value={rawVal}
                                  disabled={isSubmitted}
                                  isSubmitted={isSubmitted}
                                  isRight={isRight}
                                  correctAnswer={blank.correctAnswer}
                                  onChange={(nextVal) =>
                                    handleBlankInputChange(blank.id, nextVal)
                                  }
                                />
                              ) : (
                                <div
                                  className={
                                    blank.noWrapRow
                                      ? 'flex flex-nowrap items-center gap-3 overflow-x-auto'
                                      : 'flex flex-wrap items-center gap-3'
                                  }
                                  data-nowrap-row={blank.noWrapRow ? 'true' : undefined}
                                >
                                  {blank.imageUrl && (
                                    <ZoomableImage
                                      src={blank.imageUrl}
                                      alt={blank.imageAlt || blank.prefix || `Hình ${blank.label ?? blank.id}`}
                                      compact
                                      imgClassName={
                                        blank.noWrapRow
                                          ? 'h-14 w-20 sm:h-16 sm:w-24'
                                          : currentQuestion.blanksGridCols === 2
                                            ? 'h-16 w-20 sm:h-20 sm:w-24'
                                            : 'h-20 w-24 sm:h-24 sm:w-28'
                                      }
                                      className="shrink-0"
                                    />
                                  )}
                                  <div
                                    className={
                                      blank.noWrapRow
                                        ? 'flex flex-nowrap items-center gap-2 flex-1 min-w-0 whitespace-nowrap'
                                        : 'flex flex-wrap items-center gap-2 flex-1 min-w-[160px]'
                                    }
                                  >
                                    {blank.label && (
                                      <span className="font-mono font-bold text-sm sm:text-base text-[#0369A1] shrink-0">
                                        {blank.label}
                                      </span>
                                    )}
                                    {blank.prefix && (
                                      <span className="text-sm sm:text-base font-semibold text-[#0F2440] shrink-0">
                                        <MathText text={blank.prefix} />
                                      </span>
                                    )}

                                    {matchingChoices && matchingChoices.length > 0 ? (
                                      <div
                                        className="flex flex-wrap items-center gap-1.5"
                                        role="group"
                                        aria-label={`Chọn ý nối cho ${blank.label ?? blank.id}`}
                                        data-blank-id={blank.id}
                                      >
                                        {matchingChoices.map((choice) => {
                                          const isChosen =
                                            rawVal.trim().toLowerCase() === choice.id.toLowerCase();
                                          return (
                                            <button
                                              key={choice.id}
                                              type="button"
                                              disabled={isSubmitted}
                                              data-match-blank={blank.id}
                                              data-match-choice={choice.id}
                                              aria-pressed={isChosen}
                                              onClick={() => {
                                                soundFx.click();
                                                handleBlankInputChange(blank.id, choice.id);
                                              }}
                                              className={`w-10 h-10 rounded-xl border-2 font-mono font-bold text-sm sm:text-base transition-all cursor-pointer disabled:cursor-default ${
                                                isChosen
                                                  ? isSubmitted
                                                    ? isRight
                                                      ? 'bg-[#059669] text-white border-[#047857]'
                                                      : 'bg-[#E11D48] text-white border-[#BE123C]'
                                                    : 'bg-[#0284C7] text-white border-[#0369A1] shadow-[0_2px_0_#075985]'
                                                  : 'bg-white text-[#2A507A] border-[#BBD9F5] hover:bg-[#EEF6FF]'
                                              }`}
                                            >
                                              {choice.id}
                                            </button>
                                          );
                                        })}
                                      </div>
                                    ) : (
                                      <input
                                        type="text"
                                        inputMode={blank.answerMode === 'number' ? 'numeric' : 'text'}
                                        disabled={isSubmitted}
                                        value={rawVal}
                                        data-blank-id={blank.id}
                                        aria-label={`Ô điền đáp án ${blank.label ?? blank.id}`}
                                        placeholder={blank.placeholder ?? 'Điền đáp án...'}
                                        onChange={(e) => handleBlankInputChange(blank.id, e.target.value)}
                                        className={`rounded-xl border-2 font-bold transition-colors focus:outline-none ${
                                          blank.compactInput
                                            ? 'w-20 sm:w-24 px-2 py-1.5 text-center text-sm sm:text-base shrink-0'
                                            : blank.wideInput
                                              ? 'w-full sm:flex-1 sm:min-w-[260px] px-3.5 py-2 text-sm sm:text-base'
                                              : currentQuestion.blanksGridCols === 2
                                                ? 'w-36 sm:w-40 px-3 py-1.5 text-sm sm:text-base'
                                                : blank.answerMode === 'number'
                                                  ? 'w-36 sm:w-44 px-3.5 py-2 text-sm sm:text-base font-mono tabular-nums'
                                                  : 'w-44 sm:w-56 px-3.5 py-2 text-sm sm:text-base'
                                        } ${
                                          isSubmitted
                                            ? isRight
                                              ? 'bg-white border-[#10B981] text-[#065F46]'
                                              : 'bg-white border-[#F43F5E] text-[#9F1239]'
                                            : 'bg-white border-[#93C5FD] text-[#0F2440] placeholder:text-[#8BA5BF] placeholder:font-normal focus:border-[#0284C7] focus:ring-2 focus:ring-[#BAE6FD]'
                                        }`}
                                      />
                                    )}

                                    {blank.suffix && (
                                      <span className="text-sm sm:text-base font-semibold text-[#0F2440] shrink-0">
                                        <MathText text={blank.suffix} />
                                      </span>
                                    )}

                                    {isSubmitted && (
                                      <div className="ml-auto flex items-center gap-1.5 text-xs sm:text-sm font-bold shrink-0">
                                        {isRight ? (
                                          <span className="inline-flex items-center gap-1 text-[#047857]">
                                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                                            <span>Đúng</span>
                                          </span>
                                        ) : (
                                          <span className="inline-flex items-center gap-1 text-[#BE123C]">
                                            <XCircle className="w-4 h-4 shrink-0" />
                                            <span>
                                              Đáp án:{' '}
                                              <strong className="font-mono text-[#065F46]">
                                                {blank.correctAnswer}
                                              </strong>
                                            </span>
                                          </span>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ))}

                  {essayValidationMsg && (
                    <p className="text-sm font-semibold text-[#BE123C]" role="alert">
                      {essayValidationMsg}
                    </p>
                  )}

                  {/* Action Row for Interactive Essay */}
                  {!currentAnswer?.interactiveSubmitted && (
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        data-testid="submit-interactive-essay-btn"
                        onClick={handleSubmitInteractiveEssay}
                        className="skylab-btn-emerald inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-bold text-sm sm:text-base cursor-pointer whitespace-nowrap"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Kiểm tra &amp; Nộp bài</span>
                      </button>
                    </div>
                  )}

                  {essayUnlocked && currentInteractiveEval && (
                    <div
                      className={`p-4 rounded-2xl border-2 text-sm leading-relaxed ${
                        currentInteractiveEval.allCorrect
                          ? 'bg-[#ECFDF5] border-[#6EE7B7] text-[#064E3B]'
                          : 'bg-[#FFFBEB] border-[#FCD34D] text-[#78350F]'
                      }`}
                    >
                      <p className="font-bold mb-1">
                        Kết quả: Đúng {currentInteractiveEval.correctCount}/
                        {currentInteractiveEval.totalCount} ý (+
                        {formatMatrixPoints(currentInteractiveEval.earnedMatrixPoints)}/
                        {formatMatrixPoints(currentInteractiveEval.maxMatrixPoints)} điểm)
                      </p>
                      <div className="whitespace-pre-line">
                        <MathText text={currentQuestion.explanation} />
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <>
                  {currentQuestion.essaySubQuestions &&
                  currentQuestion.essaySubQuestions.length > 0 ? (
                    <div className="space-y-3.5" data-testid="essay-sub-questions">
                      {currentQuestion.essaySubQuestions.map((sq) => {
                        const subVal = currentAnswer?.blankAnswers?.[sq.id] ?? '';
                        return (
                          <div
                            key={sq.id}
                            className="rounded-2xl border-2 border-[#CBE0F5] bg-[#F8FBFF] p-3.5 sm:p-4 space-y-2"
                          >
                            <label
                              htmlFor={`essay-sub-${sq.id}`}
                              className="block text-sm sm:text-base font-bold text-[#0F2440]"
                            >
                              <span className="font-mono text-[#0369A1] mr-1.5">
                                {sq.label}
                              </span>
                              <MathText text={sq.prompt} />
                            </label>
                            <textarea
                              id={`essay-sub-${sq.id}`}
                              data-essay-sub-id={sq.id}
                              rows={2}
                              value={subVal}
                              onChange={(e) =>
                                handleEssaySubQuestionChange(sq.id, e.target.value)
                              }
                              placeholder={
                                sq.placeholder ?? 'Nhập câu trả lời của em vào đây...'
                              }
                              className="w-full rounded-xl border-2 border-[#BBD9F5] bg-white px-3.5 py-2.5 text-sm sm:text-base text-[#0F2440] placeholder:text-[#8BA5BF] focus:border-[#0284C7] focus:outline-none transition-colors"
                            />
                            {essayUnlocked && isEssayAnswerShown && (
                              <div className="rounded-xl bg-[#ECFDF5] border border-[#6EE7B7] px-3 py-2 text-xs sm:text-sm text-[#065F46]">
                                <strong className="text-[#047857]">Đáp án gợi ý: </strong>
                                {sq.modelAnswer}
                              </div>
                            )}
                          </div>
                        );
                      })}
                      {essayValidationMsg && (
                        <p className="text-sm font-semibold text-[#BE123C]" role="alert">
                          {essayValidationMsg}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div>
                      <label
                        htmlFor={`essay-input-${currentQuestion.id}`}
                        className="block text-sm font-bold text-[#0F2440] mb-2"
                      >
                        Bài làm tự luận của em:
                      </label>
                      <textarea
                        id={`essay-input-${currentQuestion.id}`}
                        rows={
                          /miêu tả\s+(một\s+)?con vật/i.test(currentQuestion.prompt) ? 7 : 5
                        }
                        value={currentAnswer?.essayText ?? ''}
                        onChange={(e) => handleEssayInputChange(e.target.value)}
                        placeholder={
                          currentQuestion.prompt.toLowerCase().includes('thuận tiện')
                            ? 'Trình bày đầy đủ từng bước tính bằng cách thuận tiện (ví dụ: = a × (b + c) = ...) để chấm đúng thang điểm ma trận...'
                            : /miêu tả\s+(một\s+)?con vật/i.test(currentQuestion.prompt)
                              ? 'Viết bài văn miêu tả con vật em yêu thích đủ 3 phần: Mở bài, Thân bài (tả bao quát, ngoại hình, hoạt động), Kết bài...'
                              : 'Nhập lời giải, phép tính hoặc đoạn văn của em vào đây...'
                        }
                        className="w-full rounded-2xl border-2 border-[#BBD9F5] bg-white px-4 py-3 text-base text-[#0F2440] placeholder:text-[#8BA5BF] focus:border-[#0284C7] focus:outline-none transition-colors"
                      />
                      {essayValidationMsg && (
                        <p className="mt-2 text-sm font-semibold text-[#BE123C]" role="alert">
                          {essayValidationMsg}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Action Row: Submit Essay + Locked/Unlocked Source Answer Button */}
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleSubmitEssay}
                      className="skylab-btn-emerald inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-bold text-sm sm:text-base cursor-pointer whitespace-nowrap"
                    >
                      <Send className="w-4 h-4" />
                      <span>
                        {currentAnswer?.essaySubmitted ? 'Cập nhật bài làm' : 'Nộp bài tự luận'}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={!essayUnlocked}
                      onClick={handleToggleEssayAnswer}
                      aria-disabled={!essayUnlocked}
                      className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm sm:text-base whitespace-nowrap transition-all ${
                        essayUnlocked
                          ? 'skylab-btn-amber text-[#451A03] cursor-pointer'
                          : 'bg-[#E2E8F0] text-[#64748B] border-2 border-[#CBD5E1] cursor-not-allowed'
                      }`}
                    >
                      {essayUnlocked ? (
                        <BookOpen className="w-4 h-4" />
                      ) : (
                        <Lock className="w-4 h-4" />
                      )}
                      <span>
                        {isEssayAnswerShown
                          ? 'Ẩn đáp án & gợi ý chấm'
                          : 'Xem đáp án & gợi ý chấm'}
                      </span>
                    </button>
                  </div>

                  {/* Explicit Lock Explanation before Essay is Submitted */}
                  {!essayUnlocked && (
                    <p className="text-xs sm:text-sm text-[#4B6B8A] flex items-center gap-2">
                      <Lock className="w-4 h-4 text-[#64748B] shrink-0" />
                      <span>
                        Chưa thể xem gợi ý khi chưa làm bài. Em hãy viết bài làm và nhấn{' '}
                        <strong className="text-[#0F2440]">Nộp bài tự luận</strong> để mở khóa đáp án chuẩn theo đề nguồn!
                      </span>
                    </p>
                  )}

                  {/* Unlocked Source Matrix Answer & Self-Check */}
                  {essayUnlocked && isEssayAnswerShown && (
                    <div
                      className="mt-4 rounded-2xl bg-[#ECFDF5] border-2 border-[#6EE7B7] p-4 sm:p-5 space-y-4"
                      data-testid="essay-source-matrix-answer"
                    >
                      <div className="border-b border-[#A7F3D0] pb-2.5">
                        <h3 className="font-display font-bold text-base sm:text-lg text-[#047857] flex items-center gap-2">
                          <BookOpen className="w-5 h-5" />
                          <span>Đáp án chuẩn &amp; hướng dẫn chấm theo đề nguồn</span>
                        </h3>
                      </div>

                      <div className="text-sm sm:text-base text-[#064E3B] leading-relaxed whitespace-pre-line">
                        <MathText text={essaySourceAnswer} />
                      </div>

                      <div className="pt-3 border-t border-[#A7F3D0] flex flex-wrap items-center justify-between gap-2 text-sm">
                        <span className="font-semibold text-[#065F46]">
                          Sau khi đối chiếu, em tự đánh giá bài làm của mình:
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEssaySelfScore('dat')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                              currentAnswer?.essaySelfScore !== 'can-co-gang'
                                ? 'bg-[#059669] text-white border-[#047857]'
                                : 'bg-white text-[#065F46] border-[#A7F3D0] hover:bg-[#D1FAE5]'
                            }`}
                          >
                            Làm đúng &amp; đã hiểu
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEssaySelfScore('can-co-gang')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                              currentAnswer?.essaySelfScore === 'can-co-gang'
                                ? 'bg-[#E11D48] text-white border-[#BE123C]'
                                : 'bg-white text-[#9F1239] border-[#FDA4AF] hover:bg-[#FFF1F2]'
                            }`}
                          >
                            Cần ôn lại câu này
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

            </div>
          </div>

          {/* Bottom Navigation Controls */}
          <div className="mt-7 pt-4 border-t border-[#E1EEF9] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={handlePrev}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F0F8FF] text-[#0F2440] font-bold text-sm border-2 border-[#CBE0F5] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Câu trước</span>
            </button>

            {currentIndex < questions.length - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                className="skylab-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-bold text-sm sm:text-base cursor-pointer"
              >
                <span>Câu tiếp theo</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  soundFx.victory();
                  onFinish();
                }}
                className="skylab-btn-amber inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-[#451A03] font-bold text-sm sm:text-base cursor-pointer"
              >
                <Flag className="w-4 h-4" />
                <span>Hoàn thành & Xem bảng tổng kết</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Dock: Compact Sticky Pipi Mascot + Question Map (3 cols) */}
        <aside className="lg:col-span-3 lg:sticky lg:top-20 space-y-4">
          {/* Compact Mascot Speech Panel */}
          <div className="skylab-panel rounded-2xl p-3.5 flex items-center gap-3">
            <PipiMascot mood={mascotMood} size={56} />
            <div className="min-w-0">
              <p className="font-display font-bold text-xs text-[#0369A1] mb-0.5">
                Pipi · Trợ lý Sky Lab
              </p>
              <p className="text-xs text-[#244366] leading-snug">{mascotMessage}</p>
            </div>
          </div>

          {/* Question Navigator Dock */}
          <div className="skylab-panel rounded-2xl p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E1EEF9]">
              <h3 className="font-display font-bold text-sm sm:text-base text-[#0F2440]">
                Bản đồ câu hỏi
              </h3>
              <span className="text-xs font-mono font-bold text-[#0369A1] tabular-nums">
                {answeredCount}/{questions.length}
              </span>
            </div>

            {/* Section Matrix Breakdown (shown for non-English subjects with explicit TN/TL or TV Đọc/Viết split) */}
            {!isEnglishQuestion && (
              <div className="grid grid-cols-2 gap-2 text-xs tabular-nums">
                {isTiengVietDualScale && tvReadingStats && tvWritingStats ? (
                  <>
                    <div className="rounded-xl bg-[#F4FAFF] border border-[#D4E6F8] px-2.5 py-1.5">
                      <p className="text-[#5B7A99]">Đọc &amp; LTVC</p>
                      <p className="font-mono font-bold text-[#0369A1] text-sm mt-0.5">
                        {formatMatrixPoints(tvReadingStats.earnedMatrixPoints)}/8đ
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#F4FBF8] border border-[#C6F0DF] px-2.5 py-1.5">
                      <p className="text-[#5B7A99]">Tập làm văn</p>
                      <p className="font-mono font-bold text-[#047857] text-sm mt-0.5">
                        {formatMatrixPoints(tvWritingStats.earnedMatrixPoints)}/10đ
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="rounded-xl bg-[#F4FAFF] border border-[#D4E6F8] px-2.5 py-1.5">
                      <p className="text-[#5B7A99]">Trắc nghiệm</p>
                      <p className="font-mono font-bold text-[#0369A1] text-sm mt-0.5">
                        {formatMatrixPoints(liveStats.mcqEarnedMatrix)}/{formatMatrixPoints(liveStats.mcqMaxMatrix)}đ
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#F4FBF8] border border-[#C6F0DF] px-2.5 py-1.5">
                      <p className="text-[#5B7A99]">Tự luận</p>
                      <p className="font-mono font-bold text-[#047857] text-sm mt-0.5">
                        {formatMatrixPoints(liveStats.essayEarnedMatrix)}/{formatMatrixPoints(liveStats.essayMaxMatrix)}đ
                      </p>
                    </div>
                  </>
                )}
              </div>
            )}

            {(() => {
              const renderMapButton = (q: Question, idx: number, showEssayStar: boolean) => {
                const ans = answers[q.id];
                const isCurrent = idx === currentIndex;
                let btnClass =
                  'bg-[#F4F9FE] border-[#CBE0F5] text-[#2A507A] hover:bg-[#E1F1FE]';

                if (q.kind === 'mcq' && ans?.selectedOptionId) {
                  btnClass = ans.isCorrect
                    ? 'bg-[#D1FAE5] border-[#10B981] text-[#065F46]'
                    : 'bg-[#FFE4E6] border-[#F43F5E] text-[#9F1239]';
                } else if (q.kind === 'true-false' && ans?.trueFalseSubmitted) {
                  btnClass = ans.isCorrect
                    ? 'bg-[#D1FAE5] border-[#10B981] text-[#065F46]'
                    : 'bg-[#FFE4E6] border-[#F43F5E] text-[#9F1239]';
                } else if (q.kind === 'essay' && ans?.interactiveSubmitted) {
                  btnClass = ans.isCorrect
                    ? 'bg-[#D1FAE5] border-[#10B981] text-[#065F46]'
                    : 'bg-[#FFE4E6] border-[#F43F5E] text-[#9F1239]';
                } else if (q.kind === 'essay' && ans?.essaySubmitted) {
                  btnClass = 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E]';
                }

                const isEssaySection = showEssayStar && getQuestionMatrixSection(q) === 'essay';

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      soundFx.click();
                      setCurrentIndex(idx);
                      setEssayValidationMsg(null);
                    }}
                    aria-label={`Đi tới câu ${idx + 1}${isEssaySection ? ' (Tự luận)' : ''}`}
                    className={`h-9 rounded-lg border-2 font-mono font-bold text-xs sm:text-sm transition-all cursor-pointer ${btnClass} ${
                      isCurrent ? 'ring-2 ring-offset-1 ring-[#0284C7] scale-105' : ''
                    }`}
                  >
                    {idx + 1}
                    {isEssaySection ? '*' : ''}
                  </button>
                );
              };

              if (isTiengVietDualScale) {
                return (
                  <div className="space-y-3" data-testid="grouped-question-map">
                    <div>
                      <p className="text-[11px] font-bold text-[#4B6B8A] mb-1.5">
                        Phần A-II · Đọc hiểu &amp; LTVC (1–10)
                      </p>
                      <div className="grid grid-cols-5 gap-1.5">
                        {questions.slice(0, 10).map((q, idx) => renderMapButton(q, idx, false))}
                      </div>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-[#047857] mb-1.5">
                        Phần B · Kiểm tra Viết (11)
                      </p>
                      <div className="grid grid-cols-5 gap-1.5">
                        {questions.slice(10).map((q, offset) =>
                          renderMapButton(q, 10 + offset, false)
                        )}
                      </div>
                    </div>
                  </div>
                );
              }

              const englishListeningEntries = isEnglishQuestion
                ? questions
                    .map((q, idx) => ({ q, idx }))
                    .filter(({ q }) => q.englishPart === 'listening')
                : [];
              const englishReadingEntries = isEnglishQuestion
                ? questions
                    .map((q, idx) => ({ q, idx }))
                    .filter(({ q }) => q.englishPart === 'reading')
                : [];
              const englishWritingEntries = isEnglishQuestion
                ? questions
                    .map((q, idx) => ({ q, idx }))
                    .filter(({ q }) => q.englishPart === 'writing')
                : [];

              if (
                englishListeningEntries.length > 0 &&
                englishReadingEntries.length > 0 &&
                englishWritingEntries.length > 0
              ) {
                return (
                  <div className="space-y-3" data-testid="grouped-question-map">
                    <div>
                      <p className="text-[11px] font-bold text-[#4338CA] mb-1.5">
                        Part A · Listening (2đ)
                      </p>
                      <div className="grid grid-cols-5 gap-1.5">
                        {englishListeningEntries.map(({ q, idx }) => renderMapButton(q, idx, false))}
                      </div>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-[#0369A1] mb-1.5">
                        Part B · Reading &amp; Language (6đ)
                      </p>
                      <div className="grid grid-cols-6 gap-1.5">
                        {englishReadingEntries.map(({ q, idx }) => renderMapButton(q, idx, false))}
                      </div>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-[#047857] mb-1.5">
                        Part C · Writing (2đ)
                      </p>
                      <div className="grid grid-cols-5 gap-1.5">
                        {englishWritingEntries.map(({ q, idx }) => renderMapButton(q, idx, false))}
                      </div>
                    </div>
                  </div>
                );
              }

              const mcqEntries = questions
                .map((q, idx) => ({ q, idx }))
                .filter(({ q }) => getQuestionMatrixSection(q) === 'mcq');
              const essayEntries = questions
                .map((q, idx) => ({ q, idx }))
                .filter(({ q }) => getQuestionMatrixSection(q) === 'essay');
              const shouldSplitOutlineParts =
                !isEnglishQuestion &&
                questions.length >= 15 &&
                mcqEntries.length > 0 &&
                essayEntries.length > 0;

              if (shouldSplitOutlineParts) {
                return (
                  <div className="space-y-3" data-testid="grouped-question-map">
                    <div>
                      <p className="text-[11px] font-bold text-[#0369A1] mb-1.5">
                        Phần I · Kiến thức &amp; Trắc nghiệm ({mcqEntries.length} câu)
                      </p>
                      <div className="grid grid-cols-6 gap-1.5">
                        {mcqEntries.map(({ q, idx }) => renderMapButton(q, idx, false))}
                      </div>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-[#047857] mb-1.5">
                        Phần II · Tự luận trọng tâm ({essayEntries.length} câu)
                      </p>
                      <div className="grid grid-cols-6 gap-1.5">
                        {essayEntries.map(({ q, idx }) => renderMapButton(q, idx, false))}
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  className={`grid gap-1.5 ${
                    questions.length >= 15 ? 'grid-cols-6' : 'grid-cols-5'
                  }`}
                >
                  {questions.map((q, idx) => renderMapButton(q, idx, !isEnglishQuestion))}
                </div>
              );
            })()}

            <p className="text-[11px] text-[#5B7A99] leading-relaxed">
              <span className="font-semibold text-[#065F46]">Xanh:</span> Đúng ·{' '}
              <span className="font-semibold text-[#9F1239]">Hồng:</span> Sai ·{' '}
              <span className="font-semibold text-[#92400E]">Vàng:</span> Đã nộp
              {!isEnglishQuestion && !isTiengVietDualScale && questions.length < 15 && (
                <>
                  {' '}· <span className="font-mono font-bold">*</span> Tự luận
                </>
              )}
            </p>

            <button
              type="button"
              onClick={() => {
                soundFx.victory();
                onFinish();
              }}
              className="w-full py-2 px-3 rounded-xl bg-[#EEF6FF] hover:bg-[#DCEEFF] text-[#0369A1] font-bold text-xs sm:text-sm border border-[#BBD9F5] transition-colors cursor-pointer"
            >
              Nộp bài &amp; Xem tổng kết
            </button>
          </div>
        </aside>
      </div>

      {/* Contextual flat borderless keyboard hint line */}
      <p className="mt-5 text-center text-xs text-[#4B6B8A] flex items-center justify-center gap-2">
        <Keyboard className="w-3.5 h-3.5" aria-hidden="true" />
        <span>
          {currentQuestion.kind === 'mcq'
            ? 'Bàn phím: A / B / C / D chọn đáp án · Enter câu tiếp theo · ← / → chuyển câu · M bật/tắt âm thanh'
            : 'Bàn phím: ← / → chuyển câu · M bật/tắt âm thanh'}
        </span>
      </p>
    </section>
  );
}
