import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Check } from 'lucide-react'
import { BuyState } from '@/hooks/useBuyTokens'

interface StepConfirmProps {
  state: BuyState
  txHashes: { approve?: string; buy?: string }
  amount: bigint
  price: number
}

/** Shows pending transaction state */
const StepConfirm = ({ state, txHashes, amount, price }: StepConfirmProps) => {
  const usdc = Number(amount) / 1_000_000
  return (
    <div className="space-y-6">
      {/* ── confirm banner ────────────────────────────── */}
      <div className="rounded-lg border border-cyber-blue/20 p-4 space-y-3">
        <h4 className="font-medium flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-cyber-blue/20 grid place-items-center">🖋️</div>
          Confirm
        </h4>
        <p className="text-xs">
          You're about to create and confirm this transaction.
        </p>

      </div>
    </div>
  )
}

export default StepConfirm
