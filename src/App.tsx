import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronRight,
  ClipboardCheck,
  Headphones,
  Layers,
  Menu,
  Play,
  Search,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { QuizArena } from './components/QuizArena';
import {
  PipiMascot,
  SkyLabIslandHero,
  SubjectEmblem3D,
} from './components/SkyLabArt';
import { SkyLabCanvas } from './components/SkyLabCanvas';
import { SummaryView } from './components/SummaryView';
import { SEED_QUESTION_BANK } from './data/seedQuestionBank';
import type {
  AttemptAnswer,
  Question,
  QuestionBankData,
  QuizOption,
  SubjectId,
} from './types';
import {
  buildSessionOptionOrders,
  computeMatrixStructure,
  computeSessionStats,
  formatMatrixPoints,
  getSkyLabRank,
} from './utils/quizEngine';
import { soundFx } from './utils/soundFx';

type AppView = 'home' | 'quiz' | 'summary' | 'admin';
type DirectoryMode = 'sets' | 'topics' | 'lessons';

interface ActiveSession {
  id: string;
  title: string;
  subtitle: string;
  subjectId: SubjectId;
  questions: Question[];
  shownOptionsMap: Record<string, QuizOption[]>;
  previousOptionOrderMap: Record<string, string[]>;
  answers: Record<string, AttemptAnswer>;
  attemptNumber: number;
}

const STARS_STORAGE_KEY = 'skylab_grade4_total_stars';

