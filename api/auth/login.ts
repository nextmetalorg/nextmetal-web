import type { VercelRequest, VercelResponse } from '@vercel/node';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';

import { sql } from '../db.js';
import { signJwt } from '../lib/auth.js';
import { applyCors } from '../lib/cors.js';
import { rateLimit } from '../lib/rate-limit.js';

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
  if (!email || !password) {
    return res.status(400).json({ error: 'email_or_password_missing' });
  }

  const ua = req.headers['user-agent'] || '';
  const ip = String(
    req.headers['x-forwarded-for'] || req.socket.remoteAddress || '',
  )
    .split(',')[0]
    .trim();

  if (
    !rateLimit(`login:ip:${ip}`, 20, 60_000) ||
    !rateLimit(`login:acct:${email}`, 5, 60_000)
  ) {
    return res.status(429).json({ error: 'too_many_requests' });
  }

  try {
    const rows = await sql`
      SELECT id, password_hash, email, nickname, role, total_points, level,
             streak_days, badges, login_provider, is_verified
      FROM nextmetal.users
      WHERE email = ${email}
      LIMIT 1`;
    const user = rows[0];
    if (!user) return res.status(401).json({ error: 'invalid_credentials' });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'invalid_credentials' });

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      console.error('[login] missing JWT_SECRET');
      return res.status(500).json({ error: 'server_misconfigured' });
    }

    const jwtId = randomUUID();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const token = signJwt(
      { sub: user.id, jti: jwtId, exp: Math.floor(expiresAt.getTime() / 1000) },
      secret,
    );

    await sql.begin(async (tx: any) => {
      await tx`
        INSERT INTO nextmetal.api_sessions
          (user_id, jwt_id, expires_at, user_agent, ip_address)
        VALUES
          (${user.id}, ${jwtId}, ${expiresAt.toISOString()}, ${ua}, ${ip})`;
      await tx`
        INSERT INTO nextmetal.user_sessions (user_id, user_agent, ip_address)
        VALUES (${user.id}, ${ua}, ${ip})`;
      await tx`
        INSERT INTO nextmetal.user_daily_checkins (user_id, checkin_date)
        VALUES (${user.id}, CURRENT_DATE)
        ON CONFLICT DO NOTHING`;
      await tx`
        UPDATE nextmetal.users SET last_login_at = NOW() WHERE id = ${user.id}`;
    });

    return res.status(200).json({
      success: true,
      token,
      expires_at: expiresAt.toISOString(),
      user: {
        id: user.id,
        email: user.email,
        nickname: user.nickname,
        role: user.role,
        level: user.level,
        streakDays: user.streak_days,
        badges: user.badges,
        loginProvider: user.login_provider,
        isVerified: user.is_verified,
        totalPoints: user.total_points,
      },
    });
  } catch (err) {
    console.error('[login] unexpected error', err);
    return res.status(500).json({ error: 'internal_server_error' });
  }
}
