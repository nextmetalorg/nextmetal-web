import { apiClient } from '@/utils/api';
import { useTypedQuery } from './useTypedQuery';
import { networkMetricsResponseSchema } from '@/schemas/dashboard';
import type { NetworkMetricsResponse } from '@/schemas/dashboard';

export function useNetworkMetrics() {
  return useTypedQuery<NetworkMetricsResponse>(
    ['networkMetrics'],
    () => apiClient.get<NetworkMetricsResponse>('/core/network-metrics'),
    networkMetricsResponseSchema
  );
}
