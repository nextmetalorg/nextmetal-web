/* ------------------------------------------------------------------
   Handles all unknown API routes.
   ------------------------------------------------------------------ */
export default function handler(req: any, res: any) {
  // Optionally log the unmatched path for debugging
  console.warn('Unmatched API route:', req.url);
  res.status(404).json({ error: 'not_found' });
}
