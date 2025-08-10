import { useState, useEffect, useCallback } from 'react'
import { useAccount, useChainId, useWalletClient, usePublicClient } from 'wagmi'
import { watchBlockNumber } from 'wagmi/actions'
import { config } from '@/config/wagmi'
import {
  encodeFunctionData,
  ContractFunctionExecutionError,
  ContractFunctionZeroDataError,
} from 'viem'
import { mainnet, sepolia } from 'viem/chains'
import { SALE_TOKEN_ADDRESS, USDC_ADDRESS } from '@/lib/addresses'
import { DATA_SOURCE } from '@/config/env'
import presaleAbi from '@/abi/Presale.json'

const ROUND_NAMES = ['ANGEL', 'SEED', 'VC', 'COMMUNITY'] as const

const ERC20_ABI = [
  {
    inputs: [
      { internalType: 'address', name: 'owner', type: 'address' },
      { internalType: 'address', name: 'spender', type: 'address' }
    ],
    name: 'allowance',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [{ internalType: 'address', name: 'account', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [
      { internalType: 'address', name: 'spender', type: 'address' },
      { internalType: 'uint256', name: 'amount', type: 'uint256' }
    ],
    name: 'approve',
    outputs: [{ internalType: 'bool', name: '', type: 'bool' }],
    stateMutability: 'nonpayable',
    type: 'function'
  }
] as const

export enum BuyState {
  idle = 'idle',
  wrongNetwork = 'wrongNetwork',
  allowanceLoading = 'allowanceLoading',
  approvalRequired = 'approvalRequired',
  approvalPendingSignature = 'approvalPendingSignature',
  approvalPendingTx = 'approvalPendingTx',
  approvalConfirmed = 'approvalConfirmed',
  preflightChecks = 'preflightChecks',
  purchasePendingSignature = 'purchasePendingSignature',
  purchasePendingTx = 'purchasePendingTx',
  purchaseSuccess = 'purchaseSuccess',
  failure = 'failure'
}

export function useBuyTokens(roundId: number) {
  const { address } = useAccount()
  const chainId = useChainId()
  const { data: walletClient } = useWalletClient()

  const chain = DATA_SOURCE === 'SEPOLIA' ? sepolia : mainnet

  const publicClient = usePublicClient({ chainId: chain.id })

  const [state, setState] = useState<BuyState>(BuyState.idle)
  const [error, setError] = useState<string | null>(null)
  const [txHash, setTxHash] = useState<string | null>(null)
  const [txHashes, setTxHashes] = useState<{ approve?: string; buy?: string }>({})
  const [allowance, setAllowance] = useState<bigint>(0n)
  const [balance, setBalance] = useState<bigint>(0n)
  const [round, setRound] = useState<any>()

  const fetchAllowance = useCallback(async (): Promise<bigint> => {
    if (!address) return 0n
    try {
      const a = (await publicClient.readContract({
        address: USDC_ADDRESS,
        abi: ERC20_ABI,
        functionName: 'allowance',
        args: [address, SALE_TOKEN_ADDRESS]
      })) as bigint
      setAllowance(a)
      return a
    } catch (err) {
      if (
        err instanceof ContractFunctionZeroDataError ||
        err instanceof ContractFunctionExecutionError
      ) {
        console.warn('allowance returned no data')
      } else {
        console.error(err)
      }
      return 0n
    }
  }, [address, publicClient])

  const fetchBalance = useCallback(async (): Promise<bigint> => {
    if (!address) return 0n
    try {
      const b = (await publicClient.readContract({
        address: USDC_ADDRESS,
        abi: ERC20_ABI,
        functionName: 'balanceOf',
        args: [address]
      })) as bigint
      setBalance(b)
      return b
    } catch (err) {
      if (
        err instanceof ContractFunctionZeroDataError ||
        err instanceof ContractFunctionExecutionError
      ) {
        console.warn('balance returned no data')
      } else {
        console.error(err)
      }
      return 0n
    }
  }, [address, publicClient])

  const fetchRound = useCallback(async () => {
    try {
      const info = (await publicClient.readContract({
        address: SALE_TOKEN_ADDRESS,
        abi: presaleAbi as any,
        functionName: 'getRoundInfo',
        args: [roundId]
      })) as readonly [
        bigint,
        bigint,
        bigint,
        bigint,
        bigint,
        boolean,
        boolean
      ]
      const r = {
        id: roundId,
        name: ROUND_NAMES[roundId] ?? `ROUND ${roundId}`,
        allocation: info[0],
        pricePerToken: info[1],
        sold: info[2],
        minPurchase: info[3],
        maxPurchase: info[4],
        isActive: info[5],
        whitelistRequired: info[6]
      }
      setRound(r)
      return r
    } catch (err) {
      if (
        err instanceof ContractFunctionZeroDataError ||
        err instanceof ContractFunctionExecutionError
      ) {
        console.warn('getRoundInfo returned no data')
      } else {
        console.error(err)
      }
      return undefined
    }
  }, [publicClient, roundId])

  useEffect(() => {
    fetchAllowance()
    fetchBalance()
    fetchRound()
    const unwatch = watchBlockNumber(config, {
      onBlockNumber: () => {
        fetchAllowance()
        fetchBalance()
      }
    })
    return () => unwatch()
  }, [fetchAllowance, fetchBalance, fetchRound])

  useEffect(() => {
    const id = setInterval(fetchRound, 15000)
    return () => clearInterval(id)
  }, [fetchRound])

  useEffect(() => {
    if (!address) {
      setState(BuyState.idle)
      setError(null)
      setTxHash(null)
      setTxHashes({})
    }
  }, [address])

  const reset = useCallback(() => {
    setState(BuyState.idle)
    setError(null)
    setTxHash(null)
    setTxHashes({})
  }, [])

  const buy = useCallback(
    async (amount: number) => {
      if (!address || !walletClient) return
      setError(null)
      setTxHash(null)

      if (chainId !== chain.id) {
        setState(BuyState.wrongNetwork)
        try {
          await walletClient.switchChain?.({ id: chain.id })
        } catch {}
        return
      }

      const amt = BigInt(Math.floor(amount * 1_000_000))

      setState(BuyState.allowanceLoading)
      const currentAllowance = await fetchAllowance()

      if (currentAllowance < amt) {
        setState(BuyState.approvalRequired)
        try {
          setState(BuyState.approvalPendingSignature)
          const data = encodeFunctionData({
            abi: ERC20_ABI,
            functionName: 'approve',
            args: [SALE_TOKEN_ADDRESS, amt]
          })
          const hash = await walletClient.sendTransaction({
            account: address,
            chain,
            to: USDC_ADDRESS,
            data,
            kzg: undefined
          })
          setTxHashes(h => ({ ...h, approve: hash }))
          setState(BuyState.approvalPendingTx)
          await publicClient.waitForTransactionReceipt({ hash })
          setState(BuyState.approvalConfirmed)
        } catch (err: any) {
          setError(err.message)
          setState(BuyState.failure)
          return
        }
      } else {
        setState(BuyState.approvalConfirmed)
      }

      setState(BuyState.preflightChecks)
      const currentBalance = await fetchBalance()
      const currentRound = await fetchRound()

      if (currentBalance < amt) {
        setError('insufficientBalance')
        setState(BuyState.failure)
        return
      }
      if (!currentRound?.isActive) {
        setError('roundNotActive')
        setState(BuyState.failure)
        return
      }
      if (currentRound?.whitelistRequired) {
        const allowed = (await publicClient.readContract({
          address: SALE_TOKEN_ADDRESS,
          abi: presaleAbi as any,
          functionName: 'whitelist',
          args: [roundId, address]
        })) as boolean
        if (!allowed) {
          setError('notWhitelisted')
          setState(BuyState.failure)
          return
        }
      }
      const remaining =
        (currentRound?.allocation ?? 0n) - (currentRound?.sold ?? 0n)
      if (remaining <= 0n || amt > remaining) {
        setError('capReached')
        setState(BuyState.failure)
        return
      }

      try {
        setState(BuyState.purchasePendingSignature)
        const data = encodeFunctionData({
          abi: presaleAbi as any,
          functionName: 'buy',
          args: [roundId, amt]
        })
        const hash = await walletClient.sendTransaction({
          account: address,
          chain,
          to: SALE_TOKEN_ADDRESS,
          data,
          kzg: undefined
        })
        setTxHash(hash)
        setTxHashes(h => ({ ...h, buy: hash }))
        setState(BuyState.purchasePendingTx)
        await publicClient.waitForTransactionReceipt({ hash })
        setState(BuyState.purchaseSuccess)
      } catch (err: any) {
        setError(err.message)
        setState(BuyState.failure)
      }
    },
    [
      address,
      walletClient,
      chainId,
      fetchAllowance,
      fetchBalance,
      fetchRound,
      publicClient,
      roundId,
      chain
    ]
  )

  return { state, buy, reset, txHashes }
}
