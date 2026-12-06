import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export interface StoredAdminCredential {
  algorithm: 'scrypt';
  salt: string;
  hash: string;
  createdAt: string;
}

export interface RateLimitEntry {
  count: number;
  resetAt: number;
}

export const MIN_PASSCODE_LENGTH = 8;
const MAX_LOGIN_ATTEMPTS = 8;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

function sha256Digest(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

export function timingSafeStringEqual(a: string, b: string): boolean {
  return crypto.timingSafeEqual(sha256Digest(a), sha256Digest(b));
}

export function hashPasscode(passcode: string): StoredAdminCredential {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return {
    algorithm: 'scrypt',
    salt,
    hash: derived,
    createdAt: new Date().toISOString(),
  };
}

export function verifyPasscodeHash(passcode: string, record: StoredAdminCredential): boolean {
  if (!record || record.algorithm !== 'scrypt' || !record.salt || !record.hash) {
    return false;
  }
  try {
    const derived = crypto.scryptSync(passcode, record.salt, 64);
    const expected = Buffer.from(record.hash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export interface AdminAuthManager {
  isConfigured(): boolean;
  hasEnvPasscode(): boolean;
  claimInitialPasscode(passcode: string): { ok: true } | { ok: false; status: number; error: string };
  verifyPasscode(passcode: string): boolean;
  createSessionToken(): string;
  verifySessionToken(token: string | undefined): boolean;
  revokeSessionToken(token: string | undefined): void;
  checkRateLimit(clientKey: string, now?: number): { allowed: boolean; retryAfterSec: number };
  recordFailedAttempt(clientKey: string, now?: number): void;
  clearFailedAttempts(clientKey: string): void;
}

export function createAdminAuthManager(options: {
  authFilePath: string;
  getEnvPasscode?: () => string;
  sessionSecret?: string;
}): AdminAuthManager {
  const { authFilePath } = options;
  const getEnvPasscode =
    options.getEnvPasscode ?? (() => (process.env.ADMIN_PASSCODE ?? '').trim());
  const sessionSecret =
    options.sessionSecret ??
    (process.env.ADMIN_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex'));

  const activeSessions = new Set<string>();
  const rateLimits = new Map<string, RateLimitEntry>();

  function readStoredCredential(): StoredAdminCredential | null {
    try {
      if (!fs.existsSync(authFilePath)) return null;
      const raw = fs.readFileSync(authFilePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<StoredAdminCredential>;
      if (parsed.algorithm === 'scrypt' && typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
        return {
          algorithm: 'scrypt',
          salt: parsed.salt,
          hash: parsed.hash,
          createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : '',
        };
      }
      return null;
    } catch {
      return null;
    }
  }

  function hasEnvPasscode(): boolean {
    return getEnvPasscode().length > 0;
  }

  function isConfigured(): boolean {
    if (hasEnvPasscode()) return true;
    return readStoredCredential() !== null;
  }

  function claimInitialPasscode(
    passcode: string
  ): { ok: true } | { ok: false; status: number; error: string } {
    if (isConfigured()) {
      return {
        ok: false,
        status: 403,
        error: 'Mật mã chủ sở hữu đã được thiết lập trước đó.',
      };
    }

    const trimmed = passcode.trim();
    if (trimmed.length < MIN_PASSCODE_LENGTH) {
      return {
        ok: false,
        status: 400,
        error: `Mật mã phải có ít nhất ${MIN_PASSCODE_LENGTH} ký tự để đảm bảo an toàn.`,
      };
    }

    const record = hashPasscode(trimmed);
    const dir = path.dirname(authFilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    try {
      // Atomic exclusive write ('wx') prevents concurrent claim race conditions
      fs.writeFileSync(authFilePath, JSON.stringify(record, null, 2), {
        encoding: 'utf8',
        flag: 'wx',
        mode: 0o600,
      });
      return { ok: true };
    } catch (err: unknown) {
      const code = (err as NodeJS.ErrnoException | null)?.code;
      if (code === 'EEXIST') {
        return {
          ok: false,
          status: 403,
          error: 'Mật mã chủ sở hữu đã được thiết lập trước đó.',
        };
      }
      throw err;
    }
  }

  function verifyPasscode(passcode: string): boolean {
    const trimmed = passcode.trim();
    if (!trimmed) return false;

    const envPasscode = getEnvPasscode();
    if (envPasscode.length > 0) {
      return timingSafeStringEqual(trimmed, envPasscode);
    }

    const stored = readStoredCredential();
    if (!stored) return false;
    return verifyPasscodeHash(trimmed, stored);
  }

  function createSessionToken(): string {
    const issuedAt = Date.now().toString();
    const nonce = crypto.randomBytes(16).toString('hex');
    const payload = `owner:${issuedAt}:${nonce}`;
    const sig = crypto.createHmac('sha256', sessionSecret).update(payload).digest('hex');
    const token = Buffer.from(`${payload}:${sig}`).toString('base64url');
    activeSessions.add(token);
    return token;
  }

  function verifySessionToken(token: string | undefined): boolean {
    if (!token) return false;
    try {
      const decoded = Buffer.from(token, 'base64url').toString('utf8');
      const parts = decoded.split(':');
      if (parts.length !== 4 || parts[0] !== 'owner') return false;
      const payload = `${parts[0]}:${parts[1]}:${parts[2]}`;
      const expectedSig = crypto
        .createHmac('sha256', sessionSecret)
        .update(payload)
        .digest('hex');
      const providedBuf = Buffer.from(parts[3], 'utf8');
      const expectedBuf = Buffer.from(expectedSig, 'utf8');
      if (providedBuf.length !== expectedBuf.length) return false;
      if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return false;
      const issuedAt = Number(parts[1]);
      if (!Number.isFinite(issuedAt) || Date.now() - issuedAt >= SESSION_TTL_MS) {
        activeSessions.delete(token);
        return false;
      }
      return activeSessions.has(token);
    } catch {
      return false;
    }
  }

  function revokeSessionToken(token: string | undefined): void {
    if (token) activeSessions.delete(token);
  }

  function checkRateLimit(clientKey: string, now = Date.now()): { allowed: boolean; retryAfterSec: number } {
    const entry = rateLimits.get(clientKey);
    if (!entry) return { allowed: true, retryAfterSec: 0 };
    if (now >= entry.resetAt) {
      rateLimits.delete(clientKey);
      return { allowed: true, retryAfterSec: 0 };
    }
    if (entry.count >= MAX_LOGIN_ATTEMPTS) {
      return {
        allowed: false,
        retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
      };
    }
    return { allowed: true, retryAfterSec: 0 };
  }

  function recordFailedAttempt(clientKey: string, now = Date.now()): void {
    const existing = rateLimits.get(clientKey);
    if (!existing || now >= existing.resetAt) {
      rateLimits.set(clientKey, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
      return;
    }
    existing.count += 1;
  }

  function clearFailedAttempts(clientKey: string): void {
    rateLimits.delete(clientKey);
  }

  return {
    isConfigured,
    hasEnvPasscode,
    claimInitialPasscode,
    verifyPasscode,
    createSessionToken,
    verifySessionToken,
    revokeSessionToken,
    checkRateLimit,
    recordFailedAttempt,
    clearFailedAttempts,
  };
}