export default function App() {
  const [bank, setBank] = useState<QuestionBankData>(SEED_QUESTION_BANK);
  const [view, setView] = useState<AppView>('home');
  const [directoryMode, setDirectoryMode] = useState<DirectoryMode>('sets');
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>('toan');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [muted, setMuted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [totalStars, setTotalStars] = useState<number>(() => {
    if (typeof window === 'undefined') return 0;
    const saved = Number(localStorage.getItem(STARS_STORAGE_KEY) || '0');
    return Number.isFinite(saved) ? saved : 0;
  });

  // Purge any legacy token previously saved in sessionStorage
  useEffect(() => {
    try {
      sessionStorage.removeItem('skylab_owner_token');
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  // Sync live question bank from server API
  useEffect(() => {
    fetch('/api/bank')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: QuestionBankData | null) => {
        if (data && Array.isArray(data.questions) && Array.isArray(data.subjects)) {
          setBank(data);
        }
      })
      .catch(() => {
        // Fallback smoothly to local seed bank if offline
      });
  }, []);

  // Mirror view state to document.body.dataset.state for predictable state inspection
  useEffect(() => {
    document.body.dataset.state = view;
  }, [view]);

  // Reset search query when switching subjects
  useEffect(() => {
    setSearchQuery('');
  }, [selectedSubject]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundFx.setMuted(next);
      if (!next) soundFx.click();
      return next;
    });
  }, []);

  const startSession = useCallback(
    (params: {
      id: string;
      title: string;
      subtitle: string;
      subjectId: SubjectId;
      questions: Question[];
    }) => {
      if (params.questions.length === 0) return;
      soundFx.click();
      const shownOptionsMap = buildSessionOptionOrders(params.questions);
      const currentOrderIds: Record<string, string[]> = {};
      for (const [qId, opts] of Object.entries(shownOptionsMap)) {
        currentOrderIds[qId] = opts.map((o) => o.id);
      }

      setSession({
        id: params.id,
        title: params.title,
        subtitle: params.subtitle,
        subjectId: params.subjectId,
        questions: params.questions,
        shownOptionsMap,
        previousOptionOrderMap: currentOrderIds,
        answers: {},
        attemptNumber: 1,
      });
      setView('quiz');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  // Support ?autostart=1 to jump directly into Toán Đề 1 for rapid testing
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' && !session) {
      const firstSet = bank.examSets[0];
      if (firstSet) {
        const qs = bank.questions.filter((q) => q.examSetId === firstSet.id);
        if (qs.length > 0) {
          startSession({
            id: firstSet.id,
            title: firstSet.title,
            subtitle: firstSet.subtitle,
            subjectId: firstSet.subjectId,
            questions: qs,
          });
        }
      }
    }
  }, [bank.examSets, bank.questions, session, startSession]);

  const handleAnswerChange = useCallback((questionId: string, answer: AttemptAnswer) => {
    setSession((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        answers: {
          ...prev.answers,
          [questionId]: answer,
        },
      };
    });
  }, []);

  const handleFinishSession = useCallback(() => {
    if (!session) return;
    const stats = computeSessionStats(session.questions, session.answers);
    if (stats.starsEarned > 0) {
      setTotalStars((prev) => {
        const updated = prev + stats.starsEarned;
        try {
          localStorage.setItem(STARS_STORAGE_KEY, String(updated));
        } catch {
          // Ignore storage quota errors
        }
        return updated;
      });
    }
    setView('summary');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [session]);

  /**
   * "Luyện lại từ đầu" — GUARANTEES every multiple choice question shuffles into
   * a DIFFERENT option order than the previous attempt, while keeping A/B/C/D
   * keybinds and grading strictly aligned to the new positions.
   */
  const handleRetryShuffled = useCallback(() => {
    setSession((prev) => {
      if (!prev) return prev;
      const nextShownMap = buildSessionOptionOrders(
        prev.questions,
        prev.previousOptionOrderMap
      );
      const nextOrderIds: Record<string, string[]> = {};
      for (const [qId, opts] of Object.entries(nextShownMap)) {
        nextOrderIds[qId] = opts.map((o) => o.id);
      }
      return {
        ...prev,
        shownOptionsMap: nextShownMap,
        previousOptionOrderMap: nextOrderIds,
        answers: {},
        attemptNumber: prev.attemptNumber + 1,
      };
    });
    setView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateDirectory = (mode: DirectoryMode) => {
    soundFx.click();
    setDirectoryMode(mode);
    setView('home');
    setMobileMenuOpen(false);
    setTimeout(() => {
      const el = document.getElementById('learning-directory');
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const activeSubjectMeta = useMemo(
    () => bank.subjects.find((s) => s.id === selectedSubject) ?? bank.subjects[0],
    [bank.subjects, selectedSubject]
  );

  const subjectExamSets = useMemo(
    () => bank.examSets.filter((s) => s.subjectId === selectedSubject),
    [bank.examSets, selectedSubject]
  );

  const filteredExamSets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return subjectExamSets.filter((set, idx) => {
      if (!q) return true;
      const numLabel = `đề số ${String(idx + 1).padStart(2, '0')} đề ${idx + 1}`;
      return (
        set.title.toLowerCase().includes(q) ||
        (set.level ?? '').toLowerCase().includes(q) ||
        (set.categoryLabel ?? '').toLowerCase().includes(q) ||
        (set.subtitle ?? '').toLowerCase().includes(q) ||
        numLabel.includes(q)
      );
    });
  }, [searchQuery, subjectExamSets]);

  const allOfficialSourceOutlineSets = useMemo(
    () => subjectExamSets.filter((s) => s.category === 'de-cuong-goc'),
    [subjectExamSets]
  );

  const allKhaoBaiSets = useMemo(
    () => subjectExamSets.filter((s) => s.category === 'khao-bai-de-cuong'),
    [subjectExamSets]
  );

  const allOfficialOutlineSets = useMemo(
    () => subjectExamSets.filter((s) => s.category === 'de-cuong-chinh-thuc'),
    [subjectExamSets]
  );

  const allGeneralExamSets = useMemo(
    () =>
      subjectExamSets.filter(
        (s) =>
          s.category !== 'de-cuong-goc' &&
          s.category !== 'khao-bai-de-cuong' &&
          s.category !== 'de-cuong-chinh-thuc'
      ),
    [subjectExamSets]
  );

  const officialSourceOutlineSets = useMemo(
    () => filteredExamSets.filter((s) => s.category === 'de-cuong-goc'),
    [filteredExamSets]
  );

  const khaoBaiSets = useMemo(
    () => filteredExamSets.filter((s) => s.category === 'khao-bai-de-cuong'),
    [filteredExamSets]
  );

  const officialOutlineSets = useMemo(
    () => filteredExamSets.filter((s) => s.category === 'de-cuong-chinh-thuc'),
    [filteredExamSets]
  );

  const generalExamSets = useMemo(
    () =>
      filteredExamSets.filter(
        (s) =>
          s.category !== 'de-cuong-goc' &&
          s.category !== 'khao-bai-de-cuong' &&
          s.category !== 'de-cuong-chinh-thuc'
      ),
    [filteredExamSets]
  );

  const khaoBaiSetIds = useMemo(
    () => new Set(allKhaoBaiSets.map((s) => s.id)),
    [allKhaoBaiSets]
  );

  const hasOfficialSourceOutline = allOfficialSourceOutlineSets.length > 0;

  const subjectTopics = useMemo(
    () => bank.topics.filter((t) => t.subjectId === selectedSubject),
    [bank.topics, selectedSubject]
  );

  const subjectLessons = useMemo(
    () => bank.lessons.filter((l) => l.subjectId === selectedSubject),
    [bank.lessons, selectedSubject]
  );

  const groupedLessons = useMemo(() => {
    const map = new Map<string, typeof subjectLessons>();
    for (const lesson of subjectLessons) {
      const arr = map.get(lesson.chapter) ?? [];
      arr.push(lesson);
      map.set(lesson.chapter, arr);
    }
    return Array.from(map.entries());
  }, [subjectLessons]);

  const rank = getSkyLabRank(totalStars);

  const handleQuickStart = () => {
    const targetSet =
      allOfficialSourceOutlineSets[0] ??
      allOfficialOutlineSets[0] ??
      subjectExamSets[0] ??
      bank.examSets[0];
    if (!targetSet) return;
    const qs = bank.questions.filter((q) => q.examSetId === targetSet.id);
    startSession({
      id: targetSet.id,
      title: targetSet.title,
      subtitle: targetSet.categoryLabel ?? targetSet.subtitle ?? '',
      subjectId: targetSet.subjectId,
      questions: qs.length > 0 ? qs : bank.questions.filter((q) => q.subjectId === selectedSubject),
    });
  };

  return (
    <div className="min-h-screen flex flex-col relative text-[#0F2440] overflow-x-clip">
      {/* Live HTML5 Canvas Sky Lab World */}
      <SkyLabCanvas />

      {/* 3-Zone Top Navigation Bar (Strict Single-Row Contract) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b-2 border-[#CBE0F5] shadow-[0_4px_16px_-6px_rgba(12,74,110,0.1)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Title */}
          <button
            type="button"
            onClick={() => {
              soundFx.click();
              setView('home');
              setMobileMenuOpen(false);
            }}
            className="font-display font-extrabold text-xl sm:text-2xl tracking-tight text-[#0369A1] hover:text-[#0284C7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sky Lab Lớp 4
          </button>

          {/* Zone 2: 4 Clean Single-Line Nav Links */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden md:flex items-center gap-7 text-sm font-bold text-[#2A507A]"
          >
            <button
              type="button"
              onClick={() => navigateDirectory('sets')}
              className={`hover:text-[#0284C7] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 ${
                view === 'home' && directoryMode === 'sets'
                  ? 'border-[#0284C7] text-[#0284C7]'
                  : 'border-transparent'
              }`}
            >
              Bộ đề HK1
            </button>
            <button
              type="button"
              onClick={() => navigateDirectory('topics')}
              className={`hover:text-[#0284C7] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 ${
                view === 'home' && directoryMode === 'topics'
                  ? 'border-[#0284C7] text-[#0284C7]'
                  : 'border-transparent'
              }`}
            >
              Chuyên đề
            </button>
            <button
              type="button"
              onClick={() => navigateDirectory('lessons')}
              className={`hover:text-[#0284C7] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 ${
                view === 'home' && directoryMode === 'lessons'
                  ? 'border-[#0284C7] text-[#0284C7]'
                  : 'border-transparent'
              }`}
            >
              Bài học SGK
            </button>
            <button
              type="button"
              onClick={() => {
                soundFx.click();
                setView('admin');
                setMobileMenuOpen(false);
              }}
              className={`hover:text-[#0284C7] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 ${
                view === 'admin'
                  ? 'border-[#0284C7] text-[#0284C7]'
                  : 'border-transparent'
              }`}
            >
              Quản trị
            </button>
          </nav>

          {/* Zone 3: Sound Action + Mobile Drawer Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? 'Bật âm thanh trò chơi' : 'Tắt âm thanh trò chơi'}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EEF6FF] hover:bg-[#DCEEFF] text-[#0369A1] font-bold text-xs sm:text-sm border border-[#BBD9F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span className="hidden sm:inline">{muted ? 'Đang tắt tiếng' : 'Âm thanh'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu điều hướng'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 rounded-xl bg-[#EEF6FF] text-[#0369A1] border border-[#BBD9F5] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <nav
            aria-label="Menu di động"
            className="md:hidden px-4 pb-4 pt-2 bg-white border-t border-[#E1EEF9] flex flex-col gap-1.5 text-sm font-bold text-[#2A507A]"
          >
            <button
              type="button"
              onClick={() => navigateDirectory('sets')}
              className="text-left px-3 py-2.5 rounded-xl hover:bg-[#EEF6FF]"
            >
              Mục lục Bộ đề HK1
            </button>
            <button
              type="button"
              onClick={() => navigateDirectory('topics')}
              className="text-left px-3 py-2.5 rounded-xl hover:bg-[#EEF6FF]"
            >
              Luyện theo Chuyên đề
            </button>
            <button
              type="button"
              onClick={() => navigateDirectory('lessons')}
              className="text-left px-3 py-2.5 rounded-xl hover:bg-[#EEF6FF]"
            >
              Luyện theo Bài học SGK
            </button>
            <button
              type="button"
              onClick={() => {
                soundFx.click();
                setView('admin');
                setMobileMenuOpen(false);
              }}
              className="text-left px-3 py-2.5 rounded-xl hover:bg-[#EEF6FF] text-[#0369A1]"
            >
              Khu vực Quản trị (Chủ sở hữu)
            </button>
          </nav>
        )}
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 relative z-10">
        {view === 'home' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-6">
            {/* COMPACT SCIENTIFIC HERO BANNER (Leaves Curriculum Explorer immediately visible above the fold) */}
            <section className="skylab-panel rounded-3xl px-5 py-5 sm:px-7 sm:py-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-7 space-y-3.5">
                  <p className="text-xs sm:text-sm font-bold text-[#0369A1]">
                    Ôn luyện cuối học kì 1 · Lớp 4
                  </p>

                  <h1 className="font-display font-extrabold text-2xl sm:text-4xl text-[#0F2440] leading-[1.15]">
                    Chạm Đỉnh Tri Thức – <span className="text-[#0284C7]">Bứt Phá Điểm 10 Lớp 4!</span>
                  </h1>

                  <p className="text-sm sm:text-base text-[#355475] leading-relaxed max-w-2xl">
                    Hệ thống ôn luyện game hóa cho {bank.subjects.length} môn Tiểu học — hiển thị công thức toán, hình vẽ minh họa có phóng to, chọn đáp án bằng bàn phím và đáp án chuẩn theo ma trận.
                  </p>

                  {/* Clean Unboxed Learning Stats Line */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-semibold text-[#2A507A] tabular-nums pt-0.5">
                    <span className="inline-flex items-center gap-1.5 text-[#B45309] font-bold">
                      <Star className="w-4 h-4 fill-[#FBBF24] text-[#D97706]" />
                      <span>{totalStars} sao tích lũy</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Danh hiệu: {rank.title}</span>
                    <span aria-hidden="true">·</span>
                    <span>{bank.examSets.length} bộ đề</span>
                    <span aria-hidden="true">·</span>
                    <span>{bank.questions.length} câu hỏi chuẩn SGK</span>
                  </div>

                  {/* Single Primary CTA + Clean Secondary Action */}
                  <div className="pt-1 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      data-start="true"
                      onClick={handleQuickStart}
                      className="skylab-btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-white font-display font-bold text-base cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-4 h-4 fill-white" />
                      <span>Bắt đầu luyện {activeSubjectMeta.shortName}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateDirectory('lessons')}
                      className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white hover:bg-[#F0F8FF] text-[#0F2440] font-bold text-sm border-2 border-[#CBE0F5] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <BookOpen className="w-4 h-4 text-[#0284C7]" />
                      <span>Xem mục lục SGK</span>
                    </button>
                  </div>
                </div>

                {/* Right Focal Visual: Compact Island + Pipi Quick Tip */}
                <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-center justify-center gap-3">
                  <SkyLabIslandHero className="max-w-[270px] sm:max-w-[240px] lg:max-w-[290px]" />
                  <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#F4FAFF] border border-[#CBE0F5] max-w-md w-full">
                    <PipiMascot mood="happy" size={48} />
                    <p className="text-xs sm:text-sm text-[#244366] leading-snug">
                      <strong className="text-[#0369A1]">Pipi mách nhỏ:</strong> Đạt điểm tuyệt đối sẽ mở màn{' '}
                      <strong className="text-[#B45309]">pháo hoa vinh danh</strong> rực rỡ!
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* SCIENTIFIC TWO-COLUMN CURRICULUM EXPLORER */}
            <section
              id="learning-directory"
              aria-labelledby="directory-heading"
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              {/* LEFT RAIL: 5 SUBJECT SELECTOR + OFFICIAL MATRIX SPECIFICATION */}
              <aside className="lg:col-span-3 lg:sticky lg:top-20 space-y-5">
                {/* 5 Subject Islands Navigation Rail */}
                <div className="skylab-panel rounded-3xl p-4">
                  <div className="px-1 pb-3 mb-3 border-b border-[#E1EEF9]">
                    <h2
                      id="subjects-heading"
                      className="font-display font-extrabold text-lg text-[#0F2440]"
                    >
                      {bank.subjects.length} Môn học Lớp 4
                    </h2>
                    <p className="text-xs text-[#5B7A99] mt-0.5">
                      Chọn môn học để xem mục lục ôn luyện
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                    {bank.subjects.map((subject) => {
                      const isActive = selectedSubject === subject.id;
                      const countSets = bank.examSets.filter((s) => s.subjectId === subject.id).length;
                      const countQs = bank.questions.filter((q) => q.subjectId === subject.id).length;

                      return (
                        <button
                          key={subject.id}
                          type="button"
                          onClick={() => {
                            soundFx.click();
                            setSelectedSubject(subject.id);
                          }}
                          aria-pressed={isActive}
                          className={`w-full text-left rounded-2xl px-3.5 py-2.5 transition-all duration-150 cursor-pointer flex items-center gap-3 border-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                            isActive
                              ? 'bg-[#EEF7FF] border-[#0284C7] shadow-[0_3px_0_#0284C7]'
                              : 'bg-white border-transparent hover:bg-[#F7FBFF] hover:border-[#CBE0F5]'
                          }`}
                        >
                          <SubjectEmblem3D subjectId={subject.id} size={40} />
                          <div className="min-w-0 flex-1">
                            <p className="font-display font-extrabold text-sm sm:text-base text-[#0F2440] leading-tight truncate">
                              {subject.name}
                            </p>
                            <p className="text-xs font-semibold text-[#5B7A99] tabular-nums mt-0.5">
                              {countSets} bộ đề · {countQs} câu
                            </p>
                          </div>
                          {isActive && (
                            <ChevronRight className="w-4 h-4 text-[#0284C7] shrink-0" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </aside>

              {/* RIGHT WORKSPACE: STRUCTURED LEARNING DIRECTORY */}
              <div className="lg:col-span-9 skylab-panel rounded-3xl p-5 sm:p-7">
                {/* Workspace Header + Segmented Mode Tabs */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 mb-5 border-b border-[#E1EEF9]">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <SubjectEmblem3D subjectId={activeSubjectMeta.id} size={48} />
                    <div className="min-w-0">
                      <h2
                        id="directory-heading"
                        className="font-display font-extrabold text-2xl text-[#0F2440] truncate"
                      >
                        Mục lục môn {activeSubjectMeta.name}
                      </h2>
                      <p className="text-sm text-[#4B6B8A] line-clamp-1">
                        {activeSubjectMeta.tagline}
                      </p>
                    </div>
                  </div>

                  {/* Interactive Segmented Mode Tabs */}
                  <div
                    role="tablist"
                    aria-label="Chế độ ôn luyện"
                    className="flex items-center gap-1 p-1 rounded-2xl bg-[#EEF6FF] border border-[#CBE0F5] w-full md:w-auto shrink-0"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={directoryMode === 'sets'}
                      onClick={() => {
                        soundFx.click();
                        setDirectoryMode('sets');
                      }}
                      className={`flex-1 md:flex-none px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        directoryMode === 'sets'
                          ? 'bg-[#0284C7] text-white shadow-sm'
                          : 'text-[#2A507A] hover:text-[#0F2440]'
                      }`}
                    >
                      Bộ đề HK1 ({subjectExamSets.length})
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={directoryMode === 'topics'}
                      onClick={() => {
                        soundFx.click();
                        setDirectoryMode('topics');
                      }}
                      className={`flex-1 md:flex-none px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        directoryMode === 'topics'
                          ? 'bg-[#0284C7] text-white shadow-sm'
                          : 'text-[#2A507A] hover:text-[#0F2440]'
                      }`}
                    >
                      Chuyên đề ({subjectTopics.length})
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={directoryMode === 'lessons'}
                      onClick={() => {
                        soundFx.click();
                        setDirectoryMode('lessons');
                      }}
                      className={`flex-1 md:flex-none px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        directoryMode === 'lessons'
                          ? 'bg-[#0284C7] text-white shadow-sm'
                          : 'text-[#2A507A] hover:text-[#0F2440]'
                      }`}
                    >
                      Bài học SGK ({subjectLessons.length})
                    </button>
                  </div>
                </div>

                {/* MODE 1: EXAM SETS (Danh sách chia gọn, phân nhóm rõ ràng) */}
                {directoryMode === 'sets' && (() => {
                  const tvSpeakingSets =
                    selectedSubject === 'tieng-viet'
                      ? generalExamSets.filter((s) => s.id === 'tv-doc-thanh-tieng')
                      : [];
                  const regularGeneralSets =
                    selectedSubject === 'tieng-viet'
                      ? generalExamSets.filter((s) => s.id !== 'tv-doc-thanh-tieng')
                      : generalExamSets;

                  const summaryLabel = (() => {
                    if (searchQuery.trim()) {
                      return `Tìm thấy ${filteredExamSets.length}/${subjectExamSets.length} mục phù hợp`;
                    }
                    if (hasOfficialSourceOutline) {
                      const segments: string[] = [
                        selectedSubject === 'tieng-anh'
                          ? `${allOfficialSourceOutlineSets.length} phần đề cương chính thức`
                          : `${allOfficialSourceOutlineSets.length} đề cương chính thức`,
                      ];
                      if (allKhaoBaiSets.length > 0) {
                        segments.push(`${allKhaoBaiSets.length} khảo bài đề cương`);
                      }
                      if (allOfficialOutlineSets.length > 0) {
                        segments.push(
                          selectedSubject === 'tieng-anh'
                            ? `${allOfficialOutlineSets.length} đề thi thử có Audio`
                            : `${allOfficialOutlineSets.length} đề thi thử`
                        );
                      }
                      if (allGeneralExamSets.length > 0) {
                        segments.push(`${allGeneralExamSets.length} đề mở rộng`);
                      }
                      return segments.join(' · ');
                    }
                    if (selectedSubject === 'tieng-viet') {
                      const mainCount = subjectExamSets.filter((s) => s.id !== 'tv-doc-thanh-tieng').length;
                      return `${mainCount} bộ đề đọc hiểu & viết · 1 phiếu luyện đọc thành tiếng`;
                    }
                    return `${subjectExamSets.length} bộ đề ôn luyện HK1`;
                  })();

                  const renderCompactGeneralGrid = (sets: typeof regularGeneralSets) => (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {sets.map((set) => {
                        const qs = bank.questions.filter((q) => q.examSetId === set.id);
                        const generalIdx = allGeneralExamSets.findIndex((s) => s.id === set.id);
                        const setNumber = String((generalIdx >= 0 ? generalIdx : 0) + 1).padStart(
                          2,
                          '0'
                        );
                        const shortTitle =
                          set.level?.trim() ||
                          set.title.replace(/^[^–—]+[–—]\s*/, '').trim() ||
                          set.title;
                        const metaPointsText =
                          set.subjectId === 'tieng-viet'
                            ? 'Đọc 8đ + Viết 10đ'
                            : '10 điểm';

                        return (
                          <article
                            key={set.id}
                            className="rounded-xl bg-white border border-[#D4E6F8] px-3.5 py-3 flex items-center justify-between gap-3 hover:border-[#38BDF8] hover:shadow-[0_6px_16px_-8px_rgba(2,132,199,0.22)] transition-all"
                          >
                            <div className="flex items-start gap-3 min-w-0 flex-1">
                              <span className="w-9 h-9 rounded-xl bg-[#EEF6FF] border border-[#CBE0F5] text-[#0369A1] font-mono font-bold text-xs sm:text-sm flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                                {setNumber}
                              </span>
                              <div className="min-w-0 flex-1">
                                <h4 className="font-display font-bold text-sm sm:text-base text-[#0F2440] leading-snug truncate">
                                  {shortTitle}
                                </h4>
                                <p className="text-xs text-[#5B7A99] mt-0.5 tabular-nums">
                                  {qs.length} câu · {set.durationMinutes} phút · {metaPointsText}
                                </p>
                                {set.subtitle && (
                                  <p className="text-xs text-[#476788] mt-1 line-clamp-1">
                                    {set.subtitle}
                                  </p>
                                )}
                              </div>
                            </div>

                            <button
                              type="button"
                              disabled={qs.length === 0}
                              onClick={() =>
                                startSession({
                                  id: set.id,
                                  title: set.title,
                                  subtitle:
                                    set.subjectId === 'tieng-viet'
                                      ? 'Đọc hiểu & LTVC (8 điểm) · Kiểm tra Viết (10 điểm)'
                                      : set.subtitle || '',
                                  subjectId: set.subjectId,
                                  questions: qs,
                                })
                              }
                              className="skylab-btn-primary inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded-xl text-white font-bold text-xs sm:text-sm cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                            >
                              <span>Bắt đầu</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </article>
                        );
                      })}
                    </div>
                  );

                  return (
                    <div className="space-y-4">
                      {subjectExamSets.length >= 6 && (
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <p className="text-xs sm:text-sm font-semibold text-[#2A507A] tabular-nums">
                            {summaryLabel}
                          </p>

                          <div className="relative w-full sm:w-64 shrink-0">
                            <Search
                              className="w-4 h-4 text-[#5B7A99] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                              aria-hidden="true"
                            />
                            <input
                              type="search"
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              aria-label="Tìm bộ đề theo tên hoặc số đề"
                              placeholder="Tìm đề (VD: 05, thi thử)..."
                              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F8FBFF] border border-[#CBE0F5] text-xs sm:text-sm text-[#0F2440] placeholder:text-[#7B97B2] focus:border-[#0284C7] focus:bg-white focus:outline-none"
                            />
                          </div>
                        </div>
                      )}

                      {filteredExamSets.length === 0 ? (
                        <div className="py-10 text-center text-sm text-[#4B6B8A]">
                          Không tìm thấy bộ đề phù hợp với từ khóa “{searchQuery}”.{' '}
                          <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            className="font-bold text-[#0284C7] underline cursor-pointer"
                          >
                            Xem tất cả bộ đề
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-6">
                          {/* PRIORITY STEP 1: ĐỀ CƯƠNG CHÍNH THỨC (Học sinh ưu tiên ôn phần này trước) */}
                          {officialSourceOutlineSets.length > 0 && (
                            <div
                              className="rounded-2xl bg-[#FFFDF2] border border-[#FCD34D] p-4 sm:p-5 space-y-3.5"
                              data-testid="official-source-outline-section"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#FDE68A] pb-3">
                                <div>
                                  <p className="text-xs font-bold text-[#B45309]">
                                    Bước 1 · Ưu tiên ôn trước
                                  </p>
                                  <h3 className="font-display font-extrabold text-base sm:text-lg text-[#78350F] mt-0.5">
                                    Đề cương chính thức
                                  </h3>
                                  <p className="text-xs sm:text-sm text-[#92400E] mt-0.5">
                                    Ôn nắm chắc toàn bộ kiến thức trọng tâm trước khi làm bộ đề thi thử
                                  </p>
                                </div>
                              </div>

                              <div className="space-y-2.5">
                                {officialSourceOutlineSets.map((set, idx) => {
                                  const qs = bank.questions.filter((q) => q.examSetId === set.id);
                                  const isMultiPartEnglishOutline =
                                    selectedSubject === 'tieng-anh' &&
                                    allOfficialSourceOutlineSets.length > 1;
                                  const partMatch = isMultiPartEnglishOutline
                                    ? set.title.match(/\((Part[^)]+)\)/i)
                                    : null;
                                  const partRange = partMatch ? partMatch[1] : null;
                                  const displayTitle = isMultiPartEnglishOutline
                                    ? set.level?.trim() || set.title
                                    : set.title;

                                  return (
                                    <article
                                      key={set.id}
                                      data-exam-category="de-cuong-goc"
                                      className="rounded-xl bg-white border border-[#FDE68A] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 hover:border-[#F59E0B] hover:shadow-[0_6px_16px_-8px_rgba(217,119,6,0.25)] transition-all"
                                    >
                                      <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                                        <span className="w-10 h-10 rounded-xl bg-[#FEF3C7] border border-[#FCD34D] text-[#B45309] font-mono font-bold text-sm flex items-center justify-center shrink-0 tabular-nums">
                                          {isMultiPartEnglishOutline ? (
                                            String(idx + 1).padStart(2, '0')
                                          ) : (
                                            <BookOpen className="w-5 h-5" aria-hidden="true" />
                                          )}
                                        </span>
                                        <div className="min-w-0 flex-1">
                                          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                            <h4 className="font-display font-extrabold text-base text-[#0F2440] leading-snug">
                                              {displayTitle}
                                            </h4>
                                            {partRange && (
                                              <span className="text-xs sm:text-sm font-bold text-[#B45309]">
                                                · {partRange}
                                              </span>
                                            )}
                                            <span className="text-xs font-semibold text-[#B45309] tabular-nums">
                                              {isMultiPartEnglishOutline
                                                ? `· 5 phần · ${set.durationMinutes} phút · 10 điểm`
                                                : `· ${qs.length} câu · ${set.durationMinutes} phút · 10 điểm`}
                                            </span>
                                          </div>
                                          {set.subtitle && (
                                            <p className="text-xs sm:text-[13px] text-[#476788] leading-relaxed mt-0.5">
                                              {set.subtitle}
                                            </p>
                                          )}
                                        </div>
                                      </div>

                                      <button
                                        type="button"
                                        disabled={qs.length === 0}
                                        onClick={() =>
                                          startSession({
                                            id: set.id,
                                            title: set.title,
                                            subtitle:
                                              set.categoryLabel ?? 'Đề cương chính thức',
                                            subjectId: set.subjectId,
                                            questions: qs,
                                          })
                                        }
                                        className="skylab-btn-amber w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-[#451A03] font-bold text-sm cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                                      >
                                        <span>Ôn đề cương ngay</span>
                                        <ChevronRight className="w-4 h-4" />
                                      </button>
                                    </article>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* KHẢO BÀI ĐỀ CƯƠNG (Kiểm tra thuộc bài không gợi ý A/B/C/D · Đáp án chuẩn đề cương) */}
                          {khaoBaiSets.length > 0 && (
                            <div
                              className="rounded-2xl bg-[#F5F7FF] border border-[#C7D2FE] p-4 sm:p-5 space-y-3.5"
                              data-testid="khao-bai-de-cuong-section"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E0E7FF] pb-3">
                                <div>
                                  <p className="text-xs font-bold text-[#4338CA]">
                                    Kiểm tra thuộc bài sau Bước 1 · Đáp án theo Đề cương chính thức
                                  </p>
                                  <h3 className="font-display font-extrabold text-base sm:text-lg text-[#312E81] mt-0.5">
                                    Khảo bài đề cương
                                  </h3>
                                  <p className="text-xs sm:text-sm text-[#4338CA] mt-0.5">
                                    Tự nhớ, tự điền &amp; tự luận không gợi ý đáp án trước · Đối chiếu đáp án chuẩn theo Đề cương chính thức
                                  </p>
                                </div>
                              </div>

                              <div className="space-y-2.5">
                                {khaoBaiSets.map((set) => {
                                  const qs = bank.questions.filter((q) => q.examSetId === set.id);
                                  return (
                                    <article
                                      key={set.id}
                                      data-exam-category="khao-bai-de-cuong"
                                      className="rounded-xl bg-white border border-[#C7D2FE] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 hover:border-[#6366F1] hover:shadow-[0_6px_16px_-8px_rgba(79,70,229,0.24)] transition-all"
                                    >
                                      <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                                        <span className="w-10 h-10 rounded-xl bg-[#EEF2FF] border border-[#C7D2FE] text-[#4338CA] flex items-center justify-center shrink-0">
                                          <ClipboardCheck className="w-5 h-5" aria-hidden="true" />
                                        </span>
                                        <div className="min-w-0 flex-1">
                                          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                            <h4 className="font-display font-extrabold text-base text-[#0F2440] leading-snug">
                                              {set.title}
                                            </h4>
                                            <span className="text-xs font-semibold text-[#4338CA] tabular-nums">
                                              · {qs.length} câu · {set.durationMinutes} phút · 10 điểm
                                            </span>
                                          </div>
                                          {set.subtitle && (
                                            <p className="text-xs sm:text-[13px] text-[#476788] leading-relaxed mt-0.5">
                                              {set.subtitle}
                                            </p>
                                          )}
                                        </div>
                                      </div>

                                      <button
                                        type="button"
                                        disabled={qs.length === 0}
                                        onClick={() =>
                                          startSession({
                                            id: set.id,
                                            title: set.title,
                                            subtitle:
                                              set.categoryLabel ?? 'Khảo bài đề cương',
                                            subjectId: set.subjectId,
                                            questions: qs,
                                          })
                                        }
                                        className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-bold text-sm shadow-sm transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                                      >
                                        <span>Bắt đầu khảo bài</span>
                                        <ChevronRight className="w-4 h-4" />
                                      </button>
                                    </article>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* PRIORITY STEP 2: BỘ ĐỀ THI THỬ / ÔN TẬP DỰA THEO ĐỀ CƯƠNG CHÍNH THỨC (Hàng ngang gọn đồng bộ) */}
                          {officialOutlineSets.length > 0 && (
                            <div
                              className="rounded-2xl bg-[#F4FBF8] border border-[#A7F3D0] p-4 sm:p-5 space-y-3.5"
                              data-testid="official-outline-sets-section"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D1FAE5] pb-3">
                                <div>
                                  {hasOfficialSourceOutline && (
                                    <p className="text-xs font-bold text-[#047857]">
                                      Bước 2 · Luyện đề bám sát đề cương
                                    </p>
                                  )}
                                  <h3 className="font-display font-extrabold text-base sm:text-lg text-[#065F46] mt-0.5">
                                    {hasOfficialSourceOutline
                                      ? `Bộ đề thi thử dựa theo đề cương chính thức (${officialOutlineSets.length} đề)`
                                      : `Đề Ôn tập dựa theo đề cương chính thức (${officialOutlineSets.length} đề)`}
                                  </h3>
                                  <p className="text-xs sm:text-sm text-[#047857] mt-0.5">
                                    {(() => {
                                      if (selectedSubject === 'tieng-anh') {
                                        return 'Gồm 5 mã đề 101 – 105 · Part A Listening (2đ · Có file nghe Audio), Part B Reading & Language (6đ) & Part C Writing (2đ)';
                                      }
                                      const sampleQs = bank.questions.filter(
                                        (q) => q.examSetId === officialOutlineSets[0]?.id
                                      );
                                      const matrix = computeMatrixStructure(sampleQs);
                                      return hasOfficialSourceOutline
                                        ? `Làm tiếp sau khi ôn xong Đề cương chính thức · Trắc nghiệm ${formatMatrixPoints(matrix.mcqMatrixPoints)} điểm & Tự luận ${formatMatrixPoints(matrix.essayMatrixPoints)} điểm`
                                        : `Biên soạn sát theo đề cương ôn tập chính thức · Trắc nghiệm ${formatMatrixPoints(matrix.mcqMatrixPoints)} điểm & Tự luận ${formatMatrixPoints(matrix.essayMatrixPoints)} điểm`;
                                    })()}
                                  </p>
                                </div>
                              </div>

                              <div className="space-y-2.5">
                                {officialOutlineSets.map((set) => {
                                  const qs = bank.questions.filter((q) => q.examSetId === set.id);
                                  const hasAudio = qs.some((q) => Boolean(q.audioUrl));
                                  const outlineIdx = allOfficialOutlineSets.findIndex(
                                    (s) => s.id === set.id
                                  );
                                  const setNumber = String(
                                    (outlineIdx >= 0 ? outlineIdx : 0) + 1
                                  ).padStart(2, '0');
                                  const partMatch =
                                    selectedSubject === 'tieng-anh'
                                      ? set.title.match(/\((Part[^)]+)\)/i)
                                      : null;
                                  const partRange = partMatch ? partMatch[1] : null;
                                  const shortTitle =
                                    set.level?.trim() ||
                                    set.title.replace(/^[^–—]+[–—]\s*/, '').trim() ||
                                    `Đề thi thử ${setNumber}`;

                                  return (
                                    <article
                                      key={set.id}
                                      data-exam-category="de-cuong-chinh-thuc"
                                      className="rounded-xl bg-white border border-[#C6F6D5] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 hover:border-[#34D399] hover:shadow-[0_6px_16px_-8px_rgba(5,150,105,0.22)] transition-all"
                                    >
                                      <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                                        <span className="w-10 h-10 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] font-mono font-bold text-sm flex items-center justify-center shrink-0 tabular-nums">
                                          {setNumber}
                                        </span>
                                        <div className="min-w-0 flex-1">
                                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                            <h4 className="font-display font-extrabold text-base text-[#0F2440] leading-snug">
                                              {shortTitle}
                                            </h4>
                                            {partRange && (
                                              <span className="text-xs sm:text-sm font-bold text-[#047857]">
                                                · {partRange}
                                              </span>
                                            )}
                                            {hasAudio && (
                                              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#4338CA]">
                                                <Headphones className="w-3.5 h-3.5" aria-hidden="true" />
                                                <span>Audio</span>
                                              </span>
                                            )}
                                            <span className="text-xs font-medium text-[#5B7A99] tabular-nums">
                                              {hasAudio
                                                ? `· 25 câu · ${set.durationMinutes} phút · 10 điểm`
                                                : selectedSubject === 'tieng-anh'
                                                  ? `· 5 phần · ${set.durationMinutes} phút · 10 điểm`
                                                  : `· ${qs.length} câu · ${set.durationMinutes} phút · 10 điểm`}
                                            </span>
                                          </div>
                                          {set.subtitle && (
                                            <p className="text-xs sm:text-[13px] text-[#355475] leading-relaxed mt-0.5">
                                              {set.subtitle}
                                            </p>
                                          )}
                                        </div>
                                      </div>

                                      <button
                                        type="button"
                                        disabled={qs.length === 0}
                                        onClick={() =>
                                          startSession({
                                            id: set.id,
                                            title: set.title,
                                            subtitle:
                                              set.categoryLabel ??
                                              'Ôn tập dựa theo đề cương chính thức',
                                            subjectId: set.subjectId,
                                            questions: qs,
                                          })
                                        }
                                        className="skylab-btn-emerald w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-white font-bold text-sm cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                                      >
                                        <span>Bắt đầu</span>
                                        <ChevronRight className="w-4 h-4" />
                                      </button>
                                    </article>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* PRIORITY STEP 3: BỘ ĐỀ ÔN LUYỆN MỞ RỘNG (hoặc Bộ đề chuẩn Toán / Tiếng Việt) */}
                          {regularGeneralSets.length > 0 && (
                            <div className="space-y-4" data-testid="general-exam-sets-section">
                              {(officialOutlineSets.length > 0 ||
                                officialSourceOutlineSets.length > 0) && (
                                <div>
                                  {hasOfficialSourceOutline && (
                                    <p className="text-xs font-bold text-[#0369A1]">
                                      Bước 3 · Ôn luyện mở rộng bám sát SGK
                                    </p>
                                  )}
                                  <h3 className="font-display font-bold text-base sm:text-lg text-[#0F2440] mt-0.5">
                                    Bộ đề ôn luyện mở rộng ({regularGeneralSets.length} đề)
                                  </h3>
                                  {hasOfficialSourceOutline && (
                                    <p className="text-xs sm:text-sm text-[#476788] mt-0.5">
                                      Củng cố thêm kiến thức cuối HK1 theo đúng chương trình SGK
                                    </p>
                                  )}
                                </div>
                              )}

                              {selectedSubject === 'toan' ? (
                                <div className="space-y-2.5">
                                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                                    <h3 className="font-display font-bold text-base text-[#0F2440]">
                                      Bộ đề ôn luyện cuối HK1 ({regularGeneralSets.length} đề)
                                    </h3>
                                    <span className="text-xs text-[#5B7A99]">
                                      Trắc nghiệm 3 điểm · Tự luận 7 điểm
                                    </span>
                                  </div>
                                  {renderCompactGeneralGrid(regularGeneralSets)}
                                </div>
                              ) : selectedSubject === 'tieng-viet' ? (
                                <div className="space-y-2.5">
                                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                                    <h3 className="font-display font-bold text-base text-[#0F2440]">
                                      Bộ đề Đọc hiểu &amp; Kiểm tra Viết ({regularGeneralSets.length} đề)
                                    </h3>
                                    <span className="text-xs text-[#5B7A99]">
                                      Phần A-II Đọc hiểu &amp; LTVC (8đ) · Phần B Viết văn (10đ)
                                    </span>
                                  </div>
                                  {renderCompactGeneralGrid(regularGeneralSets)}
                                </div>
                              ) : (
                                renderCompactGeneralGrid(regularGeneralSets)
                              )}
                            </div>
                          )}

                          {/* TIẾNG VIỆT DEDICATED SPEAKING / READING ALOUD BLOCK */}
                          {tvSpeakingSets.length > 0 && (
                            <div
                              className="rounded-2xl bg-[#FFF5F7] border border-[#FECDD3] p-4 sm:p-5 space-y-3"
                              data-testid="tv-speaking-section"
                            >
                              <div className="border-b border-[#FFE4E6] pb-2.5">
                                <p className="text-xs font-bold text-[#BE123C]">
                                  Phần A-I · Luyện đọc diễn cảm (2 điểm)
                                </p>
                                <h3 className="font-display font-extrabold text-base sm:text-lg text-[#881337] mt-0.5">
                                  Phiếu luyện Đọc thành tiếng
                                </h3>
                              </div>
                              {tvSpeakingSets.map((set) => {
                                const qs = bank.questions.filter((q) => q.examSetId === set.id);
                                return (
                                  <article
                                    key={set.id}
                                    className="rounded-xl bg-white border border-[#FECDD3] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 hover:border-[#FB7185] transition-all"
                                  >
                                    <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                                      <span className="w-10 h-10 rounded-xl bg-[#FFE4E6] border border-[#FDA4AF] text-[#BE123C] flex items-center justify-center shrink-0">
                                        <BookOpen className="w-5 h-5" aria-hidden="true" />
                                      </span>
                                      <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                          <h4 className="font-display font-extrabold text-base text-[#0F2440]">
                                            {set.title}
                                          </h4>
                                          <span className="text-xs font-semibold text-[#BE123C] tabular-nums">
                                            · {qs.length} phiếu · {set.durationMinutes} phút
                                          </span>
                                        </div>
                                        {set.subtitle && (
                                          <p className="text-xs sm:text-[13px] text-[#476788] mt-0.5">
                                            {set.subtitle}
                                          </p>
                                        )}
                                      </div>
                                    </div>

                                    <button
                                      type="button"
                                      disabled={qs.length === 0}
                                      onClick={() =>
                                        startSession({
                                          id: set.id,
                                          title: set.title,
                                          subtitle: 'Phần A-I · Luyện đọc thành tiếng & Trả lời câu hỏi',
                                          subjectId: set.subjectId,
                                          questions: qs,
                                        })
                                      }
                                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#E11D48] hover:bg-[#BE123C] text-white font-bold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                                    >
                                      <span>Luyện đọc ngay</span>
                                      <ChevronRight className="w-4 h-4" />
                                    </button>
                                  </article>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* MODE 2: TOPICS (Luyện theo chuyên đề — đồng bộ 6 môn, cân đối lưới 3/4 thẻ, có Ôn phần Đề cương & Luyện nhanh 10 câu) */}
                {directoryMode === 'topics' && (() => {
                  const officialSourceSetIds = new Set(
                    subjectExamSets
                      .filter((s) => s.category === 'de-cuong-goc')
                      .map((s) => s.id)
                  );
                  const subjectHasOfficialOutline = officialSourceSetIds.size > 0;
                  const subjectTotalTopicQs = subjectTopics.reduce(
                    (sum, topic) =>
                      sum +
                      bank.questions.filter(
                        (q) => q.topicId === topic.id && !khaoBaiSetIds.has(q.examSetId)
                      ).length,
                    0
                  );
                  const isThreeTopicSubject = subjectTopics.length === 3;

                  const topicSummaryText =
                    selectedSubject === 'tieng-anh'
                      ? `${subjectTopics.length} chuyên đề · 25 Part đề cương & 5 đề thi thử (${subjectTotalTopicQs} câu/bài)`
                      : `${subjectTopics.length} chuyên đề · ${subjectTotalTopicQs} câu ôn tập`;

                  const topicTipText = subjectHasOfficialOutline
                    ? 'Ưu tiên ôn phần Đề cương trước, hoặc chọn Luyện nhanh 10 câu mỗi ngày'
                    : 'Chọn Luyện nhanh 10 câu để ôn ngắn gọn mỗi ngày';

                  return (
                    <div className="space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                        <p className="text-xs sm:text-sm font-semibold text-[#2A507A] tabular-nums">
                          {topicSummaryText}
                        </p>
                        <p className="text-xs text-[#5B7A99]">{topicTipText}</p>
                      </div>

                      <div
                        className={
                          isThreeTopicSubject
                            ? 'grid grid-cols-1 lg:grid-cols-3 gap-4'
                            : 'grid grid-cols-1 md:grid-cols-2 gap-4'
                        }
                      >
                        {subjectTopics.map((topic, idx) => {
                          const qs = bank.questions.filter(
                            (q) => q.topicId === topic.id && !khaoBaiSetIds.has(q.examSetId)
                          );
                          const isEnglishTopic = topic.subjectId === 'tieng-anh';
                          const officialOutlineQs = subjectHasOfficialOutline
                            ? qs.filter((q) => q.examSetId && officialSourceSetIds.has(q.examSetId))
                            : [];
                          const canQuickTen = qs.length > 15;

                          // Accurate unit label per subject / topic
                          const distinctEnglishParts = isEnglishTopic
                            ? new Set(
                                qs
                                  .map((q) => {
                                    const m = q.prompt.match(/Part\s+\d+/i);
                                    return m ? m[0].toLowerCase() : null;
                                  })
                                  .filter((v): v is string => v !== null)
                              ).size
                            : 0;
                          const englishMockCount = isEnglishTopic
                            ? qs.filter((q) => !officialSourceSetIds.has(q.examSetId)).length
                            : 0;

                          const unitWord =
                            topic.id === 'tv-cd-tap-lam-van'
                              ? 'đề văn'
                              : topic.id === 'tv-cd-doc-thanh-tieng'
                              ? 'bài đọc'
                              : isEnglishTopic
                              ? 'câu/bài'
                              : 'câu';

                          const countBadgeLabel = isEnglishTopic
                            ? topic.id === 'ta-topic-listening'
                              ? `${qs.length} bài nghe · 5 file Audio`
                              : englishMockCount > 0 && distinctEnglishParts > 0
                              ? `${distinctEnglishParts} Part đề cương · ${englishMockCount} câu thi thử`
                              : distinctEnglishParts === qs.length
                              ? `${distinctEnglishParts} Part đề cương`
                              : `${distinctEnglishParts} Part (${qs.length} câu/bài)`
                            : topic.id === 'tv-cd-tap-lam-van'
                            ? `${qs.length} đề văn`
                            : topic.id === 'tv-cd-doc-thanh-tieng'
                            ? `${qs.length} bài đọc`
                            : `${qs.length} câu luyện tập`;

                          // Compact breakdown of question formats inside this topic
                          const structureSummary = (() => {
                            if (topic.id === 'tv-cd-tap-lam-van') {
                              return 'Viết bài văn · Chấm theo Rubric 10 điểm';
                            }
                            if (topic.id === 'tv-cd-doc-thanh-tieng') {
                              return 'Đọc diễn cảm · Trả lời câu hỏi hiểu bài';
                            }
                            let mcqCount = 0;
                            let tfCount = 0;
                            let interactiveCount = 0;
                            let openEssayCount = 0;
                            for (const q of qs) {
                              if (q.kind === 'mcq') mcqCount++;
                              else if (q.kind === 'true-false') tfCount++;
                              else if (
                                q.blanks?.length ||
                                q.matching ||
                                q.ordering ||
                                q.pictureDragChips?.length
                              ) {
                                interactiveCount++;
                              } else {
                                openEssayCount++;
                              }
                            }
                            if (qs.length > 0 && mcqCount === qs.length) {
                              return '100% trắc nghiệm';
                            }
                            const parts: string[] = [];
                            if (mcqCount > 0) parts.push(`${mcqCount} trắc nghiệm`);
                            if (tfCount > 0) parts.push(`${tfCount} Đúng/Sai`);
                            if (interactiveCount > 0) parts.push(`${interactiveCount} tương tác`);
                            if (openEssayCount > 0) parts.push(`${openEssayCount} tự luận`);
                            return parts.join(' · ');
                          })();

                          const startQuickTen = () => {
                            const pool = [...qs];
                            for (let i = pool.length - 1; i > 0; i--) {
                              const j = Math.floor(Math.random() * (i + 1));
                              [pool[i], pool[j]] = [pool[j], pool[i]];
                            }
                            startSession({
                              id: `${topic.id}-quick10`,
                              title: `Luyện nhanh: ${topic.title}`,
                              subtitle: `Môn ${activeSubjectMeta.name} · 10 ${unitWord} chọn lọc ngẫu nhiên`,
                              subjectId: topic.subjectId,
                              questions: pool.slice(0, 10),
                            });
                          };

                          const startOfficialOutlineTopic = () => {
                            startSession({
                              id: `${topic.id}-de-cuong`,
                              title: `Đề cương · ${topic.title}`,
                              subtitle: `Môn ${activeSubjectMeta.name} · Phần thuộc Đề cương chính thức (${officialOutlineQs.length} câu)`,
                              subjectId: topic.subjectId,
                              questions: officialOutlineQs,
                            });
                          };

                          const startAllTopic = () => {
                            startSession({
                              id: topic.id,
                              title: `Chuyên đề: ${topic.title}`,
                              subtitle: `Môn ${activeSubjectMeta.name} · Luyện sâu theo chuyên đề`,
                              subjectId: topic.subjectId,
                              questions: qs,
                            });
                          };

                          return (
                            <article
                              key={topic.id}
                              className="rounded-2xl bg-white border border-[#D4E6F8] p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-[#34D399] hover:shadow-[0_8px_20px_-10px_rgba(5,150,105,0.2)] transition-all"
                            >
                              <div className="space-y-2.5">
                                <div className="flex items-start gap-3">
                                  <span className="w-9 h-9 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] font-mono font-bold text-xs sm:text-sm flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                                    {String(idx + 1).padStart(2, '0')}
                                  </span>
                                  <div className="min-w-0 flex-1">
                                    <p className="text-xs font-bold text-[#047857] tabular-nums">
                                      {countBadgeLabel}
                                    </p>
                                    <h3 className="font-display font-bold text-base sm:text-[17px] text-[#0F2440] leading-snug mt-0.5">
                                      {topic.title}
                                    </h3>
                                  </div>
                                </div>

                                <p className="text-xs sm:text-sm text-[#476788] leading-relaxed">
                                  {topic.description}
                                </p>

                                <div className="pt-1 border-t border-[#EDF4FC] space-y-1">
                                  {structureSummary && (
                                    <p className="text-xs font-medium text-[#5B7A99] tabular-nums">
                                      {structureSummary}
                                    </p>
                                  )}
                                  {officialOutlineQs.length > 0 && (
                                    <p className="text-xs font-semibold text-[#B45309] tabular-nums">
                                      Trong đó có {officialOutlineQs.length} câu thuộc Đề cương chính thức
                                    </p>
                                  )}
                                </div>
                              </div>

                              <div className="space-y-2">
                                {officialOutlineQs.length > 0 ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={startOfficialOutlineTopic}
                                      className="skylab-btn-amber w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-[#451A03] font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap"
                                    >
                                      <BookOpen className="w-3.5 h-3.5 shrink-0" />
                                      <span>Ôn phần Đề cương ({officialOutlineQs.length} câu)</span>
                                    </button>
                                    <div className="grid grid-cols-2 gap-2">
                                      {canQuickTen && (
                                        <button
                                          type="button"
                                          onClick={startQuickTen}
                                          className="skylab-btn-emerald inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl text-white font-bold text-xs cursor-pointer whitespace-nowrap"
                                        >
                                          <Play className="w-3 h-3 fill-white shrink-0" />
                                          <span>Nhanh 10 câu</span>
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        disabled={qs.length === 0}
                                        onClick={startAllTopic}
                                        className={`${
                                          canQuickTen ? '' : 'col-span-2'
                                        } inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl bg-[#EEF6FF] hover:bg-[#DCEEFF] text-[#0369A1] font-bold text-xs border border-[#93C5FD] transition-colors cursor-pointer disabled:opacity-45 whitespace-nowrap`}
                                      >
                                        <Layers className="w-3.5 h-3.5 shrink-0" />
                                        <span>Tất cả ({qs.length})</span>
                                      </button>
                                    </div>
                                  </>
                                ) : canQuickTen ? (
                                  <div className="grid grid-cols-2 gap-2">
                                    <button
                                      type="button"
                                      onClick={startQuickTen}
                                      className="skylab-btn-emerald inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl text-white font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap"
                                    >
                                      <Play className="w-3.5 h-3.5 fill-white shrink-0" />
                                      <span>{isThreeTopicSubject ? 'Nhanh 10 câu' : 'Luyện nhanh 10 câu'}</span>
                                    </button>
                                    <button
                                      type="button"
                                      disabled={qs.length === 0}
                                      onClick={startAllTopic}
                                      className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl bg-[#EEF6FF] hover:bg-[#DCEEFF] text-[#0369A1] font-bold text-xs sm:text-sm border border-[#93C5FD] transition-colors cursor-pointer disabled:opacity-45 whitespace-nowrap"
                                    >
                                      <Layers className="w-3.5 h-3.5 shrink-0" />
                                      <span>
                                        {isThreeTopicSubject
                                          ? `Tất cả (${qs.length})`
                                          : `Tất cả (${qs.length} ${unitWord})`}
                                      </span>
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={qs.length === 0}
                                    onClick={startAllTopic}
                                    className="skylab-btn-emerald w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-white font-bold text-sm cursor-pointer disabled:opacity-45 whitespace-nowrap"
                                  >
                                    <Layers className="w-4 h-4 shrink-0" />
                                    <span>Luyện chuyên đề ({countBadgeLabel})</span>
                                  </button>
                                )}
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                {/* MODE 3: TEXTBOOK LESSONS (Mục lục bài học SGK phân cấp gọn, có Luyện nhanh 10 câu) */}
                {directoryMode === 'lessons' && (
                  <div className="space-y-6">
                    {groupedLessons.map(([chapterName, lessons]) => (
                      <div key={chapterName}>
                        <h3 className="font-display font-bold text-base sm:text-lg text-[#0369A1] mb-3">
                          {chapterName}
                        </h3>
                        <div className="divide-y divide-[#E1EEF9] rounded-2xl border border-[#D4E6F8] bg-white overflow-hidden">
                          {lessons.map((lesson) => {
                            const qs = bank.questions.filter(
                              (q) => q.lessonId === lesson.id && !khaoBaiSetIds.has(q.examSetId)
                            );
                            const isEnglishLesson = lesson.subjectId === 'tieng-anh';
                            const canQuickTen = !isEnglishLesson && qs.length > 15;
                            const startQuickLesson = () => {
                              const pool = [...qs];
                              for (let i = pool.length - 1; i > 0; i--) {
                                const j = Math.floor(Math.random() * (i + 1));
                                [pool[i], pool[j]] = [pool[j], pool[i]];
                              }
                              startSession({
                                id: `${lesson.id}-quick10`,
                                title: `Luyện nhanh · ${lesson.lessonCode}: ${lesson.title}`,
                                subtitle: `${chapterName} · 10 câu ngẫu nhiên`,
                                subjectId: lesson.subjectId,
                                questions: pool.slice(0, 10),
                              });
                            };

                            return (
                              <div
                                key={lesson.id}
                                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F7FBFF] transition-colors"
                              >
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-[#5B7A99] tabular-nums">
                                    {isEnglishLesson
                                      ? `${lesson.lessonCode} · ${qs.length} phần bài tập`
                                      : `${lesson.lessonCode} · ${qs.length} câu luyện tập`}
                                  </p>
                                  <p className="font-bold text-base text-[#0F2440] mt-0.5">
                                    {lesson.title}
                                  </p>
                                </div>
                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                  {canQuickTen && (
                                    <button
                                      type="button"
                                      onClick={startQuickLesson}
                                      className="inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                                    >
                                      <span>Luyện nhanh 10 câu</span>
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    disabled={qs.length === 0}
                                    onClick={() =>
                                      startSession({
                                        id: lesson.id,
                                        title: `${lesson.lessonCode}: ${lesson.title}`,
                                        subtitle: `${chapterName} · Môn ${activeSubjectMeta.name}`,
                                        subjectId: lesson.subjectId,
                                        questions: qs,
                                      })
                                    }
                                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EEF6FF] hover:bg-[#0284C7] hover:text-white text-[#0369A1] font-bold text-xs sm:text-sm border border-[#93C5FD] transition-colors cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0"
                                  >
                                    <span>{canQuickTen ? `Tất cả (${qs.length})` : 'Luyện bài này'}</span>
                                    <ChevronRight className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        {view === 'quiz' && session && (
          <QuizArena
            title={session.title}
            subtitle={session.subtitle}
            subjectMeta={bank.subjects.find((s) => s.id === session.subjectId)}
            questions={session.questions}
            shownOptionsMap={session.shownOptionsMap}
            answers={session.answers}
            attemptNumber={session.attemptNumber}
            muted={muted}
            onToggleMute={handleToggleMute}
            onAnswerChange={handleAnswerChange}
            onFinish={handleFinishSession}
            onExit={() => setView('home')}
          />
        )}

        {view === 'summary' && session && (
          <SummaryView
            title={session.title}
            attemptNumber={session.attemptNumber}
            questions={session.questions}
            answers={session.answers}
            shownOptionsMap={session.shownOptionsMap}
            onRetryShuffled={handleRetryShuffled}
            onBackHome={() => setView('home')}
          />
        )}

        {view === 'admin' && (
          <AdminDashboard
            bank={bank}
            adminToken={adminToken}
            onAdminTokenChange={setAdminToken}
            onBankUpdated={setBank}
            onBackHome={() => setView('home')}
          />
        )}
      </main>

      {/* Clean Quiet Footer with Creator Signature */}
      <footer className="relative z-10 mt-10 border-t-2 border-[#CBE0F5] bg-white/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-[#4B6B8A]">
          <p className="font-display font-bold text-[#0F2440]">
            Sky Lab Lớp 4 · Ôn luyện cuối học kì 1 Tiểu học
          </p>
          <p className="font-bold text-[#0369A1]" data-testid="creator-signature">
            Created by Fb Sương Bạch
          </p>
        </div>
      </footer>
    </div>
  );
}
