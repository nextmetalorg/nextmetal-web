import { Card } from '@/components/ui/card'

interface QuestsProgressProps {
  user: {
    quests: Record<string, boolean>
  } | null
}

const QuestsProgress = ({ user }: QuestsProgressProps) => (
  <Card className="bg-cyber-dark/90 border-cyber-blue/30 p-4">
    <h2 className="text-lg font-cyber text-cyber-yellow mb-2">QUESTS.PROGRESS</h2>
    <div className="space-y-2">
      {user ? (
        Object.entries(user.quests).map(([questKey, completed]) => (
          <div key={questKey} className="flex items-center justify-between">
            <span className="font-mono text-cyber-blue text-sm">
              {questKey.toUpperCase().replace('_', ' ')}
            </span>
            <div className={`w-3 h-3 rounded-full ${completed ? 'bg-green-400' : 'bg-cyber-blue/30'}`} />
          </div>
        ))
      ) : (
        <p className="text-cyber-blue/50 font-mono text-sm">
          Login with NextMetal to see quests
        </p>
      )}
    </div>
  </Card>
)

export default QuestsProgress
