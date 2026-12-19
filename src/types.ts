export type SubjectId =
  | 'toan'
  | 'tieng-viet'
  | 'khoa-hoc'
  | 'lich-su-dia-ly'
  | 'cong-nghe'
  | 'tieng-anh';

export type QuestionKind = 'mcq' | 'true-false' | 'essay';

export type DiagramType =
  | 'angles-types'
  | 'angle-measure'
  | 'parallel-perp'
  | 'rectangle-field'
  | 'rect-cutout'
  | 'tally-table'
  | 'shape-cards'
  | 'basketball-table'
  | 'sum-diff-bar'
  | 'water-cycle'
  | 'light-prism'
  | 'heat-transfer'
  | 'north-vietnam-map'
  | 'vietnam-map-2025'
  | 'south-vietnam-map-2025'
  | 'ngoc-lu-drum'
  | 'den-hung-map'
  | 'thang-long-citadel'
  | 'potting-steps';

export interface QuizOption {
  id: string;
  text: string;
}

export interface TrueFalseStatement {
  id: string;
  label: string; // 'a', 'b', 'c', 'd' or '1', '2', '3', '4'
  text: string;
  isTrue: boolean;
  explanation: string;
  /** Optional source worksheet illustration shown alongside this statement */
  imageUrl?: string;
  imageAlt?: string;
}

export interface BlankFieldSpec {
  id: string;
  /** Optional short item label such as "a)" or "1." */
  label?: string;
  /** Prompt expression/text displayed immediately before the input box */
  prefix: string;
  /** Optional unit or suffix displayed immediately after the input box */
  suffix?: string;
  /** Canonical answer shown in feedback and summary table */
  correctAnswer: string;
  /** Additional accepted text variants (e.g. Khoa học short terms or English contractions) */
  acceptedAnswers?: string[];
  answerMode: 'number' | 'text';
  placeholder?: string;
  /** Optional source worksheet illustration for this sub-item */
  imageUrl?: string;
  imageAlt?: string;
  /** Optional source answer illustration revealed only after submission (e.g. Part 5 clock solutions) */
  answerImageUrl?: string;
  /** Interactive analog clock hand drawing mode (e.g. Part 5: Read and draw the time) */
  clockDraw?: boolean;
  /** Wider input box for full-sentence translations, word reordering, or error correction */
  wideInput?: boolean;
  /** Compact narrow input box for short 1-word blanks (e.g. Part 23 was/were) */
  compactInput?: boolean;
  /** Keeps image + prefix + input + suffix on one unbroken horizontal line (e.g. Part 23) */
  noWrapRow?: boolean;
  /** Click-or-drag word/punctuation tokens for sentence reordering (Part 2, 13, 14) */
  wordOrderTokens?: string[];
  /** Exact inline missing-letter template where each "_" renders 1 letter box (Part 6, 8) */
  letterTemplate?: string;
  /** Clickable sentence words for selecting the mistake and typing the correction (Part 20) */
  mistakeSelect?: {
    words: string[];
    allowDeleteWord?: boolean;
    correctionPlaceholder?: string;
  };
}

export type InlineSentenceSegment =
  | { text: string }
  | { blankId: string };

export interface InlineSentenceSpec {
  id: string;
  label: string;
  segments: InlineSentenceSegment[];
}

export interface EssaySubQuestionSpec {
  id: string;
  label: string;
  prompt: string;
  modelAnswer: string;
  placeholder?: string;
}

export interface PictureDragChipSpec {
  id: string;
  label: string;
}

export interface OrderItemSpec {
  id: string;
  text: string;
}

export interface OrderingSpec {
  /** Instruction heading for the ordering part */
  label: string;
  /** Short direction cue such as "Từ bé đến lớn" */
  directionHint: string;
  /** Initial order presented to the student */
  items: OrderItemSpec[];
  /** Target ordered list of item IDs */
  correctOrder: string[];
}

export interface MatchingSpec {
  leftTitle?: string;
  rightTitle?: string;
  /** Enables direct drag-and-drop (plus click-to-assign) matching board (e.g. Part 12) */
  dragAndDrop?: boolean;
  leftItems: Array<{ id: string; text: string }>;
  rightItems: Array<{ id: string; text: string; isBlank?: boolean }>;
  /**
   * Optional map from blankId (e.g. 'm1'..'m4') to the expected resolved Cột B text
   * when some Cột B rows are student-fillable (allows swapping blank rows while
   * checking that each step connects to the exact right content).
   */
  expectedStepTextByBlankId?: Record<string, string>;
}

