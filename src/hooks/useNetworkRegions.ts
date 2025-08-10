import { apiClient } from '@/utils/api';
import { useTypedQuery } from './useTypedQuery';
import { networkRegionsResponseSchema } from '@/schemas/dashboard';
import type { NetworkRegionsResponse } from '@/schemas/dashboard';

export function useNetworkRegions() {
  return useTypedQuery<NetworkRegionsResponse>(
    ['networkRegions'],
    () => apiClient.get<NetworkRegionsResponse>('/core/network-regions'),
    networkRegionsResponseSchema
  );
}
