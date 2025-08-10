import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  createPublicClient,
  http,
  ContractFunctionExecutionError,
  ContractFunctionZeroDataError,
} from 'viem';
import { mainnet, sepolia } from 'viem/chains';
import presaleAbi from '../../src/abi/Presale.json';

const DATA_SOURCE = (process.env.VITE_DATA_SOURCE || 'SEPOLIA').toUpperCase();
const RPC_URL = DATA_SOURCE === 'MAINNET'
  ? process.env.VITE_MAINNET_RPC_URL
  : process.env.VITE_SEPOLIA_RPC_URL;
const PRESALE_ADDR = process.env.VITE_SALE_TOKEN_ADDRESS as `0x${string}`;

const chain = DATA_SOURCE === 'MAINNET' ? mainnet : sepolia;
const client = createPublicClient({ chain, transport: http(RPC_URL) });

const ROUND_NAMES = ['ANGEL', 'SEED', 'VC', 'COMMUNITY'] as const;

export async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, OPTIONS');
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  try {
    async function fetchRound(i: number) {
      try {
        const info = (await client.readContract({
          address: PRESALE_ADDR,
          abi: presaleAbi as any,
          functionName: 'getRoundInfo',
          args: [i],
        })) as readonly [
          bigint,
          bigint,
          bigint,
          bigint,
          bigint,
          boolean,
          boolean
        ];
        return {
          id: i,
          name: ROUND_NAMES[i],
          allocation: Number(info[0]) / 1e18,
          pricePerToken: Number(info[1]) / 1e6,
          sold: Number(info[2]) / 1e18,
          minPurchase: Number(info[3]) / 1e6,
          maxPurchase: Number(info[4]) / 1e6,
          isActive: info[5],
          whitelistRequired: info[6],
        };
      } catch (err) {
        if (
          err instanceof ContractFunctionZeroDataError ||
          err instanceof ContractFunctionExecutionError
        ) {
          console.warn(`[presale-rounds] round ${i} returned no data`);
          return null;
        }
        throw err;
      }
    }

    const rounds = (
      await Promise.all(ROUND_NAMES.map((_, i) => fetchRound(i)))
    ).filter((r): r is NonNullable<typeof r> => r !== null);

    if (!rounds.length) {
      return res.status(500).json({ error: 'contract_call_failed' });
    }

    return res.status(200).json({ success: true, rounds });
  } catch (err) {
    console.error('[presale-rounds] unexpected error', err);
    if (
      err instanceof ContractFunctionZeroDataError ||
      err instanceof ContractFunctionExecutionError
    ) {
      return res.status(500).json({ error: 'contract_call_failed' });
    }
    return res.status(500).json({ error: 'internal_server_error' });
  }
}

export default handler;
