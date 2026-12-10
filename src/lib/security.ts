import crypto from 'crypto';

const SCRYPT_KEYLEN = 64;

export function hashPin(pin: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(pin, salt, SCRYPT_KEYLEN).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPin(pin: string, storedPin: string): boolean {
  if (!pin || !storedPin) return false;

  // Formato novo: salt:hash
  if (storedPin.includes(':')) {
    const [salt, expectedHex] = storedPin.split(':');
    if (!salt || !expectedHex) return false;

    const derived = crypto.scryptSync(pin, salt, SCRYPT_KEYLEN);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;

    return crypto.timingSafeEqual(derived, expected);
  }

  // Fallback temporário para PINs antigos em texto puro (migra no próximo save)
  const a = Buffer.from(pin);
  const b = Buffer.from(storedPin);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Retorna a URL segura com http/https, ou null se for inválida / perigosa (ex: javascript:).
 */
export function sanitizeUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}