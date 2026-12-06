export type SubjectId =
  | 'toan'
  | 'tieng-viet'
  | 'khoa-hoc'
  | 'lich-su-dia-ly'
  | 'cong-nghe';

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
  label: string; // 'a', 'b', 'c', 'd'
  text: string;
  isTrue: boolean;
  explanation: string;
}

export interface BlankFieldSpec {
  id: string;
  /** Optional short item label such as "a)" or "b)" */
  label?: string;
  /** Prompt expression/text displayed immediately before the input box */
  prefix: string;
  /** Optional unit or suffix displayed immediately after the input box */
  suffix?: string;
  /** Canonical answer shown in feedback and summary table */
  correctAnswer: string;
  /** Additional accepted text variants (e.g. Khoa học short terms) */
  acceptedAnswers?: string[];
  answerMode: 'number' | 'text';
  placeholder?: string;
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

export interface Question {
  id: string;
  subjectId: SubjectId;
  examSetId: string;
  topicId: string;
  lessonId: string;
  kind: QuestionKind;
  prompt: string;
  passage?: string;
  diagramType?: DiagramType;
  diagramCaption?: string;
  diagramData?: Record<string, string | number>;
  /** Multiple choice options (with stable IDs for derangement shuffling) */
  options?: QuizOption[];
  correctOptionId?: string;
  /** True/False sub-statements (e.g. Khoa học Câu 5 a, b, c, d) */
  statements?: TrueFalseStatement[];
  /** Fill-in-the-blank fields for short-answer essay questions */
  blanks?: BlankFieldSpec[];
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

export interface EssayGuideResponse {
  step1Analysis: string;
  step2Method: string;
  step3FinalAnswer: string;
  encouragement: string;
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
