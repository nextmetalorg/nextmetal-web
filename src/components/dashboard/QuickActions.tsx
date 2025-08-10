import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Database, Server, Star } from 'lucide-react'

interface QuickActionsProps {
  handleAddTestPoints?: () => void
}

const QuickActions = ({ handleAddTestPoints }: QuickActionsProps) => (
  <Card className="bg-cyber-dark/90 border-cyber-blue/30 p-6">
    <h2 className="text-xl font-cyber text-cyber-yellow mb-4">QUICK.ACTIONS</h2>
    <div className="space-y-3">
      {handleAddTestPoints && (
        <Button
          onClick={handleAddTestPoints}
          variant="outline"
          className="w-full justify-start border-cyber-blue/30 text-cyber-blue hover:bg-cyber-blue/10"
        >
          <Star className="w-4 h-4 mr-2" />
          ADD.TEST.POINTS
        </Button>
      )}
      <Button
        variant="outline"
        className="w-full justify-start border-cyber-blue/30 text-cyber-blue hover:bg-cyber-blue/10"
      >
        <Database className="w-4 h-4 mr-2" />
        NEW.PROJECT
      </Button>
      <Button
        variant="outline"
        className="w-full justify-start border-cyber-blue/30 text-cyber-blue hover:bg-cyber-blue/10"
      >
        <Server className="w-4 h-4 mr-2" />
        DEPLOY.MODEL
      </Button>
    </div>
  </Card>
)

export default QuickActions
