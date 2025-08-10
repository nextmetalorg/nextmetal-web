import { encodeFunctionData, decodeFunctionResult } from 'viem'
import presaleAbi from '../src/abi/Presale.json'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { etherscanGet } from './lib/etherscan'

const PRESALE_ADDR = process.env.VITE_SALE_TOKEN_ADDRESS as `0x${string}`


export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, OPTIONS')
    return res.status(405).json({ error: 'method_not_allowed' })
  }

  try {
    const data = encodeFunctionData({
      abi: presaleAbi as any,
      functionName: 'getRoundInfo',
      args: [0],
    })

    const response = await etherscanGet<{ result: string }>({
      module: 'proxy',
      action: 'eth_call',
      to: PRESALE_ADDR,
      data,
      tag: 'latest',
    })

    const info = decodeFunctionResult({
      abi: presaleAbi as any,
      functionName: 'getRoundInfo',
      data: response.result as `0x${string}`,
    }) as readonly [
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
    console.error('[hello-etherscan] unexpected error', err)
    res.status(500).json({ error: 'internal_server_error' })
  }
}
