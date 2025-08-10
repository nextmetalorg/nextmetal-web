import React from 'react'

interface TxDetailsProps {
  amount: bigint
  price: number
  txHashes?: { approve?: string; buy?: string }
}

/** Shows transaction summary */
const TxDetails = ({ amount, price, txHashes }: TxDetailsProps) => {
  const usdc = Number(amount) / 1_000_000
  const tokens = usdc / price
  return (
    <div className="cyber-panel p-4 space-y-1 text-sm">
      <h4 className="font-medium flex items-center gap-2 mb-1">
        <div className="w-6 h-6 rounded bg-cyber-blue/20 grid place-items-center">⇄</div>
        Transaction details
      </h4>
      <p>Send {usdc.toLocaleString()} USDC to NextMetal</p>
      <p>Receive {tokens.toLocaleString()} METAL</p>
      <p className="text-xs text-cyber-blue/60 break-all">
        Approve USDC tx: {txHashes?.approve ?? '-----'}
      </p>
      <p className="text-xs text-cyber-blue/60 break-all">
        Buy METAL tx: {txHashes?.buy ?? '-----'}
      </p>
    </div>
  )
}

export default TxDetails
