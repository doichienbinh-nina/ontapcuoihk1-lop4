import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import mammoth from 'mammoth';
import multer from 'multer';
import { SEED_QUESTION_BANK } from './src/data/seedQuestionBank.ts';
import type { ExamSet, Question, QuestionBankData, SubjectId } from './src/types.ts';
import { createAdminAuthManager } from './src/utils/adminAuth.ts';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'question-bank.json');
const ADMIN_AUTH_FILE = path.join(DATA_DIR, 'admin-auth.json');

const adminAuth = createAdminAuthManager({
  authFilePath: ADMIN_AUTH_FILE,
});

function extractBearer(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return undefined;
  return header.slice(7).trim();
}

function requireOwner(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearer(req);
  if (!adminAuth.verifySessionToken(token)) {
    res.status(401).json({
      error: 'Chỉ chủ sở hữu mới có quyền truy cập khu vực quản trị.',
    });
    return;
  }
  next();
}

function isCustomAdminId(id: string): boolean {
  return id.includes('-upload-') || id.includes('-custom-') || id.includes('-set-');
}

function loadQuestionBank(): QuestionBankData {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(SEED_QUESTION_BANK, null, 2), 'utf8');
      return structuredClone(SEED_QUESTION_BANK);
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as QuestionBankData;
    if (!parsed || !Array.isArray(parsed.questions) || !Array.isArray(parsed.subjects)) {
      return structuredClone(SEED_QUESTION_BANK);
    }

    const currentVersion = parsed.seedVersion ?? 1;
    const targetVersion = SEED_QUESTION_BANK.seedVersion ?? 1;
    if (currentVersion < targetVersion) {
      const upgraded = structuredClone(SEED_QUESTION_BANK);
      const customSets = (parsed.examSets ?? []).filter((s) => isCustomAdminId(s.id));
      const customQuestions = (parsed.questions ?? []).filter((q) => isCustomAdminId(q.id));
      upgraded.examSets = [...customSets, ...upgraded.examSets];
      upgraded.questions = [...upgraded.questions, ...customQuestions];
      fs.writeFileSync(DATA_FILE, JSON.stringify(upgraded, null, 2), 'utf8');
      return upgraded;
    }

    return parsed;
  } catch {
    return structuredClone(SEED_QUESTION_BANK);
  }
}

function saveQuestionBank(bank: QuestionBankData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(bank, null, 2), 'utf8');
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 12 * 1024 * 1024 },
});