export interface Question {
  id: string;
  subjectId: SubjectId;
  examSetId: string;
  topicId: string;
  lessonId: string;
  kind: QuestionKind;
  /** Optional explicit exam-matrix section override (e.g. matching / fill-in-blank items inside Phần I. Trắc nghiệm) */
  matrixSection?: 'mcq' | 'essay';
  prompt: string;
  passage?: string;
  /** Optional source worksheet image shown directly under the prompt (with zoom modal) */
  imageUrl?: string;
  imageCaption?: string;
  /** Optional real Listening audio track URL (e.g. /assets/aistudio/De_01_....wav) */
  audioUrl?: string;
  /** Short title displayed on the Listening audio bar */
  audioTitle?: string;
  /** Timestamp (in seconds) where Listening Task 2 begins in the audio file */
  audioTask2StartSeconds?: number;
  /** Full English tapescript revealed after the student answers */
  audioTranscript?: string;
  /** Optional section tag for English mock exams ('listening' | 'reading' | 'writing') */
  englishPart?: 'listening' | 'reading' | 'writing';
  diagramType?: DiagramType;
  diagramCaption?: string;
  diagramData?: Record<string, string | number>;
  /** Multiple choice options (with stable IDs for derangement shuffling) */
  options?: QuizOption[];
  correctOptionId?: string;
  /** True/False sub-statements (e.g. Khoa học Câu 5 or English True/False, Tick/Cross) */
  statements?: TrueFalseStatement[];
  /** Optional custom button labels for True/False questions (e.g. True/False or ✓/×) */
  trueFalseLabels?: {
    trueLabel: string;
    falseLabel: string;
    trueShort: string;
    falseShort: string;
  };
  /** Two-column matching reference table (e.g. Cột A – Cột B) */
  matching?: MatchingSpec;
  /** Optional word bank shown above fill-in-the-blank paragraphs */
  wordBank?: string[];
  /** When true, wordBank items can be reused across multiple blanks without dimming */
  wordBankReusable?: boolean;
  /** Optional paragraph containing numbered blanks (1), (2), (3), (4) */
  fillParagraph?: string;
  /** Source-layout inline numbered sentences with embedded blanks (e.g. Part 15, 16) */
  inlineSentences?: InlineSentenceSpec[];
  /** Individual sub-questions each rendered with its own answer textarea directly below (e.g. Part 11) */
  essaySubQuestions?: EssaySubQuestionSpec[];
  /** Draggable numbered chips to place onto picture cards (e.g. Part 22) */
  pictureDragChips?: PictureDragChipSpec[];
  /** Fill-in-the-blank fields for short-answer / matching / cloze questions */
  blanks?: BlankFieldSpec[];
  /** Optional grid column layout for image-card blank sets (1, 2, 3, or 4 columns) */
  blanksGridCols?: 1 | 2 | 3 | 4;
  /** Drag-and-drop ordering activity for ordering essay questions */
  ordering?: OrderingSpec;
  /** Model solution or explanation */
  explanation: string;
  /** Optional fallback structured 3-step hints for offline/reference */
  essayGuideReference?: {
    step1Analysis: string;
    step2Method: string;
    step3FinalAnswer: string;
  };
  points: number;
  difficulty: 'co-ban' | 'van-dung' | 'nang-cao';
}

export interface ExamSet {
  id: string;
  subjectId: SubjectId;
  title: string;
  subtitle: string;
  durationMinutes: number;
  level: string;
  /** Optional grouping tag: 'de-cuong-goc' (official outline), 'khao-bai-de-cuong' (outline recall quiz), or 'de-cuong-chinh-thuc' (mock exams based on official outline) */
  category?: 'de-cuong-goc' | 'khao-bai-de-cuong' | 'de-cuong-chinh-thuc';
  categoryLabel?: string;
  createdAt?: string;
}

export interface TopicItem {
  id: string;
  subjectId: SubjectId;
  title: string;
  description: string;
}

export interface TextbookLesson {
  id: string;
  subjectId: SubjectId;
  chapter: string;
  lessonCode: string;
  title: string;
}

export interface SubjectMeta {
  id: SubjectId;
  name: string;
  shortName: string;
  tagline: string;
  accentHex: string;
  darkAccentHex: string;
  softBgHex: string;
  borderHex: string;
}

export interface QuestionBankData {
  seedVersion?: number;
  subjects: SubjectMeta[];
  examSets: ExamSet[];
  topics: TopicItem[];
  lessons: TextbookLesson[];
  questions: Question[];
}

export interface AttemptAnswer {
  questionId: string;
  kind: QuestionKind;
  selectedOptionId?: string;
  /** The exact order of option IDs shown to the student in this attempt */
  shownOptionOrder?: string[];
  /** Student selections for True/False sub-statements: statementId -> boolean */
  trueFalseChoices?: Record<string, boolean>;
  trueFalseSubmitted?: boolean;
  essayText?: string;
  essaySubmitted?: boolean;
  /** Student inputs for structured fill-in-the-blank essay questions */
  blankAnswers?: Record<string, string>;
  /** Student-arranged item IDs for drag-and-drop ordering essay questions */
  orderingIds?: string[];
  /** Whether the student submitted an interactive fill-in-blank / ordering essay */
  interactiveSubmitted?: boolean;
  isCorrect: boolean | null; // null for essay self-checked pending or submitted
  essaySelfScore?: 'dat' | 'can-co-gang';
}

export interface SummaryRow {
  questionNumber: number;
  question: Question;
  answer: AttemptAnswer | undefined;
  status: 'wrong' | 'unanswered' | 'essay' | 'correct';
  selectedLabel?: string;
  selectedText?: string;
  correctLabel?: string;
  correctText?: string;
  earnedMatrixPoints: number;
  maxMatrixPoints: number;
}
