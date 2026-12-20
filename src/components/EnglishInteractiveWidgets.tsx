import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  GripVertical,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import type {
  BlankFieldSpec,
  InlineSentenceSpec,
  MatchingSpec,
  PictureDragChipSpec,
} from '../types';
import { soundFx } from '../utils/soundFx';
import { MathText } from './MathText';
import { ZoomableImage } from './ZoomableImage';

const PUNCTUATION_ONLY_RE = /^[.,?!;:]+$/;

export function joinTokensAsSentence(orderedTokens: string[]): string {
  let out = '';
  for (const tok of orderedTokens) {
    const trimmed = tok.trim();
    if (!trimmed) continue;
    if (!out) {
      out = trimmed;
    } else if (PUNCTUATION_ONLY_RE.test(trimmed)) {
      out += trimmed;
    } else {
      out += ` ${trimmed}`;
    }
  }
  return out;
}

function reconstructTokenIndicesFromValue(tokens: string[], value: string): number[] {
  const trimmed = value.trim();
  if (!trimmed) return [];
  const used = new Set<number>();
  const result: number[] = [];
  let cursor = 0;

  while (cursor < trimmed.length) {
    while (cursor < trimmed.length && trimmed[cursor] === ' ') cursor++;
    if (cursor >= trimmed.length) break;
    const rest = trimmed.slice(cursor);

    let bestIdx = -1;
    let bestLen = -1;
    for (let i = 0; i < tokens.length; i++) {
      if (used.has(i)) continue;
      const tok = tokens[i];
      if (
        rest.toLowerCase().startsWith(tok.toLowerCase()) &&
        tok.length > bestLen
      ) {
        const afterChar = rest[tok.length];
        const validBoundary =
          afterChar === undefined ||
          afterChar === ' ' ||
          PUNCTUATION_ONLY_RE.test(afterChar) ||
          PUNCTUATION_ONLY_RE.test(tok);
        if (validBoundary) {
          bestIdx = i;
          bestLen = tok.length;
        }
      }
    }

    if (bestIdx === -1) break;
    used.add(bestIdx);
    result.push(bestIdx);
    cursor += bestLen;
  }

  return result;
}

// ============================================================================
// 1. WORD ORDER SENTENCE INPUT (Part 2, 13, 14 — Click OR Drag-and-Drop)
// ============================================================================
interface WordOrderSentenceInputProps {
  blankId: string;
  label?: string;
  tokens: string[];
  value: string;
  disabled: boolean;
  isSubmitted: boolean;
  isRight: boolean;
  correctAnswer: string;
  onChange: (nextVal: string) => void;
}

