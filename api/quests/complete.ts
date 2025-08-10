import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from '../db.js';
import { getUserIdFromRequest } from '../lib/auth.js';
import { applyCors } from '../lib/cors.js';
import { logDebug } from '../lib/debug.js';
import { ALLOWED_POINT_DELTAS } from '../lib/points.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  logDebug('quest-complete request', req.method, req.url);
  if (applyCors(req, res)) return;

  if (req.method !== 'POST') {
    logDebug('quest-complete method not allowed', req.method);
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const userId = await getUserIdFromRequest(req);
  if (!userId) {
    logDebug('quest-complete invalid token');
    res.status(401).json({ error: 'Invalid or expired token' });
    return;
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body ?? {});
  const quest: string = String(body.quest || '').trim();
  const details = body.details ?? null;
  if (!/^quest[1-5]$/.test(quest)) {
    res.status(400).json({ error: 'Invalid quest' });
    return;
  }

  try {
    const row = (await sql`SELECT quest1, quest2, quest3, quest4, quest5 FROM nextmetal.user_quests WHERE user_id = ${userId}`)[0];
    if (!row) {
      await sql`INSERT INTO nextmetal.user_quests (user_id) VALUES (${userId})`;
    } else if (row[quest as keyof typeof row]) {
      res.status(409).json({ error: 'Quest already completed' });
      return;
    }

    if (quest === 'quest1') {
      await sql`UPDATE nextmetal.user_quests SET quest1 = TRUE, quest1_desc = ${details} WHERE user_id = ${userId}`;
    } else if (quest === 'quest2') {
      await sql`UPDATE nextmetal.user_quests SET quest2 = TRUE, quest2_desc = ${details} WHERE user_id = ${userId}`;
    } else if (quest === 'quest3') {
      await sql`UPDATE nextmetal.user_quests SET quest3 = TRUE, quest3_desc = ${details} WHERE user_id = ${userId}`;
    } else if (quest === 'quest4') {
      await sql`UPDATE nextmetal.user_quests SET quest4 = TRUE, quest4_desc = ${details} WHERE user_id = ${userId}`;
    } else if (quest === 'quest5') {
      await sql`UPDATE nextmetal.user_quests SET quest5 = TRUE, quest5_desc = ${details} WHERE user_id = ${userId}`;
    }

    await sql`INSERT INTO nextmetal.points_score (user_id, type, delta, meta) VALUES (${userId}, 'quest', ${ALLOWED_POINT_DELTAS.quest}, ${ { quest } })`;

    logDebug('quest-complete success', userId, quest);
    res.status(200).json({ success: true });
  } catch (error) {
    console.error('quest-complete error', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
