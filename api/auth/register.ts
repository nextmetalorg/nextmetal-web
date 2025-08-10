import type { VercelRequest, VercelResponse } from '@vercel/node';
import bcrypt from 'bcryptjs';

import { sql } from '../db.js';
import { applyCors } from '../lib/cors.js';
import { generateApiKey, hashApiKey, encryptApiKey } from '../lib/api-keys.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (applyCors(req, res)) return;
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  const body =
    typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const nicknameRaw = typeof body.nickname === 'string' ? body.nickname.trim() : '';
  const referralRaw = typeof body.referralCode === 'string' ? body.referralCode.trim().toUpperCase() : '';


  if (!email || !password) {
    return res.status(400).json({ error: 'email_and_password_required' });
  }
  const MIN_PASSWORD_LENGTH = 8;
  if (password.length < MIN_PASSWORD_LENGTH) {
    return res
      .status(400)
      .json({ error: 'password_too_short', minLength: MIN_PASSWORD_LENGTH });
  }
  if (!/\d/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
    return res
      .status(400)
      .json({ error: 'password_requires_digit_and_symbol' });
  }
  const nickname = nicknameRaw === '' ? null : nicknameRaw;
  if (nickname && nickname.length < 4) {
    return res.status(400).json({ error: 'nickname_too_short' });
  }

  try {
    const result = await sql.begin(async (tx: any) => {
      let referralId: string | null = null;
      if (referralRaw) {
        const refRows = await tx`
          SELECT id FROM nextmetal.referral_codes
          WHERE code = ${referralRaw} AND uses_left > 0
          FOR UPDATE`;
        if (!refRows.length) throw new Error('invalid_referral');
        referralId = refRows[0].id as string;
      }

      const passwordHash = await bcrypt.hash(password, 12);

      // Determine whether the users table has the new referral_code_id column
      const colCheck = await tx`
        SELECT column_name FROM information_schema.columns
        WHERE table_schema = 'nextmetal'
          AND table_name = 'users'
          AND column_name = 'referral_code_id'`;
      const hasReferralCol = colCheck.length > 0;

      let insertedId: string;
      if (hasReferralCol) {
        const rows = await tx`
          INSERT INTO nextmetal.users
            (email, password_hash, nickname, display_name, referral_code_id, login_provider)
          VALUES
            (${email}, ${passwordHash}, ${nickname}, ${nickname}, ${referralId}, 'email')
          RETURNING id`;
        insertedId = rows[0].id as string;

        if (referralId) {
          await tx`
            INSERT INTO nextmetal.referral_usages (referred_id, referral_code_id)
            VALUES (${insertedId}, ${referralId})`;
        }
      } else {
        const rows = await tx`
          INSERT INTO nextmetal.users
            (email, password_hash, nickname, display_name, referred_by, login_provider)
          VALUES
            (${email}, ${passwordHash}, ${nickname}, ${nickname}, ${referralRaw || null}, 'email')
          RETURNING id`;
        insertedId = rows[0].id as string;
      }

      const apiKey = generateApiKey();
      const hash = hashApiKey(apiKey);
      const enc = encryptApiKey(apiKey);
      const last4 = apiKey.slice(-4);
      await tx`
        INSERT INTO nextmetal.user_api_keys (user_id, key_hash, key_ct, key_iv, key_tag, last4)
        VALUES (${insertedId}, ${hash}, ${enc?.ct || null}, ${enc?.iv || null}, ${enc?.tag || null}, ${last4})`;

      return { id: insertedId, apiKey };
    });

    res.status(200).json({
      success: true,
      user_id: result.id,
      apiKey: result.apiKey,
    });
  } catch (err: any) {
    console.error('[register] error', err);
    if (err.message === 'invalid_referral') {
      return res.status(400).json({ error: 'invalid_referral_code' });
    }
    if (err.constraint === 'users_email_key') {
      return res.status(409).json({ error: 'email_exists' });
    }
    if (err.constraint === 'ix_users_nickname_nonblank') {
      return res.status(409).json({ error: 'nickname_exists' });
    }
    if (err.constraint === 'ck_users_nickname_len') {
      return res.status(400).json({ error: 'nickname_too_short' });
    }
    return res.status(500).json({ error: 'registration_failed' });
  }
}
