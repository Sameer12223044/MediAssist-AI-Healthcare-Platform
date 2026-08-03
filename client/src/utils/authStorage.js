/**
 * authStorage.js — Production-grade frontend authentication database
 *
 * Uses localStorage as the persistence layer.
 * Password hashing via Web Crypto API (SHA-256) — no external library.
 * All functions are designed so that swapping localStorage for an API
 * call is a one-line change per function.
 *
 * Data shape per account (stored under key `mediassist_accounts`):
 * {
 *   id: string,
 *   name: string,
 *   email: string (lowercase),
 *   passwordHash: string (hex SHA-256),
 *   emailVerified: boolean,
 *   verificationToken: string | null,
 *   verificationExpiry: number | null, (Date.now() ms)
 *   createdAt: string (ISO),
 *   lastLogin: string | null (ISO),
 * }
 */

const ACCOUNTS_KEY = "mediassist_accounts";
const ATTEMPTS_KEY = "mediassist_login_attempts";

/* ── Helpers ────────────────────────────────────────────────────── */

/** Read all accounts from localStorage */
function readAccounts() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/** Persist accounts array */
function writeAccounts(accounts) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch { /* quota error — silently fail */ }
}

/** Hash a string with SHA-256 via Web Crypto. Returns lowercase hex string. */
export async function hashPassword(password) {
  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  } catch {
    // Fallback for environments without crypto.subtle
    return btoa(password + "_mediassist_salt_v1");
  }
}

/** Compare a plaintext password against a stored hash */
export async function verifyPassword(password, hash) {
  const h = await hashPassword(password);
  return h === hash;
}

/** Generate a secure 6-digit numeric OTP */
export function generateOTP() {
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  return String(array[0] % 1000000).padStart(6, "0");
}

/** Generate a random UUID-like session token */
export function generateToken() {
  return "mediassist_" + Date.now() + "_" + Math.random().toString(36).slice(2, 11);
}

/** OTP expiry in milliseconds (10 minutes) */
const OTP_EXPIRY_MS = 10 * 60 * 1000;

/* ── Core API ───────────────────────────────────────────────────── */

/**
 * Look up an account by email.
 * @returns {object|null} account or null
 */
export function findByEmail(email) {
  const accounts = readAccounts();
  return accounts.find((a) => a.email === email.toLowerCase().trim()) || null;
}

/**
 * Register a new account.
 *
 * @returns {{ success: true, otp: string, account: object }
 *          | { success: false, error: string }}
 */
export async function registerAccount({ name, email, password }) {
  const normalizedEmail = email.toLowerCase().trim();

  // Check duplicate
  if (findByEmail(normalizedEmail)) {
    return { success: false, error: "An account with this email already exists. Please log in instead." };
  }

  const passwordHash = await hashPassword(password);
  const otp = generateOTP();
  const now = Date.now();

  const account = {
    id: "user_" + now + "_" + Math.random().toString(36).slice(2, 7),
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    emailVerified: false,
    verificationToken: otp,
    verificationExpiry: now + OTP_EXPIRY_MS,
    createdAt: new Date().toISOString(),
    lastLogin: null,
  };

  const accounts = readAccounts();
  accounts.push(account);
  writeAccounts(accounts);

  return { success: true, otp, account };
}

/**
 * Verify an account's email using the OTP.
 *
 * @returns {{ success: true } | { success: false, error: string, expired?: true }}
 */
export function verifyEmail(email, otp) {
  const normalizedEmail = email.toLowerCase().trim();
  const accounts = readAccounts();
  const idx = accounts.findIndex((a) => a.email === normalizedEmail);

  if (idx === -1) {
    return { success: false, error: "Account not found." };
  }

  const account = accounts[idx];

  if (account.emailVerified) {
    return { success: true }; // already verified
  }

  if (!account.verificationToken) {
    return { success: false, error: "No verification code found. Please request a new one." };
  }

  if (Date.now() > account.verificationExpiry) {
    return { success: false, error: "Verification code has expired. Please request a new one.", expired: true };
  }

  if (account.verificationToken !== String(otp).trim()) {
    return { success: false, error: "Incorrect verification code. Please check and try again." };
  }

  // Mark verified
  accounts[idx] = {
    ...account,
    emailVerified: true,
    verificationToken: null,
    verificationExpiry: null,
    verifiedAt: new Date().toISOString(),
  };
  writeAccounts(accounts);

  return { success: true };
}

