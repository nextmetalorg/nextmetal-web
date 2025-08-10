import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { DATA_SOURCE } from '@/config/env'
import { useBuyTokens, BuyState } from '@/hooks/useBuyTokens'
import StepAmount from './wizard/StepAmount'
import StepConfirm from './wizard/StepConfirm'
import StepReview from './wizard/StepReview'
import StepStatus from './wizard/StepStatus'
import TxDetails from './wizard/TxDetails'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'
import WalletConnection from '@/components/WalletConnection'

interface TokenSaleWizardProps {
  roundId: number
  usdAmount: number
  price: number
  open: boolean
  formatNumber: (v: number, min?: number, max?: number) => string
  onOpenChange: (o: boolean) => void
  onStateChange?: (s: BuyState) => void
}

const TokenSaleWizard = ({ roundId, usdAmount, price, open, formatNumber, onOpenChange, onStateChange }: TokenSaleWizardProps) => {
  const { state, buy, reset, txHashes } = useBuyTokens(roundId)
  const [amount, setAmount] = useState<bigint>(0n)

  useEffect(() => {
    if (open) {
      const micro = BigInt(Math.floor(usdAmount * 1_000_000))
      setAmount(micro)
    }
  }, [open, usdAmount])

  useEffect(() => {
    onStateChange?.(state)
  }, [state, onStateChange])

  const onClose = () => {
    reset()
    onOpenChange(false)
  }

  const confirmStates = [
    BuyState.allowanceLoading,
    BuyState.approvalRequired,
    BuyState.approvalPendingSignature,
    BuyState.approvalPendingTx,
    BuyState.approvalConfirmed,
    BuyState.preflightChecks,
    BuyState.purchasePendingSignature,
    BuyState.purchasePendingTx,
  ]

  const page =
    state === BuyState.purchaseSuccess
      ? 'review'
      : confirmStates.includes(state)
        ? 'confirm'
        : 'amount'

  const pending = [
    BuyState.approvalPendingSignature,
    BuyState.approvalPendingTx,
    BuyState.purchasePendingSignature,
    BuyState.purchasePendingTx,
  ].includes(state)

  const amountValid = amount > 0n

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="cyber-panel bg-cyber-dark text-cyber-blue p-0 w-full h-full overflow-y-auto
          left-0 top-0 translate-x-0 translate-y-0
          sm:max-w-2xl sm:h-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2"
      >
        <div className="grid md:grid-cols-[1fr,240px]">
          <div className="p-4 sm:p-6 space-y-6">
            <DialogHeader className="flex items-center justify-between">
              <div>
                <DialogTitle className="text-base">New Transaction</DialogTitle>
              </div>
            </DialogHeader>

            {page === 'amount' && (
              <StepAmount amount={amount} price={price} onAmountChange={setAmount} />
            )}
            {page === 'confirm' && (
              <>
                <StepConfirm
                  state={state}
                  txHashes={txHashes}
                  amount={amount}
                  price={price}
                />
                <TxDetails amount={amount} price={price} txHashes={txHashes} />
              </>
            )}
            {page === 'review' && (
              <StepReview txHashes={txHashes} onDone={onClose} amount={amount} price={price} />
            )}
          <WalletConnection />
          </div>
          <div className="border-t md:border-t-0 md:border-l border-cyber-blue/20 p-4 sm:p-6">
            <StepStatus state={state} />
          </div>
        </div>
        <div className="border-t border-cyber-blue/20 p-6 flex justify-between gap-4">
          {page === 'amount' && (
            <>
              <Button variant="outline" onClick={onClose} className="flex-1">
                Back
              </Button>
              <Button
                className="flex-1"
                disabled={!amountValid || pending}
                onClick={() => buy(Number(amount) / 1_000_000)}
              >
                {pending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Next
              </Button>
            </>
          )}
          {page === 'confirm' && (
            <>
              <Button variant="outline" onClick={onClose} className="flex-1">
                Back
              </Button>
              <Button className="flex-1" disabled={pending}>
                {pending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Continue
              </Button>
            </>
          )}
        </div>
      </DialogContent>
      
    </Dialog>
  )
}

export default TokenSaleWizard
