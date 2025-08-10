/**
 * Legacy endpoint for /api/core/images.
 * Delegates to the new /api/docker/images handler for backward compatibility.
 */
import type { VercelRequest, VercelResponse } from '@vercel/node';
import dockerImagesHandler from '../docker/images';

export default function handler(req: VercelRequest, res: VercelResponse) {
  return dockerImagesHandler(req, res);
}

export { handler };
