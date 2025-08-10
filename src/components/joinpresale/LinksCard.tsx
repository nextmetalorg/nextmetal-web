import { Card } from '@/components/ui/card'
import { LucideIcon } from 'lucide-react'

interface LinkItem {
  href: string
  icon: LucideIcon
  label: string
}

interface LinksCardProps {
  links: LinkItem[]
}

const LinksCard = ({ links }: LinksCardProps) => (
  <Card className="cyber-panel p-6 space-y-2">
    <h3 className="font-cyber text-lg text-cyber-yellow mb-2">LINKS</h3>
    <div className="flex space-x-4">
      {links.map((l) => (
        <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="text-cyber-blue hover:text-cyber-yellow">
          <l.icon size={24} />
        </a>
      ))}
    </div>
  </Card>
)

export default LinksCard
