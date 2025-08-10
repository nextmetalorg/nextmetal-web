
import { z } from 'zod';

export const statisticsSchema = z.object({
  totalUsers: z.number().int().positive(),
  activeUsers: z.number().int().nonnegative(),
  revenue: z.number().nonnegative(),
  growth: z.number(),
  timestamp: z.string().datetime(),
});

export const tokenomicsSchema = z.object({
  label: z.string(),
  value: z.string(),
  percent: z.coerce.number().min(0).max(100),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid hex color'),
  status: z.string(),
});

export const networkMetricsSchema = z.object({
  latency_ms: z.number(),
  signal_strength: z.number(),
  node_count: z.number(),
  activity: z.number(),
  bandwidth_k_tps: z.coerce.number(),
  created_at: z.string().datetime().optional(),
});

export const networkRegionSchema = z.object({
  name: z.string(),
  nodes: z.number(),
  status: z.string(),
  activity: z.number(),
  health: z.number(),
});

export const networkRegionsResponseSchema = z.object({
  rows: z.array(networkRegionSchema),
});

export const networkMetricsResponseSchema = z.object({
  row: networkMetricsSchema,
});

export const tokenomicsResponseSchema = z.object({
  rows: z.array(tokenomicsSchema),
});

export const presaleRoundSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  allocation: z.number(),
  pricePerToken: z.number(),
  sold: z.number(),
  minPurchase: z.number(),
  maxPurchase: z.number(),
  isActive: z.boolean(),
  whitelistRequired: z.boolean(),
});

export const presaleRoundsResponseSchema = z.object({
  rounds: z.array(presaleRoundSchema),
});

export const userActivitySchema = z.object({
  userId: z.string(),
  action: z.enum(['login', 'logout', 'view', 'click', 'purchase']),
  timestamp: z.string().datetime(),
  metadata: z.record(z.any()).optional(),
});

export type StatisticsData = z.infer<typeof statisticsSchema>;
export type TokenomicsItem = z.infer<typeof tokenomicsSchema>;
export type UserActivity = z.infer<typeof userActivitySchema>;
export type NetworkMetrics = z.infer<typeof networkMetricsSchema>;
export type NetworkRegion = z.infer<typeof networkRegionSchema>;
export type PresaleRoundSchema = z.infer<typeof presaleRoundSchema>;
export type PresaleRoundsResponse = z.infer<typeof presaleRoundsResponseSchema>;
export type NetworkRegionsResponse = z.infer<typeof networkRegionsResponseSchema>;
export type NetworkMetricsResponse = z.infer<typeof networkMetricsResponseSchema>;
export type TokenomicsResponse = z.infer<typeof tokenomicsResponseSchema>;
