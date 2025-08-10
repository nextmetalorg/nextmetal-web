import { apiClient } from '@/utils/api';
import { useTypedQuery } from './useTypedQuery';
import { tokenomicsResponseSchema } from '@/schemas/dashboard';
import type { TokenomicsResponse } from '@/schemas/dashboard';

export function useTokenomics() {
  return useTypedQuery<TokenomicsResponse>(
    ['tokenomics'],
    () => apiClient.get<TokenomicsResponse>('/core/tokenomics'),
    tokenomicsResponseSchema
  );
}
