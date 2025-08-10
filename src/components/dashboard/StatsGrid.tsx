import { Card } from '@/components/ui/card'
import { Trophy, Target, Gift, Activity } from 'lucide-react'

interface StatsGridProps {
  user: {
    points?: number
    quests: Record<string, boolean>
    referral_codes: { code: string; uses_left: number }[]
  } | null
}


const StatsGrid = ({ user }: StatsGridProps) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
    <Card className="bg-cyber-dark/90 border-cyber-blue/30 p-6">
      <div className="flex items-center space-x-4">
        <Trophy className="w-8 h-8 text-cyber-yellow" />
        <div>
          <p className="text-sm font-mono text-cyber-blue/70">POINTS</p>
          <p className="text-2xl font-cyber text-cyber-blue">
            {user?.points?.toLocaleString() || 0}
          </p>
        </div>
      </div>
    </Card>
    <Card className="bg-cyber-dark/90 border-cyber-blue/30 p-6">
      <div className="flex items-center space-x-4">
        <Activity className="w-8 h-8 text-cyber-yellow" />
        <div>
          <p className="text-sm font-mono text-cyber-blue/70">NODE.STATUS</p>
          <p className="text-sm font-cyber text-cyber-yellow">
            {user ? 'ONLINE' : 'OFFLINE'}
          </p>
        </div>
      </div>
    </Card>
    <Card className="bg-cyber-dark/90 border-cyber-blue/30 p-6">
      <div className="flex items-center space-x-4">
        <Target className="w-8 h-8 text-cyber-yellow" />
        <div>
          <p className="text-sm font-mono text-cyber-blue/70">QUESTS</p>
          <p className="text-2xl font-cyber text-cyber-blue">
            {user ? Object.values(user.quests).filter(Boolean).length : 0}/5
          </p>
        </div>
      </div>
    </Card>
    <Card className="bg-cyber-dark/90 border-cyber-blue/30 p-6">
      <div className="flex items-center space-x-4">
        <Gift className="w-8 h-8 text-cyber-yellow" />
        <div>
          <p className="text-sm font-mono text-cyber-blue/70">REFERRALS.USED</p>
          <p className="text-2xl font-cyber text-cyber-blue">
            {user?.referral_codes.reduce(
              (sum, rc) => sum + (rc.uses_left),
              0,
            ) || 0}
          </p>
        </div>
      </div>
    </Card>
  </div>
)

export default StatsGrid
