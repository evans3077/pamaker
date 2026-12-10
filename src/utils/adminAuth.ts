import { stripDangerousKeys } from './urlSecurity';

const STORAGE_ADMIN_PIN_KEY = 'pamaker_studio_pin_hash_v1';
const STORAGE_ADMIN_ATTEMPTS_KEY = 'pamaker_studio_auth_attempts_v1';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 30_000;

export interface StoredStudioPinRecord {
  salt: string;
  hash: string;
  createdAt: string;
}

interface AuthAttemptRecord {
  failures: number;
  lockedUntil: number;
}

export type StudioAuthMode = 'env' | 'unlock' | 'setup';

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
  0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
  0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
  0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
  0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
  0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

/**
 * Pure TypeScript UTF-8 SHA-256 hex digest (deterministic across browser & test runtimes).
 */
export function sha256Hex(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;

  const view = new DataView(padded.buffer);
  const highBits = Math.floor(bitLen / 0x100000000);
  const lowBits = bitLen >>> 0;
  view.setUint32(paddedLen - 8, highBits, false);
  view.setUint32(paddedLen - 4, lowBits, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  const rotr = (n: number, x: number) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(7, w[i - 15]) ^ rotr(18, w[i - 15]) ^ (w[i - 15] >>> 3);
      const s1 = rotr(17, w[i - 2]) ^ rotr(19, w[i - 2]) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((val) => val.toString(16).padStart(8, '0'))
    .join('');
}

export function constantTimeEqual(a: string, b: string): boolean {
  const maxLen = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < maxLen; i++) {
    const ca = i < a.length ? a.charCodeAt(i) : 0;
    const cb = i < b.length ? b.charCodeAt(i) : 0;
    diff |= ca ^ cb;
  }
  return diff === 0;
}

