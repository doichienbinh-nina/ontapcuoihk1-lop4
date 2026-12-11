import type { QuestionBankData } from '../types.ts';
import {
  CONG_NGHE_EXAM_SETS,
  CONG_NGHE_LESSONS,
  CONG_NGHE_QUESTIONS,
  CONG_NGHE_TOPICS,
} from './congNgheBank.ts';
import {
  KHOA_HOC_EXAM_SETS,
  KHOA_HOC_LESSONS,
  KHOA_HOC_QUESTIONS,
  KHOA_HOC_TOPICS,
} from './khoaHocBank.ts';
import {
  LSDL_EXAM_SETS,
  LSDL_LESSONS,
  LSDL_QUESTIONS,
  LSDL_TOPICS,
} from './lichSuDiaLyBank.ts';
import {
  TIENG_ANH_EXAM_SETS,
  TIENG_ANH_LESSONS,
  TIENG_ANH_QUESTIONS,
  TIENG_ANH_TOPICS,
} from './tiengAnhBank.ts';
import {
  TIENG_VIET_EXAM_SETS,
  TIENG_VIET_LESSONS,
  TIENG_VIET_QUESTIONS,
  TIENG_VIET_TOPICS,
} from './tiengVietBank.ts';
import {
  TOAN_EXAM_SETS,
  TOAN_LESSONS,
  TOAN_QUESTIONS,
  TOAN_TOPICS,
} from './toanBank.ts';

export const SEED_QUESTION_BANK: QuestionBankData = {
  seedVersion: 24,
  subjects: [
    {
      id: 'toan',
      name: 'Toán',
      shortName: 'Toán 4',
      tagline: 'Số tự nhiên đến lớp triệu, Góc, Đo lường, Thống kê & Giải toán diện tích',
      accentHex: '#0284C7',
      darkAccentHex: '#075985',
      softBgHex: '#E0F2FE',
      borderHex: '#7DD3FC',
    },
    {
      id: 'tieng-viet',
      name: 'Tiếng Việt',
      shortName: 'Tiếng Việt',
      tagline: 'Đọc hiểu truyện, Từ loại, Nhân hoá, Đọc thành tiếng & Kiểm tra Viết',
      accentHex: '#E11D48',
      darkAccentHex: '#9F1239',
      softBgHex: '#FFE4E6',
      borderHex: '#FDA4AF',
    },
    {
      id: 'khoa-hoc',
      name: 'Khoa học',
      shortName: 'Khoa học',
      tagline: 'Nước, Không khí, Ánh sáng, Âm thanh & Truyền nhiệt',
      accentHex: '#059669',
      darkAccentHex: '#065F46',
      softBgHex: '#D1FAE5',
      borderHex: '#6EE7B7',
    },
    {
      id: 'lich-su-dia-ly',
      name: 'Lịch sử & Địa lí',
      shortName: 'Lịch sử - Địa lí',
      tagline: 'Bản đồ 2025, Địa phương TP.HCM, Trung du Bắc Bộ, Đền Hùng & Thăng Long – Hà Nội',
      accentHex: '#D97706',
      darkAccentHex: '#92400E',
      softBgHex: '#FEF3C7',
      borderHex: '#FCD34D',
    },
    {
      id: 'cong-nghe',
      name: 'Công nghệ',
      shortName: 'Công nghệ',
      tagline: 'Hoa và cây cảnh quanh em, Trồng & Chăm sóc hoa trong chậu',
      accentHex: '#7C3AED',
      darkAccentHex: '#5B21B6',
      softBgHex: '#EDE9FE',
      borderHex: '#C4B5FD',
    },
    {
      id: 'tieng-anh',
      name: 'Tiếng Anh',
      shortName: 'Tiếng Anh',
      tagline: 'Ôn tập HK1 (Unit 1 – 10): Đề cương 25 Part & 5 Đề thi thử có file nghe Audio',
      accentHex: '#4F46E5',
      darkAccentHex: '#312E81',
      softBgHex: '#E0E7FF',
      borderHex: '#A5B4FC',
    },
  ],

  examSets: [
    ...TOAN_EXAM_SETS,
    ...TIENG_VIET_EXAM_SETS,
    ...KHOA_HOC_EXAM_SETS,
    ...LSDL_EXAM_SETS,
    ...CONG_NGHE_EXAM_SETS,
    ...TIENG_ANH_EXAM_SETS,
  ],

  topics: [
    ...TOAN_TOPICS,
    ...TIENG_VIET_TOPICS,
    ...KHOA_HOC_TOPICS,
    ...LSDL_TOPICS,
    ...CONG_NGHE_TOPICS,
    ...TIENG_ANH_TOPICS,
  ],

  lessons: [
    ...TOAN_LESSONS,
    ...TIENG_VIET_LESSONS,
    ...KHOA_HOC_LESSONS,
    ...LSDL_LESSONS,
    ...CONG_NGHE_LESSONS,
    ...TIENG_ANH_LESSONS,
  ],

  questions: [
    // ==================== TOÁN (15 BỘ ĐỀ - 150 CÂU) ====================
    ...TOAN_QUESTIONS,

    // ==================== TIẾNG VIỆT (6 BỘ ĐỀ + PHIẾU ĐỌC - 69 CÂU) ====================
    ...TIENG_VIET_QUESTIONS,

    // ==================== KHOA HỌC (13 BỘ ĐỀ - 123 CÂU) ====================
    ...KHOA_HOC_QUESTIONS,

    // ==================== LỊCH SỬ & ĐỊA LÝ (13 BỘ ĐỀ - 117 CÂU) ====================
    ...LSDL_QUESTIONS,

    // ==================== CÔNG NGHỆ (13 BỘ ĐỀ - 123 CÂU) ====================
    ...CONG_NGHE_QUESTIONS,

    // ==================== TIẾNG ANH (5 ĐỀ CƯƠNG PART 1..25 + 5 ĐỀ THI THỬ CÓ AUDIO) ====================
    ...TIENG_ANH_QUESTIONS,
  ],
};
