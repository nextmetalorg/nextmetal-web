import { z } from 'zod'

export const presaleHistoryEntrySchema = z.object({
  address: z.string(),
  date: z.string(),
  amount: z.number(),
  tokens: z.number(),
  tx: z.string().optional(),
  status: z.string().optional(),
})

export const presaleLeaderboardEntrySchema = z.object({
  address: z.string(),
  tokens: z.number(),
  amount: z.number(),
})

export const presaleHistorySchema = z.object({
  history: z.array(presaleHistoryEntrySchema),
})

export const presaleLeaderboardSchema = z.object({
  leaderboard: z.array(presaleLeaderboardEntrySchema),
})

export type PresaleHistoryEntry = z.infer<typeof presaleHistoryEntrySchema>
export type PresaleLeaderboardEntry = z.infer<typeof presaleLeaderboardEntrySchema>
export type PresaleHistory = z.infer<typeof presaleHistorySchema>
export type PresaleLeaderboard = z.infer<typeof presaleLeaderboardSchema>
