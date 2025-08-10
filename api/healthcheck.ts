/* ------------------------------------------------------------------
   /api/healthcheck  –  simple liveness probe
   ------------------------------------------------------------------
   GET  /api/healthcheck
   → { ok: true }
   ------------------------------------------------------------------ */

import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(_: VercelRequest, res: VercelResponse) {
  res.json({ ok: true });
}
