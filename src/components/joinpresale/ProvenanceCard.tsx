import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Github, Copy, ExternalLink, Link as LinkIcon } from 'lucide-react'
import { SALE_TOKEN_ADDRESS } from '@/lib/addresses'
import { ETHERSCAN_URL } from '@/config/env'
import { toast } from '@/components/ui/use-toast'

const repos = [
  {
    href: 'https://github.com/nextmetalorg/nextmetal-contracts',
    desc: 'Core smart contracts',
  },
  {
    href: 'https://github.com/nextmetalorg/nextmetal-web',
    desc: 'Web app',
  },
  {
    href: 'https://github.com/nextmetalorg/nextmetal-macos',
    desc: 'Client software',
  },
]

const ProvenanceCard = () => {
  const handleCopy = () => {
    navigator.clipboard.writeText(SALE_TOKEN_ADDRESS)
    toast({ description: 'Address copied to clipboard' })
  }

  return (
    <Card className="cyber-panel p-6 space-y-4">
      <h3 className="font-cyber text-lg text-cyber-yellow">PROVENANCE</h3>
      <div className="bg-cyber-dark rounded-lg p-4 border-2 border-cyber-yellow/40 shadow-inner">
        <p className="flex items-center gap-2 text-sm font-mono text-cyber-blue/60 tracking-widest">
          <LinkIcon size={16} className="text-cyber-yellow" />
          TOKEN SALE CONTRACT
        </p>
        <div className="mt-1 flex items-center justify-between">
          <p className="font-mono text-base text-cyber-yellow break-all">
            {SALE_TOKEN_ADDRESS}
          </p>
          <div className="flex items-center gap-2 ml-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleCopy}
              title="Copy address"
            >
              <Copy size={16} />
            </Button>
            <Button variant="ghost" size="icon" asChild title="View on Etherscan">
              <a
                href={`${ETHERSCAN_URL}/address/${SALE_TOKEN_ADDRESS}`}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink size={16} />
              </a>
            </Button>
          </div>
        </div>
      </div>
      <div className="space-y-2">
        <p className="text-sm font-mono text-cyber-blue/60 tracking-widest">
          Pending security audits
        </p>

        <ul className="space-y-1">
          {repos.map((r) => (
            <li key={r.href} className="flex items-start space-x-2">
              <Github size={16} className="mt-0.5 text-cyber-blue" />
              <a
                href={r.href}
                target="_blank"
                rel="noreferrer"
                className="text-cyber-blue hover:text-cyber-yellow underline"
              >
                {r.desc}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  )
}

export default ProvenanceCard
