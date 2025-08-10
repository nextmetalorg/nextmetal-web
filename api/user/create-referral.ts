/* ------------------------------------------------------------------
   /api/user/create-referral  –  generate a referral code
   ------------------------------------------------------------------
   POST  /api/user/create-referral
   (requires Authorization: Bearer <token>)
   → { success, code, uses_left }
   ------------------------------------------------------------------ */

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from '../db.js';
import { getUserIdFromRequest } from '../lib/auth.js';
import { applyCors } from '../lib/cors.js';
import { logDebug } from '../lib/debug.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  logDebug('create-referral request', req.method, req.url);
  if (applyCors(req, res)) return;

  if (req.method !== 'POST') {
    logDebug('create-referral method not allowed', req.method);
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const userId = await getUserIdFromRequest(req);
  if (!userId) {
    logDebug('create-referral invalid token');
    res.status(401).json({ error: 'Invalid or expired token' });
    return;
  }

  try {
    const row = (await sql`
      INSERT INTO nextmetal.referral_codes (owner_id, code)
      VALUES (${userId}, nextmetal.new_ref_code())
      RETURNING code, uses_left
    `)[0];
    logDebug('create-referral inserted', userId, row);
    res.status(200).json({
      success: true,
      code: row.code,
      uses_left: row.uses_left,
    });
  } catch (error: any) {
    console.error('create referral error', error);
    res.status(400).json({ error: error.message || 'Failed to create referral code' });
  }
}
