import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Copy, Trash2 } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog'

interface ApiKeysSectionProps {
  apiKey: string | null
  userKeys: string[]
  onGenerate: () => void
  onDelete: (key: string) => void
}

const ApiKeysSection = ({ apiKey, userKeys, onGenerate, onDelete }: ApiKeysSectionProps) => {
  const keys = [...(apiKey ? [apiKey] : []), ...userKeys]

  const truncateKey = (key: string) =>
    key.length > 8 ? `${key.slice(0, 4)}****${key.slice(-4)}` : key

  const handleCopy = (key: string) => {
    navigator.clipboard?.writeText(key)
  }

  return (
    <Card className="bg-cyber-dark/90 border-cyber-blue/30 p-4">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-lg font-cyber text-cyber-yellow">API.KEYS</h2>
        <Button
          size="sm"
          variant="outline"
          onClick={onGenerate}
          className="text-cyber-blue hover:text-black font-mono text-xs"
        >
          NEW.KEY
        </Button>
      </div>
      {keys.length ? (
        <ul className="text-xs font-mono text-cyber-blue/70 space-y-1">
          {keys.map((key) => (
            <li key={key} className="flex items-center justify-between">
              <span>{truncateKey(key)}</span>
              <div className="flex items-center gap-1">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => handleCopy(key)}
                  className="text-cyber-blue"
                >
                  <Copy className="w-4 h-4" />
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-red-500 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="bg-cyber-dark border-cyber-blue/30">
                    <AlertDialogHeader>
                      <AlertDialogTitle className="text-cyber-yellow font-cyber">
                        DELETE.KEY?
                      </AlertDialogTitle>
                      <AlertDialogDescription className="text-cyber-blue/70 font-mono">
                        This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="text-cyber-blue border-cyber-blue/30">
                        CANCEL
                      </AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => onDelete(key)}
                        className="bg-red-600 hover:bg-red-700 text-white"
                      >
                        CONFIRM
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs font-mono text-cyber-blue/70">NO.API.KEYS</p>
      )}
    </Card>
  )
}

export default ApiKeysSection