function generateSaltHex(): string {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    const buf = new Uint8Array(16);
    globalThis.crypto.getRandomValues(buf);
    return Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2, 10)}`;
}

function getEnvPinDigest(): string | null {
  const raw = (
    import.meta as unknown as { env?: Record<string, string | undefined> }
  )?.env?.VITE_ADMIN_PIN_SHA256?.trim().toLowerCase();
  if (!raw || !/^[0-9a-f]{64}$/.test(raw)) return null;
  return raw;
}

function loadClaimedPinRecord(): StoredStudioPinRecord | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(STORAGE_ADMIN_PIN_KEY);
    if (!raw) return null;
    const parsed = stripDangerousKeys(
      JSON.parse(raw) as Partial<StoredStudioPinRecord>
    );
    if (
      typeof parsed?.salt === 'string' &&
      parsed.salt.length >= 8 &&
      typeof parsed?.hash === 'string' &&
      /^[0-9a-f]{64}$/.test(parsed.hash)
    ) {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        createdAt:
          typeof parsed.createdAt === 'string'
            ? parsed.createdAt
            : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function saveClaimedPinRecord(record: StoredStudioPinRecord): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    window.localStorage.setItem(STORAGE_ADMIN_PIN_KEY, JSON.stringify(record));
    return true;
  } catch {
    return false;
  }
}

function loadAuthAttempts(now = Date.now()): AuthAttemptRecord {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { failures: 0, lockedUntil: 0 };
    }
    const raw = window.localStorage.getItem(STORAGE_ADMIN_ATTEMPTS_KEY);
    if (!raw) return { failures: 0, lockedUntil: 0 };
    const parsed = stripDangerousKeys(
      JSON.parse(raw) as Partial<AuthAttemptRecord>
    );
    const failures =
      typeof parsed?.failures === 'number' &&
      Number.isFinite(parsed.failures) &&
      parsed.failures >= 0
        ? Math.floor(parsed.failures)
        : 0;
    const lockedUntil =
      typeof parsed?.lockedUntil === 'number' &&
      Number.isFinite(parsed.lockedUntil) &&
      parsed.lockedUntil > now
        ? parsed.lockedUntil
        : 0;
    return {
      failures: lockedUntil === 0 && failures >= MAX_FAILED_ATTEMPTS ? 0 : failures,
      lockedUntil,
    };
  } catch {
    return { failures: 0, lockedUntil: 0 };
  }
}

function saveAuthAttempts(record: AuthAttemptRecord): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(
      STORAGE_ADMIN_ATTEMPTS_KEY,
      JSON.stringify(record)
    );
  } catch {
    // Ignore storage quota errors
  }
}

function clearAuthAttempts(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(STORAGE_ADMIN_ATTEMPTS_KEY);
  } catch {
    // Ignore
  }
}

export function validatePasscodeFormat(pin: string): {
  valid: boolean;
  error?: string;
} {
  const trimmed = pin.trim();
  if (trimmed.length < 4 || trimmed.length > 32) {
    return {
      valid: false,
      error: 'Studio passcode must be between 4 and 32 characters.',
    };
  }
  if (/\s/.test(trimmed)) {
    return {
      valid: false,
      error: 'Studio passcode cannot contain spaces.',
    };
  }
  return { valid: true };
}

export function getStudioAuthState(now = Date.now()): {
  mode: StudioAuthMode;
  lockoutRemainingMs: number;
  failures: number;
} {
  const envDigest = getEnvPinDigest();
  const claimed = loadClaimedPinRecord();
  const attempts = loadAuthAttempts(now);
  const lockoutRemainingMs = Math.max(0, attempts.lockedUntil - now);

  const mode: StudioAuthMode = envDigest
    ? 'env'
    : claimed
    ? 'unlock'
    : 'setup';

  return {
    mode,
    lockoutRemainingMs,
    failures: attempts.failures,
  };
}

export function claimStudioPasscode(
  pin: string,
  confirmPin: string
): { ok: boolean; error?: string } {
  if (getEnvPinDigest()) {
    return {
      ok: false,
      error: 'A deployment Studio passcode is already configured.',
    };
  }
  if (loadClaimedPinRecord()) {
    return {
      ok: false,
      error: 'Studio passcode has already been initialized for this workspace.',
    };
  }

  const format = validatePasscodeFormat(pin);
  if (!format.valid) {
    return { ok: false, error: format.error };
  }
  const cleanPin = pin.trim();
  if (!constantTimeEqual(cleanPin, confirmPin.trim())) {
    return {
      ok: false,
      error: 'Passcode confirmation does not match.',
    };
  }

  const salt = generateSaltHex();
  const hash = sha256Hex(`${salt}:${cleanPin}`);
  const saved = saveClaimedPinRecord({
    salt,
    hash,
    createdAt: new Date().toISOString(),
  });
  if (!saved) {
    return {
      ok: false,
      error: 'Unable to store Studio passcode in browser storage.',
    };
  }
  clearAuthAttempts();
  return { ok: true };
}

export function verifyStudioPasscode(
  pin: string,
  now = Date.now()
): { ok: boolean; error?: string; lockoutRemainingMs?: number } {
  const attempts = loadAuthAttempts(now);
  if (attempts.lockedUntil > now) {
    const remainingSec = Math.max(
      1,
      Math.ceil((attempts.lockedUntil - now) / 1000)
    );
    return {
      ok: false,
      lockoutRemainingMs: attempts.lockedUntil - now,
      error: `Too many invalid attempts. Wait ${remainingSec}s before trying again.`,
    };
  }

  const cleanPin = pin.trim();
  const envDigest = getEnvPinDigest();
  let matched = false;

  if (envDigest) {
    matched = constantTimeEqual(sha256Hex(cleanPin), envDigest);
  } else {
    const claimed = loadClaimedPinRecord();
    if (!claimed) {
      return {
        ok: false,
        error: 'Set up a Studio passcode first to unlock this workspace.',
      };
    }
    const candidateHash = sha256Hex(`${claimed.salt}:${cleanPin}`);
    matched = constantTimeEqual(candidateHash, claimed.hash);
  }

  if (matched) {
    clearAuthAttempts();
    return { ok: true };
  }

  const nextFailures = attempts.failures + 1;
  if (nextFailures >= MAX_FAILED_ATTEMPTS) {
    const lockedUntil = now + LOCKOUT_DURATION_MS;
    saveAuthAttempts({ failures: nextFailures, lockedUntil });
    return {
      ok: false,
      lockoutRemainingMs: LOCKOUT_DURATION_MS,
      error: `Too many failed attempts. Studio unlock paused for ${Math.round(
        LOCKOUT_DURATION_MS / 1000
      )}s.`,
    };
  }

  saveAuthAttempts({ failures: nextFailures, lockedUntil: 0 });
  return {
    ok: false,
    error: `Incorrect Studio passcode (${MAX_FAILED_ATTEMPTS - nextFailures} attempts remaining).`,
  };
}

export function rotateStudioPasscode(
  currentPin: string,
  nextPin: string,
  confirmNextPin: string
): { ok: boolean; error?: string } {
  if (getEnvPinDigest()) {
    return {
      ok: false,
      error:
        'Studio passcode is managed via deployment environment configuration.',
    };
  }

  const verified = verifyStudioPasscode(currentPin);
  if (!verified.ok) {
    return { ok: false, error: verified.error ?? 'Current passcode is incorrect.' };
  }

  const format = validatePasscodeFormat(nextPin);
  if (!format.valid) {
    return { ok: false, error: format.error };
  }

  const cleanNext = nextPin.trim();
  if (!constantTimeEqual(cleanNext, confirmNextPin.trim())) {
    return { ok: false, error: 'New passcode confirmation does not match.' };
  }

  const salt = generateSaltHex();
  const hash = sha256Hex(`${salt}:${cleanNext}`);
  const saved = saveClaimedPinRecord({
    salt,
    hash,
    createdAt: new Date().toISOString(),
  });
  if (!saved) {
    return {
      ok: false,
      error: 'Unable to save rotated Studio passcode to storage.',
    };
  }
  clearAuthAttempts();
  return { ok: true };
}

export function resetStudioPasscodeStorage(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(STORAGE_ADMIN_PIN_KEY);
    window.localStorage.removeItem(STORAGE_ADMIN_ATTEMPTS_KEY);
  } catch {
    // Ignore
  }
}
