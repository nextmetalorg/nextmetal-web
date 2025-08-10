import { parseAbiItem, decodeEventLog, createPublicClient, http } from 'viem'
import { mainnet, sepolia } from 'viem/chains'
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

  const PurchaseEvent = parseAbiItem(
    'event PurchaseMade(uint8 roundId,address buyer,uint256 usdcAmount,uint256 tokenAmount)'
  )

  try {
    const latest = await client.getBlockNumber()
    const from = latest > 5_000n ? latest - 5_000n : 0n
    const logs = await client.getLogs({
      address: PRESALE_ADDR,
      event: PurchaseEvent,
      fromBlock: from,
      toBlock: latest,
    })

    const entries = logs.map((log) => {
      const { args } = decodeEventLog({
        abi: [PurchaseEvent],
        data: log.data,
        topics: log.topics,
      }) as { args: any }

      return {
        address: args.buyer as string,
        amount: Number(args.usdcAmount) / 1e6,
        tokens: Number(args.tokenAmount) / 1e18,
      }
    })

    const totals: Record<string, { address: string; tokens: number; amount: number }> = {}
    for (const e of entries) {
      const key = e.address.toLowerCase()
      if (!totals[key]) {
        totals[key] = { address: e.address, tokens: 0, amount: 0 }
      }
      totals[key].tokens += e.tokens
      totals[key].amount += e.amount
    }
    const leaderboard = Object.values(totals).sort((a, b) => b.tokens - a.tokens)
    res.status(200).json({ success: true, leaderboard })
  } catch (err) {
    console.error('[presale leaderboard] unexpected error', err)
    res.status(500).json({ error: 'internal_server_error' })
  }
}
