import { type FormEvent, useEffect, useState } from 'react';
import {
  FileUp,
  Lock,
  LogOut,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import type { DiagramType, QuestionBankData, SubjectId } from '../types';
import { MathText } from './MathText';
import { PipiMascot } from './SkyLabArt';

interface AdminDashboardProps {
  bank: QuestionBankData;
  adminToken: string | null;
  onAdminTokenChange: (nextToken: string | null) => void;
  onBankUpdated: (nextBank: QuestionBankData) => void;
  onBackHome: () => void;
}

async function safeReadJson<T = Record<string, unknown>>(res: Response): Promise<T | null> {
  const text = await res.text();
  if (!text.trim()) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

const DIAGRAM_OPTIONS: Array<{ value: '' | DiagramType; label: string }> = [
  { value: '', label: 'Không có hình vẽ' },
  { value: 'angles-types', label: 'Hình học: So sánh góc nhọn, góc vuông, góc tù (120°)' },
  { value: 'parallel-perp', label: 'Hình học: Hai đường thẳng song song, vuông góc (ABCD)' },
  { value: 'rectangle-field', label: 'Hình học: Hình chữ nhật có kích thước' },
  { value: 'sum-diff-bar', label: 'Toán lời văn: Sơ đồ đoạn thẳng Tổng - Hiệu' },
  { value: 'water-cycle', label: 'Khoa học: Sơ đồ vòng tuần hoàn nước' },
  { value: 'light-prism', label: 'Khoa học: Ánh sáng truyền thẳng tạo bóng' },
  { value: 'heat-transfer', label: 'Khoa học: Vật dẫn nhiệt & cách nhiệt' },
  { value: 'north-vietnam-map', label: 'Địa lý: Lược đồ Hoàng Liên Sơn & Sông Hồng' },
  { value: 'thang-long-citadel', label: 'Lịch sử: Biểu tượng Hoàng thành Thăng Long' },
  { value: 'potting-steps', label: 'Công nghệ: Quy trình 4 bước trồng hoa trong chậu' },
];

export function AdminDashboard({
  bank,
  adminToken,
  onAdminTokenChange,
  onBankUpdated,
  onBackHome,
}: AdminDashboardProps) {
  const token = adminToken;
  const [isOwner, setIsOwner] = useState(false);
  const [authConfigured, setAuthConfigured] = useState<boolean>(true);
  const [verifying, setVerifying] = useState(true);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [loginBusy, setLoginBusy] = useState(false);

  // Admin Workspace Tabs
  const [activeTab, setActiveTab] = useState<'upload' | 'manual' | 'manage'>('upload');

  // Upload PDF/Word state
  const [uploadSubject, setUploadSubject] = useState<SubjectId>('toan');
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  // Manual Question Add state
  const [mSubject, setMSubject] = useState<SubjectId>('toan');
  const [mKind, setMKind] = useState<'mcq' | 'essay'>('mcq');
  const [mExamSetId, setMExamSetId] = useState('');
  const [mTopicId, setMTopicId] = useState('');
  const [mLessonId, setMLessonId] = useState('');
  const [mPrompt, setMPrompt] = useState('');
  const [mDiagram, setMDiagram] = useState<'' | DiagramType>('');
  const [mOptA, setMOptA] = useState('');
  const [mOptB, setMOptB] = useState('');
  const [mOptC, setMOptC] = useState('');
  const [mOptD, setMOptD] = useState('');
  const [mCorrectIdx, setMCorrectIdx] = useState(0);
  const [mExplanation, setMExplanation] = useState('');
  const [manualBusy, setManualBusy] = useState(false);
  const [manualStatus, setManualStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  // Manage filter
  const [filterSubject, setFilterSubject] = useState<'all' | SubjectId>('all');

  useEffect(() => {
    let cancelled = false;
    const checkStatusAndSession = async () => {
      try {
        const statusRes = await fetch('/api/admin/status');
        const statusData = await safeReadJson<{ configured?: boolean }>(statusRes);
        if (!cancelled && statusRes.ok && statusData && typeof statusData.configured === 'boolean') {
          setAuthConfigured(statusData.configured);
        }

        if (!token) {
          if (!cancelled) setIsOwner(false);
          return;
        }

        const verifyRes = await fetch('/api/admin/verify', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const verifyData = await safeReadJson<{ authenticated?: boolean }>(verifyRes);
        const authed = Boolean(verifyRes.ok && verifyData?.authenticated);
        if (!cancelled) {
          setIsOwner(authed);
          if (!authed) {
            onAdminTokenChange(null);
          }
        }
      } catch {
        if (!cancelled) setIsOwner(false);
      } finally {
        if (!cancelled) setVerifying(false);
      }
    };
    checkStatusAndSession();
    return () => {
      cancelled = true;
    };
  }, [token, onAdminTokenChange]);

  // Keep subject-scoped dropdowns synced
  useEffect(() => {
    const sets = bank.examSets.filter((s) => s.subjectId === mSubject);
    const topics = bank.topics.filter((t) => t.subjectId === mSubject);
    const lessons = bank.lessons.filter((l) => l.subjectId === mSubject);
    setMExamSetId(sets[0]?.id ?? '');
    setMTopicId(topics[0]?.id ?? '');
    setMLessonId(lessons[0]?.id ?? '');
  }, [mSubject, bank.examSets, bank.topics, bank.lessons]);

  const handleSetup = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const trimmed = passcode.trim();
    if (trimmed.length < 8) {
      setAuthError('Mật mã quản trị cần có ít nhất 8 ký tự.');
      return;
    }
    if (trimmed !== confirmPasscode.trim()) {
      setAuthError('Mật mã xác nhận không khớp.');
      return;
    }
    setLoginBusy(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: trimmed, confirmPasscode: confirmPasscode.trim() }),
      });
      const data = await safeReadJson<{ token?: string; error?: string }>(res);
      if (!data) {
        throw new Error('Máy chủ quản trị tạm thời không phản hồi. Vui lòng thử lại sau giây lát.');
      }
      if (!res.ok) {
        if (res.status === 403) {
          setAuthConfigured(true);
        }
        throw new Error(data.error || 'Thiết lập mật mã không thành công.');
      }
      if (!data.token) {
        throw new Error('Không nhận được phiên xác thực từ máy chủ.');
      }
      setAuthConfigured(true);
      onAdminTokenChange(data.token);
      setIsOwner(true);
      setPasscode('');
      setConfirmPasscode('');
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Lỗi thiết lập mật mã chủ sở hữu.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!passcode.trim()) {
      setAuthError('Vui lòng nhập mật mã chủ sở hữu.');
      return;
    }
    setLoginBusy(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await safeReadJson<{ token?: string; error?: string; needsSetup?: boolean }>(res);
      if (!data) {
        throw new Error('Máy chủ quản trị tạm thời không phản hồi. Vui lòng thử lại sau giây lát.');
      }
      if (!res.ok) {
        if (data.needsSetup) {
          setAuthConfigured(false);
        }
        throw new Error(data.error || 'Đăng nhập không thành công.');
      }
      if (!data.token) {
        throw new Error('Không nhận được phiên xác thực từ máy chủ.');
      }
      onAdminTokenChange(data.token);
      setIsOwner(true);
      setPasscode('');
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Lỗi xác thực chủ sở hữu.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    onAdminTokenChange(null);
    setIsOwner(false);
  };

  const handleUploadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setUploadStatus(null);
    if (!uploadFile) {
      setUploadStatus({ type: 'err', text: 'Vui lòng chọn tệp PDF hoặc Word (.docx) bộ đề.' });
      return;
    }

    setUploadBusy(true);
    try {
      const formData = new FormData();
      formData.append('file', uploadFile);
      formData.append('subjectId', uploadSubject);
      if (uploadTitle.trim()) {
        formData.append('examTitle', uploadTitle.trim());
      }

      const res = await fetch('/api/admin/upload-exam', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await safeReadJson<{
        bank?: QuestionBankData;
        examSet?: { title: string };
        addedCount?: number;
        error?: string;
      }>(res);
      if (!data) {
        throw new Error('Máy chủ tạm thời không phản hồi khi tải tệp. Vui lòng thử lại.');
      }
      if (res.status === 401) {
        onAdminTokenChange(null);
        setIsOwner(false);
        throw new Error(data.error || 'Phiên quản trị đã hết hạn. Vui lòng đăng nhập lại.');
      }
      if (!res.ok || !data.bank || !data.examSet) {
        throw new Error(data.error || 'Không thể xử lý tệp tải lên.');
      }
      onBankUpdated(data.bank);
      setUploadFile(null);
      setUploadTitle('');
      setUploadStatus({
        type: 'ok',
        text: `Đã tạo bộ đề “${data.examSet.title}” và thêm thành công ${data.addedCount ?? 0} câu hỏi vào ngân hàng!`,
      });
    } catch (err: unknown) {
      setUploadStatus({
        type: 'err',
        text: err instanceof Error ? err.message : 'Lỗi khi tải tệp bộ đề.',
      });
    } finally {
      setUploadBusy(false);
    }
  };

  const handleManualAdd = async (e: FormEvent) => {
    e.preventDefault();
    setManualStatus(null);
    if (!mPrompt.trim()) {
      setManualStatus({ type: 'err', text: 'Vui lòng nhập nội dung câu hỏi.' });
      return;
    }

    const opts =
      mKind === 'mcq'
        ? [mOptA, mOptB, mOptC, mOptD]
            .map((t, i) => ({ id: `opt-${i + 1}`, text: t.trim() }))
            .filter((o) => o.text.length > 0)
        : undefined;

    if (mKind === 'mcq' && (!opts || opts.length < 2)) {
      setManualStatus({
        type: 'err',
        text: 'Câu trắc nghiệm cần nhập ít nhất 2 phương án trả lời.',
      });
      return;
    }

    setManualBusy(true);
    try {
      const res = await fetch('/api/admin/questions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          subjectId: mSubject,
          examSetId: mExamSetId,
          topicId: mTopicId,
          lessonId: mLessonId,
          kind: mKind,
          prompt: mPrompt.trim(),
          diagramType: mDiagram || undefined,
          options: opts,
          correctOptionId: opts ? opts[Math.min(mCorrectIdx, opts.length - 1)]?.id : undefined,
          explanation: mExplanation.trim(),
          difficulty: 'co-ban',
        }),
      });
      const data = await safeReadJson<{ bank?: QuestionBankData; error?: string }>(res);
      if (!data) {
        throw new Error('Máy chủ tạm thời không phản hồi. Vui lòng thử lại.');
      }
      if (res.status === 401) {
        onAdminTokenChange(null);
        setIsOwner(false);
        throw new Error(data.error || 'Phiên quản trị đã hết hạn. Vui lòng đăng nhập lại.');
      }
      if (!res.ok || !data.bank) {
        throw new Error(data.error || 'Không thể lưu câu hỏi mới.');
      }
      onBankUpdated(data.bank);
      setMPrompt('');
      setMOptA('');
      setMOptB('');
      setMOptC('');
      setMOptD('');
      setMExplanation('');
      setManualStatus({
        type: 'ok',
        text: 'Đã thêm câu hỏi mới vào ngân hàng thành công!',
      });
    } catch (err: unknown) {
      setManualStatus({
        type: 'err',
        text: err instanceof Error ? err.message : 'Lỗi khi thêm câu hỏi.',
      });
    } finally {
      setManualBusy(false);
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/questions/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await safeReadJson<{ bank?: QuestionBankData }>(res);
      if (res.status === 401) {
        onAdminTokenChange(null);
        setIsOwner(false);
        return;
      }
      if (res.ok && data?.bank) {
        onBankUpdated(data.bank);
      }
    } catch {
      // Handled silently on UI refresh
    }
  };

  if (verifying) {
    return (
      <section className="relative z-10 max-w-xl mx-auto px-4 py-14 text-center">
        <div className="skylab-panel rounded-3xl p-8">
          <p className="text-base font-semibold text-[#2A507A]">
            Đang kiểm tra quyền chủ sở hữu...
          </p>
        </div>
      </section>
    );
  }

  // OWNER-ONLY GATE (First-run claim OR Locked login — zero leaked passcodes or hints)
  if (!isOwner) {
    return (
      <section className="relative z-10 max-w-lg mx-auto px-4 py-10">
        <div className="skylab-panel rounded-3xl p-6 sm:p-8">
          <div className="flex items-center gap-4 mb-5">
            <PipiMascot mood="idle" size={76} />
            <div>
              <h1 className="font-display font-extrabold text-2xl text-[#0F2440]">
                {authConfigured
                  ? 'Khu vực Quản trị Chủ sở hữu'
                  : 'Thiết lập Mật mã Chủ sở hữu'}
              </h1>
              <p className="text-sm text-[#4B6B8A]">
                {authConfigured
                  ? 'Chỉ chủ sở hữu (Fb Sương Bạch) mới có quyền cập nhật ngân hàng câu hỏi và tải bộ đề PDF/Word.'
                  : 'Tạo mật mã bí mật lần đầu để bảo vệ khu vực quản trị (chỉ thực hiện một lần duy nhất).'}
              </p>
            </div>
          </div>

          {!authConfigured ? (
            <form onSubmit={handleSetup} className="space-y-4">
              <div>
                <label
                  htmlFor="owner-setup-passcode"
                  className="block text-sm font-bold text-[#0F2440] mb-1.5"
                >
                  Tạo mật mã chủ sở hữu (tối thiểu 8 ký tự)
                </label>
                <input
                  id="owner-setup-passcode"
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Nhập mật mã quản trị mới..."
                  className="w-full rounded-xl border-2 border-[#BBD9F5] bg-white px-4 py-2.5 text-base text-[#0F2440] focus:border-[#0284C7] focus:outline-none"
                  autoComplete="new-password"
                />
              </div>

              <div>
                <label
                  htmlFor="owner-setup-confirm"
                  className="block text-sm font-bold text-[#0F2440] mb-1.5"
                >
                  Xác nhận mật mã chủ sở hữu
                </label>
                <input
                  id="owner-setup-confirm"
                  type="password"
                  value={confirmPasscode}
                  onChange={(e) => setConfirmPasscode(e.target.value)}
                  placeholder="Nhập lại mật mã quản trị..."
                  className="w-full rounded-xl border-2 border-[#BBD9F5] bg-white px-4 py-2.5 text-base text-[#0F2440] focus:border-[#0284C7] focus:outline-none"
                  autoComplete="new-password"
                />
              </div>

              {authError && (
                <p className="text-sm font-semibold text-[#BE123C]" role="alert">
                  {authError}
                </p>
              )}

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={loginBusy}
                  className="skylab-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-bold text-sm cursor-pointer disabled:opacity-60"
                >
                  <Lock className="w-4 h-4" />
                  <span>{loginBusy ? 'Đang thiết lập...' : 'Thiết lập & Mở khóa'}</span>
                </button>
                <button
                  type="button"
                  onClick={onBackHome}
                  className="px-4 py-2.5 rounded-xl bg-white hover:bg-[#F0F8FF] text-[#2A507A] font-semibold text-sm border-2 border-[#CBE0F5] cursor-pointer"
                >
                  Quay lại
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="owner-passcode"
                  className="block text-sm font-bold text-[#0F2440] mb-1.5"
                >
                  Mật mã chủ sở hữu
                </label>
                <input
                  id="owner-passcode"
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Nhập mật mã quản trị..."
                  className="w-full rounded-xl border-2 border-[#BBD9F5] bg-white px-4 py-2.5 text-base text-[#0F2440] focus:border-[#0284C7] focus:outline-none"
                  autoComplete="current-password"
                />
              </div>

              {authError && (
                <p className="text-sm font-semibold text-[#BE123C]" role="alert">
                  {authError}
                </p>
              )}

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={loginBusy}
                  className="skylab-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-bold text-sm cursor-pointer disabled:opacity-60"
                >
                  <Lock className="w-4 h-4" />
                  <span>{loginBusy ? 'Đang xác thực...' : 'Mở khóa quản trị'}</span>
                </button>
                <button
                  type="button"
                  onClick={onBackHome}
                  className="px-4 py-2.5 rounded-xl bg-white hover:bg-[#F0F8FF] text-[#2A507A] font-semibold text-sm border-2 border-[#CBE0F5] cursor-pointer"
                >
                  Quay lại
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    );
  }

  const subjectSets = bank.examSets.filter((s) => s.subjectId === mSubject);
  const subjectTopics = bank.topics.filter((t) => t.subjectId === mSubject);
  const subjectLessons = bank.lessons.filter((l) => l.subjectId === mSubject);
  const managedQuestions =
    filterSubject === 'all'
      ? bank.questions
      : bank.questions.filter((q) => q.subjectId === filterSubject);

  return (
    <section className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-6">
      {/* Owner Header Strip */}
      <div className="skylab-panel rounded-3xl p-5 sm:p-6 mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#D1FAE5] border-2 border-[#6EE7B7] flex items-center justify-center text-[#047857]">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display font-extrabold text-xl sm:text-2xl text-[#0F2440]">
              Trung tâm Quản trị Ngân hàng Câu hỏi
            </h1>
            <p className="text-xs sm:text-sm text-[#4B6B8A]">
              Chủ sở hữu: Fb Sương Bạch · {bank.examSets.length} bộ đề · {bank.questions.length} câu hỏi
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FFF1F2] hover:bg-[#FFE4E6] text-[#9F1239] font-bold text-sm border border-[#FDA4AF] transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Đăng xuất chủ sở hữu</span>
        </button>
      </div>

      {/* Segmented Control Tabs */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-2xl bg-white border-2 border-[#CBE0F5] mb-6">
        <button
          type="button"
          onClick={() => setActiveTab('upload')}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'upload'
              ? 'bg-[#0284C7] text-white'
              : 'text-[#2A507A] hover:bg-[#F0F8FF]'
          }`}
        >
          Tải bộ đề PDF / Word
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('manual')}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'manual'
              ? 'bg-[#0284C7] text-white'
              : 'text-[#2A507A] hover:bg-[#F0F8FF]'
          }`}
        >
          Thêm câu hỏi thủ công
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('manage')}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'manage'
              ? 'bg-[#0284C7] text-white'
              : 'text-[#2A507A] hover:bg-[#F0F8FF]'
          }`}
        >
          Danh sách câu hỏi ({bank.questions.length})
        </button>
      </div>

      {/* TAB 1: UPLOAD PDF / WORD */}
      {activeTab === 'upload' && (
        <form onSubmit={handleUploadSubmit} className="skylab-panel rounded-3xl p-6 sm:p-7 space-y-5">
          <div>
            <h2 className="font-display font-bold text-xl text-[#0F2440]">
              Tải lên file PDF hoặc Word (.docx) bộ đề
            </h2>
            <p className="text-sm text-[#4B6B8A] mt-1">
              Hệ thống AI sẽ tự động trích xuất câu trắc nghiệm, câu tự luận, công thức toán học chuẩn LaTeX và phân loại theo chuyên đề, bài học SGK Lớp 4.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="upload-subject" className="block text-sm font-bold text-[#0F2440] mb-1.5">
                Môn học của bộ đề
              </label>
              <select
                id="upload-subject"
                value={uploadSubject}
                onChange={(e) => setUploadSubject(e.target.value as SubjectId)}
                className="w-full rounded-xl border-2 border-[#BBD9F5] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#0F2440]"
              >
                {bank.subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="upload-title" className="block text-sm font-bold text-[#0F2440] mb-1.5">
                Tên bộ đề hiển thị
              </label>
              <input
                id="upload-title"
                type="text"
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                placeholder="Ví dụ: Bộ đề cuối HK1 - Toán Đề số 3"
                className="w-full rounded-xl border-2 border-[#BBD9F5] bg-white px-3.5 py-2.5 text-sm text-[#0F2440]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="exam-file-input"
              className="flex flex-col items-center justify-center p-8 rounded-2xl border-2 border-dashed border-[#7DD3FC] bg-[#F4FAFF] hover:bg-[#E8F5FE] transition-colors cursor-pointer text-center"
            >
              <FileUp className="w-10 h-10 text-[#0284C7] mb-2" />
              <span className="font-bold text-[#0F2440] text-base">
                {uploadFile ? uploadFile.name : 'Nhấn để chọn tệp PDF, Word (.docx) hoặc .txt'}
              </span>
              <span className="text-xs text-[#5B7A99] mt-1">
                Dung lượng tối đa 12 MB · Hỗ trợ công thức toán học và câu tự luận
              </span>
              <input
                id="exam-file-input"
                type="file"
                accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)}
                className="sr-only"
              />
            </label>
          </div>

          {uploadStatus && (
            <div
              role="status"
              className={`p-4 rounded-2xl text-sm font-semibold border-2 ${
                uploadStatus.type === 'ok'
                  ? 'bg-[#ECFDF5] border-[#6EE7B7] text-[#065F46]'
                  : 'bg-[#FFF1F2] border-[#FDA4AF] text-[#9F1239]'
              }`}
            >
              {uploadStatus.text}
            </div>
          )}

          <button
            type="submit"
            disabled={uploadBusy}
            className="skylab-btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white font-bold text-sm sm:text-base cursor-pointer disabled:opacity-60"
          >
            <Upload className="w-4 h-4" />
            <span>{uploadBusy ? 'AI đang đọc và tạo bộ đề...' : 'Tải lên & Trích xuất câu hỏi bằng AI'}</span>
          </button>
        </form>
      )}

      {/* TAB 2: MANUAL ADD QUESTION */}
      {activeTab === 'manual' && (
        <form onSubmit={handleManualAdd} className="skylab-panel rounded-3xl p-6 sm:p-7 space-y-4">
          <h2 className="font-display font-bold text-xl text-[#0F2440]">
            Thêm câu hỏi mới (hỗ trợ công thức LaTeX $...$ và hình vẽ)
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label htmlFor="m-subject" className="block text-xs font-bold text-[#4B6B8A] mb-1">
                Môn học
              </label>
              <select
                id="m-subject"
                value={mSubject}
                onChange={(e) => setMSubject(e.target.value as SubjectId)}
                className="w-full rounded-xl border-2 border-[#BBD9F5] bg-white px-3 py-2 text-sm font-semibold"
              >
                {bank.subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="m-kind" className="block text-xs font-bold text-[#4B6B8A] mb-1">
                Loại câu hỏi
              </label>
              <select
                id="m-kind"
                value={mKind}
                onChange={(e) => setMKind(e.target.value as 'mcq' | 'essay')}
                className="w-full rounded-xl border-2 border-[#BBD9F5] bg-white px-3 py-2 text-sm font-semibold"
              >
                <option value="mcq">Trắc nghiệm (A/B/C/D)</option>
                <option value="essay">Tự luận (AI gợi ý 3 bước)</option>
              </select>
            </div>

            <div>
              <label htmlFor="m-set" className="block text-xs font-bold text-[#4B6B8A] mb-1">
                Thuộc bộ đề
              </label>
              <select
                id="m-set"
                value={mExamSetId}
                onChange={(e) => setMExamSetId(e.target.value)}
                className="w-full rounded-xl border-2 border-[#BBD9F5] bg-white px-3 py-2 text-sm"
              >
                {subjectSets.map((s) => (
                  <option key={s.id} value={s.id}>{s.title}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="m-topic" className="block text-xs font-bold text-[#4B6B8A] mb-1">
                Chuyên đề
              </label>
              <select
                id="m-topic"
                value={mTopicId}
                onChange={(e) => setMTopicId(e.target.value)}
                className="w-full rounded-xl border-2 border-[#BBD9F5] bg-white px-3 py-2 text-sm"
              >
                {subjectTopics.map((t) => (
                  <option key={t.id} value={t.id}>{t.title}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="m-lesson" className="block text-xs font-bold text-[#4B6B8A] mb-1">
                Bài học SGK
              </label>
              <select
                id="m-lesson"
                value={mLessonId}
                onChange={(e) => setMLessonId(e.target.value)}
                className="w-full rounded-xl border-2 border-[#BBD9F5] bg-white px-3 py-2 text-sm"
              >
                {subjectLessons.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.lessonCode}: {l.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="m-diagram" className="block text-xs font-bold text-[#4B6B8A] mb-1">
                Hình vẽ minh họa (nếu cần)
              </label>
              <select
                id="m-diagram"
                value={mDiagram}
                onChange={(e) => setMDiagram(e.target.value as '' | DiagramType)}
                className="w-full rounded-xl border-2 border-[#BBD9F5] bg-white px-3 py-2 text-sm"
              >
                {DIAGRAM_OPTIONS.map((d) => (
                  <option key={d.value} value={d.value}>{d.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="m-prompt" className="block text-xs font-bold text-[#4B6B8A] mb-1">
              Nội dung câu hỏi (dùng $...$ cho công thức toán, ví dụ: $\frac&#123;1&#125;&#123;4&#125;$ thế kỉ)
            </label>
            <textarea
              id="m-prompt"
              rows={3}
              value={mPrompt}
              onChange={(e) => setMPrompt(e.target.value)}
              placeholder="Nhập đề bài..."
              className="w-full rounded-xl border-2 border-[#BBD9F5] bg-white px-3.5 py-2.5 text-sm"
            />
            {mPrompt.trim() && (
              <div className="mt-2 p-3 rounded-xl bg-[#F4FAFF] border border-[#CBE0F5] text-sm">
                <span className="text-xs font-bold text-[#0369A1] mr-2">Xem trước công thức:</span>
                <MathText text={mPrompt} />
              </div>
            )}
          </div>

          {mKind === 'mcq' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: 'Phương án 1', val: mOptA, set: setMOptA, idx: 0 },
                { label: 'Phương án 2', val: mOptB, set: setMOptB, idx: 1 },
                { label: 'Phương án 3', val: mOptC, set: setMOptC, idx: 2 },
                { label: 'Phương án 4', val: mOptD, set: setMOptD, idx: 3 },
              ].map((item) => (
                <div key={item.idx}>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor={`m-opt-${item.idx}`}
                      className="text-xs font-bold text-[#4B6B8A]"
                    >
                      {item.label}
                    </label>
                    <label className="inline-flex items-center gap-1 text-xs font-semibold text-[#047857] cursor-pointer">
                      <input
                        type="radio"
                        name="correct-opt"
                        checked={mCorrectIdx === item.idx}
                        onChange={() => setMCorrectIdx(item.idx)}
                      />
                      <span>Đáp án đúng</span>
                    </label>
                  </div>
                  <input
                    id={`m-opt-${item.idx}`}
                    type="text"
                    value={item.val}
                    onChange={(e) => item.set(e.target.value)}
                    className="w-full rounded-xl border-2 border-[#BBD9F5] bg-white px-3 py-2 text-sm"
                  />
                </div>
              ))}
            </div>
          )}

          <div>
            <label htmlFor="m-explain" className="block text-xs font-bold text-[#4B6B8A] mb-1">
              Giải thích / Đáp án mẫu
            </label>
            <textarea
              id="m-explain"
              rows={2}
              value={mExplanation}
              onChange={(e) => setMExplanation(e.target.value)}
              placeholder="Nhập hướng dẫn giải chuẩn để hiển thị sau khi học sinh làm xong..."
              className="w-full rounded-xl border-2 border-[#BBD9F5] bg-white px-3.5 py-2 text-sm"
            />
          </div>

          {manualStatus && (
            <div
              role="status"
              className={`p-3.5 rounded-xl text-sm font-semibold border ${
                manualStatus.type === 'ok'
                  ? 'bg-[#ECFDF5] border-[#6EE7B7] text-[#065F46]'
                  : 'bg-[#FFF1F2] border-[#FDA4AF] text-[#9F1239]'
              }`}
            >
              {manualStatus.text}
            </div>
          )}

          <button
            type="submit"
            disabled={manualBusy}
            className="skylab-btn-emerald inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-bold text-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{manualBusy ? 'Đang lưu...' : 'Lưu câu hỏi vào ngân hàng'}</span>
          </button>
        </form>
      )}

      {/* TAB 3: MANAGE BANK */}
      {activeTab === 'manage' && (
        <div className="skylab-panel rounded-3xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="font-display font-bold text-xl text-[#0F2440]">
              Ngân hàng câu hỏi hiện có
            </h2>
            <select
              aria-label="Lọc câu hỏi theo môn"
              value={filterSubject}
              onChange={(e) => setFilterSubject(e.target.value as 'all' | SubjectId)}
              className="rounded-xl border-2 border-[#BBD9F5] bg-white px-3 py-2 text-sm font-semibold text-[#0F2440]"
            >
              <option value="all">Tất cả các môn ({bank.questions.length})</option>
              {bank.subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({bank.questions.filter((q) => q.subjectId === s.id).length})
                </option>
              ))}
            </select>
          </div>

          <div className="divide-y divide-[#E4F0FB]">
            {managedQuestions.map((q) => {
              const subj = bank.subjects.find((s) => s.id === q.subjectId);
              return (
                <div key={q.id} className="py-3.5 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#5B7A99] mb-1">
                      {subj?.name} ·{' '}
                      {q.kind === 'mcq'
                        ? 'Trắc nghiệm'
                        : q.kind === 'true-false'
                          ? 'Trắc nghiệm Đ/S'
                          : 'Tự luận'}{' '}
                      · {q.points} điểm
                    </p>
                    <p className="text-sm font-semibold text-[#0F2440]">
                      <MathText text={q.prompt} />
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteQuestion(q.id)}
                    aria-label={`Xóa câu hỏi ${q.id}`}
                    className="p-2 rounded-xl text-[#BE123C] hover:bg-[#FFF1F2] border border-transparent hover:border-[#FDA4AF] transition-colors shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
