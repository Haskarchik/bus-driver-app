import type { Driver } from '@/domain/types';

export const DEMO_CREDENTIALS = {
  identifier: 'driver@49x.bus',
  password: '123456',
} as const;

export type IdentifierKind = 'email' | 'phone';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[\d\s()-]{7,20}$/;

export const normalizePhone = (value: string) => value.replace(/[^\d+]/g, '');

export function classifyIdentifier(value: string): IdentifierKind | null {
  const v = value.trim();
  if (EMAIL_RE.test(v)) return 'email';
  if (PHONE_RE.test(v) && normalizePhone(v).replace('+', '').length >= 7) return 'phone';
  return null;
}

export type LoginFieldErrors = Partial<Record<'identifier' | 'password', 'identifierRequired' | 'identifierInvalid' | 'passwordRequired'>>;

export function validateLogin(identifier: string, password: string): LoginFieldErrors {
  const errors: LoginFieldErrors = {};
  if (!identifier.trim()) errors.identifier = 'identifierRequired';
  else if (!classifyIdentifier(identifier)) errors.identifier = 'identifierInvalid';
  if (!password) errors.password = 'passwordRequired';
  return errors;
}

/** Mock credential check against the local driver record. */
export function verifyCredentials(driver: Driver, identifier: string, password: string): boolean {
  if (password !== DEMO_CREDENTIALS.password) return false;
  const kind = classifyIdentifier(identifier);
  if (kind === 'email') return identifier.trim().toLowerCase() === driver.email.toLowerCase();
  if (kind === 'phone') return normalizePhone(identifier) === normalizePhone(driver.phone);
  return false;
}
