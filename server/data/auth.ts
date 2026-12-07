import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, '../../data');
const ADMINS_FILE = path.join(DATA_DIR, 'admins.json');

export interface AdminRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'admin';
  createdAt: string;
}

export interface PublicAdmin {
  id: string;
  name: string;
  email: string;
  role: 'admin';
  createdAt: string;
}

export interface SessionPayload {
  sub: string;
  email: string;
  name: string;
  role: 'admin';
  jti: string;
  iat: number;
  exp: number;
}

// Keep ephemeral signing secret and revocation set in process memory across HMR reloads
const globalForAuth = globalThis as typeof globalThis & {
  __portfolioAuthSecret?: string;
  __revokedTokenIds?: Set<string>;
};

function getSigningSecret(): string {
  const envSecret = process.env.AUTH_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }
  if (!globalForAuth.__portfolioAuthSecret) {
    globalForAuth.__portfolioAuthSecret = crypto.randomBytes(32).toString('hex');
  }
  return globalForAuth.__portfolioAuthSecret;
}

function getRevokedTokens(): Set<string> {
  if (!globalForAuth.__revokedTokenIds) {
    globalForAuth.__revokedTokenIds = new Set<string>();
  }
  return globalForAuth.__revokedTokenIds;
}

export function sanitizeAdmin(admin: AdminRecord): PublicAdmin {
  return {
    id: admin.id,
    name: admin.name,
    email: admin.email,
    role: admin.role,
    createdAt: admin.createdAt,
  };
}

export function readAdmins(): AdminRecord[] {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(ADMINS_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(ADMINS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Error reading admins store:', err);
    return [];
  }
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;

  try {
    const keyBuffer = Buffer.from(keyHex, 'hex');
    const derivedBuffer = crypto.scryptSync(password, salt, 64);
    if (keyBuffer.length !== derivedBuffer.length) return false;
    return crypto.timingSafeEqual(keyBuffer, derivedBuffer);
  } catch {
    return false;
  }
}

export function verifyEnvAdminCredentials(email: string, password: string): PublicAdmin | null {
  const envPassword = process.env.ADMIN_PASSWORD?.trim();
  if (!envPassword) return null;

  const expectedEmail = (process.env.ADMIN_EMAIL || 'tonyjoyjp@gmail.com').trim().toLowerCase();
  const providedEmail = email.trim().toLowerCase();

  const emailDigestActual = crypto.createHash('sha256').update(providedEmail).digest();
  const emailDigestExpected = crypto.createHash('sha256').update(expectedEmail).digest();
  const passDigestActual = crypto.createHash('sha256').update(password).digest();
  const passDigestExpected = crypto.createHash('sha256').update(envPassword).digest();

  const emailMatch = crypto.timingSafeEqual(emailDigestActual, emailDigestExpected);
  const passMatch = crypto.timingSafeEqual(passDigestActual, passDigestExpected);

  if (!emailMatch || !passMatch) return null;

  return {
    id: 'admin-env',
    name: 'Tony Joy',
    email: expectedEmail,
    role: 'admin',
    createdAt: new Date(0).toISOString(),
  };
}

function toBase64Url(input: Buffer | string): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : input;
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(input: string): Buffer {
  let b64 = input.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4) b64 += '=';
  return Buffer.from(b64, 'base64');
}

export function issueSessionToken(admin: Pick<PublicAdmin, 'id' | 'email' | 'name'>, ttlMs = 24 * 60 * 60 * 1000): string {
  const now = Date.now();
  const payload: SessionPayload = {
    sub: admin.id,
    email: admin.email,
    name: admin.name,
    role: 'admin',
    jti: crypto.randomUUID(),
    iat: now,
    exp: now + ttlMs,
  };

  const encodedHeader = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const encodedPayload = toBase64Url(JSON.stringify(payload));
  const signingInput = `${encodedHeader}.${encodedPayload}`;

  const signature = crypto
    .createHmac('sha256', getSigningSecret())
    .update(signingInput)
    .digest();

  return `${signingInput}.${toBase64Url(signature)}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [encodedHeader, encodedPayload, encodedSig] = parts;
  const signingInput = `${encodedHeader}.${encodedPayload}`;

  try {
    const expectedSig = crypto
      .createHmac('sha256', getSigningSecret())
      .update(signingInput)
      .digest();
    const providedSig = fromBase64Url(encodedSig);

    if (expectedSig.length !== providedSig.length) return null;
    if (!crypto.timingSafeEqual(expectedSig, providedSig)) return null;

    const payload = JSON.parse(fromBase64Url(encodedPayload).toString('utf8')) as SessionPayload;
    if (!payload || !payload.sub || !payload.jti || !payload.exp) return null;
    if (Date.now() > payload.exp) return null;
    if (getRevokedTokens().has(payload.jti)) return null;

    return payload;
  } catch {
    return null;
  }
}

export function revokeSessionToken(token: string): void {
  const payload = verifySessionToken(token);
  if (payload?.jti) {
    getRevokedTokens().add(payload.jti);
  }
}
