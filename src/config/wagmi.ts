
import { createConfig, http } from 'wagmi'
import { mainnet, sepolia } from 'wagmi/chains'
import { metaMask, walletConnect } from 'wagmi/connectors'

// WalletConnect requires a projectId.  When the env var is missing, skip the
// connector entirely to avoid runtime 403 errors like
// "Project ID Not Configured".
const wcId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID as
  | string
  | undefined

const connectors = [metaMask()]

if (wcId) {
  connectors.push(walletConnect({ projectId: wcId }))
} else {
  // eslint-disable-next-line no-console
  console.warn('[wagmi] VITE_WALLETCONNECT_PROJECT_ID not set; WalletConnect disabled')
}

export const config = createConfig({
  chains: [mainnet, sepolia],
  connectors,
  transports: {
    [mainnet.id]: http(import.meta.env.VITE_MAINNET_RPC_URL),
    [sepolia.id]: http(import.meta.env.VITE_SEPOLIA_RPC_URL),
  },
})
