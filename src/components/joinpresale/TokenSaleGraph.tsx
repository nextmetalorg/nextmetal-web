import React, { useMemo, useState, useEffect } from 'react'
import { usePresaleRounds } from '@/hooks/usePresaleRounds'

const VOLUME_COLOR = '#00bfff'
const SOLD_COLOR = '#ffff00'
const PROGRESS_COLOR = '#ffff00'

const toY = (price: number): number => {
  if (price <= 0.05) {
    const ratio = price / 0.05
    return 100 - ratio * 10
  }
  if (price <= 0.5) {
    const ratio = (price - 0.05) / (0.5 - 0.05)
    return 90 - ratio * 60
  }
  if (price <= 1) {
    const ratio = (price - 0.5) / (1 - 0.5)
    return 30 - ratio * 10
  }
  const ratio = (price - 1) / (1.1 - 1)
  return 10 - ratio * 10
}

function useAnimatedValue(target: number, steps = 80, interval = 20) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    let current = 0
    const step = target / steps
    const id = setInterval(() => {
      current += step
      if (current >= target) {
        setValue(target)
        clearInterval(id)
      } else {
        setValue(current)
      }
    }, interval)
    return () => clearInterval(id)
  }, [target, steps, interval])
  return value
}

const TokenSaleGraph = () => {
  const {
    fundraisingStages,
    saleStages,
    soldSegments,
    progressTarget,
    totalStages,
  } = usePresaleRounds()

  const pricePointsStepped = useMemo(() => {
    return fundraisingStages.flatMap((price, i) => {
      const pts: string[] = []
      const y = toY(price)
      pts.push(`${i},${y}`)
      pts.push(`${i + 1},${y}`)
      if (
        i < fundraisingStages.length - 1 &&
        fundraisingStages[i + 1] !== price
      ) {
        const nextY = toY(fundraisingStages[i + 1])
        pts.push(`${i + 1},${nextY}`)
      }
      return pts
    })
  }, [fundraisingStages])

  const progress = useAnimatedValue(progressTarget)

  return (
    <div className="relative h-80 w-full">
      <svg
        viewBox={`0 0 ${totalStages} 100`}
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full"
      >
        <defs>
          <pattern
            id="barPattern"
            width="2"
            height="2"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect width="2" height="2" fill="#add8e6" opacity="0.2" />
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="2"
              stroke="#add8e6"
              strokeWidth="0.25"
              strokeOpacity="0.3"
            />
          </pattern>
        </defs>
        <line x1="0" y1="0" x2="0" y2="100" stroke="#334155" strokeWidth="0.5" />
        <line x1="0" y1="100" x2={totalStages} y2="100" stroke="#334155" strokeWidth="0.5" />
        {Array.from({ length: totalStages + 1 }).map((_, i) => (
          <line key={i} x1={i} x2={i} y1="0" y2="100" stroke="#334155" strokeWidth="0.25" opacity="0.2" />
        ))}
        {[0.05, 0.10, 0.18, 0.36, 1, 1.1].map(p => (
          <line
            key={p}
            x1="0"
            x2={totalStages}
            y1={toY(p)}
            y2={toY(p)}
            stroke="#334155"
            strokeWidth="0.25"
          />
        ))}
        <polyline points={pricePointsStepped.join(' ')} fill="none" stroke="#00bfff" strokeWidth="0.5" />
        {fundraisingStages.map((price, i) => {
          const barCount = 5
          const blockWidth = 0.15
          return Array.from({ length: barCount }).map((_, j) => (
            <rect
              key={`${i}-${j}`}
              x={i + j * blockWidth}
              y={toY(price)}
              width={blockWidth}
              height={100 - toY(price)}
              fill="url(#barPattern)"
              opacity={0.9}
            />
          ))
        })}
        {soldSegments.map((seg, idx) => {
          const fullHeight = 100 - toY(seg.price)
          const soldHeight = fullHeight * seg.soldRatio
          if (soldHeight <= 0) return null
          return (
            <rect
              key={`sold-${idx}`}
              x={seg.start}
              y={100 - soldHeight}
              width={1}
              height={soldHeight}
              fill={SOLD_COLOR}
              opacity={0.6}
            />
          )
        })}
        <line
          x1={progress}
          x2={progress}
          y1="0"
          y2="100"
          stroke={PROGRESS_COLOR}
          strokeWidth="0.05"
        />
      </svg>

      {[1].map(p => (
        <div
          key={`price-${p}`}
          className="w-2 h-2 bg-cyber-yellow rounded-full"
          style={{
            top: `${toY(p)}%`,
            left: `${((totalStages - 1) / totalStages) * 100}%`,
            position: 'absolute',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <span style={{ position: 'absolute', top: '-20px', left: '-20px' }}>TGE</span>
        </div>
      ))}

      {[0.05, 0.10, 0.18, 0.36, 1, 1.1].map(p => (
        <div
          key={`price-${p}`}
          className="absolute text-[12px] font-mono text-cyber-blue"
          style={{
            top: `${toY(p)}%`,
            transform: 'translate(-20%, -90%)'
          }}
        >
          ${p}
        </div>
      ))}

      {saleStages.map(stage => {
        const mid = stage.start + stage.len / 2
        const x = `${(mid / totalStages) * 100}%`
        const y = `${toY(stage.price)}%`
        return (
          <div
            key={stage.round}
            className="absolute flex flex-col items-center text-[11px] font-mono text-cyber-blue"
            style={{ left: x, top: y, transform: 'translate(-50%, -100%)' }}
          >
            <span>{stage.round}</span>
            {typeof stage.tokens === 'string' ? (
              <span>{stage.tokens}</span>
            ) : (
              <span>
                ${'targetRaised' in stage ? stage.targetRaised.toFixed(2) + 'M' : ''}
              </span>
            )}
          </div>
        )
      })}

      <div className="absolute left-5 text-[10px] font-mono text-cyber-blue">
        PRICE (USD)
      </div>
      <div className="absolute left-1/2 -translate-x-1/2 -bottom-4 text-[10px] font-mono text-cyber-blue">
        STAGES
      </div>
    </div>
  )
}

export default TokenSaleGraph
