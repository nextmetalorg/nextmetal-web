import { useMemo } from 'react';
import { createPublicClient, http } from 'viem';
import { mainnet, sepolia } from 'viem/chains';
import { DATA_SOURCE, RPC_URL } from '@/config/env';

/**
 * Shared viem public client configured from environment.
 * Memoized to avoid recreating clients on each render.
 */
export const usePublicClient = () => {
  return useMemo(() => {
    const chain = DATA_SOURCE === 'SEPOLIA' ? sepolia : mainnet;
    return createPublicClient({ chain, transport: http(RPC_URL) });
  }, []);
};
