import crypto from 'crypto';

export function generateId() {
  return crypto.randomUUID();
}

export function generateShareCode() {
  return crypto.randomBytes(4).toString('hex');
}
