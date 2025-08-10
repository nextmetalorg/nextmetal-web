import { Check, Loader2, X } from 'lucide-react'
import { BuyState } from '@/hooks/useBuyTokens'

interface StepperBarProps {
  fsmState: BuyState
}

const StepperBar = ({ fsmState }: StepperBarProps) => {
  const steps = [
    { label: 'Approve USDC', key: 'approve' },
    { label: 'Buy METAL', key: 'buy' }
  ]

  const icon = (
    done: boolean,
    error: boolean,
    pending: boolean
  ) => {
    if (done) return <Check className="w-4 h-4" />
    if (error) return <X className="w-4 h-4" />
    if (pending) return <Loader2 className="w-4 h-4 animate-spin" />
    return <span className="w-4 h-4" />
  }

  return (
    <ol className="relative flex gap-4 text-sm mb-6">
      {/* progress line */}
      {steps.map((s, i) => {
        const done =
          (i === 0 &&
            [
              BuyState.approvalConfirmed,
              BuyState.preflightChecks,
              BuyState.purchasePendingSignature,
              BuyState.purchasePendingTx,
              BuyState.purchaseSuccess,
            ].includes(fsmState)) ||
          (i === 1 && fsmState === BuyState.purchaseSuccess)
        const error = fsmState === BuyState.failure
        const pending =
          (i === 0 &&
            [BuyState.approvalPendingSignature, BuyState.approvalPendingTx].includes(
              fsmState,
            )) ||
          (i === 1 &&
            [BuyState.purchasePendingSignature, BuyState.purchasePendingTx].includes(
              fsmState,
            ))
        return (
          <li key={s.key} className="flex items-center gap-2 relative">
            <span className="relative z-10 grid place-items-center w-5 h-5 rounded-full bg-cyber-dark border border-cyber-blue/40">
              {icon(done, error, pending)}
            </span>
            <span>
              {i + 1}. {s.label}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

export default StepperBar
