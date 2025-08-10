import { apiClient } from '@/utils/api'
import { useTypedQuery } from './useTypedQuery'
import {
  presaleHistorySchema,
  presaleLeaderboardSchema,
  type PresaleHistory,
  type PresaleLeaderboard,
  type PresaleHistoryEntry,
  type PresaleLeaderboardEntry,
} from '@/schemas/presale'

export function usePresaleHistory() {
  const historyQuery = useTypedQuery<PresaleHistory>(
    ['presaleHistory'],
    () => apiClient.get<PresaleHistory>('/presale/alchemy-history'),
    presaleHistorySchema,
    { refetchInterval: 120000 }
  )

  const leaderboardQuery = useTypedQuery<PresaleLeaderboard>(
    ['presaleLeaderboard'],
    () => apiClient.get<PresaleLeaderboard>('/presale/alchemy-leaderboard'),
    presaleLeaderboardSchema,
    { refetchInterval: 120000 }
  )

  const transactionsHistory: PresaleHistoryEntry[] =
    historyQuery.data?.data?.history ?? []

  const leaderboardHistory: PresaleLeaderboardEntry[] =
    leaderboardQuery.data?.data?.leaderboard ?? []

  return {
    transactionsHistory,
    leaderboardHistory,
    transactionsLoading: historyQuery.isLoading,
    leaderboardLoading: leaderboardQuery.isLoading,
  }
}
