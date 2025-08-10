export const ALLOWED_POINT_DELTAS = {
  referral: 10,
  quest: 50,
  easter_egg: 5,
  bonus: 20,
  mining: 100,
} as const;

export type PointType = keyof typeof ALLOWED_POINT_DELTAS;
