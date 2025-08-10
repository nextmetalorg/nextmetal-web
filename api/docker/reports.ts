// api/reports.ts

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from '../db.js';
import { getUserIdFromApiKeyHeader } from '../lib/auth.js';
import { applyCors } from '../lib/cors.js';
import { logDebug } from '../lib/debug.js';
import { ALLOWED_POINT_DELTAS } from '../lib/points.js';

type Req = VercelRequest & { body?: unknown };

function parseJsonBody(req: Req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      throw new Error('invalid_json');
    }
  }
  // already parsed by framework
  return req.body as Record<string, unknown>;
}

export default async function handler(req: Req, res: VercelResponse) {
  logDebug('reports request', req.method, req.url);
  if (applyCors(req, res)) return;

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    logDebug('reports method not allowed', req.method);
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  // 1) Auth: require API key header
  const apiKey = req.headers['x-api-key'];
  if (!apiKey) {
    logDebug('reports missing X-API-Key');
    return res.status(401).json({ error: 'api_key_required' });
  }

  const userId = await getUserIdFromApiKeyHeader(req);
  if (!userId) {
    logDebug('reports invalid API key');
    return res.status(401).json({ error: 'unauthorized' });
  }

  // 2) Parse & validate body
  let body: Record<string, any>;
  try {
    body = parseJsonBody(req);
  } catch {
    return res.status(400).json({ error: 'invalid_json' });
  }

  const type = typeof body.type === 'string' ? body.type : 'mining';
  const delta = (ALLOWED_POINT_DELTAS as Record<string, number>)[type];
  if (typeof delta !== 'number') {
    return res.status(400).json({ error: 'invalid_type' });
  }

  const meta =
    body.meta && typeof body.meta === 'object' && body.meta !== null ? body.meta : {};

  if (body.userId && body.userId !== userId) {
    return res.status(400).json({ error: 'user_mismatch' });
  }

  // Optional guard: limit meta size (to avoid huge JSON payloads)
  const metaStr = JSON.stringify(meta);
  if (metaStr.length > 4096) {
    return res.status(413).json({ error: 'meta_too_large' });
  }

  try {
    // 3) Insert points row; trigger will bump users.total_points
    await sql/* sql */`
      INSERT INTO nextmetal.points_score (user_id, type, delta, meta)
      VALUES (${userId}::uuid, ${type}, ${delta}, ${meta})
    `;

    // 4) Return updated total_points
    const rows = await sql/* sql */`
      SELECT total_points
      FROM nextmetal.users
      WHERE id = ${userId}::uuid
      LIMIT 1
    `;

    const total_points = rows?.[0]?.total_points ?? null;

    logDebug('reports success', userId, type, delta);
    return res.status(200).json({ success: true, type, delta, total_points });
  } catch (error) {
    console.error('reports error', error);
    return res.status(500).json({ error: 'internal_server_error' });
  }
}
