import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from '../db.js';
import { applyCors } from '../lib/cors.js';
import { logDebug } from '../lib/debug.js';

/**
 * API handler returning information about all network regions.
 * @param req - incoming request
 * @param res - HTTP response
 */
export async function handler(req: VercelRequest, res: VercelResponse) {
  logDebug('[network-regions] request', req.method, req.url);
  if (applyCors(req, res)) return;

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, OPTIONS');
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  try {
    const rows = await sql`
      SELECT name, nodes, status, activity, health
      FROM nextmetal.network_regions
      ORDER BY created_at DESC`;
    return res.status(200).json({ success: true, rows });
  } catch (err) {
    console.error('[network-regions] unexpected error', err);
    return res.status(500).json({ error: 'internal_server_error' });
  }
}

export default handler;
