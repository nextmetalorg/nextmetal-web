import { useEffect, useState } from 'react'
import { Progress } from '@/components/ui/progress'
import { usePresaleRounds } from '@/hooks/usePresaleRounds'
import { formatNumber } from '@/utils/numbers'


function useCounter(target: number) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    const step = target / 80
    const id = setInterval(() => {
      setValue(v => {
        const next = v + step
        if (next >= target) {
          clearInterval(id)
          return target
        }
        return next
      })
    }, 40)
    return () => clearInterval(id)
  }, [target])
  return value
}

const JoinPresaleCard = () => {
  const { progressRound, totalRaised, progressTargetUsd } = usePresaleRounds()
  const totalRaisedAnimated = useCounter(totalRaised)
  const roundProgress = (totalRaisedAnimated / progressTargetUsd) * 100

  return (
    <div className="cyber-panel relative w-full flex flex-col p-4 sm:p-6 space-y-4">
      <div
        className="absolute -top-3 left-6 border border-cyber-yellow bg-cyber-dark px-4 py-1"
        style={{ clipPath: 'polygon(10px 0, 100% 0, calc(100% - 10px) 100%, 0 100%)' }}
      >
        <span className="font-mono text-xs text-cyber-yellow">COMMUNITY&nbsp;PRESALE</span>        
      </div>
      <div className="pt-6 space-y-2">
        <p className="font-mono text-lg text-cyber-blue">
          {progressRound.name} ROUND:
          <span className="text-cyber-yellow">${formatNumber(totalRaisedAnimated)}</span>&nbsp;/&nbsp;${formatNumber(progressTargetUsd)}
        </p>
        <Progress value={roundProgress} className="bg-cyber-dark" />
        {/* <p className="font-mono text-lg text-cyber-blue">
          Total Raised:
          <span className="text-cyber-yellow">${totalRaisedAnimated.toFixed(2)}M</span>&nbsp;/&nbsp;${(totalRaise/1_000_000).toFixed(2)}M
        </p> */}
      </div>
    </div>
  )
}

export default JoinPresaleCard
