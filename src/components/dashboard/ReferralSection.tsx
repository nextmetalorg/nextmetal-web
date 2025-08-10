import { Card } from '@/components/ui/card'

interface ReferralSectionProps {
  user: {
    referral_codes: { code: string; uses_left: number }[]
  } | null
}

const ReferralSection = ({ user }: ReferralSectionProps) => (
  <Card className="bg-cyber-dark/90 border-cyber-blue/30 p-4">
    <h2 className="text-lg font-cyber text-cyber-yellow mb-2">REFERRAL.CODES</h2>
    {user ? (
      <div className="space-y-3">
        {user.referral_codes.length ? (
          <div className="p-2 bg-cyber-blue/10 rounded border border-cyber-blue/30">
            <ul className="font-mono text-cyber-blue text-sm space-y-1">
              {user.referral_codes.map(rc => (
                <li key={rc.code} className="flex justify-between">
                  <span>{rc.code}</span>
                  <span className="text-cyber-blue/70 text-xs">{rc.uses_left} left</span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="text-cyber-blue/50 font-mono text-sm">No referral codes yet</p>
        )}
      </div>
    ) : (
      <p className="text-cyber-blue/50 font-mono text-sm">
        Login with NextMetal to view referral codes
      </p>
    )}
  </Card>
)

export default ReferralSection
