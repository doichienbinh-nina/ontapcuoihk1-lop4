import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  FileText,
  Home,
  RotateCcw,
  Sparkles,
  Star,
  XCircle,
} from 'lucide-react';
import type { AttemptAnswer, Question, QuizOption } from '../types';
import {
  buildSortedSummaryRows,
  computeSessionStats,
  evaluateInteractiveEssay,
  formatMatrixPoints,
  isInteractiveEssay,
} from '../utils/quizEngine';
import { soundFx } from '../utils/soundFx';
import { FireworksCanvas } from './FireworksCanvas';
import { MathText } from './MathText';
import { PipiMascot } from './SkyLabArt';
import { triggerSkyLabCelebration } from './SkyLabCanvas';
import { ZoomableImage } from './ZoomableImage';

interface SummaryViewProps {
  title: string;
  attemptNumber: number;
  questions: Question[];
  answers: Record<string, AttemptAnswer>;
  shownOptionsMap: Record<string, QuizOption[]>;
  onRetryShuffled: () => void;
  onBackHome: () => void;
}

export function SummaryView({
  title,
  attemptNumber,
  questions,
  answers,
  shownOptionsMap,
  onRetryShuffled,
  onBackHome,
}: SummaryViewProps) {
  const [fireworkReplayNonce, setFireworkReplayNonce] = useState(0);
  const [rowFilter, setRowFilter] = useState<'all' | 'wrong' | 'essay'>('all');
  const sortedRows = buildSortedSummaryRows(questions, answers, shownOptionsMap);
  const stats = computeSessionStats(questions, answers);
  const wrongRowsCount = sortedRows.filter((r) => r.status === 'wrong').length;
  const essayRowsCount = sortedRows.filter((r) => r.status === 'essay').length;

  const isTiengVietDualScale =
    questions.length === 11 &&
    questions[0]?.subjectId === 'tieng-viet' &&
    stats.maxMatrixPoints === 18;
  const tvReadingStats = isTiengVietDualScale
    ? computeSessionStats(questions.slice(0, 10), answers)
    : null;
  const tvWritingStats = isTiengVietDualScale
    ? computeSessionStats(questions.slice(10), answers)
    : null;

  const visibleRows =
    rowFilter === 'wrong'
      ? sortedRows.filter((r) => r.status === 'wrong')
      : rowFilter === 'essay'
        ? sortedRows.filter((r) => r.status === 'essay')
        : sortedRows;

  useEffect(() => {
    if (stats.isPerfectScore) {
      soundFx.fireworks();
      triggerSkyLabCelebration('big');
    } else if (stats.starsEarned >= 2) {
      triggerSkyLabCelebration('big');
    }
  }, [stats.isPerfectScore, stats.starsEarned]);

  const earnedFormatted = formatMatrixPoints(stats.earnedMatrixPoints);
  const maxFormatted = formatMatrixPoints(stats.maxMatrixPoints);

  return (
    <section
      className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-6"
      data-perfect-score={stats.isPerfectScore ? 'true' : 'false'}
    >
      {/* Full-Viewport Canvas Fireworks exclusively for Perfect Matrix Score */}
      <FireworksCanvas active={stats.isPerfectScore} replayNonce={fireworkReplayNonce} />

      {/* Hero Result Banner (Special Golden Honor State on Perfect Score) */}
      <div
        className={`rounded-3xl p-6 sm:p-8 mb-6 ${
          stats.isPerfectScore
            ? 'bg-gradient-to-br from-[#FFFDF2] via-[#FFF9DB] to-[#FFF2B2] border-2 border-[#F59E0B] shadow-[0_6px_0_#D97706,0_16px_32px_-8px_rgba(217,119,6,0.25)]'
            : 'skylab-panel'
        }`}
      >
        <div className="flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <PipiMascot
              mood={stats.isPerfectScore || stats.starsEarned >= 2 ? 'celebrate' : 'encourage'}
              size={96}
            />
            <div className="min-w-0 flex-1">
              <p
                className={`text-sm font-bold flex items-center gap-1.5 flex-wrap ${
                  stats.isPerfectScore ? 'text-[#B45309]' : 'text-[#0369A1]'
                }`}
              >
                {stats.isPerfectScore && <Award className="w-4 h-4 shrink-0" />}
                <span>
                  {stats.isPerfectScore
                    ? `Vinh danh điểm tuyệt đối · Lượt luyện #${attemptNumber} · ${title}`
                    : `Hoàn thành lượt luyện #${attemptNumber} · ${title}`}
                </span>
              </p>

              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0F2440] mt-1">
                {stats.isPerfectScore
                  ? `Xuất sắc tuyệt đối ${earnedFormatted}/${maxFormatted} điểm!`
                  : stats.starsEarned === 3
                    ? 'Xuất sắc! Nhà vô địch Sky Lab!'
                    : stats.starsEarned === 2
                      ? 'Làm tốt lắm! Sắp đạt tối đa rồi!'
                      : 'Cố lên nhé! Xem lại các câu sai bên dưới nào!'}
              </h1>

              {/* 3 Cel-shaded Stars + Exact Matrix Score + Actions */}
              <div className="mt-3 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div
                  className="flex flex-wrap items-center gap-2"
                  aria-label={`Đạt ${stats.starsEarned} trên 3 sao`}
                >
                  {[1, 2, 3].map((starIdx) => (
                    <Star
                      key={starIdx}
                      className={`w-7 h-7 ${
                        starIdx <= stats.starsEarned
                          ? 'text-[#F59E0B] fill-[#FBBF24]'
                          : 'text-[#CBD5E1] fill-[#E2E8F0]'
                      }`}
                    />
                  ))}
                  <span
                    className="ml-2 text-base font-extrabold text-[#0369A1] tabular-nums"
                    data-testid="summary-matrix-score"
                  >
                    {isTiengVietDualScale && tvReadingStats && tvWritingStats
                      ? `Đọc & LTVC ${formatMatrixPoints(tvReadingStats.earnedMatrixPoints)}/8đ · Viết ${formatMatrixPoints(tvWritingStats.earnedMatrixPoints)}/10đ`
                      : `${earnedFormatted} / ${maxFormatted} điểm ma trận`}
                  </span>
                  <span className="text-sm font-semibold text-[#5B7A99] tabular-nums">
                    ({stats.accuracyPercent}%)
                  </span>
                </div>

                {/* Primary Actions */}
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {stats.isPerfectScore && (
                    <button
                      type="button"
                      onClick={() => {
                        soundFx.fireworks();
                        triggerSkyLabCelebration('big');
                        setFireworkReplayNonce((n) => n + 1);
                      }}
                      className="skylab-btn-amber inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-[#451A03] font-bold text-sm cursor-pointer whitespace-nowrap"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Bắn pháo hoa ăn mừng</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.click();
                      onRetryShuffled();
                    }}
                    className="skylab-btn-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-white font-bold text-sm cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Luyện lại từ đầu</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.click();
                      onBackHome();
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F0F8FF] text-[#0F2440] font-bold text-sm border-2 border-[#CBE0F5] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Home className="w-4 h-4" />
                    <span>Mục lục chính</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Clean Unboxed Matrix KPI Strip */}
        <div
          className={`mt-6 pt-5 border-t grid grid-cols-2 ${
            isTiengVietDualScale
              ? 'lg:grid-cols-3'
              : stats.mcqTotal > 0
                ? 'lg:grid-cols-4'
                : 'lg:grid-cols-3'
          } gap-4 tabular-nums ${
            stats.isPerfectScore ? 'border-[#FDE68A]' : 'border-[#E1EEF9]'
          }`}
        >
          {isTiengVietDualScale && tvReadingStats && tvWritingStats ? (
            <>
              <div>
                <p className="text-xs font-medium text-[#5B7A99]">
                  Phần A-II · Đọc hiểu &amp; LTVC
                </p>
                <p className="font-display font-extrabold text-2xl text-[#0369A1]">
                  {formatMatrixPoints(tvReadingStats.earnedMatrixPoints)} / 8 đ
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#5B7A99]">
                  Phần B · Kiểm tra Viết (Tập làm văn)
                </p>
                <p className="font-display font-extrabold text-2xl text-[#D97706]">
                  {formatMatrixPoints(tvWritingStats.earnedMatrixPoints)} / 10 đ
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#5B7A99]">Câu sai cần ôn lại</p>
                <p
                  className={`font-display font-extrabold text-2xl ${
                    wrongRowsCount > 0 ? 'text-[#E11D48]' : 'text-[#059669]'
                  }`}
                >
                  {wrongRowsCount} câu
                </p>
              </div>
            </>
          ) : (
            <>
              <div>
                <p className="text-xs font-medium text-[#5B7A99]">Tổng điểm theo ma trận</p>
                <p className="font-display font-extrabold text-2xl text-[#0369A1]">
                  {earnedFormatted} / {maxFormatted} đ
                </p>
              </div>
              {stats.mcqTotal > 0 && (
                <div>
                  <p className="text-xs font-medium text-[#5B7A99]">
                    Phần Trắc nghiệm ({stats.mcqCorrect}/{stats.mcqTotal} câu)
                  </p>
                  <p className="font-display font-extrabold text-2xl text-[#059669]">
                    {formatMatrixPoints(stats.mcqEarnedMatrix)} / {formatMatrixPoints(stats.mcqMaxMatrix)} đ
                  </p>
                </div>
              )}
              <div>
                <p className="text-xs font-medium text-[#5B7A99]">
                  {stats.mcqTotal > 0
                    ? `Phần Tự luận (${stats.essayCompleted}/${stats.essayTotal} câu)`
                    : `Đã hoàn thành (${stats.essayCompleted}/${stats.essayTotal} bài)`}
                </p>
                <p className="font-display font-extrabold text-2xl text-[#D97706]">
                  {formatMatrixPoints(stats.essayEarnedMatrix)} /{' '}
                  {formatMatrixPoints(stats.essayMaxMatrix)} đ
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#5B7A99]">Câu sai cần ôn lại</p>
                <p
                  className={`font-display font-extrabold text-2xl ${
                    wrongRowsCount > 0 ? 'text-[#E11D48]' : 'text-[#059669]'
                  }`}
                >
                  {wrongRowsCount} câu
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* QUESTION-BY-QUESTION SUMMARY TABLE — WRONG ANSWERS ALWAYS ON TOP */}
      <div className="skylab-panel rounded-3xl p-5 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display font-bold text-xl text-[#0F2440]">
              Bảng tổng kết từng câu theo ma trận
            </h2>
            <p className="text-sm text-[#4B6B8A]">
              {wrongRowsCount > 0
                ? 'Các câu làm sai được ưu tiên hiển thị ở phía trên cùng để em rút kinh nghiệm ngay.'
                : 'Tuyệt vời! Em không làm sai câu nào trong lượt này.'}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Lọc bảng tổng kết"
            className="flex items-center gap-1 p-1 rounded-xl bg-[#EEF6FF] border border-[#CBE0F5] self-start md:self-auto shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={rowFilter === 'all'}
              onClick={() => {
                soundFx.click();
                setRowFilter('all');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                rowFilter === 'all'
                  ? 'bg-[#0284C7] text-white shadow-xs'
                  : 'text-[#2A507A] hover:text-[#0F2440]'
              }`}
            >
              Tất cả ({sortedRows.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={rowFilter === 'wrong'}
              onClick={() => {
                soundFx.click();
                setRowFilter('wrong');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                rowFilter === 'wrong'
                  ? 'bg-[#E11D48] text-white shadow-xs'
                  : 'text-[#2A507A] hover:text-[#0F2440]'
              }`}
            >
              Câu sai ({wrongRowsCount})
            </button>
            {essayRowsCount > 0 && (
              <button
                type="button"
                role="tab"
                aria-selected={rowFilter === 'essay'}
                onClick={() => {
                  soundFx.click();
                  setRowFilter('essay');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  rowFilter === 'essay'
                    ? 'bg-[#D97706] text-white shadow-xs'
                    : 'text-[#2A507A] hover:text-[#0F2440]'
                }`}
              >
                Tự luận ({essayRowsCount})
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table
            className="w-full text-left border-collapse"
            data-testid="summary-results-table"
          >
            <thead>
              <tr className="border-b-2 border-[#D7E8F7] text-xs font-bold text-[#4B6B8A]">
                <th className="py-3 pr-3 whitespace-nowrap">Câu</th>
                <th className="py-3 px-3 whitespace-nowrap">Trạng thái</th>
                <th className="py-3 px-3 whitespace-nowrap text-right">Điểm ma trận</th>
                <th className="py-3 px-3">Nội dung câu hỏi &amp; Giải thích</th>
                <th className="py-3 px-3">Bài làm của em</th>
                <th className="py-3 pl-3">Đáp án chuẩn</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8F2FC] text-sm">
              {visibleRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-sm text-[#4B6B8A]">
                    Không có câu nào thuộc mục lọc này.
                  </td>
                </tr>
              ) : (
                visibleRows.map((row) => {
                const isWrong = row.status === 'wrong';
                const isCorrect = row.status === 'correct';
                const isEssay = row.status === 'essay';
                const isMultiItemInteractive =
                  isInteractiveEssay(row.question) &&
                  (row.question.blanks?.length ?? 0) >= 6;
                const interactiveEval = isMultiItemInteractive
                  ? evaluateInteractiveEssay(row.question, row.answer)
                  : null;

                return (
                  <tr
                    key={row.question.id}
                    data-summary-status={row.status}
                    className={
                      isWrong
                        ? 'bg-[#FFF5F6]'
                        : isCorrect
                          ? 'bg-white'
                          : 'bg-[#FFFDF5]'
                    }
                  >
                    <td className="py-4 pr-3 align-top font-mono font-bold text-[#0F2440] whitespace-nowrap tabular-nums">
                      Câu {row.questionNumber}
                    </td>

                    <td className="py-4 px-3 align-top whitespace-nowrap">
                      {isWrong && (
                        <span className="inline-flex items-center gap-1.5 font-bold text-[#BE123C]">
                          <XCircle className="w-4 h-4 shrink-0" />
                          <span>Chưa đúng</span>
                        </span>
                      )}
                      {row.status === 'unanswered' && (
                        <span className="inline-flex items-center gap-1.5 font-bold text-[#B45309]">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <span>Chưa làm</span>
                        </span>
                      )}
                      {isEssay && (
                        <span className="inline-flex items-center gap-1.5 font-bold text-[#0369A1]">
                          <FileText className="w-4 h-4 shrink-0" />
                          <span>Tự luận</span>
                        </span>
                      )}
                      {isCorrect && (
                        <span className="inline-flex items-center gap-1.5 font-bold text-[#047857]">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>Chính xác</span>
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-3 align-top whitespace-nowrap text-right font-mono font-bold tabular-nums">
                      <span
                        className={
                          row.earnedMatrixPoints === row.maxMatrixPoints
                            ? 'text-[#047857]'
                            : row.earnedMatrixPoints > 0
                              ? 'text-[#B45309]'
                              : 'text-[#BE123C]'
                        }
                      >
                        {formatMatrixPoints(row.earnedMatrixPoints)}
                      </span>
                      <span className="text-[#64748B] font-normal">
                        /{formatMatrixPoints(row.maxMatrixPoints)}đ
                      </span>
                    </td>

                    <td className="py-4 px-3 align-top max-w-md">
                      <p className="font-semibold text-[#0F2440] leading-snug whitespace-pre-line">
                        <MathText text={row.question.prompt} />
                      </p>
                      {row.question.imageUrl && (
                        <div className="mt-2">
                          <ZoomableImage
                            src={row.question.imageUrl}
                            alt={row.question.imageCaption || row.question.prompt}
                            compact
                            imgClassName="h-20 w-auto"
                          />
                        </div>
                      )}
                      {(row.question.kind !== 'essay' || isInteractiveEssay(row.question)) &&
                        (isMultiItemInteractive ? (
                          <details className="mt-1.5 text-xs text-[#476788]">
                            <summary className="cursor-pointer font-semibold text-[#0369A1] hover:text-[#0284C7] select-none">
                              Xem giải thích chi tiết
                            </summary>
                            <p className="mt-1 leading-relaxed whitespace-pre-line">
                              <MathText text={row.question.explanation} />
                            </p>
                          </details>
                        ) : (
                          <p className="mt-1.5 text-xs text-[#476788] leading-relaxed whitespace-pre-line">
                            <strong className="text-[#1E3A5F]">Giải thích: </strong>
                            <MathText text={row.question.explanation} />
                          </p>
                        ))}
                    </td>

                    <td className="py-4 px-3 align-top max-w-[210px]">
                      {row.question.kind === 'mcq' ? (
                        row.selectedLabel ? (
                          <span
                            className={
                              isWrong ? 'font-semibold text-[#BE123C]' : 'font-semibold text-[#065F46]'
                            }
                          >
                            <span className="font-mono font-bold mr-1">{row.selectedLabel}.</span>
                            <MathText text={row.selectedText ?? ''} />
                          </span>
                        ) : (
                          <span className="text-[#64748B] italic">Bỏ trống</span>
                        )
                      ) : row.question.kind === 'true-false' ? (
                        row.selectedText ? (
                          <span
                            className={
                              isWrong
                                ? 'font-mono text-xs font-bold text-[#BE123C]'
                                : 'font-mono text-xs font-bold text-[#065F46]'
                            }
                          >
                            {row.selectedText}
                          </span>
                        ) : (
                          <span className="text-[#64748B] italic">Bỏ trống</span>
                        )
                      ) : isMultiItemInteractive && interactiveEval ? (
                        row.selectedText ? (
                          <div className="text-xs">
                            <p
                              className={`font-bold tabular-nums ${
                                interactiveEval.allCorrect
                                  ? 'text-[#047857]'
                                  : interactiveEval.correctCount > 0
                                    ? 'text-[#B45309]'
                                    : 'text-[#BE123C]'
                              }`}
                            >
                              Đúng {interactiveEval.correctCount}/{interactiveEval.totalCount} ý
                            </p>
                            <details className="mt-1">
                              <summary className="cursor-pointer font-semibold text-[#0369A1] hover:text-[#0284C7] select-none">
                                Xem chi tiết từng ý
                              </summary>
                              <ul className="mt-1.5 space-y-1 text-[11px] leading-snug">
                                {(row.question.blanks ?? []).map((blank) => {
                                  const ok = interactiveEval.blankResults[blank.id];
                                  const val = (row.answer?.blankAnswers?.[blank.id] ?? '').trim();
                                  return (
                                    <li
                                      key={blank.id}
                                      className={ok ? 'text-[#065F46]' : 'text-[#BE123C]'}
                                    >
                                      <span className="font-bold mr-1">
                                        {ok ? '✓' : '✗'} {blank.label || blank.id}:
                                      </span>
                                      <span>{val || '(trống)'}</span>
                                    </li>
                                  );
                                })}
                              </ul>
                            </details>
                          </div>
                        ) : (
                          <span className="text-[#64748B] italic">Chưa nộp bài</span>
                        )
                      ) : isInteractiveEssay(row.question) ? (
                        row.selectedText ? (
                          <span
                            className={
                              isWrong
                                ? 'text-xs font-semibold text-[#BE123C]'
                                : 'text-xs font-semibold text-[#065F46]'
                            }
                          >
                            {row.selectedText}
                          </span>
                        ) : (
                          <span className="text-[#64748B] italic">Chưa nộp bài</span>
                        )
                      ) : row.answer?.essayText?.trim() ? (
                        <p className="text-xs text-[#1E3A5F] whitespace-pre-wrap line-clamp-4">
                          {row.answer.essayText}
                        </p>
                      ) : (
                        <span className="text-[#64748B] italic">Chưa nộp bài</span>
                      )}
                    </td>

                    <td className="py-4 pl-3 align-top max-w-[260px]">
                      {row.question.kind === 'mcq' && row.correctLabel ? (
                        <span className="font-semibold text-[#047857]">
                          <span className="font-mono font-bold mr-1">{row.correctLabel}.</span>
                          <MathText text={row.correctText ?? ''} />
                        </span>
                      ) : row.question.kind === 'true-false' && row.correctText ? (
                        <span className="font-mono text-xs font-bold text-[#047857]">
                          {row.correctText}
                        </span>
                      ) : isMultiItemInteractive && interactiveEval ? (
                        <details className="text-xs">
                          <summary className="cursor-pointer font-semibold text-[#047857] hover:text-[#059669] select-none">
                            Xem đáp án ({interactiveEval.totalCount} ý)
                          </summary>
                          <ul className="mt-1.5 space-y-1 text-[11px] leading-snug text-[#065F46]">
                            {(row.question.blanks ?? []).map((blank) => (
                              <li key={blank.id}>
                                <span className="font-bold mr-1">{blank.label || blank.id}:</span>
                                <span>{blank.correctAnswer}</span>
                              </li>
                            ))}
                          </ul>
                        </details>
                      ) : isInteractiveEssay(row.question) && row.correctText ? (
                        <span className="text-xs font-semibold text-[#047857]">
                          {row.correctText}
                        </span>
                      ) : (
                        <div className="text-xs text-[#065F46] font-medium leading-relaxed whitespace-pre-line">
                          <MathText
                            text={
                              row.question.essayGuideReference?.step3FinalAnswer ||
                              row.question.explanation
                            }
                          />
                        </div>
                      )}
                    </td>
                  </tr>
                );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
