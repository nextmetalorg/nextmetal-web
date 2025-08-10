import { useAccount, useConnect, useDisconnect, useSwitchChain, type Chain } from 'wagmi'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { useEthereumAccount, useGasPrice, useTokenBalance } from '@/hooks/useEthereumData'
import { Wallet, Unplug, Activity, Fuel } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { USDC_ADDRESS } from '@/config/env'

interface WalletConnectionProps {
  fullWidth?: boolean
}
const WalletConnection = ({ fullWidth = true }: WalletConnectionProps) => {
  const { connectors, connect, isPending } = useConnect()
  const { disconnect } = useDisconnect()
  const { isConnected } = useAccount()
  const { chains, switchChain } = useSwitchChain()
  const {
    address,
    balance,
    chainId,
    blockNumber
  } = useEthereumAccount()
  const { data: gasPrice } = useGasPrice()
  const { data: usdcBalance } = useTokenBalance(
    USDC_ADDRESS,
    address as `0x${string}` | undefined,
    6
  )

  if (isConnected && address) {
    return (
      <div className="space-y-4">
        <div className="p-4 bg-cyber-blue/10 rounded border border-cyber-blue/30">
          <div className="flex items-center justify-between mb-2">
            <span className="text-cyber-blue font-mono text-sm">WALLET.CONNECTED</span>
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          </div>
          <div className="text-cyber-yellow font-mono text-sm break-all">
            {address}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <Card className="bg-cyber-dark/50 border-cyber-blue/20">
            <CardContent className="p-3">
              <div className="text-cyber-blue/70 font-mono text-xs">ETH</div>
              <div className="text-cyber-yellow font-mono text-sm font-bold">
                {parseFloat(balance).toFixed(4)}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-cyber-dark/50 border-cyber-blue/20">
            <CardContent className="p-3">
              <div className="text-cyber-blue/70 font-mono text-xs">USDC</div>
              <div className="text-cyber-yellow font-mono text-sm font-bold">
                {usdcBalance ? parseFloat(usdcBalance).toFixed(2) : '0.00'}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-cyber-dark/50 border-cyber-blue/20">
            <CardContent className="p-3">
              <div className="text-cyber-blue/70 font-mono text-xs">NETWORK</div>
              <Select
                value={String(chainId)}
                onValueChange={(v) => switchChain({ chainId: Number(v) })}
              >
                <SelectTrigger className="h-auto w-full font-cyber bg-transparent border-0 p-0 focus-visible:ring-0 text-cyber-yellow mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {chains.map((c: Chain) => (
                    <SelectItem key={c.id} value={String(c.id)} className="font-cyber">
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        </div>

        <Separator className="bg-cyber-blue/30" />

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-cyber-blue/70 font-mono text-xs">
            <Activity className="w-3 h-3" />
            BLOCK: {blockNumber}
          </div>
          <div className="flex items-center gap-2 text-cyber-blue/70 font-mono text-xs">
            <Fuel className="w-3 h-3" />
            GAS: {gasPrice ? `${parseFloat(gasPrice).toFixed(9)} ETH` : 'Loading...'}
          </div>
        </div>

        <Button
          onClick={() => disconnect()}
          variant="outline"
          className={`${fullWidth ? 'w-full' : 'w-auto'} border-red-500/30 text-red-400 hover:bg-red-500/10 font-mono`}
        >
          <Unplug className="w-4 h-4 mr-2" />
          DISCONNECT.WALLET
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="text-center text-cyber-blue/70 font-mono text-sm mb-4">
        Connect your wallet to access Ethereum features
      </div>
      <div className="space-y-2">
        {connectors.map((connector) => (
          <Button
            key={connector.uid}
            onClick={() => connect({ connector })}
            disabled={isPending}
            className={`${fullWidth ? 'w-full' : 'w-auto'} bg-cyber-blue hover:bg-cyber-blue/80 text-cyber-dark font-mono`}
          >
            <Wallet className="w-4 h-4 mr-2" />
            CONNECT.{connector.name.toUpperCase()}
          </Button>
        ))}
      </div>
    </div>
  )
}

export default WalletConnection
