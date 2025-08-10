import type { VercelRequest, VercelResponse } from '@vercel/node';
import bcrypt from 'bcryptjs';
import { sql } from '../../db.js';
import { getUserIdFromToken } from '../../lib/auth.js';
import { applyCors } from '../../lib/cors.js';
import { logDebug } from '../../lib/debug.js';
import { createDecipheriv } from 'crypto';

const ENC_KEY_B64 = process.env.API_KEY_ENC_KEY || '';
const ENC_KEY = ENC_KEY_B64 ? Buffer.from(ENC_KEY_B64, 'base64') : null;

function mask(last4: string | null | undefined) {
  return '*'.repeat(60) + (last4 ?? '????');
}

function toBuf(x: any): Buffer {
  if (!x) return Buffer.alloc(0);
  return Buffer.isBuffer(x) ? x : Buffer.from(x, 'base64');
}

function decryptApiKey(ct: any, iv: any, tag: any): string {
  if (!ENC_KEY) throw new Error('encryption_key_missing');
  const _ct = toBuf(ct);
  const _iv = toBuf(iv);
  const _tag = toBuf(tag);
  const decipher = createDecipheriv('aes-256-gcm', ENC_KEY, _iv);
  decipher.setAuthTag(_tag);
  const out = Buffer.concat([decipher.update(_ct), decipher.final()]);
  return out.toString('utf8');
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  logDebug('api-key detail request', req.method, req.url);
  if (applyCors(req, res)) return;

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, OPTIONS');
    res.status(405).json({ error: 'method_not_allowed' });
    return;
  }

  const authHeader = req.headers['authorization'];
  const token = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  const userId = token
    ? await getUserIdFromToken(token.replace(/^Bearer\s+/i, ''))
    : undefined;
  if (!userId) {
    res.status(401).json({ error: 'invalid_auth' });
    return;
  }

  const idParam = req.query.id;
  const id = Array.isArray(idParam) ? idParam[0] : idParam;
  if (!id) {
    res.status(400).json({ error: 'missing_id' });
    return;
  }

  const wantRaw =
    req.query.raw === '1' ||
    req.headers['x-plaintext'] === '1' ||
    req.headers['x-plaintext'] === 'true';

  const rows = await sql/* sql */`
      SELECT
        id,
        label,
        created_at,
        COALESCE(last4, RIGHT(key_hash, 4)) AS last4,
        key_ct,
        key_iv,
        key_tag
      FROM nextmetal.user_api_keys
      WHERE user_id = ${userId}::uuid
        AND id = ${id}::uuid
        AND revoked_at IS NULL
      LIMIT 1`;

  const key = rows[0];
  if (!key) {
    res.status(404).json({ error: 'not_found' });
    return;
  }

  if (!wantRaw) {
    res.status(200).json({ success: true, api_key: mask(key.last4) });
    return;
  }

  const pwHeader = req.headers['x-password'];
  const password = Array.isArray(pwHeader) ? pwHeader[0] : pwHeader;
  if (!password) {
    res.status(403).json({ error: 'password_required' });
    return;
  }

  const pwRows = await sql/* sql */`SELECT password_hash FROM nextmetal.users WHERE id = ${userId}::uuid LIMIT 1`;
  const user = pwRows[0];
  if (!user) {
    res.status(401).json({ error: 'invalid_auth' });
    return;
  }
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) {
    res.status(403).json({ error: 'password_required' });
    return;
  }

  if (!ENC_KEY) {
    res.status(501).json({ error: 'plaintext_unavailable' });
    return;
  }

  try {
    const api_key = decryptApiKey(key.key_ct, key.key_iv, key.key_tag);
    res.status(200).json({ success: true, api_key });
  } catch {
    res.status(500).json({ error: 'decrypt_failed' });
  }
}
