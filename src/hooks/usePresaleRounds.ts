// usePresaleRounds.ts
import { PLACEHOLDER_ROUNDS, ROUND_SEGMENTS } from '@/config/presale'
import type {
  PresaleRound,
  PresaleRoundsData,
  PresaleSaleStage,
  PresaleSoldSegment,
} from '@/types'
import { useTypedQuery } from './useTypedQuery'
import { apiClient } from '@/utils/api'
import {
  presaleRoundsResponseSchema,
  type PresaleRoundsResponse,
} from '@/schemas/dashboard'

/** extra amount shown in the UI only (USD) */
const UI_RAISED_ADJUSTMENT = 37_000

export function usePresaleRounds(): PresaleRoundsData {
  const { data } = useTypedQuery<PresaleRoundsResponse>(
    ['presaleRounds'],
    () => apiClient.get<PresaleRoundsResponse>('/core/presale-rounds'),
    presaleRoundsResponseSchema
  )

  const rounds = (data?.data?.rounds ?? PLACEHOLDER_ROUNDS) as PresaleRound[]

  const totalRaise = rounds.reduce(
    (sum, r) => sum + r.allocation * r.pricePerToken,
    0
  )

  const totalRaisedRaw = rounds.reduce(
    (sum, r) => sum + r.sold * r.pricePerToken,
    0
  )

  const totalRaised = totalRaisedRaw + UI_RAISED_ADJUSTMENT

  const currentRound =
    rounds.find(r => r.isActive) ||
    rounds.find(r => r.sold < r.allocation) ||
    rounds[0]
  const currentIndex = rounds.findIndex(r => r === currentRound)
  const nextRound = rounds[currentIndex + 1]

  const progressRound =
    currentRound.sold >= currentRound.allocation && nextRound
      ? nextRound
      : currentRound

  const progressTargetUsd =
    progressRound.allocation * progressRound.pricePerToken

  const fundraisingStages = rounds.flatMap((r, i) =>
    Array.from({ length: ROUND_SEGMENTS[i] || 1 }, () => r.pricePerToken)
  )

  const saleStages: PresaleSaleStage[] = rounds.map((r, i) => {
    const start = ROUND_SEGMENTS.slice(0, i).reduce((s, v) => s + v, 0)
    const targetRaised = (r.allocation * r.pricePerToken) / 1_000_000
    const raised = (r.sold * r.pricePerToken) / 1_000_000
    const soldRatio = r.allocation > 0 ? r.sold / r.allocation : 0
    return {
      round: r.name,
      price: r.pricePerToken,
      tokens: r.allocation / 1_000_000,
      raised,
      targetRaised,
      soldRatio,
      start,
      len: ROUND_SEGMENTS[i],
    }
  })

  const soldSegments: PresaleSoldSegment[] = (() => {
    let cursor = 0
    return rounds.flatMap((r, i) => {
      const segs = ROUND_SEGMENTS[i] || 1
      const perSeg = r.allocation / segs
      const arr = Array.from({ length: segs }).map((_, j) => {
        const sold = Math.min(Math.max(r.sold - perSeg * j, 0), perSeg)
        const soldRatio = perSeg > 0 ? sold / perSeg : 0
        return {
          start: cursor + j,
          price: r.pricePerToken,
          soldRatio,
        }
      })
      cursor += segs
      return arr
    })
  })()

  const progressTarget = (() => {
    let cursor = 0
    for (let i = 0; i < rounds.length; i++) {
      const segs = ROUND_SEGMENTS[i] || 1
      const perSeg = rounds[i].allocation / segs
      const soldSegs = Math.floor(rounds[i].sold / perSeg)
      if (soldSegs < segs) {
        return cursor + soldSegs
      }
      cursor += segs
    }
    return cursor
  })()

  const totalStages = fundraisingStages.length + 1

  return {
    rounds,
    totalRaise,
    totalRaised,
    currentRound,
    nextRound,
    progressRound,
    progressTargetUsd,
    fundraisingStages,
    saleStages,
    soldSegments,
    progressTarget,
    totalStages,
  }
}
