

/* ------------------------------------------------------------------
   /api/auth/profile  –  return authenticated user info
   ------------------------------------------------------------------
   GET  /api/auth/profile
   (requires Authorization: Bearer <token>)
   → { success, user, points, quests, referral_codes, api_keys }

  curl -i https://www.nextmetal.org/api/auth/profile \
     -H "Authorization: Bearer $TOKEN" \
     -H "Accept: application/json"

   ------------------------------------------------------------------ */

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from '../db.js';
import { getUserIdFromRequest } from '../lib/auth.js';
import { applyCors } from '../lib/cors.js';
import { logDebug } from '../lib/debug.js';

/**
 * API handler returning profile information for the authenticated user.
 */
export async function handler(req: VercelRequest, res: VercelResponse) {
  logDebug('profile request', req.method, req.url);
  if (applyCors(req, res)) return;

  const userId = await getUserIdFromRequest(req);

  if (!userId) {
    logDebug('profile invalid token');
    res.status(401).json({ error: 'Invalid or expired token' });
    return;
  }

  try {
    if (req.method === 'GET') {
      const user = (await sql`
        SELECT id, email, nickname, role, level, streak_days, badges, login_provider, is_verified, total_points
        FROM nextmetal.users
        WHERE id = ${userId}`)[0];
      logDebug('profile user row', user);

      if (!user) {
        logDebug('profile user not found', userId);
        res.status(404).json({ error: 'User not found' });
        return;
      }

      const points = parseInt(user?.total_points ?? '0', 10);
      delete (user as any).total_points;
      logDebug('profile points', points);

      const questsRow =

        (await sql`
            SELECT
              quest1,
              quest2,
              quest3,
              quest4,
              quest5
            FROM nextmetal.user_quests
            WHERE user_id = ${userId}
        `)[0] ?? {};
      const quests = {
        quest1: !!questsRow.quest1,
        quest2: !!questsRow.quest2,
        quest3: !!questsRow.quest3,
        quest4: !!questsRow.quest4,
        quest5: !!questsRow.quest5,
      };

      logDebug('profile quests', quests);

      const referral_codes = await sql`
        SELECT code, uses_left
        FROM nextmetal.referral_codes
        WHERE owner_id = ${userId}
        ORDER BY created_at ASC
      `;
      logDebug('profile referral codes', referral_codes);

      const keyRows = await sql`
        SELECT COALESCE(last4, RIGHT(key_hash, 4)) AS last4
        FROM nextmetal.user_api_keys
        WHERE user_id = ${userId} AND revoked_at IS NULL
        ORDER BY created_at DESC
      `;
      const api_keys = keyRows.map((k: any) => '*'.repeat(60) + k.last4);

      logDebug('profile success', userId);
      res.status(200).json({
        success: true,
        user,
        points,
        quests,
        referral_codes,
        api_keys,
      });
      return;
    }

    res.setHeader('Allow', 'GET, OPTIONS');
    logDebug('profile method not allowed', req.method);
    res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('profile error', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export default handler;
