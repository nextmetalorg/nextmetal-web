import { apiClient } from '@/utils/api'
import { useTypedQuery } from './useTypedQuery'
import { presaleHistorySchema, type PresaleHistory } from '@/schemas/presale'

export function useMyInvestmentHistory(address?: string) {
  return useTypedQuery<PresaleHistory>(
    ['myInvestmentHistory', address],
    () =>
      apiClient.get<PresaleHistory>(
        `/presale/alchemy-user-history?address=${address}`
      ),
    presaleHistorySchema,
    { enabled: !!address, refetchInterval: 120000 }
  )
}

