/* ------------------------------------------------------------------
   /api/client/version  –  return latest client version for a platform
   ------------------------------------------------------------------
   GET  /api/client/version?os=macos&channel=stable
   → { success, version }
   ------------------------------------------------------------------ */

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from '../db.js';
import { applyCors } from '../lib/cors.js';
import { logDebug } from '../lib/debug.js';

const VALID_OS = ['macos', 'windows', 'unix', 'ios', 'android'] as const;
const VALID_CHANNELS = ['stable', 'beta'] as const;

export async function handler(req: VercelRequest, res: VercelResponse) {
  logDebug('[client-version] request', req.method, req.url);
  if (applyCors(req, res)) return;

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, OPTIONS');
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  const os = (req.query.os as string | undefined)?.toLowerCase();
  const channel = ((req.query.channel as string | undefined) ?? 'stable').toLowerCase();

  if (!os || !VALID_OS.includes(os as any)) {
    return res.status(400).json({ error: 'invalid_os' });
  }
  if (!VALID_CHANNELS.includes(channel as any)) {
    return res.status(400).json({ error: 'invalid_channel' });
  }

  try {
    const row = (await sql`
      SELECT os, channel, current_version, min_supported, build_number,
             download_url, checksum_sha256, release_notes, is_mandatory,
             created_at, updated_at
      FROM nextmetal.client_versions
      WHERE os = ${os} AND channel = ${channel}
      ORDER BY created_at DESC
      LIMIT 1`)[0];

    if (!row) {
      return res.status(404).json({ error: 'not_found' });
    }

    return res.status(200).json({ success: true, version: row });
  } catch (err) {
    console.error('[client-version] unexpected error', err);
    return res.status(500).json({ error: 'internal_server_error' });
  }
}

export default handler;
