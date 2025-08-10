import { useState } from 'react'
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ETHERSCAN_URL } from '@/config/env'
import type { PresaleLeaderboardEntry } from '@/schemas/presale'

type Investor = PresaleLeaderboardEntry & { ens?: string }

interface LeaderboardHistoryDialogProps {
  investors: Investor[]
  formatNumber: (v: number, min?: number, max?: number) => string
  getFontSize: (v: string | number) => string
}

const LeaderboardHistoryDialog = ({ investors, formatNumber, getFontSize }: LeaderboardHistoryDialogProps) => {
  const [search, setSearch] = useState('')
  const [sortAsc, setSortAsc] = useState(false)

  const filtered = investors
    .filter((i) => {
      const q = search.toLowerCase()
      return (
        !q ||
        i.address.toLowerCase().includes(q) ||
        (i.ens && i.ens.toLowerCase().includes(q))
      )
    })
    .sort((a, b) =>
      sortAsc ? a.tokens - b.tokens : b.tokens - a.tokens
    )

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="link" className="p-0 h-auto text-xs">See all investors</Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-cyber text-base text-cyber-yellow">All Investors</DialogTitle>
        </DialogHeader>
        <div className="flex gap-2 mb-4 items-center">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ENS or address"
            className="flex-1"
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setSortAsc(!sortAsc)}
          >
            Sort {sortAsc ? 'High' : 'Low'}
          </Button>
        </div>
        <ScrollArea className="h-60">
          <Table className="text-sm font-mono text-cyber-blue">
            <TableHeader>
              <TableRow>
                <TableHead className="px-2 py-1">Address</TableHead>
                <TableHead className="px-2 py-1 text-right">METAL</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((inv) => (
                <TableRow key={inv.address}>
                  <TableCell className="px-2 py-1">
                    <a
                      href={`${ETHERSCAN_URL}/address/${inv.address}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {inv.ens ?? inv.address}
                    </a>
                  </TableCell>
                  <TableCell
                    className="px-2 py-1 text-right text-cyber-yellow"
                    style={{ fontSize: getFontSize(formatNumber(inv.tokens, 0)) }}
                  >
                    {formatNumber(inv.tokens, 0)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

export default LeaderboardHistoryDialog
