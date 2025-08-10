/* ------------------------------------------------------------------
   api/lib/auth.ts  –  minimal JWT helpers for the API
   ------------------------------------------------------------------ */

import type { IncomingMessage } from 'http';
import crypto from 'crypto';
import { sql } from '../db.js';
import { hashApiKey } from './api-keys.js';

function base64Url(input: Buffer | string) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

export function signJwt(payload: any, secret: string): string {
  const header = { alg: 'HS256', typ: 'JWT' };
  const headerEncoded = base64Url(JSON.stringify(header));
  const payloadEncoded = base64Url(JSON.stringify(payload));
  const data = `${headerEncoded}.${payloadEncoded}`;
  const signature = base64Url(
    crypto.createHmac('sha256', secret).update(data).digest()
  );
  return `${data}.${signature}`;
}

function verifyJwt(token: string, secret: string): any | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerEncoded, payloadEncoded, signature] = parts;
  const data = `${headerEncoded}.${payloadEncoded}`;
  const expected = base64Url(
    crypto.createHmac('sha256', secret).update(data).digest()
  );
  if (signature !== expected) return null;
  try {
    const padded = payloadEncoded.replace(/-/g, '+').replace(/_/g, '/');
    const json = Buffer.from(padded + '='.repeat((4 - padded.length % 4) % 4), 'base64').toString();
    const payload = JSON.parse(json);
    if (payload.exp && Date.now() >= payload.exp * 1000) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function getUserIdFromToken(token: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET not set');
  const payload = verifyJwt(token, secret);
  if (!payload || !payload.jti) return undefined;
  const rows = await sql`SELECT user_id FROM nextmetal.api_sessions WHERE jwt_id = ${payload.jti} AND expires_at > NOW() AND is_revoked = FALSE`;
  return rows[0]?.user_id as string | undefined;
}

export async function getUserIdFromApiKey(key: string) {
  const hash = hashApiKey(key);
  const rows = await sql`SELECT user_id FROM nextmetal.user_api_keys WHERE key_hash = ${hash} AND revoked_at IS NULL`;
  const userId = rows[0]?.user_id as string | undefined;
  if (userId) {
    await sql`UPDATE nextmetal.user_api_keys SET last_used_at = NOW() WHERE key_hash = ${hash}`;
  }
  return userId;
}

/**
 * Helper to fetch the authenticated user ID from a request.
 * Supports either `Authorization: Bearer <token>` or `x-api-key` headers.
 * Returns undefined if credentials are missing or invalid.
*/
export async function getUserIdFromRequest(req: IncomingMessage & { headers: Record<string, string | string[] | undefined> }) {
  const apiKeyUser = await getUserIdFromApiKeyHeader(req);
  if (apiKeyUser) return apiKeyUser;
  const auth = req.headers['authorization'];
  const token = Array.isArray(auth) ? auth[0] : auth;
  if (!token) return undefined;
  return getUserIdFromToken(token.replace(/^Bearer\s+/i, ''));
}

// in-memory rate limiter for API keys: max 60 requests per minute
const apiKeyRate: Map<string, { count: number; ts: number }> = new Map();

/**
 * Extracts the API key from `x-api-key` header and validates it against the
 * `user_api_keys` table. On success the associated `user_id` is returned and
 * `last_used_at` is updated. Returns `undefined` if the key is missing, invalid
 * or exceeds the simple in-memory rate limit.
 */
export async function getUserIdFromApiKeyHeader(
  req: IncomingMessage & { headers: Record<string, string | string[] | undefined> },
) {
  const header = req.headers['x-api-key'];
  const apiKey = Array.isArray(header) ? header[0] : header;
  if (!apiKey) return undefined;

  // naive per-key rate limiting: 60 requests per minute
  const now = Date.now();
  const entry = apiKeyRate.get(apiKey);
  if (entry && now - entry.ts < 60_000) {
    entry.count++;
    if (entry.count > 60) {
      console.warn('API key rate limit exceeded', apiKey);
      return undefined;
    }
  } else {
    apiKeyRate.set(apiKey, { count: 1, ts: now });
  }

  const hash = hashApiKey(apiKey);
  const rows = await sql`SELECT user_id FROM nextmetal.user_api_keys WHERE key_hash = ${hash} AND revoked_at IS NULL`;
  const userId = rows[0]?.user_id as string | undefined;
  if (userId) {
    await sql`UPDATE nextmetal.user_api_keys SET last_used_at = NOW() WHERE key_hash = ${hash}`;
  }
  return userId;
}
