import { useState, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { parseNumber, formatNumber } from '@/utils/numbers'

interface StepAmountProps {
  amount: bigint
  price: number
  onAmountChange: (a: bigint) => void
}

/** Collects token purchase amount */
const StepAmount = ({ amount, price, onAmountChange }: StepAmountProps) => {
  const [usd, setUsd] = useState('0')
  const [tokens, setTokens] = useState('0')

  useEffect(() => {
    const usdc = Number(amount) / 1_000_000
    setUsd(formatNumber(usdc))
    setTokens(formatNumber(usdc / price))
  }, [amount, price])


  const handleUsd = (v: string) => {
    const num = parseNumber(v)
    setUsd(v ? formatNumber(num) : '')
    setTokens(num ? formatNumber(num / price) : '')
    onAmountChange(BigInt(Math.floor(num * 1_000_000)))
  }

  const handleTokens = (v: string) => {
    const num = parseNumber(v)
    setTokens(v ? formatNumber(num) : '')
    const usdVal = num * price
    setUsd(usdVal ? formatNumber(usdVal) : '')
    onAmountChange(BigInt(Math.floor(usdVal * 1_000_000)))
  }

  return (
    <div className="space-y-4">
      <div className="space-y-4">
        <div className="bg-cyber-dark rounded-lg p-4 shadow-inner border border-cyber-blue/30">
          <p className="text-sm font-mono text-cyber-blue/60 tracking-widest">INVEST AMOUNT (USD)</p>
          <div className="relative">
            <span className="absolute left-0 top-1/2 -translate-y-1/2 text-cyber-yellow">$</span>
            <Input
              type="text"
              inputMode="decimal"
              value={usd}
              onChange={(e) => handleUsd(e.target.value)}
              className="mt-1 h-auto w-full font-cyber bg-transparent border-0 focus-visible:ring-0 p-0 pl-4 text-cyber-yellow"
            />
          </div>
        </div>
        <div className="bg-cyber-dark rounded-lg p-4 shadow-inner border border-cyber-blue/30">
          <p className="text-sm font-mono text-cyber-blue/60 tracking-widest">METAL TOKENS</p>
          <Input
            type="text"
            inputMode="decimal"
            value={tokens}
            onChange={(e) => handleTokens(e.target.value)}
            className="mt-1 h-auto w-full font-cyber bg-transparent border-0 focus-visible:ring-0 p-0 text-cyber-yellow"
          />
        </div>
      </div>
    </div>
  )
}

export default StepAmount
