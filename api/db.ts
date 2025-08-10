// api/db.ts - minimal Postgres client wrapper

import postgres from 'postgres';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL env var missing');
}

// Always require SSL; Neon and most hosted Postgres providers support it
export const sql = postgres(connectionString, { ssl: 'require' });
