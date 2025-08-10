import crypto from 'crypto';

const ENC_KEY_B64 = process.env.API_KEY_ENC_KEY || '';
const ENC_KEY = ENC_KEY_B64 ? Buffer.from(ENC_KEY_B64, 'base64') : null;

export function generateApiKey(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function hashApiKey(key: string): string {
  return crypto.createHash('sha256').update(key).digest('hex');
}

export function encryptApiKey(key: string) {
  if (!ENC_KEY) return null;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', ENC_KEY, iv);
  const ct = Buffer.concat([cipher.update(key, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return { ct, iv, tag };
}
