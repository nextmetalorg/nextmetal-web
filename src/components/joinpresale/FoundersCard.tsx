import { Card } from '@/components/ui/card'

interface Founder {
  name: string
  role: string
  bio?: string
  link?: string
}

interface FoundersCardProps {
  founders: Founder[]
}

const FoundersCard = ({ founders }: FoundersCardProps) => (
  <Card className="cyber-panel p-6 space-y-4">
    <h3 className="font-cyber text-lg text-cyber-yellow mb-2">FOUNDERS</h3>
    <div className="space-y-4">
      {founders.map((f, i) => (
        <div key={f.name} className="flex items-start space-x-4">
          <img src={`/api/metal?founder=${i}`} alt={f.name} className="w-20 h-20 rounded-full" />
          <div className="space-y-1">
            <div className="font-mono text-base text-cyber-blue">
              {f.name} – {f.role}
              {f.link && (
                <a href={f.link} className="ml-2 text-cyber-yellow underline" target="_blank" rel="noreferrer">
                  link
                </a>
              )}
            </div>
            {f.bio && <p className="text-sm text-cyber-blue">{f.bio}</p>}
          </div>
        </div>
      ))}
    </div>
  </Card>
)

export default FoundersCard
