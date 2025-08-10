import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from '../db.js';
import { applyCors } from '../lib/cors.js';
import { logDebug } from '../lib/debug.js';

/**
 * API handler returning latest network metrics.
 * @param req - incoming request
 * @param res - HTTP response
 */
export async function handler(req: VercelRequest, res: VercelResponse) {
  logDebug('[network-metrics] request', req.method, req.url);
  if (applyCors(req, res)) return;

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, OPTIONS');
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  try {
    const row = (await sql`
      SELECT latency_ms, signal_strength, node_count, activity, bandwidth_k_tps, created_at
      FROM nextmetal.network_metrics
      ORDER BY created_at DESC
      LIMIT 1`)[0];
    return res.status(200).json({ success: true, row });
  } catch (err) {
    console.error('[network-metrics] unexpected error', err);
    return res.status(500).json({ error: 'internal_server_error' });
  }
}

export default handler;