export function WordOrderSentenceInput({
  blankId,
  label,
  tokens,
  value,
  disabled,
  isSubmitted,
  isRight,
  correctAnswer,
  onChange,
}: WordOrderSentenceInputProps) {
  const [placedIndices, setPlacedIndices] = useState<number[]>(() =>
    reconstructTokenIndicesFromValue(tokens, value)
  );
  const [dragState, setDragState] = useState<{
    source: 'pool' | 'placed';
    tokenIdx: number;
    placedPos?: number;
  } | null>(null);
  const [dragOverZone, setDragOverZone] = useState<string | null>(null);

  const lastEmittedRef = useRef<string>(value);

  useEffect(() => {
    if (value !== lastEmittedRef.current) {
      setPlacedIndices(reconstructTokenIndicesFromValue(tokens, value));
      lastEmittedRef.current = value;
    }
  }, [blankId, tokens, value]);

  const commitIndices = (next: number[]) => {
    setPlacedIndices(next);
    const sentence = joinTokensAsSentence(next.map((idx) => tokens[idx]));
    lastEmittedRef.current = sentence;
    onChange(sentence);
  };

  const placedSet = useMemo(() => new Set(placedIndices), [placedIndices]);

  const handleAddFromPool = (tokenIdx: number, insertAt?: number) => {
    if (disabled || placedSet.has(tokenIdx)) return;
    soundFx.click();
    const next = [...placedIndices];
    if (insertAt !== undefined && insertAt >= 0 && insertAt <= next.length) {
      next.splice(insertAt, 0, tokenIdx);
    } else {
      next.push(tokenIdx);
    }
    commitIndices(next);
  };

  const handleRemovePlaced = (placedPos: number) => {
    if (disabled) return;
    soundFx.click();
    const next = placedIndices.filter((_, idx) => idx !== placedPos);
    commitIndices(next);
  };

  const handleMovePlaced = (fromPos: number, toPos: number) => {
    if (disabled || fromPos === toPos) return;
    soundFx.click();
    const next = [...placedIndices];
    const [moved] = next.splice(fromPos, 1);
    next.splice(toPos, 0, moved);
    commitIndices(next);
  };

  const handleReset = () => {
    if (disabled || placedIndices.length === 0) return;
    soundFx.click();
    commitIndices([]);
  };

  const parseTransfer = (
    e: React.DragEvent
  ): { source: 'pool' | 'placed'; tokenIdx: number; placedPos?: number } | null => {
    if (dragState) return dragState;
    try {
      const raw = e.dataTransfer.getData('application/json');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed.blankId !== blankId) return null;
      return parsed;
    } catch {
      return null;
    }
  };

  return (
    <div className="space-y-2" data-word-order-blank={blankId}>
      <div className="flex items-center justify-between gap-2">
        {label && (
          <span className="font-mono font-bold text-sm sm:text-base text-[#0369A1]">
            {label}
          </span>
        )}
        {!disabled && placedIndices.length > 0 && (
          <button
            type="button"
            onClick={handleReset}
            className="ml-auto inline-flex items-center gap-1 text-xs font-bold text-[#4B6B8A] hover:text-[#0369A1] px-2 py-0.5 rounded-lg hover:bg-[#E6F3FF] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Xếp lại</span>
          </button>
        )}
      </div>

      {/* Sentence Builder Drop Zone */}
      <div
        data-blank-id={blankId}
        data-word-order-zone={blankId}
        onDragOver={(e) => {
          if (disabled) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = 'move';
          setDragOverZone('answer-strip');
        }}
        onDragLeave={() => {
          if (dragOverZone === 'answer-strip') setDragOverZone(null);
        }}
        onDrop={(e) => {
          if (disabled) return;
          e.preventDefault();
          const payload = parseTransfer(e);
          setDragOverZone(null);
          setDragState(null);
          if (!payload) return;
          if (payload.source === 'pool') {
            handleAddFromPool(payload.tokenIdx);
          } else if (
            payload.source === 'placed' &&
            payload.placedPos !== undefined
          ) {
            handleMovePlaced(payload.placedPos, placedIndices.length - 1);
          }
        }}
        className={`min-h-[48px] rounded-xl border-2 px-3 py-2 flex flex-wrap items-center gap-1.5 transition-colors ${
          isSubmitted
            ? isRight
              ? 'bg-white border-[#10B981]'
              : 'bg-white border-[#F43F5E]'
            : dragOverZone === 'answer-strip'
              ? 'bg-[#E0F2FE] border-[#0284C7] border-dashed'
              : 'bg-white border-[#93C5FD] border-dashed'
        }`}
      >
        {placedIndices.length === 0 ? (
          <span className="text-xs sm:text-sm text-[#8BA5BF] select-none">
            Chọn hoặc kéo thẻ từ vào đây...
          </span>
        ) : (
          placedIndices.map((tokenIdx, placedPos) => {
            const token = tokens[tokenIdx];
            const isOverThis = dragOverZone === `placed-${placedPos}`;
            return (
              <button
                key={`${tokenIdx}-${placedPos}`}
                type="button"
                disabled={disabled}
                draggable={!disabled}
                data-placed-token={token}
                onClick={() => handleRemovePlaced(placedPos)}
                onDragStart={(e) => {
                  if (disabled) return;
                  const payload = {
                    blankId,
                    source: 'placed' as const,
                    tokenIdx,
                    placedPos,
                  };
                  setDragState(payload);
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('application/json', JSON.stringify(payload));
                }}
                onDragOver={(e) => {
                  if (disabled) return;
                  e.preventDefault();
                  e.stopPropagation();
                  setDragOverZone(`placed-${placedPos}`);
                }}
                onDrop={(e) => {
                  if (disabled) return;
                  e.preventDefault();
                  e.stopPropagation();
                  const payload = parseTransfer(e);
                  setDragOverZone(null);
                  setDragState(null);
                  if (!payload) return;
                  if (payload.source === 'pool') {
                    handleAddFromPool(payload.tokenIdx, placedPos);
                  } else if (
                    payload.source === 'placed' &&
                    payload.placedPos !== undefined
                  ) {
                    handleMovePlaced(payload.placedPos, placedPos);
                  }
                }}
                onDragEnd={() => {
                  setDragState(null);
                  setDragOverZone(null);
                }}
                title={disabled ? undefined : 'Bấm để bỏ lại hoặc kéo để đổi vị trí'}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border-2 text-sm sm:text-base font-bold transition-all select-none ${
                  isSubmitted
                    ? isRight
                      ? 'bg-[#ECFDF5] border-[#6EE7B7] text-[#065F46]'
                      : 'bg-[#FFF1F2] border-[#FDA4AF] text-[#9F1239]'
                    : isOverThis
                      ? 'bg-[#BAE6FD] border-[#0284C7] text-[#0C4A6E] scale-105 cursor-grabbing'
                      : 'bg-[#E0F2FE] border-[#38BDF8] text-[#0C4A6E] hover:bg-[#BAE6FD] cursor-grab active:cursor-grabbing shadow-[0_2px_0_#7DD3FC]'
                }`}
              >
                <span>{token}</span>
                {!disabled && <X className="w-3 h-3 opacity-60" aria-hidden="true" />}
              </button>
            );
          })
        )}
      </div>

      {/* Draggable / Clickable Word Pool */}
      {!isSubmitted && (
        <div
          onDragOver={(e) => {
            if (disabled) return;
            e.preventDefault();
            setDragOverZone('pool');
          }}
          onDragLeave={() => {
            if (dragOverZone === 'pool') setDragOverZone(null);
          }}
          onDrop={(e) => {
            if (disabled) return;
            e.preventDefault();
            const payload = parseTransfer(e);
            setDragOverZone(null);
            setDragState(null);
            if (payload?.source === 'placed' && payload.placedPos !== undefined) {
              handleRemovePlaced(payload.placedPos);
            }
          }}
          className={`flex flex-wrap items-center gap-1.5 rounded-xl p-2 transition-colors ${
            dragOverZone === 'pool' ? 'bg-[#EEF6FF] ring-2 ring-[#7DD3FC]' : 'bg-[#EEF6FF]/60'
          }`}
        >
          {tokens.map((token, tokenIdx) => {
            const isUsed = placedSet.has(tokenIdx);
            return (
              <button
                key={`${token}-${tokenIdx}`}
                type="button"
                disabled={disabled || isUsed}
                draggable={!disabled && !isUsed}
                data-pool-token={token}
                data-pool-index={tokenIdx}
                onClick={() => handleAddFromPool(tokenIdx)}
                onDragStart={(e) => {
                  if (disabled || isUsed) return;
                  const payload = {
                    blankId,
                    source: 'pool' as const,
                    tokenIdx,
                  };
                  setDragState(payload);
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('application/json', JSON.stringify(payload));
                }}
                onDragEnd={() => {
                  setDragState(null);
                  setDragOverZone(null);
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border-2 text-sm sm:text-base font-bold transition-all select-none ${
                  isUsed
                    ? 'bg-[#E2E8F0]/70 border-dashed border-[#CBD5E1] text-[#94A3B8] cursor-default'
                    : 'bg-white border-[#BBD9F5] text-[#0F2440] hover:border-[#0284C7] hover:bg-[#F0F9FF] cursor-grab active:cursor-grabbing shadow-[0_2px_0_#C7DFF4]'
                }`}
              >
                {!isUsed && (
                  <GripVertical className="w-3.5 h-3.5 text-[#94A3B8]" aria-hidden="true" />
                )}
                <span>{token}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Feedback after submission */}
      {isSubmitted && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold pt-0.5">
          {isRight ? (
            <span className="inline-flex items-center gap-1 text-[#047857]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Chính xác!</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[#BE123C]">
              <XCircle className="w-4 h-4 shrink-0" />
              <span>
                Đáp án đúng:{' '}
                <strong className="text-[#065F46]">{correctAnswer}</strong>
              </span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 2. MISSING LETTER INLINE INPUT (Part 6, 8 — Exact letter count inline boxes)
// ============================================================================
interface MissingLetterInlineInputProps {
  blankId: string;
  label?: string;
  template: string;
  value: string;
  disabled: boolean;
  isSubmitted: boolean;
  isRight: boolean;
  correctAnswer: string;
  onChange: (nextVal: string) => void;
}

export function MissingLetterInlineInput({
  blankId,
  label,
  template,
  value,
  disabled,
  isSubmitted,
  isRight,
  correctAnswer,
  onChange,
}: MissingLetterInlineInputProps) {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Check if all literal letters in template are uppercase (e.g. Part 8: M_NDA_)
  const isAllUpperTemplate = useMemo(() => {
    const letters = template.replace(/[^A-Za-z]/g, '');
    return letters.length > 0 && letters === letters.toUpperCase();
  }, [template]);

  const parsed = useMemo(() => {
    let slotCounter = 0;
    const words: Array<
      Array<{ type: 'char'; char: string } | { type: 'slot'; slotIdx: number; templatePos: number }>
    > = [];
    let currentWord: Array<
      { type: 'char'; char: string } | { type: 'slot'; slotIdx: number; templatePos: number }
    > = [];

    for (let i = 0; i < template.length; i++) {
      const ch = template[i];
      if (ch === ' ') {
        if (currentWord.length > 0) {
          words.push(currentWord);
          currentWord = [];
        }
      } else if (ch === '_') {
        currentWord.push({ type: 'slot', slotIdx: slotCounter, templatePos: i });
        slotCounter++;
      } else {
        currentWord.push({ type: 'char', char: ch });
      }
    }
    if (currentWord.length > 0) words.push(currentWord);
    return { words, totalSlots: slotCounter };
  }, [template]);

  const slotValues = useMemo(() => {
    const vals: string[] = Array(parsed.totalSlots).fill('');
    if (value.length === template.length) {
      let sIdx = 0;
      for (let i = 0; i < template.length; i++) {
        if (template[i] === '_') {
          const ch = value[i];
          vals[sIdx] = ch && ch !== '_' ? ch : '';
          sIdx++;
        }
      }
    }
    return vals;
  }, [parsed.totalSlots, template, value]);

  const emitSlots = (nextSlots: string[]) => {
    const hasAny = nextSlots.some((c) => c.length > 0);
    if (!hasAny) {
      onChange('');
      return;
    }
    let sIdx = 0;
    let built = '';
    for (let i = 0; i < template.length; i++) {
      if (template[i] === '_') {
        built += nextSlots[sIdx] ? nextSlots[sIdx] : '_';
        sIdx++;
      } else {
        built += template[i];
      }
    }
    onChange(built);
  };

  const handleSlotChange = (slotIdx: number, raw: string) => {
    if (disabled) return;
    const cleaned = raw.replace(/\s/g, '');
    const char = cleaned.slice(-1);
    const formatted = isAllUpperTemplate ? char.toUpperCase() : char;
    const next = [...slotValues];
    next[slotIdx] = formatted;
    emitSlots(next);

    if (formatted && slotIdx + 1 < parsed.totalSlots) {
      inputRefs.current[slotIdx + 1]?.focus();
    }
  };

  const handleSlotKeyDown = (
    slotIdx: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === 'Backspace' && !slotValues[slotIdx] && slotIdx > 0) {
      e.preventDefault();
      const next = [...slotValues];
      next[slotIdx - 1] = '';
      emitSlots(next);
      inputRefs.current[slotIdx - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && slotIdx > 0) {
      e.preventDefault();
      inputRefs.current[slotIdx - 1]?.focus();
    } else if (e.key === 'ArrowRight' && slotIdx + 1 < parsed.totalSlots) {
      e.preventDefault();
      inputRefs.current[slotIdx + 1]?.focus();
    }
  };

  return (
    <div className="space-y-1.5" data-letter-template-blank={blankId}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
        {label && (
          <span className="font-mono font-bold text-sm sm:text-base text-[#0369A1] shrink-0">
            {label}
          </span>
        )}

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 flex-1">
          {parsed.words.map((wordParts, wIdx) => (
            <span
              key={wIdx}
              className="inline-flex items-baseline flex-nowrap"
            >
              {wordParts.map((part, pIdx) => {
                if (part.type === 'char') {
                  return (
                    <span
                      key={pIdx}
                      className="font-mono font-bold text-base sm:text-lg text-[#0F2440] tracking-tight"
                    >
                      {part.char}
                    </span>
                  );
                }

                const sIdx = part.slotIdx;
                const charVal = slotValues[sIdx] ?? '';
                return (
                  <input
                    key={pIdx}
                    ref={(el) => {
                      inputRefs.current[sIdx] = el;
                    }}
                    type="text"
                    maxLength={2}
                    autoComplete="off"
                    spellCheck={false}
                    disabled={disabled}
                    value={charVal}
                    data-blank-id={blankId}
                    data-letter-slot={`${blankId}-${sIdx}`}
                    aria-label={`Ô chữ cái ${sIdx + 1} của mục ${label ?? blankId}`}
                    onChange={(e) => handleSlotChange(sIdx, e.target.value)}
                    onKeyDown={(e) => handleSlotKeyDown(sIdx, e)}
                    onFocus={(e) => e.currentTarget.select()}
                    className={`w-7 h-8 sm:w-8 sm:h-9 mx-0.5 rounded-lg border-2 text-center font-mono font-extrabold text-base sm:text-lg transition-colors focus:outline-none ${
                      isAllUpperTemplate ? 'uppercase' : ''
                    } ${
                      isSubmitted
                        ? isRight
                          ? 'bg-white border-[#10B981] text-[#065F46]'
                          : 'bg-white border-[#F43F5E] text-[#9F1239]'
                        : charVal
                          ? 'bg-[#E0F2FE] border-[#0284C7] text-[#0C4A6E]'
                          : 'bg-white border-[#93C5FD] text-[#0F2440] focus:border-[#0284C7] focus:ring-2 focus:ring-[#BAE6FD]'
                    }`}
                  />
                );
              })}
            </span>
          ))}
        </div>

        {isSubmitted &&
          (isRight ? (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#047857] shrink-0">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Đúng</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#BE123C] shrink-0">
              <XCircle className="w-4 h-4 shrink-0" />
              <strong className="font-mono text-[#065F46]">{correctAnswer}</strong>
            </span>
          ))}
      </div>
    </div>
  );
}

// ============================================================================
// 3. DRAG-AND-DROP MATCHING BOARD (Part 12 — Questions ↔ Answers)
// ============================================================================
interface DragDropMatchingBoardProps {
  matching: MatchingSpec;
  blanks: BlankFieldSpec[];
  blankAnswers: Record<string, string>;
  blankResults?: Record<string, boolean>;
  disabled: boolean;
  isSubmitted: boolean;
  onBatchChange: (updates: Record<string, string>) => void;
}

export function DragDropMatchingBoard({
  matching,
  blanks,
  blankAnswers,
  blankResults,
  disabled,
  isSubmitted,
  onBatchChange,
}: DragDropMatchingBoardProps) {
  const [selectedAnswerId, setSelectedAnswerId] = useState<string | null>(null);
  const [draggedAnswerId, setDraggedAnswerId] = useState<string | null>(null);
  const [dragOverBlankId, setDragOverBlankId] = useState<string | null>(null);

  const rightItemById = useMemo(() => {
    const map = new Map<string, { id: string; text: string }>();
    for (const item of matching.rightItems) {
      map.set(item.id.toUpperCase(), item);
    }
    return map;
  }, [matching.rightItems]);

  const assignedBlankByAnswerId = useMemo(() => {
    const map = new Map<string, { blankId: string; label: string }>();
    for (const blank of blanks) {
      const val = (blankAnswers[blank.id] ?? '').trim().toUpperCase();
      if (val) {
        map.set(val, { blankId: blank.id, label: blank.label ?? blank.id });
      }
    }
    return map;
  }, [blankAnswers, blanks]);

  const assignAnswerToBlank = (answerId: string, targetBlankId: string) => {
    if (disabled) return;
    const normId = answerId.trim().toUpperCase();
    const updates: Record<string, string> = {};
    // Remove answerId from any previous question slot so each answer maps 1-to-1
    for (const blank of blanks) {
      if (
        blank.id !== targetBlankId &&
        (blankAnswers[blank.id] ?? '').trim().toUpperCase() === normId
      ) {
        updates[blank.id] = '';
      }
    }
    updates[targetBlankId] = normId;
    soundFx.click();
    onBatchChange(updates);
    setSelectedAnswerId(null);
  };

  const clearBlank = (blankId: string) => {
    if (disabled) return;
    soundFx.click();
    onBatchChange({ [blankId]: '' });
  };

  return (
    <div
      className="rounded-2xl border-2 border-[#BBD9F5] bg-[#F8FBFF] p-4 space-y-3"
      data-testid="drag-drop-matching-board"
    >
      {!isSubmitted && (
        <p className="text-xs sm:text-sm font-semibold text-[#0369A1]">
          Kéo thẻ đáp án ở cột bên phải thả vào câu hỏi tương ứng bên trái (hoặc bấm chọn thẻ đáp án rồi bấm vào ô câu hỏi).
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        {/* Left: Questions with drop targets */}
        <div className="md:col-span-7 space-y-2.5">
          <p className="font-display font-bold text-sm text-[#0369A1]">
            {matching.leftTitle ?? 'Questions'}
          </p>
          {blanks.map((blank, idx) => {
            const leftItem = matching.leftItems[idx];
            const placedId = (blankAnswers[blank.id] ?? '').trim().toUpperCase();
            const placedChoice = placedId ? rightItemById.get(placedId) : undefined;
            const isRight = Boolean(blankResults?.[blank.id]);
            const isDragOver = dragOverBlankId === blank.id;

            return (
              <div
                key={blank.id}
                data-blank-id={blank.id}
                data-match-drop-slot={blank.id}
                onDragOver={(e) => {
                  if (disabled) return;
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  if (dragOverBlankId !== blank.id) setDragOverBlankId(blank.id);
                }}
                onDragLeave={() => {
                  if (dragOverBlankId === blank.id) setDragOverBlankId(null);
                }}
                onDrop={(e) => {
                  if (disabled) return;
                  e.preventDefault();
                  const ansId =
                    draggedAnswerId || e.dataTransfer.getData('text/plain');
                  setDragOverBlankId(null);
                  setDraggedAnswerId(null);
                  if (ansId && rightItemById.has(ansId.trim().toUpperCase())) {
                    assignAnswerToBlank(ansId, blank.id);
                  }
                }}
                onClick={() => {
                  if (disabled) return;
                  if (selectedAnswerId) {
                    assignAnswerToBlank(selectedAnswerId, blank.id);
                  }
                }}
                className={`rounded-2xl border-2 p-3 transition-all ${
                  isSubmitted
                    ? isRight
                      ? 'bg-[#ECFDF5] border-[#10B981]'
                      : 'bg-[#FFF1F2] border-[#F43F5E]'
                    : isDragOver
                      ? 'bg-[#E0F2FE] border-[#0284C7] ring-2 ring-[#38BDF8]'
                      : selectedAnswerId
                        ? 'bg-white border-[#38BDF8] hover:bg-[#F0F9FF] cursor-pointer'
                        : 'bg-white border-[#CBE0F5]'
                }`}
              >
                <div className="flex items-start gap-2 text-sm sm:text-base font-bold text-[#0F2440]">
                  <span className="font-mono text-[#0369A1] shrink-0">
                    {leftItem?.id ?? blank.label}.
                  </span>
                  <span className="flex-1">
                    <MathText text={leftItem?.text ?? blank.prefix} />
                  </span>
                </div>

                {/* Drop zone inside Question card */}
                <div className="mt-2">
                  {placedChoice ? (
                    <div
                      draggable={!disabled}
                      onDragStart={(e) => {
                        if (disabled) return;
                        setDraggedAnswerId(placedChoice.id);
                        e.dataTransfer.effectAllowed = 'move';
                        e.dataTransfer.setData('text/plain', placedChoice.id);
                      }}
                      onDragEnd={() => {
                        setDraggedAnswerId(null);
                        setDragOverBlankId(null);
                      }}
                      className={`flex items-center justify-between gap-2 rounded-xl border-2 px-3 py-1.5 text-sm font-bold ${
                        isSubmitted
                          ? isRight
                            ? 'bg-white border-[#6EE7B7] text-[#065F46]'
                            : 'bg-white border-[#FDA4AF] text-[#9F1239]'
                          : 'bg-[#E0F2FE] border-[#38BDF8] text-[#0C4A6E] cursor-grab active:cursor-grabbing'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span className="w-6 h-6 rounded-lg bg-[#0284C7] text-white font-mono text-xs flex items-center justify-center shrink-0">
                          {placedChoice.id}
                        </span>
                        <span className="leading-snug">{placedChoice.text}</span>
                      </span>
                      {!disabled && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            clearBlank(blank.id);
                          }}
                          aria-label={`Bỏ nối câu ${leftItem?.id ?? blank.label}`}
                          className="p-1 rounded-lg hover:bg-[#BAE6FD] text-[#0369A1] shrink-0 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ) : (
                    <div
                      className={`rounded-xl border-2 border-dashed px-3 py-2 text-xs font-semibold text-center transition-colors ${
                        isDragOver
                          ? 'border-[#0284C7] bg-[#BAE6FD]/40 text-[#0369A1]'
                          : selectedAnswerId
                            ? 'border-[#38BDF8] bg-[#F0F9FF] text-[#0369A1]'
                            : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#8BA5BF]'
                      }`}
                    >
                      {selectedAnswerId
                        ? `Bấm vào đây để nối đáp án ${selectedAnswerId}`
                        : 'Kéo thả đáp án vào đây'}
                    </div>
                  )}
                </div>

                {isSubmitted && (
                  <div className="mt-2 text-xs font-bold">
                    {isRight ? (
                      <span className="inline-flex items-center gap-1 text-[#047857]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Đúng ({blank.correctAnswer})</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[#BE123C]">
                        <XCircle className="w-3.5 h-3.5" />
                        <span>
                          Đáp án đúng:{' '}
                          <strong className="text-[#065F46]">
                            {blank.correctAnswer}.{' '}
                            {rightItemById.get(blank.correctAnswer.toUpperCase())?.text}
                          </strong>
                        </span>
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right: Draggable Answer Cards */}
        <div className="md:col-span-5 space-y-2.5">
          <p className="font-display font-bold text-sm text-[#047857]">
            {matching.rightTitle ?? 'Answers'}
          </p>
          {matching.rightItems.map((choice) => {
            const normId = choice.id.toUpperCase();
            const assignedTo = assignedBlankByAnswerId.get(normId);
            const isSelected = selectedAnswerId === normId;

            return (
              <div
                key={choice.id}
                draggable={!disabled}
                data-match-drag-card={choice.id}
                onDragStart={(e) => {
                  if (disabled) return;
                  setDraggedAnswerId(normId);
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', normId);
                }}
                onDragEnd={() => {
                  setDraggedAnswerId(null);
                  setDragOverBlankId(null);
                }}
                onClick={() => {
                  if (disabled) return;
                  soundFx.click();
                  setSelectedAnswerId((prev) => (prev === normId ? null : normId));
                }}
                className={`rounded-2xl border-2 p-3 flex items-center gap-2.5 transition-all select-none ${
                  disabled
                    ? 'bg-white/70 border-[#E2E8F0] text-[#475569] cursor-default'
                    : isSelected
                      ? 'bg-[#DCFCE7] border-[#059669] ring-2 ring-[#34D399] text-[#064E3B] cursor-pointer shadow-[0_3px_0_#10B981]'
                      : assignedTo
                        ? 'bg-[#F1F5F9] border-dashed border-[#CBD5E1] text-[#64748B] hover:border-[#38BDF8] cursor-grab'
                        : 'bg-white border-[#86EFAC] hover:border-[#10B981] hover:bg-[#ECFDF5] text-[#0F2440] cursor-grab active:cursor-grabbing shadow-[0_2px_0_#BBF7D0]'
                }`}
              >
                {!disabled && (
                  <GripVertical className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
                )}
                <span
                  className={`w-7 h-7 rounded-lg font-mono font-bold text-sm flex items-center justify-center shrink-0 ${
                    isSelected
                      ? 'bg-[#059669] text-white'
                      : assignedTo
                        ? 'bg-[#CBD5E1] text-[#475569]'
                        : 'bg-[#D1FAE5] text-[#047857] border border-[#6EE7B7]'
                  }`}
                >
                  {choice.id}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold leading-snug">
                    <MathText text={choice.text} />
                  </p>
                  {assignedTo && !disabled && (
                    <p className="text-[11px] font-semibold text-[#0369A1] mt-0.5">
                      Đã nối → Câu {assignedTo.label.replace(/[.\s–—-]+$/g, '')}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 4. CLICKABLE MISTAKE SELECT + CORRECTION INPUT (Part 20)
// ============================================================================
interface MistakeSelectInputProps {
  blankId: string;
  label?: string;
  words: string[];
  allowDeleteWord?: boolean;
  correctionPlaceholder?: string;
  value: string;
  disabled: boolean;
  isSubmitted: boolean;
  isRight: boolean;
  correctAnswer: string;
  onChange: (nextVal: string) => void;
}

function cleanWordToken(rawWord: string): string {
  return rawWord.replace(/[.,?!;:]+$/g, '');
}

export function MistakeSelectInput({
  blankId,
  label,
  words,
  correctionPlaceholder,
  value,
  disabled,
  isSubmitted,
  isRight,
  correctAnswer,
  onChange,
}: MistakeSelectInputProps) {
  const parsedValue = useMemo(() => {
    if (!value.trim()) return { selectedWord: '', correction: '' };
    const idx = value.indexOf('->');
    if (idx === -1) return { selectedWord: value.trim(), correction: '' };
    return {
      selectedWord: value.slice(0, idx).trim(),
      correction: value.slice(idx + 2).replace(/^ /, ''),
    };
  }, [value]);

  const [selectedWordIdx, setSelectedWordIdx] = useState<number>(() => {
    if (!parsedValue.selectedWord) return -1;
    return words.findIndex(
      (w) => cleanWordToken(w).toLowerCase() === parsedValue.selectedWord.toLowerCase()
    );
  });

  useEffect(() => {
    if (!parsedValue.selectedWord) {
      setSelectedWordIdx(-1);
    } else if (
      selectedWordIdx < 0 ||
      selectedWordIdx >= words.length ||
      cleanWordToken(words[selectedWordIdx]).toLowerCase() !==
        parsedValue.selectedWord.toLowerCase()
    ) {
      const found = words.findIndex(
        (w) => cleanWordToken(w).toLowerCase() === parsedValue.selectedWord.toLowerCase()
      );
      setSelectedWordIdx(found);
    }
  }, [parsedValue.selectedWord, selectedWordIdx, words]);

  const handleSelectWord = (idx: number) => {
    if (disabled) return;
    soundFx.click();
    setSelectedWordIdx(idx);
    const chosen = cleanWordToken(words[idx]);
    onChange(`${chosen} -> ${parsedValue.correction}`);
  };

  const handleCorrectionChange = (nextCorrection: string) => {
    if (disabled || !parsedValue.selectedWord) return;
    onChange(`${parsedValue.selectedWord} -> ${nextCorrection}`);
  };

  return (
    <div className="space-y-2.5" data-mistake-blank={blankId}>
      {/* Clickable sentence words */}
      <div className="flex flex-wrap items-center gap-1.5">
        {label && (
          <span className="font-mono font-bold text-sm sm:text-base text-[#0369A1] mr-1">
            {label}
          </span>
        )}
        {words.map((word, idx) => {
          const isChosen = selectedWordIdx === idx;
          return (
            <button
              key={`${word}-${idx}`}
              type="button"
              disabled={disabled}
              data-mistake-word={`${blankId}-${idx}`}
              aria-pressed={isChosen}
              onClick={() => handleSelectWord(idx)}
              className={`px-2 py-1 rounded-lg border-2 text-sm sm:text-base font-bold transition-all cursor-pointer disabled:cursor-default ${
                isChosen
                  ? 'bg-[#FFF1F2] border-[#F43F5E] text-[#BE123C] underline decoration-2 decoration-[#E11D48] underline-offset-4 shadow-xs'
                  : 'bg-white border-transparent hover:border-[#93C5FD] hover:bg-[#EFF6FF] text-[#0F2440]'
              }`}
            >
              {word}
            </button>
          );
        })}
      </div>

      {/* Selected mistake + full corrected sentence input */}
      <div className="space-y-2 pl-0 sm:pl-6">
        {!parsedValue.selectedWord ? (
          <p className="text-xs text-[#64748B]">
            Chọn 1 từ sai ở trên để mở ô viết lại câu đúng.
          </p>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <span className="text-xs sm:text-sm font-semibold text-[#475569] shrink-0">
              Từ sai:{' '}
              <strong className="px-2 py-0.5 rounded-md bg-[#FFF1F2] text-[#BE123C] border border-[#FDA4AF] underline">
                {parsedValue.selectedWord}
              </strong>
              <span className="ml-2 text-[#475569]">→ Câu đúng:</span>
            </span>
            <input
              type="text"
              disabled={disabled}
              value={parsedValue.correction}
              data-blank-id={blankId}
              data-mistake-correction={blankId}
              aria-label={`Viết lại nguyên câu đúng cho câu ${label ?? blankId}`}
              placeholder={correctionPlaceholder ?? 'Viết lại nguyên câu đúng...'}
              onChange={(e) => handleCorrectionChange(e.target.value)}
              className={`w-full sm:flex-1 sm:min-w-[260px] rounded-xl border-2 px-3.5 py-2 text-sm sm:text-base font-bold transition-colors focus:outline-none ${
                isSubmitted
                  ? isRight
                    ? 'bg-white border-[#10B981] text-[#065F46]'
                    : 'bg-white border-[#F43F5E] text-[#9F1239]'
                  : 'bg-white border-[#93C5FD] text-[#0F2440] placeholder:text-[#8BA5BF] placeholder:font-normal focus:border-[#0284C7] focus:ring-2 focus:ring-[#BAE6FD]'
              }`}
            />
          </div>
        )}

        {isSubmitted && (
          <div className="text-xs sm:text-sm font-bold">
            {isRight ? (
              <span className="inline-flex items-center gap-1 text-[#047857]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Chính xác!</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[#BE123C]">
                <XCircle className="w-4 h-4 shrink-0" />
                <span>
                  Đáp án:{' '}
                  <strong className="text-[#065F46]">{correctAnswer}</strong>
                </span>
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 5. PICTURE DRAG-AND-DROP NUMBERING BOARD (Part 22)
// ============================================================================
interface PictureDragDropBoardProps {
  chips: PictureDragChipSpec[];
  blanks: BlankFieldSpec[];
  blankAnswers: Record<string, string>;
  blankResults?: Record<string, boolean>;
  disabled: boolean;
  isSubmitted: boolean;
  referenceGridImageUrl?: string;
  referenceGridCaption?: string;
  onBatchChange: (updates: Record<string, string>) => void;
}

export function PictureDragDropBoard({
  chips,
  blanks,
  blankAnswers,
  blankResults,
  disabled,
  isSubmitted,
  referenceGridImageUrl,
  referenceGridCaption,
  onBatchChange,
}: PictureDragDropBoardProps) {
  const [selectedChipId, setSelectedChipId] = useState<string | null>(null);
  const [draggedChipId, setDraggedChipId] = useState<string | null>(null);
  const [dragOverBlankId, setDragOverBlankId] = useState<string | null>(null);

  const chipById = useMemo(() => {
    const map = new Map<string, PictureDragChipSpec>();
    for (const c of chips) map.set(c.id, c);
    return map;
  }, [chips]);

  const placedChipIds = useMemo(() => {
    const set = new Set<string>();
    for (const b of blanks) {
      const val = (blankAnswers[b.id] ?? '').trim();
      if (val) set.add(val);
    }
    return set;
  }, [blankAnswers, blanks]);

  const assignChipToPicture = (chipId: string, targetBlankId: string) => {
    if (disabled) return;
    const updates: Record<string, string> = {};
    // Move chip cleanly if it was already placed on another picture
    for (const b of blanks) {
      if (b.id !== targetBlankId && (blankAnswers[b.id] ?? '').trim() === chipId) {
        updates[b.id] = '';
      }
    }
    updates[targetBlankId] = chipId;
    soundFx.click();
    onBatchChange(updates);
    setSelectedChipId(null);
  };

  const clearPictureSlot = (blankId: string) => {
    if (disabled) return;
    soundFx.click();
    onBatchChange({ [blankId]: '' });
  };

  const filledCount = blanks.filter((b) => (blankAnswers[b.id] ?? '').trim().length > 0).length;
  const isNumericChipSet = chips.length > 0 && chips.every((c) => /^\d+$/.test(c.id));

  return (
    <div className="space-y-4" data-testid="picture-drag-drop-board">
      {/* Sticky Draggable Chip Tray on Desktop/Tablet */}
      <div className="sm:sticky sm:top-[72px] sm:z-20 rounded-2xl border-2 border-[#CBE0F5] bg-[#F8FBFF]/95 backdrop-blur-xs p-3 space-y-2 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs sm:text-sm font-bold text-[#0369A1]">
              {isNumericChipSet
                ? `Thẻ từ vựng (1–${chips.length}): kéo hoặc bấm chọn rồi gắn vào tranh`
                : 'Thẻ đáp án: kéo hoặc bấm chọn rồi gắn vào đúng hình'}
            </p>
            <span className="text-xs font-mono font-bold text-[#4B6B8A] tabular-nums">
              · Đã gắn {filledCount}/{blanks.length}
            </span>
          </div>
          {referenceGridImageUrl && (
            <ZoomableImage
              src={referenceGridImageUrl}
              alt={referenceGridCaption || 'Bảng 16 hình gốc đề cương'}
              caption={referenceGridCaption}
              triggerLabel="Xem bảng gốc"
            />
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {chips.map((chip) => {
            const isPlaced = placedChipIds.has(chip.id);
            const isSelected = selectedChipId === chip.id;

            return (
              <button
                key={chip.id}
                type="button"
                disabled={disabled}
                draggable={!disabled}
                data-picture-chip={chip.id}
                onDragStart={(e) => {
                  if (disabled) return;
                  setDraggedChipId(chip.id);
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', chip.id);
                }}
                onDragEnd={() => {
                  setDraggedChipId(null);
                  setDragOverBlankId(null);
                }}
                onClick={() => {
                  if (disabled) return;
                  soundFx.click();
                  setSelectedChipId((prev) => (prev === chip.id ? null : chip.id));
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border-2 text-xs sm:text-sm font-bold transition-all select-none ${
                  disabled
                    ? 'bg-white border-[#E2E8F0] text-[#64748B] cursor-default'
                    : isSelected
                      ? 'bg-[#0284C7] border-[#0369A1] text-white ring-2 ring-[#38BDF8] cursor-pointer shadow-[0_2px_0_#075985]'
                      : isPlaced
                        ? 'bg-[#E2E8F0]/80 border-dashed border-[#CBD5E1] text-[#64748B] hover:border-[#38BDF8] cursor-grab'
                        : 'bg-white border-[#7DD3FC] text-[#0C4A6E] hover:bg-[#E0F2FE] cursor-grab active:cursor-grabbing shadow-[0_2px_0_#BAE6FD]'
                }`}
              >
                {!disabled && (
                  <GripVertical className="w-3 h-3 opacity-60 shrink-0" aria-hidden="true" />
                )}
                <span>{chip.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4x4 Picture Drop Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" data-testid="blanks-list">
        {blanks.map((blank) => {
          const placedId = (blankAnswers[blank.id] ?? '').trim();
          const placedChip = placedId ? chipById.get(placedId) : undefined;
          const isRight = Boolean(blankResults?.[blank.id]);
          const isDragOver = dragOverBlankId === blank.id;

          return (
            <div
              key={blank.id}
              data-blank-id={blank.id}
              data-picture-drop-slot={blank.id}
              onDragOver={(e) => {
                if (disabled) return;
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                if (dragOverBlankId !== blank.id) setDragOverBlankId(blank.id);
              }}
              onDragLeave={() => {
                if (dragOverBlankId === blank.id) setDragOverBlankId(null);
              }}
              onDrop={(e) => {
                if (disabled) return;
                e.preventDefault();
                const chipId = draggedChipId || e.dataTransfer.getData('text/plain');
                setDragOverBlankId(null);
                setDraggedChipId(null);
                if (chipId && chipById.has(chipId.trim())) {
                  assignChipToPicture(chipId.trim(), blank.id);
                }
              }}
              className={`rounded-2xl border-2 p-2.5 flex flex-col items-center gap-2 transition-all ${
                isSubmitted
                  ? isRight
                    ? 'bg-[#ECFDF5] border-[#10B981]'
                    : 'bg-[#FFF1F2] border-[#F43F5E]'
                  : isDragOver
                    ? 'bg-[#E0F2FE] border-[#0284C7] ring-2 ring-[#38BDF8]'
                    : selectedChipId
                      ? 'bg-[#F0F9FF] border-[#38BDF8]'
                      : 'bg-[#F8FBFF] border-[#CBE0F5]'
              }`}
            >
              {blank.imageUrl && (
                <ZoomableImage
                  src={blank.imageUrl}
                  alt={blank.imageAlt || `Hình ${blank.label ?? blank.id}`}
                  compact
                  imgClassName={
                    blanks.length <= 4
                      ? 'h-28 w-full max-w-[180px] object-contain sm:h-32'
                      : 'h-24 w-24 sm:h-28 sm:w-28'
                  }
                />
              )}

              {/* Drop / Tap Target Bar */}
              <div
                onClick={() => {
                  if (disabled) return;
                  if (selectedChipId) {
                    assignChipToPicture(selectedChipId, blank.id);
                  }
                }}
                className={`w-full min-h-[38px] rounded-xl border-2 px-2 py-1 flex items-center justify-center gap-1 text-xs font-bold transition-colors ${
                  placedChip
                    ? isSubmitted
                      ? isRight
                        ? 'bg-white border-[#10B981] text-[#065F46]'
                        : 'bg-white border-[#F43F5E] text-[#9F1239]'
                      : 'bg-[#E0F2FE] border-[#38BDF8] text-[#0C4A6E]'
                    : selectedChipId
                      ? 'bg-white border-dashed border-[#0284C7] text-[#0369A1] cursor-pointer hover:bg-[#E0F2FE]'
                      : 'bg-white border-dashed border-[#BBD9F5] text-[#8BA5BF]'
                }`}
              >
                {placedChip ? (
                  <>
                    <span className="truncate flex-1 text-center">{placedChip.label}</span>
                    {!disabled && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          clearPictureSlot(blank.id);
                        }}
                        aria-label={`Bỏ thẻ khỏi ô ${blank.label ?? blank.id}`}
                        className="p-0.5 rounded hover:bg-[#BAE6FD] text-[#0369A1] shrink-0 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </>
                ) : (
                  <span className="text-center leading-tight">
                    {selectedChipId
                      ? isNumericChipSet
                        ? `Gắn #${selectedChipId}`
                        : `Gắn: ${chipById.get(selectedChipId)?.label ?? selectedChipId}`
                      : isNumericChipSet
                        ? 'Kéo thẻ số vào'
                        : 'Kéo thẻ vào đây'}
                  </span>
                )}
              </div>

              {isSubmitted && (
                <div className="text-[11px] font-bold text-center">
                  {isRight ? (
                    <span className="inline-flex items-center gap-1 text-[#047857]">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Đúng</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[#BE123C]">
                      <XCircle className="w-3.5 h-3.5 shrink-0" />
                      <span className="text-[#065F46]">
                        {chipById.get(blank.correctAnswer)?.label ?? blank.correctAnswer}
                      </span>
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 6. INLINE SOURCE SENTENCES BLOCK (Part 15, 16 — Matches Source Worksheet)
// ============================================================================
interface InlineSentencesBlockProps {
  sentences: InlineSentenceSpec[];
  blanks: BlankFieldSpec[];
  blankAnswers: Record<string, string>;
  blankResults?: Record<string, boolean>;
  disabled: boolean;
  isSubmitted: boolean;
  onChange: (blankId: string, val: string) => void;
}

export function InlineSentencesBlock({
  sentences,
  blanks,
  blankAnswers,
  blankResults,
  disabled,
  isSubmitted,
  onChange,
}: InlineSentencesBlockProps) {
  const blankById = useMemo(() => {
    const map = new Map<string, BlankFieldSpec>();
    for (const b of blanks) map.set(b.id, b);
    return map;
  }, [blanks]);

  return (
    <div
      className="rounded-2xl border-2 border-[#CBE0F5] bg-[#F8FBFF] p-4 sm:p-5 space-y-3"
      data-testid="inline-sentences-block"
    >
      {sentences.map((sentence) => {
        const sentenceBlankIds = sentence.segments
          .filter((seg): seg is { blankId: string } => 'blankId' in seg)
          .map((seg) => seg.blankId);
        const allSentenceRight =
          isSubmitted &&
          sentenceBlankIds.every((id) => Boolean(blankResults?.[id]));
        const anySentenceWrong =
          isSubmitted &&
          sentenceBlankIds.some((id) => !blankResults?.[id]);

        return (
          <div
            key={sentence.id}
            className={`rounded-xl border-2 px-3.5 py-2.5 leading-loose transition-colors ${
              allSentenceRight
                ? 'bg-[#ECFDF5] border-[#6EE7B7]'
                : anySentenceWrong
                  ? 'bg-[#FFF1F2] border-[#FDA4AF]'
                  : 'bg-white border-[#D4E6F8]'
            }`}
          >
            <div className="flex items-baseline gap-2 flex-wrap text-sm sm:text-base font-semibold text-[#0F2440]">
              <span className="font-mono font-bold text-[#0369A1] shrink-0">
                {sentence.label}
              </span>
              <span className="flex-1 leading-[2.2]">
                {sentence.segments.map((seg, idx) => {
                  if ('text' in seg) {
                    return <span key={idx}>{seg.text}</span>;
                  }
                  const blank = blankById.get(seg.blankId);
                  if (!blank) return null;
                  const val = blankAnswers[blank.id] ?? '';
                  const isRight = Boolean(blankResults?.[blank.id]);
                  const widthClass = blank.compactInput
                    ? 'w-20 sm:w-24'
                    : 'w-32 sm:w-40';

                  return (
                    <span
                      key={blank.id}
                      className="inline-flex items-baseline gap-1 mx-1 align-baseline"
                    >
                      <input
                        type="text"
                        disabled={disabled}
                        value={val}
                        data-blank-id={blank.id}
                        aria-label={`Ô điền ${blank.label ?? blank.id}`}
                        placeholder={blank.placeholder ?? '..........'}
                        onChange={(e) => onChange(blank.id, e.target.value)}
                        className={`${widthClass} rounded-lg border-2 border-b-[3px] px-2 py-0.5 text-center text-sm sm:text-base font-bold transition-colors focus:outline-none ${
                          isSubmitted
                            ? isRight
                              ? 'bg-[#ECFDF5] border-[#10B981] text-[#065F46]'
                              : 'bg-[#FFF1F2] border-[#F43F5E] text-[#9F1239]'
                            : 'bg-[#F8FBFF] border-[#93C5FD] text-[#0F2440] placeholder:text-[#94A3B8] placeholder:font-normal focus:bg-white focus:border-[#0284C7] focus:ring-2 focus:ring-[#BAE6FD]'
                        }`}
                      />
                      {isSubmitted && !isRight && (
                        <span className="text-xs font-mono font-bold text-[#047857] bg-[#DCFCE7] border border-[#86EFAC] rounded-md px-1.5 py-0.5">
                          {blank.correctAnswer}
                        </span>
                      )}
                    </span>
                  );
                })}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
