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

  const address = req.query.address as string | undefined
  if (!address) {
    return res.status(400).json({ error: 'missing_address' })
  }

  const PurchaseEvent = parseAbiItem(
    'event PurchaseMade(uint8 roundId,address buyer,uint256 usdcAmount,uint256 tokenAmount)'
  )

  try {
    const logs = await fetchAllLogs(PurchaseEvent)
    const history = (
      await Promise.all(
        logs.map(async (log) => {
          const { args } = decodeEventLog({
            abi: [PurchaseEvent],
            data: log.data,
            topics: log.topics,
          }) as { args: any }

          if ((args.buyer as string).toLowerCase() !== address.toLowerCase())
            return null

          const ts = Number(
            (await client.getBlock({ blockNumber: log.blockNumber })).timestamp
          )

          return {
            address: args.buyer as string,
            date: new Date(ts * 1_000).toISOString(),
            amount: Number(args.usdcAmount) / 1e6,
            tokens: Number(args.tokenAmount) / 1e18,
            tx: log.transactionHash,
            status: 'confirmed',
          }
        })
      )
    ).filter(Boolean)

    history.sort((a, b) => Date.parse(b.date) - Date.parse(a.date))

    res.status(200).json({ history })
  } catch (err) {
    console.error('[alchemy user history] unexpected error', err)
    res.status(500).json({ error: 'internal_server_error' })
  }
}

async function fetchAllLogs(PurchaseEvent: any) {
  const latest = await client.getBlockNumber()
  // Alchemy allows a maximum 500 block window for eth_getLogs.
  // Set the step to 499 so each request stays within the permitted range.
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