const VALID_SUBJECTS: SubjectId[] = [
  'toan',
  'tieng-viet',
  'khoa-hoc',
  'lich-su-dia-ly',
  'cong-nghe',
];

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '4mb' }));

  // 1. Public Question Bank API
  app.get('/api/bank', (_req, res) => {
    const bank = loadQuestionBank();
    res.json(bank);
  });

  // 2. Owner-only Admin Auth APIs (no hardcoded passcodes; server-verified only)
  app.get('/api/admin/status', (_req, res) => {
    res.json({ configured: adminAuth.isConfigured() });
  });

  app.post('/api/admin/setup', (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    const confirmPasscode =
      typeof req.body?.confirmPasscode === 'string' ? req.body.confirmPasscode : '';

    if (passcode.trim() !== confirmPasscode.trim()) {
      res.status(400).json({ error: 'Mật mã xác nhận không khớp.' });
      return;
    }

    try {
      const result = adminAuth.claimInitialPasscode(passcode);
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      const token = adminAuth.createSessionToken();
      res.status(201).json({ token, ownerName: 'Fb Sương Bạch' });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      console.error('Admin Setup Error:', msg);
      res.status(500).json({ error: 'Không thể lưu thiết lập mật mã quản trị lúc này.' });
    }
  });

  app.post('/api/admin/login', (req, res) => {
    const clientKey = req.ip || 'unknown';
    const rateCheck = adminAuth.checkRateLimit(clientKey);
    if (!rateCheck.allowed) {
      res.status(429).json({
        error: 'Thử sai mật mã quá nhiều lần. Vui lòng đợi ít phút rồi thử lại.',
      });
      return;
    }

    if (!adminAuth.isConfigured()) {
      res.status(409).json({
        error: 'Chủ sở hữu chưa thiết lập mật mã quản trị. Vui lòng hoàn tất thiết lập lần đầu.',
        needsSetup: true,
      });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'Vui lòng nhập mật mã chủ sở hữu.' });
      return;
    }

    const valid = adminAuth.verifyPasscode(passcode);
    if (!valid) {
      adminAuth.recordFailedAttempt(clientKey);
      res.status(403).json({
        error: 'Mật mã không đúng. Chỉ chủ sở hữu mới được vào khu vực quản trị.',
      });
      return;
    }

    adminAuth.clearFailedAttempts(clientKey);
    const token = adminAuth.createSessionToken();
    res.json({ token, ownerName: 'Fb Sương Bạch' });
  });

  app.get('/api/admin/verify', (req, res) => {
    const token = extractBearer(req);
    const authenticated = adminAuth.verifySessionToken(token);
    res.json({ authenticated, ownerName: authenticated ? 'Fb Sương Bạch' : null });
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = extractBearer(req);
    adminAuth.revokeSessionToken(token);
    res.json({ ok: true });
  });

  // 3. AI 3-Step Guided Essay Solution API (Server-side Gemini)
  app.post('/api/ai/essay-guide', async (req, res) => {
    try {
      const { questionId, studentAnswer, prompt, subjectName, referenceExplanation } = req.body ?? {};
      const cleanedAnswer = typeof studentAnswer === 'string' ? studentAnswer.trim() : '';

      if (cleanedAnswer.length < 3) {
        res.status(400).json({
          error: 'Em cần nhập bài làm tự luận của mình trước khi mở khóa hướng dẫn giải nhé!',
        });
        return;
      }

      const bank = loadQuestionBank();
      const matchedQuestion = bank.questions.find((q) => q.id === questionId);
      const finalPrompt = matchedQuestion?.prompt || (typeof prompt === 'string' ? prompt : '');
      const sourceMatrixAnswer =
        matchedQuestion?.essayGuideReference?.step3FinalAnswer?.trim() ||
        matchedQuestion?.explanation?.trim() ||
        (typeof referenceExplanation === 'string' ? referenceExplanation.trim() : '');
      const refStep1 = matchedQuestion?.essayGuideReference?.step1Analysis?.trim() || '';
      const refStep2 = matchedQuestion?.essayGuideReference?.step2Method?.trim() || '';
      const finalRef = [
        matchedQuestion?.explanation ? `Giải thích nguồn: ${matchedQuestion.explanation}` : '',
        sourceMatrixAnswer ? `Đáp án & thang điểm chấm theo ma trận nguồn:\n${sourceMatrixAnswer}` : '',
      ]
        .filter(Boolean)
        .join('\n\n');

      try {
        const ai = getGeminiClient();
        const systemInstruction = `Bạn là một giáo viên Tiểu học Việt Nam có 20 năm kinh nghiệm dạy Lớp 4, giọng điệu vui tươi, gần gũi, khích lệ học sinh.
Nhiệm vụ: Chia nhỏ hướng dẫn giải bài tự luận thành ĐÚNG 3 BƯỚC rõ ràng để học sinh tự suy luận, BẮT BUỘC bám sát tuyệt đối Đáp án & thang điểm chấm theo ma trận nguồn (không tự bịa số liệu hay thay đổi ý chấm):
- step1Analysis (Bước 1 - Phân tích đề bài): Chỉ ra đề cho biết gì, hỏi gì, những từ khóa quan trọng, đồng thời nhận xét nhẹ nhàng, chính xác về bài làm học sinh đã viết so với yêu cầu ma trận.
- step2Method (Bước 2 - Phương pháp giải): Hướng dẫn cách suy nghĩ, công thức hoặc dàn ý từng bước để học sinh tự kiểm tra cách làm (chưa vội đọc kết quả cuối).
- step3FinalAnswer (Bước 3 - Đáp án chuẩn theo ma trận): Giữ nguyên chính xác từng ý, từng bước và mức điểm thành phần theo Đáp án nguồn.
- encouragement: Một câu khen ngợi hoặc động viên ngắn gọn.
Nếu có công thức toán học, viết bằng LaTeX đặt trong dấu $...$ (ví dụ: $(46 + 12) : 2 = 29\\text{ m}$). Trả lời hoàn toàn bằng tiếng Việt.`;

        const userContent = `Môn học: ${subjectName || 'Lớp 4 HK1'}
Đề bài: ${finalPrompt}
${finalRef}
Bài làm của học sinh: "${cleanedAnswer}"

Hãy phân tích và tạo hướng dẫn giải 3 bước phù hợp với học sinh Lớp 4.`;

        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: userContent,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                step1Analysis: {
                  type: Type.STRING,
                  description: 'Bước 1: Phân tích đề bài và nhận xét nhẹ nhàng bài làm của học sinh.',
                },
                step2Method: {
                  type: Type.STRING,
                  description: 'Bước 2: Phương pháp giải, công thức hoặc dàn ý suy luận từng bước.',
                },
                step3FinalAnswer: {
                  type: Type.STRING,
                  description: 'Bước 3: Đáp án chuẩn và thang điểm theo ma trận đề nguồn.',
                },
                encouragement: {
                  type: Type.STRING,
                  description: 'Lời khen ngợi, động viên học sinh lớp 4.',
                },
              },
              required: ['step1Analysis', 'step2Method', 'step3FinalAnswer', 'encouragement'],
            },
          },
        });

        const rawText = (response.text ?? '').trim();
        const parsed = JSON.parse(rawText);
        res.json({
          ...parsed,
          // Always lock Step 3 to the authoritative source PDF answer & matrix rubric when present
          step3FinalAnswer: sourceMatrixAnswer || parsed.step3FinalAnswer,
        });
      } catch (aiErr: unknown) {
        const msg = aiErr instanceof Error ? aiErr.message : 'Unknown error';
        console.error('AI Essay Guide Fallback:', msg);
        if (sourceMatrixAnswer) {
          res.json({
            step1Analysis:
              refStep1 ||
              'Em đã hoàn thành phần bài làm của mình. Hãy kiểm tra lại xem bài viết đã trả lời đủ các ý chính mà đề bài yêu cầu chưa nhé!',
            step2Method:
              refStep2 ||
              'Đọc kĩ từng ý hỏi trong đề bài, trình bày lần lượt từng bước hoặc từng luận điểm rõ ràng để đạt trọn điểm thành phần theo ma trận.',
            step3FinalAnswer: sourceMatrixAnswer,
            encouragement:
              'Rất đáng khen tinh thần tự giác làm bài của em! Hãy đối chiếu kĩ từng ý với đáp án chuẩn theo ma trận để tự chấm điểm chính xác nhé.',
          });
          return;
        }
        if (msg === 'GEMINI_API_KEY_MISSING') {
          res.status(503).json({
            error:
              'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng thiết lập khóa trong Settings > Secrets để sử dụng trợ lý AI 3 bước.',
          });
          return;
        }
        res.status(500).json({
          error: 'Không thể kết nối trợ lý AI lúc này. Vui lòng thử lại sau ít phút.',
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      console.error('AI Essay Guide Error:', msg);
      res.status(500).json({
        error: 'Không thể xử lý yêu cầu hướng dẫn giải lúc này. Vui lòng thử lại sau ít phút.',
      });
    }
  });

  // 4. Admin Upload PDF / Word (.docx) Exam Set & Parse via Gemini
  app.post(
    '/api/admin/upload-exam',
    requireOwner,
    upload.single('file'),
    async (req, res) => {
      try {
        const file = req.file;
        const subjectId = (req.body?.subjectId || 'toan') as SubjectId;
        const examTitle =
          typeof req.body?.examTitle === 'string' && req.body.examTitle.trim()
            ? req.body.examTitle.trim()
            : file?.originalname.replace(/\.[^.]+$/, '') || 'Bộ đề mới tải lên';

        if (!file) {
          res.status(400).json({ error: 'Vui lòng chọn tệp PDF hoặc Word (.docx) để tải lên.' });
          return;
        }
        if (!VALID_SUBJECTS.includes(subjectId)) {
          res.status(400).json({ error: 'Môn học không hợp lệ.' });
          return;
        }

        const ext = path.extname(file.originalname).toLowerCase();
        const isPdf = ext === '.pdf' || file.mimetype === 'application/pdf';
        const isDocx =
          ext === '.docx' ||
          file.mimetype ===
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        const isTxt = ext === '.txt' || file.mimetype === 'text/plain';

        if (!isPdf && !isDocx && !isTxt) {
          res.status(400).json({
            error: 'Chỉ hỗ trợ tệp định dạng .pdf, .docx (Word) hoặc .txt.',
          });
          return;
        }

        const ai = getGeminiClient();
        const bank = loadQuestionBank();
        const subjectTopics = bank.topics.filter((t) => t.subjectId === subjectId);
        const subjectLessons = bank.lessons.filter((l) => l.subjectId === subjectId);

        const extractionPrompt = `Bạn là chuyên gia giáo dục Tiểu học Việt Nam. Hãy đọc toàn bộ nội dung đề ôn tập cuối HK1 Lớp 4 từ tài liệu đính kèm và trích xuất thành danh sách câu hỏi có cấu trúc JSON.
Quy tắc:
1. Phân loại mỗi câu là "mcq" (trắc nghiệm 4 đáp án) hoặc "essay" (tự luận).
2. Mọi công thức toán học, phân số, đơn vị diện tích, độ góc phải chuyển sang chuẩn LaTeX đặt trong cặp dấu $...$ (ví dụ: $\\frac{3}{4}$, $12\\text{ m}^2$, $90^\\circ$).
3. Với câu trắc nghiệm (mcq), cung cấp đúng 4 phương án (options) không chứa tiền tố "A.", "B.", "C.", "D." trong nội dung phương án, và xác định chính xác correctOptionIndex (0, 1, 2 hoặc 3).
4. Viết phần giải thích (explanation) rõ ràng cho học sinh lớp 4.
5. Chọn topicId phù hợp nhất trong danh sách sau: ${subjectTopics.map((t) => `${t.id} (${t.title})`).join('; ')}.
6. Chọn lessonId phù hợp nhất trong danh sách sau: ${subjectLessons.map((l) => `${l.id} (${l.lessonCode}: ${l.title})`).join('; ')}.
Trích xuất tối đa 15 câu hỏi tiêu biểu rõ ràng nhất từ tài liệu.`;

        const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> =
          [];

        if (isPdf) {
          parts.push({
            inlineData: {
              mimeType: 'application/pdf',
              data: file.buffer.toString('base64'),
            },
          });
          parts.push({ text: extractionPrompt });
        } else if (isDocx) {
          const result = await mammoth.extractRawText({ buffer: file.buffer });
          const docText = result.value.trim();
          if (!docText) {
            res.status(400).json({ error: 'Không đọc được nội dung văn bản từ tệp Word (.docx).' });
            return;
          }
          parts.push({ text: `${extractionPrompt}\n\n--- NỘI DUNG FILE WORD ---\n${docText}` });
        } else {
          const txtContent = file.buffer.toString('utf8').trim();
          if (!txtContent) {
            res.status(400).json({ error: 'Tệp văn bản trống.' });
            return;
          }
          parts.push({ text: `${extractionPrompt}\n\n--- NỘI DUNG TỆP ---\n${txtContent}` });
        }

        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: { parts },
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                examSubtitle: { type: Type.STRING },
                questions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      kind: { type: Type.STRING, description: '"mcq" or "essay"' },
                      prompt: { type: Type.STRING },
                      passage: { type: Type.STRING },
                      options: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      correctOptionIndex: { type: Type.INTEGER },
                      explanation: { type: Type.STRING },
                      topicId: { type: Type.STRING },
                      lessonId: { type: Type.STRING },
                      difficulty: {
                        type: Type.STRING,
                        description: '"co-ban", "van-dung", or "nang-cao"',
                      },
                    },
                    required: ['kind', 'prompt', 'explanation'],
                  },
                },
              },
              required: ['questions'],
            },
          },
        });

        const parsed = JSON.parse((response.text ?? '{}').trim()) as {
          examSubtitle?: string;
          questions?: Array<{
            kind: string;
            prompt: string;
            passage?: string;
            options?: string[];
            correctOptionIndex?: number;
            explanation: string;
            topicId?: string;
            lessonId?: string;
            difficulty?: string;
          }>;
        };

        if (!Array.isArray(parsed.questions) || parsed.questions.length === 0) {
          res.status(422).json({
            error: 'AI không tìm thấy câu hỏi rõ ràng trong tệp tải lên. Vui lòng kiểm tra lại tệp.',
          });
          return;
        }

        const newExamSetId = `${subjectId}-upload-${Date.now()}`;
        const defaultTopicId = subjectTopics[0]?.id || `${subjectId}-topic`;
        const defaultLessonId = subjectLessons[0]?.id || `${subjectId}-lesson`;

        const newExamSet: ExamSet = {
          id: newExamSetId,
          subjectId,
          title: examTitle,
          subtitle:
            parsed.examSubtitle ||
            `Bộ đề tải lên từ tệp ${file.originalname} (${parsed.questions.length} câu hỏi)`,
          durationMinutes: 40,
          level: 'Bộ đề giáo viên tải lên',
          createdAt: new Date().toISOString(),
        };

        const mappedQuestions: Question[] = parsed.questions.map((rawQ, idx) => {
          const isEssay = rawQ.kind === 'essay' || !rawQ.options || rawQ.options.length < 2;
          const qId = `${newExamSetId}-q${idx + 1}`;
          const validTopic = subjectTopics.some((t) => t.id === rawQ.topicId)
            ? rawQ.topicId!
            : defaultTopicId;
          const validLesson = subjectLessons.some((l) => l.id === rawQ.lessonId)
            ? rawQ.lessonId!
            : defaultLessonId;
          const difficulty =
            rawQ.difficulty === 'nang-cao' || rawQ.difficulty === 'van-dung'
              ? rawQ.difficulty
              : 'co-ban';

          if (isEssay) {
            return {
              id: qId,
              subjectId,
              examSetId: newExamSetId,
              topicId: validTopic,
              lessonId: validLesson,
              kind: 'essay',
              prompt: rawQ.prompt,
              passage: rawQ.passage || undefined,
              explanation: rawQ.explanation,
              points: 20,
              difficulty,
            };
          }

          const opts = (rawQ.options || []).slice(0, 4).map((text, optIdx) => ({
            id: `opt-${optIdx + 1}`,
            text: text.replace(/^[A-Da-d][.)]\s*/, '').trim(),
          }));
          const correctIdx =
            typeof rawQ.correctOptionIndex === 'number' &&
            rawQ.correctOptionIndex >= 0 &&
            rawQ.correctOptionIndex < opts.length
              ? rawQ.correctOptionIndex
              : 0;

          return {
            id: qId,
            subjectId,
            examSetId: newExamSetId,
            topicId: validTopic,
            lessonId: validLesson,
            kind: 'mcq',
            prompt: rawQ.prompt,
            passage: rawQ.passage || undefined,
            options: opts,
            correctOptionId: opts[correctIdx]?.id || 'opt-1',
            explanation: rawQ.explanation,
            points: 10,
            difficulty,
          };
        });

        bank.examSets.unshift(newExamSet);
        bank.questions.push(...mappedQuestions);
        saveQuestionBank(bank);

        res.json({
          examSet: newExamSet,
          addedCount: mappedQuestions.length,
          bank,
        });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Unknown error';
        console.error('Upload Exam Error:', msg);
        if (msg === 'GEMINI_API_KEY_MISSING') {
          res.status(503).json({
            error:
              'Chưa cấu hình GEMINI_API_KEY trên máy chủ để AI phân tích tệp PDF/Word. Bạn vẫn có thể thêm câu hỏi thủ công bên dưới.',
          });
          return;
        }
        res.status(500).json({
          error: `Lỗi khi phân tích tệp bộ đề: ${msg}`,
        });
      }
    }
  );

  // 5. Admin Manual Question CRUD
  app.post('/api/admin/questions', requireOwner, (req, res) => {
    const body = req.body as Partial<Question>;
    if (
      !body.subjectId ||
      !VALID_SUBJECTS.includes(body.subjectId) ||
      !body.prompt?.trim() ||
      !body.kind
    ) {
      res.status(400).json({ error: 'Vui lòng điền đầy đủ môn học, loại câu hỏi và nội dung đề bài.' });
      return;
    }

    const bank = loadQuestionBank();
    const subjectSets = bank.examSets.filter((s) => s.subjectId === body.subjectId);
    const subjectTopics = bank.topics.filter((t) => t.subjectId === body.subjectId);
    const subjectLessons = bank.lessons.filter((l) => l.subjectId === body.subjectId);

    const newQuestion: Question = {
      id: `${body.subjectId}-custom-${Date.now()}`,
      subjectId: body.subjectId,
      examSetId: body.examSetId || subjectSets[0]?.id || `${body.subjectId}-hk1-de1`,
      topicId: body.topicId || subjectTopics[0]?.id || '',
      lessonId: body.lessonId || subjectLessons[0]?.id || '',
      kind: body.kind,
      prompt: body.prompt.trim(),
      passage: body.passage?.trim() || undefined,
      diagramType: body.diagramType || undefined,
      diagramCaption: body.diagramCaption?.trim() || undefined,
      options:
        body.kind === 'mcq'
          ? (body.options || []).map((o, idx) => ({
              id: o.id || `opt-${idx + 1}`,
              text: o.text.trim(),
            }))
          : undefined,
      correctOptionId: body.kind === 'mcq' ? body.correctOptionId || 'opt-1' : undefined,
      explanation: body.explanation?.trim() || 'Xem lại kiến thức bài học tương ứng trong SGK Lớp 4.',
      points: body.kind === 'essay' ? 20 : 10,
      difficulty: body.difficulty || 'co-ban',
    };

    if (newQuestion.kind === 'mcq' && (!newQuestion.options || newQuestion.options.length < 2)) {
      res.status(400).json({ error: 'Câu trắc nghiệm cần ít nhất 2 phương án trả lời.' });
      return;
    }

    bank.questions.push(newQuestion);
    saveQuestionBank(bank);
    res.status(201).json({ question: newQuestion, bank });
  });

  app.delete('/api/admin/questions/:id', requireOwner, (req, res) => {
    const { id } = req.params;
    const bank = loadQuestionBank();
    const prevLen = bank.questions.length;
    bank.questions = bank.questions.filter((q) => q.id !== id);
    if (bank.questions.length === prevLen) {
      res.status(404).json({ error: 'Không tìm thấy câu hỏi cần xóa.' });
      return;
    }
    saveQuestionBank(bank);
    res.json({ deletedId: id, bank });
  });

  app.post('/api/admin/sets', requireOwner, (req, res) => {
    const { subjectId, title, subtitle, durationMinutes, level } = req.body ?? {};
    if (!VALID_SUBJECTS.includes(subjectId) || !title?.trim()) {
      res.status(400).json({ error: 'Vui lòng chọn môn học và nhập tên bộ đề.' });
      return;
    }
    const bank = loadQuestionBank();
    const newSet: ExamSet = {
      id: `${subjectId}-set-${Date.now()}`,
      subjectId,
      title: title.trim(),
      subtitle: subtitle?.trim() || '',
      durationMinutes: Number(durationMinutes) || 40,
      level: level?.trim() || 'Ôn luyện HK1',
      createdAt: new Date().toISOString(),
    };
    bank.examSets.unshift(newSet);
    saveQuestionBank(bank);
    res.status(201).json({ examSet: newSet, bank });
  });

  // Catch-all JSON 404 & error handler for /api/* so API routes never leak HTML
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Đường dẫn API không tồn tại.' });
  });

  app.use('/api', (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({ error: 'Dữ liệu gửi lên không hợp lệ.' });
      return;
    }
    const msg = err instanceof Error ? err.message : 'Lỗi máy chủ nội bộ.';
    console.error('API Error:', msg);
    res.status(500).json({ error: 'Đã xảy ra lỗi khi xử lý yêu cầu. Vui lòng thử lại.' });
  });

  // Vite middleware in development; static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sky Lab Lớp 4 server listening on http://localhost:${PORT}`);
  });
}

startServer();
