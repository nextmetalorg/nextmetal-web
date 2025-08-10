import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from '../db.js';
import { applyCors } from '../lib/cors.js';
import { logDebug } from '../lib/debug.js';

/**
 * API handler providing tokenomics breakdown.
 * @param req - incoming request
 * @param res - HTTP response
 */
export async function handler(req: VercelRequest, res: VercelResponse) {
  logDebug('[tokenomics] request', req.method, req.url);
  if (applyCors(req, res)) return;

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, OPTIONS');
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  try {
    const rows = await sql`
      SELECT label, value, percent, color, status
      FROM nextmetal.tokenomics
      ORDER BY percent`;
    return res.status(200).json({ success: true, rows });
  } catch (err) {
    console.error('[tokenomics] unexpected error', err);
    return res.status(500).json({ error: 'internal_server_error' });
  }
}

export default handler;
