import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { formatCompactNumber, formatDistanceShort } from '@/utils/numbers'
import { ETHERSCAN_URL } from '@/config/env'
import type { PresaleHistoryEntry } from '@/schemas/presale'

interface MyInvestmentsHistoryDialogProps {
  history: PresaleHistoryEntry[]
  formatNumber: (v: number, min?: number, max?: number) => string
  getFontSize: (v: string | number) => string
}

const MyInvestmentsHistoryDialog = ({ history, formatNumber, getFontSize }: MyInvestmentsHistoryDialogProps) => (
  <Dialog>
    <DialogTrigger asChild>
      <Button variant="link" className="p-0 h-auto text-xs">See all transactions</Button>
    </DialogTrigger>
    <DialogContent className="max-w-md">
      <DialogHeader>
        <DialogTitle className="font-cyber text-base text-cyber-yellow">All Transactions</DialogTitle>
      </DialogHeader>
      <ScrollArea className="h-60 mt-2">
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
            {history.map((h) => (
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
                <TableCell className="px-2 py-1 text-right">{h.status ?? 'pending'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ScrollArea>
    </DialogContent>
  </Dialog>
)

export default MyInvestmentsHistoryDialog
