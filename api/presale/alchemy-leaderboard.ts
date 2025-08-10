import { createPublicClient, http, parseAbiItem, decodeEventLog } from 'viem'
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
    const logs = await fetchAllLogs(PurchaseEvent)

    const totals: Record<string, { address: string; tokens: number; amount: number }> = {}
    for (const log of logs) {
      const { args } = decodeEventLog({
        abi: [PurchaseEvent],
        data: log.data,
        topics: log.topics,
      }) as { args: any }
      const key = (args.buyer as string).toLowerCase()
      if (!totals[key]) {
        totals[key] = { address: args.buyer as string, tokens: 0, amount: 0 }
      }
      totals[key].tokens += Number(args.tokenAmount) / 1e18
      totals[key].amount += Number(args.usdcAmount) / 1e6
    }
    const leaderboard = Object.values(totals).sort((a, b) => b.tokens - a.tokens)
    res.status(200).json({ leaderboard })
  } catch (err) {
    console.error('[alchemy leaderboard] unexpected error', err)
    res.status(500).json({ error: 'internal_server_error' })
  }
}

async function fetchAllLogs(PurchaseEvent: any) {
  const latest = await client.getBlockNumber()
  // Alchemy restricts eth_getLogs requests to a 500 block range.
  // Use a 499 block step so the inclusive range stays within the limit.
  const step = 499n
  let from = 0n
  const logs: any[] = []

  while (from <= latest) {
    const to = from + step > latest ? latest : from + step
    const batch = await client.getLogs({
      address: PRESALE_ADDR,
      event: PurchaseEvent,
      fromBlock: from,
      toBlock: to,
    })
    logs.push(...batch)
    from = to + 1n
  }

  return logs
}
