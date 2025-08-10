import { createPublicClient, http } from 'viem'
import { mainnet, sepolia } from 'viem/chains'
import presaleAbi from '../src/abi/Presale.json'
import type { VercelRequest, VercelResponse } from '@vercel/node'

const DATA_SOURCE = (process.env.VITE_DATA_SOURCE || 'SEPOLIA').toUpperCase()
const RPC_URL =
  DATA_SOURCE === 'MAINNET'
    ? process.env.VITE_MAINNET_RPC_URL
    : process.env.VITE_SEPOLIA_RPC_URL
const PRESALE_ADDR = process.env.VITE_SALE_TOKEN_ADDRESS as `0x${string}`

const chain = DATA_SOURCE === 'MAINNET' ? mainnet : sepolia
const client = createPublicClient({ chain, transport: http(RPC_URL) })

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, OPTIONS')
    return res.status(405).json({ error: 'method_not_allowed' })
  }

  try {
    const info = (await client.readContract({
      address: PRESALE_ADDR,
      abi: presaleAbi as any,
      functionName: 'getRoundInfo',
      args: [0],
    })) as readonly [
      bigint,
      bigint,
      bigint,
      bigint,
      bigint,
      boolean,
      boolean
    ]

    const round = {
      allocation: Number(info[0]) / 1e18,
      pricePerToken: Number(info[1]) / 1e6,
      sold: Number(info[2]) / 1e18,
      minPurchase: Number(info[3]) / 1e6,
      maxPurchase: Number(info[4]) / 1e6,
      isActive: info[5],
      whitelistRequired: info[6],
    }

    res.status(200).json({ success: true, round })
  } catch (err) {
    console.error('[hello-alchemy] unexpected error', err)
    res.status(500).json({ error: 'internal_server_error' })
  }
}
