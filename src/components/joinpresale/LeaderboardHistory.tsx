import { Card } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import LeaderboardHistoryDialog from './LeaderboardHistoryDialog'
import { ETHERSCAN_URL } from '@/config/env'
import type { PresaleLeaderboardEntry } from '@/schemas/presale'

type Leader = PresaleLeaderboardEntry & { ens?: string }

interface LeaderboardHistoryProps {
  leaders: Leader[]
  formatNumber: (v: number, min?: number, max?: number) => string
  getFontSize: (v: string | number) => string
  loading?: boolean
}

const LeaderboardHistory = ({ leaders, formatNumber, getFontSize, loading = false }: LeaderboardHistoryProps) => (
  <Card className="cyber-panel p-6 space-y-4">
    <h3 className="font-cyber text-base text-cyber-yellow mb-2">LEADERBOARD HISTORY</h3>
    {loading ? (
      <p className="font-mono text-sm text-cyber-blue">Loading...</p>
    ) : leaders.length ? (
      <>
        <Table className="text-sm font-mono text-cyber-blue">
          <TableHeader>
            <TableRow>
              <TableHead className="px-2 py-1">Address</TableHead>
              <TableHead className="px-2 py-1 text-right">METAL</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leaders.slice(0, 10).map((l) => (
              <TableRow key={l.address}>
                <TableCell className="px-2 py-1">
                  <a
                    href={`${ETHERSCAN_URL}/address/${l.address}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {l.ens ?? l.address}
                  </a>
                </TableCell>
                <TableCell
                  className="px-2 py-1 text-right text-cyber-yellow"
                  style={{ fontSize: getFontSize(formatNumber(l.tokens, 0)) }}
                >
                  {formatNumber(l.tokens, 0)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="text-right">
          <LeaderboardHistoryDialog
            investors={leaders}
            formatNumber={formatNumber}
            getFontSize={getFontSize}
          />
        </div>
      </>
    ) : (
      <p className="font-mono text-sm text-cyber-blue">No data</p>
    )}
  </Card>
)

export default LeaderboardHistory
