import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/use-toast'
import { ETHERSCAN_URL } from '@/config/env'
import { BuyState, useBuyTokens } from '@/hooks/useBuyTokens'

interface BuyWidgetProps {
  roundId: number
}

const BuyWidget = ({ roundId }: BuyWidgetProps) => {
  const [amount, setAmount] = useState('')
  const { state, buy, error, txHash, balance } = useBuyTokens(roundId)

  const formattedBalance = (Number(balance) / 1_000_000).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })

  const disabled =
    state !== BuyState.approvalConfirmed && state !== BuyState.purchaseSuccess

  const handleBuy = async () => {
    const val = parseFloat(amount)
    if (!val || val <= 0) {
      toast({ title: 'Enter an amount' })
      return
    }
    await buy(val)
  }

  return (
    <div className="space-y-2">
      <Input
        type="number"
        placeholder="Amount in USDC"
        value={amount}
        onChange={e => setAmount(e.target.value)}
        className="w-full"
      />
      <p className="text-sm text-gray-400">Balance: {formattedBalance} USDC</p>
      {error && (
        <p className="text-red-500 text-sm">{error}</p>
      )}
      {txHash && (
        <a
          href={`${ETHERSCAN_URL}/tx/${txHash}`}
          target="_blank"
          rel="noreferrer"
          className="text-sm text-cyber-yellow underline"
        >
          View on Etherscan
        </a>
      )}
      <Button onClick={handleBuy} disabled={disabled} className="w-full">
        {state === BuyState.approvalPendingTx || state === BuyState.purchasePendingTx
          ? 'Processing...'
          : 'Buy'}
      </Button>
    </div>
  )
}

export default BuyWidget
