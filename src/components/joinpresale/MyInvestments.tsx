import { Card } from '@/components/ui/card'
import MyInvestmentsHistoryDialog from './MyInvestmentsHistoryDialog'
import { formatCompactNumber } from '@/utils/numbers'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ETHERSCAN_URL } from '@/config/env'
import type { PresaleHistoryEntry } from '@/schemas/presale'

interface MyInvestmentsProps {
  investedUsd: number
  currentWorth: number
  tokenBalance: number
  investmentRound: string
  roiRate: number
  tgeUnlock: string
  history?: PresaleHistoryEntry[]
  userAddress?: string
  formatNumber: (v: number, min?: number, max?: number) => string
  getFontSize: (v: string | number) => string
  loading?: boolean
}

const MyInvestments= ({
  investedUsd,
  currentWorth,
  tokenBalance,
  investmentRound,
  roiRate,
  tgeUnlock,
  history = [],
  userAddress,
  formatNumber,
  getFontSize,
  loading = false
}: MyInvestmentsProps) => {
  const filteredHistory = userAddress
    ? history.filter(h => h.address.toLowerCase() === userAddress.toLowerCase())
    : [];
  return (
  <Card className="cyber-panel p-4 sm:p-6">
    <div className="space-y-4">
      <h3 className="font-cyber text-lg text-cyber-yellow">MY.INVESTMENTS</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col justify-between h-full space-y-4">
          <div className="bg-cyber-dark rounded-lg p-3 shadow-inner border border-cyber-blue/30 min-h-[80px]">
            <p className="text-sm font-mono text-cyber-blue/60 tracking-widest">INVESTED</p>
            <p className="text-2xl font-cyber text-cyber-yellow mt-1" style={{ fontSize: getFontSize(formatNumber(investedUsd)) }}>
              ${formatNumber(investedUsd)}
            </p>
          </div>
          <div className="bg-cyber-dark rounded-lg p-3 shadow-inner border border-cyber-blue/30 min-h-[80px]">
            <p className="text-sm font-mono text-cyber-blue/60 tracking-widest">METAL</p>
            <p className="text-2xl font-cyber text-cyber-yellow mt-1" style={{ fontSize: getFontSize(formatNumber(tokenBalance)) }}>
              {formatNumber(tokenBalance)}
            </p>
          </div>
          <div className="bg-cyber-dark rounded-lg p-3 shadow-inner border border-cyber-blue/30 min-h-[80px]">
            <p className="text-sm font-mono text-cyber-blue/60 tracking-widest">PAPER VALUE</p>
            <p className="text-2xl font-cyber text-cyber-yellow mt-1" style={{ fontSize: getFontSize(formatNumber(currentWorth)) }}>
              ${formatNumber(currentWorth)}
            </p>
          </div>
        </div>
        <div className="flex flex-col justify-between h-full space-y-4">
          <div className="bg-cyber-dark rounded-lg p-3 shadow-inner border border-cyber-blue/30 min-h-[80px]">
            <p className="text-sm font-mono text-cyber-blue/60 tracking-widest">ROUND</p>
            <p
              className="text-2xl font-cyber text-cyber-yellow mt-1"
              style={{ fontSize: getFontSize(investmentRound) }}
            >
              {investmentRound}
            </p>
          </div>
          <div className="bg-cyber-dark rounded-lg p-3 shadow-inner border border-cyber-blue/30 min-h-[80px]">
            <p className="text-sm font-mono text-cyber-blue/60 tracking-widest">MULTIPLIER</p>
            <p
              className="text-2xl font-cyber text-cyber-yellow mt-1"
              style={{ fontSize: getFontSize(roiRate.toFixed(2)) }}
            >
              x{roiRate.toFixed(2)}
            </p>
          </div>
          <div className="bg-cyber-dark rounded-lg p-3 shadow-inner border border-cyber-blue/30 min-h-[80px]">
            <p className="text-sm font-mono text-cyber-blue/60 tracking-widest">TGE</p>
            <p
              className="text-2xl font-cyber text-cyber-yellow mt-1"
              style={{ fontSize: getFontSize(tgeUnlock) }}
            >
              TBA {/* -{tgeUnlock} */}
            </p>
          </div>
        </div>
      </div>
      <div className="mt-4 space-y-1">
        <p className="text-sm font-mono text-cyber-blue/60 tracking-widest">INVESTMENT HISTORY</p>
        {loading ? (
          <p className="font-mono text-sm text-cyber-blue">Loading...</p>
        ) : filteredHistory.length ? (
          <Table className="text-sm font-mono text-cyber-blue">
            <TableHeader>
              <TableRow>
                <TableHead className="px-2 py-1">Address</TableHead>
                <TableHead className="px-2 py-1 text-right">USDC</TableHead>
                <TableHead className="px-2 py-1 text-right">METAL</TableHead>
                <TableHead className="px-2 py-1 text-right">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredHistory.slice(0, 3).map(h => (
                <TableRow key={`${h.date}-${h.address}`}>
                  <TableCell className="px-2 py-1">
                    <a
                      href={
                        h.tx
                          ? `${ETHERSCAN_URL}/tx/${h.tx}`
                          : `${ETHERSCAN_URL}/address/${h.address}`
                      }
                      target="_blank"
                      rel="noreferrer"
                    >
                      {h.address}
                    </a>
                  </TableCell>
                  <TableCell className="px-2 py-1 text-right">
                    {formatCompactNumber(h.amount)}
                  </TableCell>
                  <TableCell className="px-2 py-1 text-right">
                    {formatCompactNumber(h.tokens)}
                  </TableCell>
                  <TableCell className="px-2 py-1 text-right">
                    {h.date ? new Date(h.date).toLocaleDateString() : ''}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <p className="font-mono text-sm text-cyber-blue">No transactions</p>
        )}
        <div className="pt-1">
          <MyInvestmentsHistoryDialog history={filteredHistory} formatNumber={formatNumber} getFontSize={getFontSize} />
        </div>
      </div>
    </div>
  </Card>
  )
}

export default MyInvestments
