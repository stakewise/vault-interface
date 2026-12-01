import { useCallback, useMemo } from 'react'
import { methods } from 'helpers'
import type { OrderStatus } from '@cowprotocol/cow-sdk'

import useSwapSDK from './useSwapSDK'


type WaitForTradeOutput = {
  hash?: string
  status?: OrderStatus
  buyToken: string
  sellToken: string
  buyAmount: string
  sellAmount: string
}

const fetchOrderAttempts = 21
const fetchOrderDelay = 300

const useOrderId = () => {
  const getSwapSDK = useSwapSDK()

  const fetchOrder = useCallback((orderId: string) => (
    methods.retry({
      attempts: fetchOrderAttempts,
      delay: (attempt) => fetchOrderDelay * attempt,
      action: async () => {
        const { orderBookApi } = await getSwapSDK()

        const order = await orderBookApi.getOrder(orderId)

        if (order) {
          return order
        }

        throw new Error('Order not found')
      },
    })
  ), [ getSwapSDK ])

  const waitForTrade = useCallback(async (orderId: string): Promise<WaitForTradeOutput> => {
    const { orderBookApi } = await getSwapSDK()

    const { status, buyAmount, sellAmount, sellToken, buyToken } = await orderBookApi.getOrder(orderId)
    const isExpired = status === 'expired'
    const isCancelled = status === 'cancelled'

    if (isExpired || isCancelled) {
      if (isExpired) {
        console.error('Swap failed', undefined, {
          orderId,
          status,
          sellToken,
          sellAmount,
        })
      }

      return {
        status,
        buyToken,
        sellToken,
        buyAmount,
        sellAmount,
      }
    }

    const trades = await orderBookApi.getTrades({ orderUid: orderId })
    const hash = trades[0]?.txHash as string

    if (hash) {
      return {
        hash,
        buyToken,
        sellToken,
        buyAmount,
        sellAmount,
      }
    }

    await new Promise((resolve) => setTimeout(resolve, 500))
    return waitForTrade(orderId)
  }, [ getSwapSDK ])

  return useMemo(() => ({
    fetchOrder,
    waitForTrade,
  }), [
    fetchOrder,
    waitForTrade,
  ])
}


export default useOrderId
