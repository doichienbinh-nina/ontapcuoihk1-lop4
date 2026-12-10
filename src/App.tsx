import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronRight,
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

  const allOfficialOutlineSets = useMemo(
    () => subjectExamSets.filter((s) => s.category === 'de-cuong-chinh-thuc'),
    [subjectExamSets]
  );

  const allGeneralExamSets = useMemo(
    () =>
      subjectExamSets.filter(
        (s) => s.category !== 'de-cuong-goc' && s.category !== 'de-cuong-chinh-thuc'
      ),
    [subjectExamSets]
  );

  const officialSourceOutlineSets = useMemo(
    () => filteredExamSets.filter((s) => s.category === 'de-cuong-goc'),
    [filteredExamSets]
  );

  const officialOutlineSets = useMemo(
    () => filteredExamSets.filter((s) => s.category === 'de-cuong-chinh-thuc'),
    [filteredExamSets]
  );

  const generalExamSets = useMemo(
    () =>
      filteredExamSets.filter(
        (s) => s.category !== 'de-cuong-goc' && s.category !== 'de-cuong-chinh-thuc'
      ),
    [filteredExamSets]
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

                {/* MODE 1: EXAM SETS (Danh sách chia gọn theo số đề) */}
                {directoryMode === 'sets' && (
                  <div className="space-y-4">
                    {subjectExamSets.length >= 6 && (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <p className="text-sm font-bold text-[#2A507A] tabular-nums">
                          Danh sách theo số đề ({filteredExamSets.length}/{subjectExamSets.length} đề)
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
                            aria-label="Tìm bộ đề theo số đề"
                            placeholder="Tìm theo số đề (VD: 05)..."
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
                                <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#B45309]">
                                  Bước 1 · Ưu tiên ôn trước
                                </p>
                                <h3 className="font-display font-extrabold text-base sm:text-lg text-[#78350F] mt-0.5">
                                  Đề cương chính thức ({officialSourceOutlineSets.length} mục)
                                </h3>
                                <p className="text-xs sm:text-sm text-[#92400E] mt-0.5">
                                  Ôn nắm chắc toàn bộ kiến thức trọng tâm và hình ảnh gốc trước khi làm bộ đề thi thử
                                </p>
                              </div>
                            </div>

                            <div className="space-y-2.5">
                              {officialSourceOutlineSets.map((set) => {
                                const qs = bank.questions.filter((q) => q.examSetId === set.id);
                                return (
                                  <article
                                    key={set.id}
                                    data-exam-category="de-cuong-goc"
                                    className="rounded-xl bg-white border border-[#FDE68A] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 hover:border-[#F59E0B] hover:shadow-[0_6px_16px_-8px_rgba(217,119,6,0.25)] transition-all"
                                  >
                                    <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                                      <span className="w-10 h-10 rounded-xl bg-[#FEF3C7] border border-[#FCD34D] text-[#B45309] flex items-center justify-center shrink-0">
                                        <BookOpen className="w-5 h-5" aria-hidden="true" />
                                      </span>
                                      <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                          <h4 className="font-display font-extrabold text-base text-[#0F2440] leading-snug">
                                            {set.title}
                                          </h4>
                                          <span className="text-xs font-semibold text-[#B45309] tabular-nums">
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

                        {/* PRIORITY STEP 2: BỘ ĐỀ THI THỬ / ÔN TẬP DỰA THEO ĐỀ CƯƠNG CHÍNH THỨC */}
                        {officialOutlineSets.length > 0 && (
                          <div
                            className="rounded-2xl bg-[#F4FBF8] border border-[#A7F3D0] p-4 sm:p-5 space-y-4"
                            data-testid="official-outline-sets-section"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D1FAE5] pb-3">
                              <div>
                                {hasOfficialSourceOutline && (
                                  <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#047857]">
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
                                      return 'Trọn bộ 25 dạng bài (Part 1 – Part 25) bám sát đề cương HK1 · Hình ảnh gốc có phóng to';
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

                            {selectedSubject === 'tieng-anh' ? (
                              <div className="space-y-2.5">
                                {officialOutlineSets.map((set) => {
                                  const qs = bank.questions.filter((q) => q.examSetId === set.id);
                                  const outlineIdx = allOfficialOutlineSets.findIndex(
                                    (s) => s.id === set.id
                                  );
                                  const setNumber = String(
                                    (outlineIdx >= 0 ? outlineIdx : 0) + 1
                                  ).padStart(2, '0');
                                  const partMatch = set.title.match(/\((Part[^)]+)\)/i);
                                  const partRange = partMatch ? partMatch[1] : null;
                                  const shortTitle =
                                    set.level?.trim() || `Đề số ${setNumber}`;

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
                                          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                            <h4 className="font-display font-extrabold text-base text-[#0F2440] leading-snug">
                                              {shortTitle}
                                            </h4>
                                            {partRange && (
                                              <span className="text-xs sm:text-sm font-bold text-[#047857]">
                                                · {partRange}
                                              </span>
                                            )}
                                            <span className="text-xs font-medium text-[#5B7A99] tabular-nums">
                                              · 5 phần · {set.durationMinutes} phút · 10 điểm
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
                            ) : (
                              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                                {officialOutlineSets.map((set) => {
                                  const qs = bank.questions.filter((q) => q.examSetId === set.id);
                                  const outlineIdx = allOfficialOutlineSets.findIndex(
                                    (s) => s.id === set.id
                                  );
                                  const setNumber = String(
                                    (outlineIdx >= 0 ? outlineIdx : 0) + 1
                                  ).padStart(2, '0');

                                  return (
                                    <article
                                      key={set.id}
                                      data-exam-category="de-cuong-chinh-thuc"
                                      className="rounded-2xl bg-white border border-[#A7F3D0] p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-[#10B981] hover:shadow-[0_8px_20px_-10px_rgba(5,150,105,0.22)] transition-all"
                                    >
                                      <div className="space-y-2.5">
                                        <div className="flex items-start gap-3">
                                          <span className="w-10 h-10 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] font-mono font-bold text-sm flex items-center justify-center shrink-0 tabular-nums">
                                            {setNumber}
                                          </span>
                                          <div className="min-w-0">
                                            <h4 className="font-display font-bold text-base sm:text-lg text-[#0F2440] leading-snug">
                                              {set.title}
                                            </h4>
                                            <p className="text-xs text-[#476788] mt-1 tabular-nums">
                                              {qs.length} câu · {set.durationMinutes} phút · 10 điểm
                                            </p>
                                          </div>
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
                                        className="skylab-btn-emerald w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-white font-bold text-sm cursor-pointer disabled:opacity-50 whitespace-nowrap"
                                      >
                                        <span>Luyện đề theo đề cương</span>
                                        <ChevronRight className="w-4 h-4" />
                                      </button>
                                    </article>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}

                        {/* PRIORITY STEP 3: BỘ ĐỀ ÔN LUYỆN MỞ RỘNG */}
                        {generalExamSets.length > 0 && (
                          <div className="space-y-3" data-testid="general-exam-sets-section">
                            {(officialOutlineSets.length > 0 || officialSourceOutlineSets.length > 0) && (
                              <div>
                                {hasOfficialSourceOutline && (
                                  <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#0369A1]">
                                    Bước 3 · Luyện thêm nâng cao phản xạ
                                  </p>
                                )}
                                <h3 className="font-display font-bold text-base text-[#2A507A]">
                                  {hasOfficialSourceOutline
                                    ? `Bộ đề ôn luyện mở rộng (${generalExamSets.length} đề)`
                                    : `Bộ đề ôn luyện mở rộng (${generalExamSets.length} đề)`}
                                </h3>
                              </div>
                            )}
                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                              {generalExamSets.map((set) => {
                                const qs = bank.questions.filter((q) => q.examSetId === set.id);
                                const generalIdx = allGeneralExamSets.findIndex(
                                  (s) => s.id === set.id
                                );
                                const setNumber = String(
                                  (generalIdx >= 0 ? generalIdx : 0) + 1
                                ).padStart(2, '0');

                                return (
                                  <article
                                    key={set.id}
                                    className="rounded-2xl bg-white border border-[#D4E6F8] p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-[#38BDF8] hover:shadow-[0_8px_20px_-10px_rgba(2,132,199,0.22)] transition-all"
                                  >
                                    <div className="flex items-start gap-3">
                                      <span className="w-10 h-10 rounded-xl bg-[#EEF6FF] border border-[#CBE0F5] text-[#0369A1] font-mono font-bold text-sm flex items-center justify-center shrink-0 tabular-nums">
                                        {setNumber}
                                      </span>
                                      <div className="min-w-0">
                                        <h3 className="font-display font-bold text-base sm:text-lg text-[#0F2440] leading-snug">
                                          {set.title}
                                        </h3>
                                        <p className="text-xs text-[#5B7A99] mt-1 tabular-nums">
                                          {qs.length} câu · {set.durationMinutes} phút
                                        </p>
                                      </div>
                                    </div>

                                    <button
                                      type="button"
                                      disabled={qs.length === 0}
                                      onClick={() =>
                                        startSession({
                                          id: set.id,
                                          title: set.title,
                                          subtitle: '',
                                          subjectId: set.subjectId,
                                          questions: qs,
                                        })
                                      }
                                      className="skylab-btn-primary w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-white font-bold text-sm cursor-pointer disabled:opacity-50 whitespace-nowrap"
                                    >
                                      <span>Luyện bộ đề này</span>
                                      <ChevronRight className="w-4 h-4" />
                                    </button>
                                  </article>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* MODE 2: TOPICS (Luyện theo chuyên đề) */}
                {directoryMode === 'topics' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {subjectTopics.map((topic, idx) => {
                      const qs = bank.questions.filter((q) => q.topicId === topic.id);
                      const matrix = computeMatrixStructure(qs);
                      const isEnglishTopic = topic.subjectId === 'tieng-anh';
                      return (
                        <article
                          key={topic.id}
                          className="rounded-2xl bg-white border border-[#D4E6F8] p-5 flex flex-col justify-between gap-4 hover:border-[#34D399] hover:shadow-[0_8px_20px_-10px_rgba(5,150,105,0.2)] transition-all"
                        >
                          <div>
                            <p className="text-xs font-bold text-[#047857] tabular-nums mb-1">
                              {isEnglishTopic
                                ? `Chuyên đề ${String(idx + 1).padStart(2, '0')} · ${qs.length} phần bài tập`
                                : `Chuyên đề ${String(idx + 1).padStart(2, '0')} · ${qs.length} câu · Tổng ${formatMatrixPoints(matrix.totalMatrixPoints)} điểm`}
                            </p>
                            <h3 className="font-display font-bold text-lg text-[#0F2440]">
                              {topic.title}
                            </h3>
                            <p className="text-sm text-[#476788] mt-1.5 leading-relaxed">
                              {topic.description}
                            </p>
                          </div>

                          <button
                            type="button"
                            disabled={qs.length === 0}
                            onClick={() =>
                              startSession({
                                id: topic.id,
                                title: `Chuyên đề: ${topic.title}`,
                                subtitle: `Môn ${activeSubjectMeta.name} · Luyện sâu theo chuyên đề`,
                                subjectId: topic.subjectId,
                                questions: qs,
                              })
                            }
                            className="skylab-btn-emerald w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-white font-bold text-sm cursor-pointer disabled:opacity-45 whitespace-nowrap"
                          >
                            <Layers className="w-4 h-4" />
                            <span>
                              Luyện chuyên đề ({qs.length} {isEnglishTopic ? 'phần' : 'câu'})
                            </span>
                          </button>
                        </article>
                      );
                    })}
                  </div>
                )}

                {/* MODE 3: TEXTBOOK LESSONS (Mục lục bài học SGK phân cấp theo Chủ đề/Chương) */}
                {directoryMode === 'lessons' && (
                  <div className="space-y-6">
                    {groupedLessons.map(([chapterName, lessons]) => (
                      <div key={chapterName}>
                        <h3 className="font-display font-bold text-base sm:text-lg text-[#0369A1] mb-3">
                          {chapterName}
                        </h3>
                        <div className="divide-y divide-[#E1EEF9] rounded-2xl border border-[#D4E6F8] bg-white overflow-hidden">
                          {lessons.map((lesson) => {
                            const qs = bank.questions.filter((q) => q.lessonId === lesson.id);
                            const matrix = computeMatrixStructure(qs);
                            const isEnglishLesson = lesson.subjectId === 'tieng-anh';
                            return (
                              <div
                                key={lesson.id}
                                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F7FBFF] transition-colors"
                              >
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-[#5B7A99] tabular-nums">
                                    {isEnglishLesson
                                      ? `${lesson.lessonCode} · ${qs.length} phần bài tập`
                                      : `${lesson.lessonCode} · ${qs.length} câu luyện tập · Tổng ${formatMatrixPoints(matrix.totalMatrixPoints)} điểm`}
                                  </p>
                                  <p className="font-bold text-base text-[#0F2440] mt-0.5">
                                    {lesson.title}
                                  </p>
                                </div>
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
                                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#EEF6FF] hover:bg-[#0284C7] hover:text-white text-[#0369A1] font-bold text-sm border border-[#93C5FD] transition-colors cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0"
                                >
                                  <span>Luyện bài này</span>
                                  <ChevronRight className="w-4 h-4" />
                                </button>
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
