/* ------------------------------------------------------------------
   /api/hello.ts  –  simple demonstration endpoint
   ------------------------------------------------------------------
   POST  /api/hello?name=Bob
   → { "message": "Hello Bob!" }
   This function shows the general structure used by the other API files.
   ------------------------------------------------------------------ */

import type { VercelRequest, VercelResponse } from '@vercel/node';

export default function handler(req: VercelRequest, res: VercelResponse) {
  try {
    // Debugging: Log the incoming request details
    console.log('Incoming Request:', {
      method: req.method,
      url: req.url,
      headers: req.headers,
      query: req.query,
      body: req.body,
    });

    // Extract the "name" query parameter with a default value
    const { name = 'World' } = req.query;

    // Validate the "name" parameter (optional)
    if (typeof name !== 'string') {
      throw new Error('Invalid "name" parameter. It must be a string.');
    }

    // Respond with a JSON message
    return res.status(200).json({
      message: `Hello ${name}!`,
    });
  } catch (error) {
    // Log the error for debugging
    console.error('Error occurred:', error);

    // Respond with a 500 Internal Server Error and error details
    return res.status(500).json({
      error: 'Internal Server Error',
      message: error instanceof Error ? error.message : 'An unknown error occurred.',
    });
  }
}