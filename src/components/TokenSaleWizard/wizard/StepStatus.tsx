import { Check, Loader2 } from 'lucide-react'
import { BuyState } from '@/hooks/useBuyTokens'

interface StepStatusProps {
  state: BuyState
}

const StepStatus = ({ state }: StepStatusProps) => {
  const pending = [
    BuyState.approvalPendingSignature,
    BuyState.approvalPendingTx,
    BuyState.purchasePendingSignature,
    BuyState.purchasePendingTx,
  ].includes(state)

  const confirmed = [
    BuyState.approvalConfirmed,
    BuyState.preflightChecks,
    BuyState.purchasePendingSignature,
    BuyState.purchasePendingTx,
    BuyState.purchaseSuccess,
  ].includes(state)

  const executed = state === BuyState.purchaseSuccess

  const icon = (done: boolean, isPending: boolean) => {
    if (done) return <Check className="w-4 h-4 text-cyber-green" />
    if (isPending) return <Loader2 className="w-4 h-4 animate-spin" />
    return <span className="w-4 h-4" />
  }

  return (
    <div className="rounded-lg border border-cyber-blue/20 p-4 space-y-3 text-sm">
      <h4 className="font-medium flex items-center gap-2">
        Transaction status
      </h4>
      <ol className="space-y-1">
        <li className="flex items-center gap-2">
          <Check className="w-4 h-4 text-cyber-green" /> Create
        </li>
        <li className="flex items-center gap-2">
          {icon(confirmed, pending)} Approve
        </li>
        <li className="flex items-center gap-2">
          {icon(executed, false)} Execute
        </li>
      </ol>
    </div>
  )
}

export default StepStatus
