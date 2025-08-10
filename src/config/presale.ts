import type { PresaleRound } from '@/types'

export const PLACEHOLDER_ROUNDS: PresaleRound[] = [
  {
    id: 0,
    name: 'ANGEL',
    allocation: 5_000_000,
    pricePerToken: 0.05,
    sold: 600_000,
    minPurchase: 1_000,
    maxPurchase: 0,
    isActive: true,
    whitelistRequired: false
  },
  {
    id: 1,
    name: 'SEED',
    allocation: 5_000_000,
    pricePerToken: 0.10,
    sold: 0,
    minPurchase: 0,
    maxPurchase: 0,
    isActive: false,
    whitelistRequired: false
  },
  {
    id: 2,
    name: 'VC',
    allocation: 10_000_000,
    pricePerToken: 0.18,
    sold: 0,
    minPurchase: 0,
    maxPurchase: 0,
    isActive: false,
    whitelistRequired: false
  },
  {
    id: 3,
    name: 'COMMUNITY',
    allocation: 10_000_000,
    pricePerToken: 0.36,
    sold: 0,
    minPurchase: 0,
    maxPurchase: 0,
    isActive: false,
    whitelistRequired: false
  }
]

export const PLACEHOLDER_ROUNDS_LATER: PresaleRound[] = [
  {
    id: 4,
    name: 'LIQUIDITY',
    allocation: 20_000_000,
    pricePerToken: 0,
    sold: 0,
    minPurchase: 0,
    maxPurchase: 0,
    isActive: false,
    whitelistRequired: false
  },
  {
    id: 5,
    name: 'REWARDS / MINING',
    allocation: 50_000_000,
    pricePerToken: 0,
    sold: 0,
    minPurchase: 0,
    maxPurchase: 0,
    isActive: false,
    whitelistRequired: false
  },
  {
    id: 6,
    name: 'ECOSYSTEM GRANTS',
    allocation: 100_000_000,
    pricePerToken: 0,
    sold: 0,
    minPurchase: 0,
    maxPurchase: 0,
    isActive: false,
    whitelistRequired: false
  },
  {
    id: 7,
    name: 'LATER ROUNDS',
    allocation: 100_000_000,
    pricePerToken: 0,
    sold: 0,
    minPurchase: 0,
    maxPurchase: 0,
    isActive: false,
    whitelistRequired: false
  },
  {
    id: 8,
    name: 'TEAM & ADVISORS',
    allocation: 100_000_000,
    pricePerToken: 0,
    sold: 0,
    minPurchase: 0,
    maxPurchase: 0,
    isActive: false,
    whitelistRequired: false
  },
  {
    id: 9,
    name: 'TREASURY',
    allocation: 100_000_000,
    pricePerToken: 0,
    sold: 0,
    minPurchase: 0,
    maxPurchase: 0,
    isActive: false,
    whitelistRequired: false
  }
]

export const PLACEHOLDER_TOTAL_RAISE = PLACEHOLDER_ROUNDS.reduce(
  (sum, r) => sum + r.allocation * r.pricePerToken,
  0
)

export const ROUND_SEGMENTS = [5, 5, 10, 10]

export const TGE_DATE = new Date('2024-12-01T00:00:00Z')
