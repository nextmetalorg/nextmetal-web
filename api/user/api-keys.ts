// api/user/api-keys.ts

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from '../db.js';
import { getUserIdFromRequest } from '../lib/auth.js';
import { applyCors } from '../lib/cors.js';
import { logDebug } from '../lib/debug.js';
import { createDecipheriv } from 'crypto';
import { generateApiKey, hashApiKey, encryptApiKey } from '../lib/api-keys.js';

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
  logDebug('api-keys request', req.method, req.url);
  if (applyCors(req, res)) return;

  const userId = await getUserIdFromRequest(req);
  if (!userId) {
    res.status(401).json({ error: 'invalid_auth' });
    return;
  }

  if (req.method === 'GET') {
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
        AND revoked_at IS NULL
      ORDER BY created_at DESC
    `;

    // Default behavior: masked previews
    if (!wantRaw) {
      const api_keys = rows.map((r: any) => mask(r.last4));
      res.status(200).json({ success: true, api_keys });
      return;
    }

    // Raw mode: return plaintext when decryptable; otherwise fall back to masked
    if (!ENC_KEY) {
      res.status(501).json({ error: 'plaintext_unavailable' });
      return;
    }

    const api_keys = rows.map((r: any) => {
      try {
        if (r.key_ct && r.key_iv && r.key_tag) {
          return decryptApiKey(r.key_ct, r.key_iv, r.key_tag);
        }
      } catch {
        /* fall through to masked */
      }
      return mask(r.last4);
    });

    res.status(200).json({ success: true, api_keys });
    return;
  }

  if (req.method === 'POST') {
    const apiKey = generateApiKey();
    const hash = hashApiKey(apiKey);
    const enc = encryptApiKey(apiKey);
    const last4 = apiKey.slice(-4);
    await sql/* sql */`
      INSERT INTO nextmetal.user_api_keys (user_id, key_hash, key_ct, key_iv, key_tag, last4)
      VALUES (${userId}::uuid, ${hash}, ${enc?.ct || null}, ${enc?.iv || null}, ${enc?.tag || null}, ${last4})
    `;
    res.status(201).json({ success: true, apiKey });
    return;
  }

  if (req.method === 'DELETE') {
    const body = typeof req.body === 'object' && req.body ? req.body : {};
    const { apiKey } = body as { apiKey?: string };
    if (!apiKey || typeof apiKey !== 'string') {
      res.status(400).json({ error: 'apiKey_required' });
      return;
    }
    const hash = hashApiKey(apiKey);
    const { count } =
      (await sql/* sql */`
        UPDATE nextmetal.user_api_keys
        SET revoked_at = NOW()
        WHERE user_id = ${userId}::uuid AND key_hash = ${hash} AND revoked_at IS NULL
        RETURNING 1 AS count`)[0] ?? { count: 0 };

    if (!count) {
      res.status(404).json({ error: 'not_found' });
      return;
    }

    res.status(200).json({ success: true });
    return;
  }

  res.setHeader('Allow', 'GET, POST, DELETE, OPTIONS');
  res.status(405).json({ error: 'method_not_allowed' });
}
