import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { RefreshCcw, ChevronUp, ChevronDown, Loader2 } from 'lucide-react'

interface ProfitCalculatorProps {
  usdcAmount: string
  tokenAmount: string
  roundRoi: number
  calcProfit: number
  selectedRound: string
  tokenPrice: number
  rounds: { stage: string; price: number }[]
  onRoundChange: (v: string) => void
  formatNumber: (v: number, min?: number, max?: number) => string
  getFontSize: (v: string | number) => string
  onUsdChange: (v: string) => void
  onTokenChange: (v: string) => void
  onAdjustUsd: (d: number) => void
  onAdjustTokens: (d: number) => void
  onReset: () => void
  onBuy?: () => void
  buyText?: string
  buyDisabled?: boolean
  buyLoading?: boolean
}

const ProfitCalculator = ({
  usdcAmount,
  tokenAmount,
  roundRoi,
  calcProfit,
  selectedRound,
  tokenPrice,
  rounds,
  onRoundChange,
  formatNumber,
  getFontSize,
  onUsdChange,
  onTokenChange,
  onAdjustUsd,
  onAdjustTokens,
  onReset,
  onBuy,
  buyText = 'BUY.NOW',
  buyDisabled = false,
  buyLoading = false
}: ProfitCalculatorProps) => (
  <Card className="cyber-panel p-4 sm:p-6">
    <div className="space-y-4">
      <h3 className="font-cyber text-lg text-cyber-yellow">PROFIT.CALCULATOR</h3>
      <div className="bg-cyber-dark rounded-lg p-4 shadow-inner border border-cyber-blue/30">
        <div className="flex items-center gap-2">
          <div>
        <p className="text-sm font-mono text-cyber-blue/60 tracking-widest">ROUND</p>
        <Select value={selectedRound} onValueChange={onRoundChange}>
          <SelectTrigger className="h-auto w-28 font-cyber bg-transparent border-0 p-0 focus-visible:ring-0 text-cyber-yellow mt-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {rounds.map(r => (
          <SelectItem key={r.stage} value={r.stage} className="font-cyber">
            {r.stage}
          </SelectItem>
            ))}
          </SelectContent>
        </Select>
          </div>
          <div className="text-right ml-6">
        <p className="text-sm font-mono text-cyber-blue/60 tracking-widest">PRICE</p>
        <span className="font-cyber text-cyber-yellow text-sm mt-1 block">${tokenPrice}</span>
          </div>
        </div>
      </div>
      <div className="flex flex-col justify-between h-full space-y-4">
        <div className="flex flex-col justify-between h-full space-y-4">
          <div className="bg-cyber-dark rounded-lg p-3 shadow-inner border border-cyber-blue/30 min-h-[80px]">
            <p className="text-sm font-mono text-cyber-blue/60 tracking-widest">INVEST AMOUNT (USDC)</p>
            <div className="relative">
              <span className="absolute font-cyber text-cyber-yellow left-0 top-1/2 -translate-y-1/2 ">$</span>
              <Input
                type="text"
                inputMode="decimal"
                placeholder="Amount"
                value={usdcAmount}
                onChange={(e) => onUsdChange(e.target.value)}
                className="h-auto w-full font-cyber bg-transparent border-1 focus-visible:ring-0 p-0 pl-4 mt-1 text-cyber-yellow caret-cyber-yellow animate-caret-blink" style={{ fontSize: getFontSize(usdcAmount), lineHeight: '2.25rem' }}
              />
              <div className="absolute right-0 top-1/2 -translate-y-1/2 flex flex-col text-cyber-blue">
                <ChevronUp className="w-3 h-3 cursor-pointer" onClick={() => onAdjustUsd(50)} />
                <ChevronDown className="w-3 h-3 cursor-pointer" onClick={() => onAdjustUsd(-50)} />
              </div>
            </div>
          </div>
          <div className="bg-cyber-dark rounded-lg p-3 shadow-inner border border-cyber-blue/30 min-h-[80px]">
            <p className="text-sm font-mono text-cyber-blue/60 tracking-widest">METAL TOKENS</p>
            <div className="relative">
              <Input
                type="text"
                inputMode="decimal"
                placeholder="Tokens"
                value={tokenAmount}
                onChange={(e) => onTokenChange(e.target.value)}
                className="h-auto w-full font-cyber bg-transparent border-0 focus-visible:ring-0 p-0 mt-1 text-cyber-yellow caret-cyber-yellow animate-caret-blink"
                style={{ fontSize: getFontSize(tokenAmount), lineHeight: '2.25rem' }}
              />
              <div className="absolute right-0 top-1/2 -translate-y-1/2 flex flex-col text-cyber-blue">
                <ChevronUp className="w-3 h-3 cursor-pointer" onClick={() => onAdjustTokens(50)} />
                <ChevronDown className="w-3 h-3 cursor-pointer" onClick={() => onAdjustTokens(-50)} />
              </div>
            </div>
          </div>
          <div className="bg-cyber-dark rounded-lg p-3 shadow-inner border border-cyber-blue/30 min-h-[80px]">
            <p className="text-sm font-mono text-cyber-blue/60 tracking-widest">{selectedRound} MULTIPLIER</p>
            <p
              className="text-2xl font-cyber text-cyber-yellow mt-1"
              style={{ fontSize: getFontSize(roundRoi.toFixed(2)) }}
            >
              x{roundRoi.toFixed(2)}
            </p>
          </div>
          <div className="bg-cyber-dark rounded-lg p-3 shadow-inner border border-cyber-blue/30 min-h-[80px]">
            <p className="text-sm font-mono text-cyber-blue/60 tracking-widest">PAPER VALUE</p>
            <p className="font-cyber text-cyber-yellow mt-1" style={{ fontSize: getFontSize(formatNumber(calcProfit)) }}>
              ${formatNumber(calcProfit)}
            </p>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Button
          variant="ghost"
          onClick={onReset}
          className="w-full text-base text-cyber-blue border border-cyber-blue/30 font-mono"
        >
          <RefreshCcw className="mr-2 h-4 w-4" />REFRESH
        </Button>
        {onBuy && (
          <Button
            variant="ghost"
            onClick={onBuy}
            disabled={buyDisabled || buyLoading}
            className="w-full text-base bg-cyber-blue text-cyber-black hover:bg-cyber-blue/80 font-mono disabled:opacity-50"
          >
            {buyLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {buyText}
          </Button>
        )}
      </div>
    </div>
  </Card>
)

export default ProfitCalculator
