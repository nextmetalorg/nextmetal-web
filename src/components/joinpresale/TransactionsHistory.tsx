import { Card } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import TransactionHistoryDialog from './TransactionsHistoryDialog'
import { formatCompactNumber, formatDistanceShort } from '@/utils/numbers'
import { ETHERSCAN_URL } from '@/config/env'
import type { PresaleHistoryEntry } from '@/schemas/presale'

interface TransactionsHistoryProps {
  history: PresaleHistoryEntry[]
  formatNumber: (v: number, min?: number, max?: number) => string
  getFontSize: (v: string | number) => string
  loading?: boolean
}

const TransactionsHistory = ({ history, formatNumber, getFontSize, loading = false }: TransactionsHistoryProps) => (
  <Card className="cyber-panel p-6 space-y-4">
    <h3 className="font-cyber text-base text-cyber-yellow mb-2">TRANSACTIONS HISTORY</h3>
    {loading ? (
      <p className="font-mono text-sm text-cyber-blue">Loading...</p>
    ) : history.length ? (
      <>
        <Table className="text-sm font-mono text-cyber-blue">
          <TableHeader>
            <TableRow>
              <TableHead className="px-2 py-1">Address</TableHead>
              <TableHead className="px-2 py-1 text-right">USDC</TableHead>
              <TableHead className="px-2 py-1 text-right">METAL</TableHead>
              <TableHead className="px-2 py-1 text-right">Date</TableHead>
              <TableHead className="px-2 py-1 text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {history.slice(0, 10).map((h) => (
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
                <TableCell className="px-2 py-1 text-right" style={{ fontSize: getFontSize(formatCompactNumber(h.amount)) }}>
                  {formatCompactNumber(h.amount)}
                </TableCell>
                <TableCell className="px-2 py-1 text-right" style={{ fontSize: getFontSize(formatCompactNumber(h.tokens)) }}>
                  {formatCompactNumber(h.tokens)}
                </TableCell>
                <TableCell className="px-2 py-1 text-right">
                  {formatDistanceShort(new Date(h.date))}
                </TableCell>
                <TableCell className="px-2 py-1 text-right">
                  {h.status ?? 'pending'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="text-right">
          <TransactionHistoryDialog
            history={history}
            formatNumber={formatNumber}
            getFontSize={getFontSize}
          />
        </div>
      </>
    ) : (
      <p className="font-mono text-sm text-cyber-blue">No transactions</p>
    )}
  </Card>
)

export default TransactionsHistory
