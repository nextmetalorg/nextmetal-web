/* ------------------------------------------------------------------
   /api/docker/images – user’s Docker images CRUD
   ------------------------------------------------------------------
   GET      /api/docker/images
   POST     /api/docker/images          { name, description?, hub_url, version?, tags? }
   DELETE   /api/docker/images?id=<uuid>
   → { success, rows? | id? }
   • Auth required  (Bearer JWT or X-API-Key)
   • CORS & OPTIONS handled via lib/cors
------------------------------------------------------------------- */

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { randomUUID } from 'crypto';
import { z } from 'zod';

import { sql } from '../db.js';
import { applyCors } from '../lib/cors.js';
import { getUserIdFromRequest } from '../lib/auth.js';
import { logDebug } from '../lib/debug.js';

/** HTTP request type with optional JSON body */
type Req = VercelRequest & { body?: unknown };

/**
 * API handler for CRUD operations on Docker images.
 * @param req - incoming request
 * @param res - HTTP response
 */
export async function handler(req: Req, res: VercelResponse) {
  logDebug('[images] request', req.method, req.url);
  if (applyCors(req, res)) return;                      // OPTIONS done

  /* ── 1.  Auth check ─────────────────────────────────────────── */
  const userId = await getUserIdFromRequest(req);
  if (!userId) {
    logDebug('[images] missing or invalid credentials');
    return res.status(401).json({ error: 'unauthorized' });
  }

  try {
    /* ── 2.  GET  – list images ───────────────────────────────── */
    if (req.method === 'GET') {
      const rows = await sql`
        SELECT id, name, description, hub_url, version, tags, status, created_at
        FROM   nextmetal.docker_images
        WHERE  status IN (1, 2)
        ORDER  BY created_at DESC`;
      return res.status(200).json({ success: true, rows });
    }

    /* ── 3.  POST – create new image ──────────────────────────── */
    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      const imageSchema = z.object({
        name: z.string().min(1),
        description: z.string().nullish(),
        hub_url: z.string().min(1),
        version: z.string().nullish(),
        tags: z.array(z.string()).default([]),
      });
      const parsed = imageSchema.safeParse(body);
      if (!parsed.success) {
        return res.status(400).json({ error: 'invalid_body' });
      }
      const { name, description, hub_url, version, tags } = parsed.data;

      const id = randomUUID();
      await sql`
        INSERT INTO nextmetal.docker_images
          (id, user_id, name, description, hub_url, version, tags)
        VALUES
          (${id}, ${userId}, ${name}, ${description}, ${hub_url}, ${version}, ${tags})`;

      logDebug('image inserted', id);
      return res.status(201).json({ success: true, id });
    }

    /* ── 4.  DELETE – soft‑delete by id ───────────────────────── */
    if (req.method === 'DELETE') {
      const id = (req.query?.id ?? '').toString();
      if (!id) return res.status(400).json({ error: 'id_required' });

      const { count } = (await sql`
        UPDATE nextmetal.docker_images
        SET    status = 1
        WHERE  id = ${id} AND user_id = ${userId} AND status = 0
        RETURNING 1 AS count`)[0] ?? { count: 0 };

      return count
        ? res.status(200).json({ success: true, id })
        : res.status(404).json({ error: 'not_found' });
    }

    /* ── 5.  Method not allowed ──────────────────────────────── */
    res.setHeader('Allow', 'GET, POST, DELETE, OPTIONS');
    return res.status(405).json({ error: 'method_not_allowed' });
  } catch (err) {
    console.error('[images] unexpected error', err);
    return res.status(500).json({ error: 'internal_server_error' });
  }
}

export default handler;