/**
 * Resend / regenerate a verification OTP.
 *
 * @returns {{ success: true, otp: string } | { success: false, error: string }}
 */
export function resendVerification(email) {
  const normalizedEmail = email.toLowerCase().trim();
  const accounts = readAccounts();
  const idx = accounts.findIndex((a) => a.email === normalizedEmail);

  if (idx === -1) {
    return { success: false, error: "Account not found." };
  }

  if (accounts[idx].emailVerified) {
    return { success: false, error: "This email is already verified." };
  }

  const otp = generateOTP();
  accounts[idx] = {
    ...accounts[idx],
    verificationToken: otp,
    verificationExpiry: Date.now() + OTP_EXPIRY_MS,
  };
  writeAccounts(accounts);

  return { success: true, otp };
}

/**
 * Attempt to log in.
 *
 * @returns {{ success: true, account: object, token: string }
 *          | { success: false, error: string, notVerified?: true, notFound?: true }}
 */
export async function loginAccount(email, password) {
  const normalizedEmail = email.toLowerCase().trim();
  const account = findByEmail(normalizedEmail);

  if (!account) {
    return { success: false, notFound: true, error: "No account found with this email address. Please register first." };
  }

  if (!account.emailVerified) {
    return {
      success: false,
      notVerified: true,
      error: "Please verify your email address before logging in.",
      email: normalizedEmail,
    };
  }

  const passwordOk = await verifyPassword(password, account.passwordHash);
  if (!passwordOk) {
    return { success: false, error: "Incorrect email or password. Please try again." };
  }

  // Update last login
  const accounts = readAccounts();
  const idx = accounts.findIndex((a) => a.email === normalizedEmail);
  if (idx !== -1) {
    accounts[idx] = { ...accounts[idx], lastLogin: new Date().toISOString() };
    writeAccounts(accounts);
  }

  const token = generateToken();
  return {
    success: true,
    token,
    account: { ...account, ...accounts[idx], passwordHash: undefined },
  };
}

/* ── Rate Limiting ──────────────────────────────────────────────── */

const MAX_ATTEMPTS = 5;
const LOCKOUT_MS   = 30 * 1000; // 30 seconds

export function checkRateLimit(email) {
  try {
    const key = ATTEMPTS_KEY + "_" + email.toLowerCase().trim();
    const raw = localStorage.getItem(key);
    if (!raw) return { locked: false, remaining: MAX_ATTEMPTS };
    const data = JSON.parse(raw);
    if (Date.now() > data.lockUntil) {
      localStorage.removeItem(key);
      return { locked: false, remaining: MAX_ATTEMPTS };
    }
    if (data.count >= MAX_ATTEMPTS) {
      return {
        locked: true,
        remaining: 0,
        lockUntil: data.lockUntil,
        secondsLeft: Math.ceil((data.lockUntil - Date.now()) / 1000),
      };
    }
    return { locked: false, remaining: MAX_ATTEMPTS - data.count };
  } catch {
    return { locked: false, remaining: MAX_ATTEMPTS };
  }
}

export function recordFailedAttempt(email) {
  try {
    const key = ATTEMPTS_KEY + "_" + email.toLowerCase().trim();
    const raw = localStorage.getItem(key);
    const data = raw ? JSON.parse(raw) : { count: 0, lockUntil: 0 };
    const next = { count: data.count + 1, lockUntil: data.lockUntil };
    if (next.count >= MAX_ATTEMPTS) {
      next.lockUntil = Date.now() + LOCKOUT_MS;
    }
    localStorage.setItem(key, JSON.stringify(next));
    return next.count;
  } catch {
    return 0;
  }
}

export function clearAttempts(email) {
  try {
    localStorage.removeItem(ATTEMPTS_KEY + "_" + email.toLowerCase().trim());
  } catch { /* */ }
}
