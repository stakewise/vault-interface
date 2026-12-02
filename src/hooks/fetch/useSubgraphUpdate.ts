import { useCallback, useRef } from 'react'
import { useConfig } from 'config'

import useTransaction from './useTransaction'


type Input = {
  hash: string
  count?: number
}

type ResolveTransactionProps = {
  hash: string
  expectedCount: number
}

const subgraphDelay = 1_000
const subgraphTimeout = 60_000

const wait = (time: number) => new Promise<void>((resolve) => setTimeout(resolve, time))

const useSubgraphUpdate = () => {
  const { sdk, networkId } = useConfig()
  const handleTransaction = useTransaction()

  const configNetworkIdRef = useRef(networkId)
  configNetworkIdRef.current = networkId

  const resolveTransaction = useCallback(async (props: ResolveTransactionProps) => {
    const { hash, expectedCount } = props

    const deadline = Date.now() + subgraphTimeout

    let timer: ReturnType<typeof setTimeout>

    const timeout = new Promise<void>((resolve) => {
      timer = setTimeout(resolve, subgraphTimeout)
    })

    try {
      while (Date.now() < deadline && configNetworkIdRef.current === networkId) {
        try {
          const transactions = await Promise.race([ sdk.utils.getTransactions({ hash }), timeout ])

          if (transactions?.length && transactions.length >= expectedCount) {
            return { isDataDelayed: false }
          }
        }
        catch {
          // A failed request is retried until the deadline
        }

        await wait(Math.min(subgraphDelay, deadline - Date.now()))
      }

      return { isDataDelayed: configNetworkIdRef.current === networkId }
    }
    finally {
      clearTimeout(timer!)
    }
  }, [ sdk, networkId ])

  return useCallback(({ hash, count = 1 }: Input) => (
    handleTransaction({
      hash,
      onSuccess: (receiptHash) => resolveTransaction({
        hash: receiptHash,
        expectedCount: count,
      }),
    })
  ), [ handleTransaction, resolveTransaction ])
}


export default useSubgraphUpdate
