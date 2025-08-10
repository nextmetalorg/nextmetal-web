const env = typeof import.meta !== 'undefined' && import.meta.env
  ? (import.meta.env as Record<string, string | undefined>)
  : (process.env as Record<string, string | undefined>)

export type Network = 'SEPOLIA' | 'MAINNET'

// Select network (defaulting to SEPOLIA)
const raw = env.VITE_DATA_SOURCE?.toUpperCase() as Network | undefined
export const DATA_SOURCE: Network = raw === 'MAINNET' ? 'MAINNET' : 'SEPOLIA'

export const API_BASE_URL = env.VITE_API_BASE || '/api'

// Network-specific constants
export const RPC_URL = DATA_SOURCE === 'MAINNET'
  ? (env.VITE_MAINNET_RPC_URL as string)
  : (env.VITE_SEPOLIA_RPC_URL as string)

export const CHAIN_ID = DATA_SOURCE === 'MAINNET' ? 1 : 11155111
export const ETHERSCAN_URL = DATA_SOURCE === 'MAINNET'
  ? 'https://etherscan.io'
  : 'https://sepolia.etherscan.io'

export const USDC_ADDRESS = env.VITE_USDC_ADDRESS as `0x${string}`
export const PRESALE_ADDRESS = env.VITE_SALE_TOKEN_ADDRESS as `0x${string}`
export const SALE_TOKEN_ADDRESS = PRESALE_ADDRESS

