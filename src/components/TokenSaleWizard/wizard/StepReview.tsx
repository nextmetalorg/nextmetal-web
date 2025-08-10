import { Button } from '@/components/ui/button'

interface StepReviewProps {
  txHashes: { approve?: string; buy?: string }
  onDone: () => void
  amount: bigint
  price: number
}

/** Final receipt step */
const StepReview = ({ txHashes, onDone, amount, price }: StepReviewProps) => {
  const usdc = Number(amount) / 1_000_000
  const tokens = usdc / price
  return (
    <div className="space-y-4">
      <p className="text-sm">Purchased {tokens.toLocaleString()} METAL for {usdc.toLocaleString()} USDC</p>
      {txHashes.buy && (
        <a
          href={`https://sepolia.etherscan.io/tx/${txHashes.buy}`}
          target="_blank"
          rel="noreferrer"
          className="underline text-xs"
        >
          View on Etherscan
        </a>
      )}
      <Button onClick={onDone} className="w-full">
        Done
      </Button>
    </div>
  )
}

export default StepReview
