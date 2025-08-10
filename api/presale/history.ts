import {
  parseAbiItem,
  decodeEventLog,
  createPublicClient,
  http,
} from 'viem'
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
    const history = await Promise.all(
      logs.map(async (log) => {
        const { args } = decodeEventLog({
          abi: [PurchaseEvent],
          data: log.data,
          topics: log.topics,
        }) as { args: any }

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

    history.sort((a, b) => Date.parse(b.date) - Date.parse(a.date))

    res.status(200).json({ history })
  } catch (err) {
    console.error('[presale history] unexpected error', err)
    res.status(500).json({ error: 'internal_server_error' })
  }
}
