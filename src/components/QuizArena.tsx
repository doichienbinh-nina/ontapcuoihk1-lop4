import { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  ChevronRight,
  Flag,
  GripVertical,
  HelpCircle,
  Keyboard,
  Lock,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import type {
  AttemptAnswer,
  EssayGuideResponse,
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
  isInteractiveEssay,
  isInteractiveEssayReadyToSubmit,
  keyToOptionIndex,
  reorderItems,
} from '../utils/quizEngine';
import { soundFx } from '../utils/soundFx';
import { MathDiagram } from './MathDiagram';
import { MathText } from './MathText';
import { type MascotMood, PipiMascot } from './SkyLabArt';
import { triggerSkyLabCelebration } from './SkyLabCanvas';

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

  // Per-question AI 3-step guide state for Essay questions
  const [essayGuides, setEssayGuides] = useState<Record<string, EssayGuideResponse>>({});
  const [revealedSteps, setRevealedSteps] = useState<Record<string, number>>({});
  const [guideLoadingId, setGuideLoadingId] = useState<string | null>(null);
  const [guideError, setGuideError] = useState<string | null>(null);
  const [essayValidationMsg, setEssayValidationMsg] = useState<string | null>(null);
  const [draggedOrderIndex, setDraggedOrderIndex] = useState<number | null>(null);
  const [dragOverOrderIndex, setDragOverOrderIndex] = useState<number | null>(null);

  const currentQuestion = questions[currentIndex];
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : undefined;
  const shownOptions = currentQuestion ? shownOptionsMap[currentQuestion.id] ?? currentQuestion.options ?? [] : [];

  // Reset local index & essay guide state when starting a new attempt / retry
  useEffect(() => {
    setCurrentIndex(0);
    setStreak(0);
    setEssayGuides({});
    setRevealedSteps({});
    setGuideError(null);
    setEssayValidationMsg(null);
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
    setGuideError(null);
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
      setGuideError(null);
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
      setMascotMessage('Em hãy chọn Đúng (Đ) hoặc Sai (S) cho đủ cả 4 ý a, b, c, d trước khi kiểm tra nhé!');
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
        `Em làm đúng ${evalRes.correctCount}/${evalRes.totalCount} ý (+${formatMatrixPoints(evalRes.earnedMatrixPoints)}/${formatMatrixPoints(evalRes.maxMatrixPoints)} điểm). Em có thể xem đáp án chuẩn hoặc mở hướng dẫn giải AI 3 bước nhé!`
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
      essaySubmitted: currentAnswer?.essaySubmitted ?? false,
      essaySelfScore: currentAnswer?.essaySelfScore,
      isCorrect: null,
    });
  };

  const handleSubmitEssay = () => {
    if (!currentQuestion) return;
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
      'Giỏi lắm! Em đã nộp bài tự luận. Giờ em có thể nhấn “Xem hướng dẫn giải” để AI mở từng bước gợi ý!'
    );
  };

  const handleFetchAiGuide = async () => {
    if (!currentQuestion) return;
    if (
      !canUnlockEssayGuide(
        currentAnswer?.essayText,
        currentAnswer?.essaySubmitted,
        currentAnswer?.interactiveSubmitted
      )
    ) {
      setEssayValidationMsg('Em cần nhập và nộp bài làm trước khi xem hướng dẫn giải.');
      return;
    }

    // If already fetched, simply ensure Step 1 is revealed
    if (essayGuides[currentQuestion.id]) {
      setRevealedSteps((prev) => ({
        ...prev,
        [currentQuestion.id]: Math.max(prev[currentQuestion.id] || 0, 1),
      }));
      return;
    }

    soundFx.unlock();
    setGuideLoadingId(currentQuestion.id);
    setGuideError(null);
    setMascotMood('thinking');
    setMascotMessage('Pipi đang cùng Trợ lý AI phân tích bài làm của em thành 3 bước gợi ý...');

    try {
      const interactiveSummary = isInteractiveEssay(currentQuestion)
        ? evaluateInteractiveEssay(currentQuestion, currentAnswer).studentSummaryText
        : '';
      const res = await fetch('/api/ai/essay-guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId: currentQuestion.id,
          studentAnswer: currentAnswer?.essayText || interactiveSummary,
          prompt: currentQuestion.prompt,
          subjectName: subjectMeta?.name || 'Lớp 4 HK1',
          referenceExplanation: currentQuestion.explanation,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Không thể tải hướng dẫn giải từ AI.');
      }
      setEssayGuides((prev) => ({ ...prev, [currentQuestion.id]: data as EssayGuideResponse }));
      setRevealedSteps((prev) => ({ ...prev, [currentQuestion.id]: 1 }));
      setMascotMood('happy');
      setMascotMessage('Đã mở Bước 1: Phân tích đề bài! Em đọc kỹ rồi tự suy luận trước khi mở Bước 2 nhé.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Lỗi kết nối AI.';
      setGuideError(msg);
      setMascotMood('encourage');
      setMascotMessage('Có trục trặc nhỏ khi kết nối AI. Em hãy thử nhấn lại nhé!');
    } finally {
      setGuideLoadingId(null);
    }
  };

  const handleRevealNextStep = () => {
    if (!currentQuestion) return;
    soundFx.unlock();
    setRevealedSteps((prev) => {
      const next = Math.min((prev[currentQuestion.id] || 1) + 1, 3);
      if (next === 2) {
        setMascotMessage('Đã mở Bước 2: Phương pháp giải! Em thử kiểm tra lại các bước làm của mình xem khớp chưa?');
      } else if (next === 3) {
        setMascotMood('celebrate');
        setMascotMessage('Đã mở Bước 3: Đáp án cuối cùng! Em hãy đối chiếu với bài làm của mình nhé.');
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
  const currentGuide = essayGuides[currentQuestion.id];
  const currentStepLevel = revealedSteps[currentQuestion.id] || 0;

  return (
    <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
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
            <span className="text-[#5B7A99] font-normal mr-1">Điểm ma trận:</span>
            <span className="font-mono font-bold text-base">
              {formatMatrixPoints(liveStats.earnedMatrixPoints)}/{formatMatrixPoints(liveStats.maxMatrixPoints)}
            </span>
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

      {/* Main Split: Question Stage + Companion Side Dock */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Question Card Stage */}
        <div className="lg:col-span-8 skylab-panel rounded-3xl p-5 sm:p-7">
          {/* Quiet unboxed metadata line */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#4B6B8A] mb-3 pb-3 border-b border-[#E1EEF9]">
            <div className="flex items-center gap-2 font-medium">
              <span className="font-bold text-[#0369A1]">
                Câu {currentIndex + 1}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {currentQuestion.kind === 'mcq'
                  ? 'Trắc nghiệm (Phím A/B/C/D)'
                  : currentQuestion.kind === 'true-false'
                    ? 'Trắc nghiệm Đúng / Sai (4 ý)'
                    : currentQuestion.ordering && (currentQuestion.blanks?.length ?? 0) > 0
                      ? 'Tự luận kéo thả & điền đáp án'
                      : currentQuestion.ordering
                        ? 'Tự luận kéo thả sắp xếp'
                        : (currentQuestion.blanks?.length ?? 0) > 0
                          ? 'Tự luận điền vào chỗ trống'
                          : 'Phần Tự luận'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-bold text-[#0369A1] tabular-nums">
                {formatMatrixPoints(currentQuestionMatrixPts)} điểm
              </span>
            </div>
            <span className="text-xs text-[#5B7A99]">
              Đã làm {answeredCount}/{questions.length} câu
            </span>
          </div>

          {/* Optional Reading Passage (for Vietnamese reading comprehension) */}
          {currentQuestion.passage && (
            <details
              open
              className="mb-4 rounded-2xl bg-gradient-to-b from-[#FFFDF2] to-[#FFF8DB] border-2 border-[#FDE68A] text-[#3B2F14] overflow-hidden shadow-xs group"
            >
              <summary className="cursor-pointer select-none px-4 py-2.5 bg-[#FEF3C7]/70 border-b border-[#FDE68A] flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-[#92400E]">
                <span>Văn bản đọc thầm (Nhấn để thu gọn / mở rộng)</span>
                <span className="text-[11px] font-semibold text-[#B45309] group-open:hidden">
                  Xem toàn bài
                </span>
                <span className="text-[11px] font-semibold text-[#B45309] hidden group-open:inline">
                  Thu gọn
                </span>
              </summary>
              <blockquote className="p-4 max-h-64 overflow-y-auto text-sm sm:text-base leading-relaxed whitespace-pre-line">
                <MathText text={currentQuestion.passage} />
              </blockquote>
            </details>
          )}

          {/* Question Prompt with KaTeX Math Rendering */}
          <h2 className="text-lg sm:text-xl font-bold text-[#0F2440] leading-relaxed mb-4 whitespace-pre-line">
            <MathText
              text={
                currentIsInteractive && currentQuestion.prompt.includes('\n')
                  ? currentQuestion.prompt.split('\n')[0]
                  : currentQuestion.prompt
              }
            />
          </h2>

          {/* Full Vector SVG Diagram when the question needs one */}
          {currentQuestion.diagramType && (
            <MathDiagram
              type={currentQuestion.diagramType}
              caption={currentQuestion.diagramCaption}
              data={currentQuestion.diagramData}
            />
          )}

          {/* MULTIPLE CHOICE OPTIONS */}
          {currentQuestion.kind === 'mcq' && (
            <div className="mt-5 space-y-3" data-testid="mcq-options-list">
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

          {/* TRUE / FALSE 4-STATEMENT QUESTION (ĐÚNG / SAI) */}
          {currentQuestion.kind === 'true-false' && currentQuestion.statements && (
            <div className="mt-5 space-y-3" data-testid="true-false-list">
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
                      <p className="text-sm sm:text-base font-medium text-[#0F2440] leading-snug flex-1">
                        <span className="font-mono font-bold text-[#0369A1] mr-2">
                          {st.label})
                        </span>
                        <MathText text={st.text} />
                      </p>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={isSubmitted}
                          onClick={() => handleSelectTrueFalseStatement(st.id, true)}
                          aria-pressed={chosen === true}
                          aria-label={`Ý ${st.label} chọn Đúng`}
                          className={`px-4 py-2 rounded-xl font-bold text-sm border-2 transition-all cursor-pointer disabled:cursor-default ${
                            chosen === true
                              ? 'bg-[#0284C7] text-white border-[#0369A1] shadow-[0_2px_0_#075985]'
                              : 'bg-white text-[#2A507A] border-[#BBD9F5] hover:bg-[#EEF6FF]'
                          }`}
                        >
                          Đúng (Đ)
                        </button>
                        <button
                          type="button"
                          disabled={isSubmitted}
                          onClick={() => handleSelectTrueFalseStatement(st.id, false)}
                          aria-pressed={chosen === false}
                          aria-label={`Ý ${st.label} chọn Sai`}
                          className={`px-4 py-2 rounded-xl font-bold text-sm border-2 transition-all cursor-pointer disabled:cursor-default ${
                            chosen === false
                              ? 'bg-[#D97706] text-white border-[#B45309] shadow-[0_2px_0_#92400E]'
                              : 'bg-white text-[#2A507A] border-[#BBD9F5] hover:bg-[#FFFBEB]'
                          }`}
                        >
                          Sai (S)
                        </button>
                      </div>
                    </div>

                    {isSubmitted && (
                      <div className="mt-2.5 pt-2.5 border-t border-black/10 flex flex-wrap items-start justify-between gap-2 text-xs sm:text-sm">
                        <p className="text-[#1E3A5F] flex-1">
                          <strong className={isRight ? 'text-[#047857]' : 'text-[#BE123C]'}>
                            {isRight ? 'Chính xác' : `Chưa đúng (Đáp án: ${st.isTrue ? 'Đúng' : 'Sai'})`}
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
                    <span>Kiểm tra đáp án Đúng/Sai</span>
                  </button>
                </div>
              ) : (
                <div className="mt-3 p-4 rounded-2xl border-2 bg-[#F4FAFF] border-[#7DD3FC] text-sm text-[#0F2440]">
                  <MathText text={currentQuestion.explanation} />
                </div>
              )}
            </div>
          )}

          {/* ESSAY SECTION — INTERACTIVE FILL-IN-BLANK / DRAG-DROP OR FREE-TEXT WITH LOCKED AI 3-STEP GUIDE */}
          {currentQuestion.kind === 'essay' && (
            <div className="mt-4 space-y-4">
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

                  {/* FILL-IN-THE-BLANK INPUT ROWS */}
                  {currentQuestion.blanks && currentQuestion.blanks.length > 0 && (
                    <div className="space-y-3" data-testid="blanks-list">
                      {currentQuestion.blanks.map((blank) => {
                        const isSubmitted = Boolean(currentAnswer?.interactiveSubmitted);
                        const rawVal = currentAnswer?.blankAnswers?.[blank.id] ?? '';
                        const isRight = Boolean(currentInteractiveEval?.blankResults[blank.id]);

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
                            <div className="flex flex-wrap items-center gap-2.5">
                              {blank.label && (
                                <span className="font-mono font-bold text-sm sm:text-base text-[#0369A1]">
                                  {blank.label}
                                </span>
                              )}
                              <span className="text-sm sm:text-base font-semibold text-[#0F2440]">
                                <MathText text={blank.prefix} />
                              </span>
                              <input
                                type="text"
                                inputMode={blank.answerMode === 'number' ? 'numeric' : 'text'}
                                disabled={isSubmitted}
                                value={rawVal}
                                data-blank-id={blank.id}
                                aria-label={`Ô điền đáp án ${blank.label ?? blank.id}`}
                                placeholder={blank.placeholder ?? 'Điền đáp án...'}
                                onChange={(e) => handleBlankInputChange(blank.id, e.target.value)}
                                className={`rounded-xl border-2 px-3.5 py-2 text-sm sm:text-base font-bold transition-colors focus:outline-none ${
                                  blank.answerMode === 'number'
                                    ? 'w-36 sm:w-44 font-mono tabular-nums'
                                    : 'w-44 sm:w-56'
                                } ${
                                  isSubmitted
                                    ? isRight
                                      ? 'bg-white border-[#10B981] text-[#065F46]'
                                      : 'bg-white border-[#F43F5E] text-[#9F1239]'
                                    : 'bg-white border-[#93C5FD] text-[#0F2440] placeholder:text-[#8BA5BF] placeholder:font-normal focus:border-[#0284C7] focus:ring-2 focus:ring-[#BAE6FD]'
                                }`}
                              />
                              {blank.suffix && (
                                <span className="text-sm sm:text-base font-semibold text-[#0F2440]">
                                  <MathText text={blank.suffix} />
                                </span>
                              )}

                              {isSubmitted && (
                                <div className="ml-auto flex items-center gap-1.5 text-xs sm:text-sm font-bold">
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
                        );
                      })}
                    </div>
                  )}

                  {essayValidationMsg && (
                    <p className="text-sm font-semibold text-[#BE123C]" role="alert">
                      {essayValidationMsg}
                    </p>
                  )}

                  {/* Action Row for Interactive Essay */}
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {!currentAnswer?.interactiveSubmitted && (
                      <button
                        type="button"
                        data-testid="submit-interactive-essay-btn"
                        onClick={handleSubmitInteractiveEssay}
                        className="skylab-btn-emerald inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-bold text-sm sm:text-base cursor-pointer whitespace-nowrap"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Kiểm tra &amp; Nộp bài</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={!essayUnlocked || guideLoadingId === currentQuestion.id}
                      onClick={handleFetchAiGuide}
                      aria-disabled={!essayUnlocked}
                      className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm sm:text-base whitespace-nowrap transition-all ${
                        essayUnlocked
                          ? 'skylab-btn-amber text-[#451A03] cursor-pointer'
                          : 'bg-[#E2E8F0] text-[#64748B] border-2 border-[#CBD5E1] cursor-not-allowed'
                      }`}
                    >
                      {essayUnlocked ? (
                        <Sparkles className="w-4 h-4" />
                      ) : (
                        <Lock className="w-4 h-4" />
                      )}
                      <span>
                        {guideLoadingId === currentQuestion.id
                          ? 'AI đang chia 3 bước gợi ý...'
                          : 'Xem hướng dẫn giải'}
                      </span>
                    </button>
                  </div>

                  {!essayUnlocked ? (
                    <p className="text-xs sm:text-sm text-[#4B6B8A] flex items-center gap-2">
                      <Lock className="w-4 h-4 text-[#64748B] shrink-0" />
                      <span>
                        Chưa thể xem gợi ý khi chưa làm bài. Em hãy hoàn thành và nhấn{' '}
                        <strong className="text-[#0F2440]">Kiểm tra &amp; Nộp bài</strong> để chấm điểm và mở khóa hướng dẫn giải!
                      </span>
                    </p>
                  ) : (
                    currentInteractiveEval && (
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
                        <MathText text={currentQuestion.explanation} />
                      </div>
                    )
                  )}
                </>
              ) : (
                <>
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

                  {/* Action Row: Submit Essay + Locked/Unlocked AI 3-Step Guide Button */}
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
                      disabled={!essayUnlocked || guideLoadingId === currentQuestion.id}
                      onClick={handleFetchAiGuide}
                      aria-disabled={!essayUnlocked}
                      className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm sm:text-base whitespace-nowrap transition-all ${
                        essayUnlocked
                          ? 'skylab-btn-amber text-[#451A03] cursor-pointer'
                          : 'bg-[#E2E8F0] text-[#64748B] border-2 border-[#CBD5E1] cursor-not-allowed'
                      }`}
                    >
                      {essayUnlocked ? (
                        <Sparkles className="w-4 h-4" />
                      ) : (
                        <Lock className="w-4 h-4" />
                      )}
                      <span>
                        {guideLoadingId === currentQuestion.id
                          ? 'AI đang chia 3 bước gợi ý...'
                          : 'Xem hướng dẫn giải'}
                      </span>
                    </button>
                  </div>

                  {/* Explicit Lock Explanation before Essay is Submitted */}
                  {!essayUnlocked && (
                    <p className="text-xs sm:text-sm text-[#4B6B8A] flex items-center gap-2">
                      <Lock className="w-4 h-4 text-[#64748B] shrink-0" />
                      <span>
                        Chưa thể xem gợi ý khi chưa làm bài. Em hãy viết bài làm và nhấn{' '}
                        <strong className="text-[#0F2440]">Nộp bài tự luận</strong> để mở khóa hướng dẫn AI 3 bước!
                      </span>
                    </p>
                  )}
                </>
              )}

              {/* API Error Feedback */}
              {guideError && (
                <div
                  role="alert"
                  className="p-4 rounded-2xl bg-[#FFF1F2] border-2 border-[#FDA4AF] text-[#9F1239] text-sm font-medium"
                >
                  {guideError}
                </div>
              )}

              {/* AI 3-STEP PROGRESSIVE GUIDED SOLUTION */}
              {essayUnlocked && currentGuide && currentStepLevel >= 1 && (
                <div
                  className="mt-4 rounded-2xl bg-[#F4FAFF] border-2 border-[#7DD3FC] p-4 sm:p-5 space-y-4"
                  data-testid="ai-essay-guide-panel"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-[#CBE0F5] pb-2.5">
                    <h3 className="font-display font-bold text-base sm:text-lg text-[#0369A1] flex items-center gap-2">
                      <HelpCircle className="w-5 h-5" />
                      <span>Hướng dẫn giải AI 3 bước để em tự suy luận</span>
                    </h3>
                    <span className="text-xs font-mono font-bold text-[#0369A1]">
                      Bước {currentStepLevel}/3
                    </span>
                  </div>

                  {/* Step 1: Phân tích đề bài */}
                  <div className="p-4 rounded-xl bg-white border border-[#CBE0F5]">
                    <p className="text-sm font-bold text-[#0284C7] mb-1.5">
                      Bước 1. Phân tích đề bài
                    </p>
                    <div className="text-sm sm:text-base text-[#1E3A5F] leading-relaxed whitespace-pre-line">
                      <MathText text={currentGuide.step1Analysis} />
                    </div>
                  </div>

                  {/* Step 2: Phương pháp giải */}
                  {currentStepLevel >= 2 && (
                    <div className="p-4 rounded-xl bg-white border border-[#FCD34D]">
                      <p className="text-sm font-bold text-[#B45309] mb-1.5">
                        Bước 2. Phương pháp giải
                      </p>
                      <div className="text-sm sm:text-base text-[#1E3A5F] leading-relaxed whitespace-pre-line">
                        <MathText text={currentGuide.step2Method} />
                      </div>
                    </div>
                  )}

                  {/* Step 3: Đáp án chuẩn theo ma trận đề nguồn */}
                  {currentStepLevel >= 3 && (
                    <div
                      className="p-4 rounded-xl bg-[#ECFDF5] border border-[#6EE7B7]"
                      data-testid="essay-source-matrix-answer"
                    >
                      <p className="text-sm font-bold text-[#047857] mb-1.5">
                        Bước 3. Đáp án chuẩn &amp; thang điểm theo đề nguồn
                      </p>
                      <div className="text-sm sm:text-base text-[#064E3B] leading-relaxed mb-2 whitespace-pre-line">
                        <MathText
                          text={
                            currentQuestion.essayGuideReference?.step3FinalAnswer ||
                            currentGuide.step3FinalAnswer
                          }
                        />
                      </div>
                      {currentGuide.encouragement && (
                        <p className="text-sm font-semibold text-[#047857] pt-2 border-t border-[#A7F3D0]">
                          {currentGuide.encouragement}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Progressive Step Unlock CTA */}
                  {currentStepLevel < 3 ? (
                    <button
                      type="button"
                      onClick={handleRevealNextStep}
                      className="skylab-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white font-bold text-sm cursor-pointer"
                    >
                      <span>
                        {currentStepLevel === 1
                          ? 'Mở tiếp Bước 2: Phương pháp giải'
                          : 'Mở tiếp Bước 3: Đáp án cuối cùng'}
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : !currentIsInteractive ? (
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="font-semibold text-[#2A507A]">
                        Sau khi đối chiếu, em tự đánh giá bài làm của mình:
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEssaySelfScore('dat')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                            currentAnswer?.essaySelfScore !== 'can-co-gang'
                              ? 'bg-[#059669] text-white border-[#047857]'
                              : 'bg-white text-[#065F46] border-[#A7F3D0] hover:bg-[#ECFDF5]'
                          }`}
                        >
                          Làm đúng & đã hiểu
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
                  ) : null}
                </div>
              )}
            </div>
          )}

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

        {/* Right Dock: Sticky Pipi Mascot + Matrix Tally + Question Map */}
        <aside className="lg:col-span-4 lg:sticky lg:top-20 space-y-4">
          {/* Mascot Speech Panel */}
          <div className="skylab-panel rounded-3xl p-4 sm:p-5 flex items-center gap-4">
            <PipiMascot mood={mascotMood} size={76} />
            <div className="min-w-0">
              <p className="font-display font-bold text-sm text-[#0369A1] mb-1">
                Pipi · Trợ lý Sky Lab
              </p>
              <p className="text-xs sm:text-sm text-[#244366] leading-snug">{mascotMessage}</p>
            </div>
          </div>

          {/* Question Navigator & Matrix Score Dock */}
          <div className="skylab-panel rounded-3xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E1EEF9]">
              <h3 className="font-display font-bold text-base text-[#0F2440]">
                Bản đồ câu hỏi
              </h3>
              <span className="text-xs font-mono font-bold text-[#0369A1] tabular-nums">
                {formatMatrixPoints(liveStats.earnedMatrixPoints)}/{formatMatrixPoints(liveStats.maxMatrixPoints)}đ
              </span>
            </div>

            {/* Section Matrix Breakdown */}
            <div className="grid grid-cols-2 gap-2 text-xs tabular-nums">
              <div className="rounded-xl bg-[#F4FAFF] border border-[#D4E6F8] px-3 py-2">
                <p className="text-[#5B7A99]">Trắc nghiệm</p>
                <p className="font-mono font-bold text-[#0369A1] text-sm mt-0.5">
                  {formatMatrixPoints(liveStats.mcqEarnedMatrix)}/{formatMatrixPoints(liveStats.mcqMaxMatrix)}đ
                </p>
              </div>
              <div className="rounded-xl bg-[#F4FBF8] border border-[#C6F0DF] px-3 py-2">
                <p className="text-[#5B7A99]">Tự luận</p>
                <p className="font-mono font-bold text-[#047857] text-sm mt-0.5">
                  {formatMatrixPoints(liveStats.essayEarnedMatrix)}/{formatMatrixPoints(liveStats.essayMaxMatrix)}đ
                </p>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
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

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      soundFx.click();
                      setCurrentIndex(idx);
                      setGuideError(null);
                      setEssayValidationMsg(null);
                    }}
                    aria-label={`Đi tới câu ${idx + 1}${q.kind === 'essay' ? ' (Tự luận)' : ''}`}
                    className={`h-10 rounded-xl border-2 font-mono font-bold text-sm transition-all cursor-pointer ${btnClass} ${
                      isCurrent ? 'ring-2 ring-offset-2 ring-[#0284C7] scale-105' : ''
                    }`}
                  >
                    {idx + 1}
                    {q.kind === 'essay' ? '*' : ''}
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-[#5B7A99] leading-relaxed">
              <span className="font-semibold text-[#065F46]">Xanh:</span> Đúng ·{' '}
              <span className="font-semibold text-[#9F1239]">Hồng:</span> Sai ·{' '}
              <span className="font-semibold text-[#92400E]">Vàng:</span> Đã nộp TL ·{' '}
              <span className="font-mono font-bold">*</span> Tự luận AI 3 bước.
            </p>

            <button
              type="button"
              onClick={() => {
                soundFx.victory();
                onFinish();
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-[#EEF6FF] hover:bg-[#DCEEFF] text-[#0369A1] font-bold text-sm border border-[#BBD9F5] transition-colors cursor-pointer"
            >
              Nộp bài &amp; Xem bảng tổng kết
            </button>
          </div>
        </aside>
      </div>

      {/* Single flat borderless keyboard hint line */}
      <p className="mt-5 text-center text-xs text-[#4B6B8A] flex items-center justify-center gap-2">
        <Keyboard className="w-3.5 h-3.5" aria-hidden="true" />
        <span>
          Bàn phím: A / B / C / D chọn đáp án · Enter câu tiếp theo · ← / → chuyển câu · M bật/tắt âm thanh
        </span>
      </p>
    </section>
  );
}
