import { parseEther, toBeHex } from 'ethers'

import type { Route } from '@playwright/test'


type Wrapper = E2E.FixtureMethod<MockTokenBalances, 'page'>

type Input = {
  address: string
  balances: Record<string, string>
}

type RpcRequest = {
  id: number
  method: string
  params?: Array<{ to?: string, data?: string }>
}

type RpcResponse = {
  id: number
  result?: string
  error?: unknown
}

export type MockTokenBalances = (values: Input) => Promise<void>

const gnosisRpcMatch = /gnosis-rpc\.publicnode\.com/
const balanceOfSelector = '0x70a08231'

export const createMockTokenBalances: Wrapper = ({ page }) => (
  async ({ address, balances }) => {
    const balanceOfData = `${balanceOfSelector}${address.slice(2).toLowerCase().padStart(64, '0')}`

    const tokenBalances = Object.fromEntries(
      Object.entries(balances).map(([ token, amount ]) => [ token.toLowerCase(), toBeHex(parseEther(amount), 32) ])
    )

    const getMockResult = ({ method, params }: RpcRequest) => {
      const { to, data } = params?.[0] || {}
      const isBalanceOf = method === 'eth_call' && data?.toLowerCase() === balanceOfData

      return isBalanceOf ? tokenBalances[to?.toLowerCase() || ''] : undefined
    }

    const handler = async (route: Route) => {
      try {
        const response = await route.fetch()
        const json = await response.json()

        const requests: RpcRequest[] = [ JSON.parse(route.request().postData() || '[]') ].flat()
        const results: RpcResponse[] = [ json ].flat()

        requests.forEach((request) => {
          const mockResult = getMockResult(request)
          const result = results.find(({ id }) => id === request.id)

          if (mockResult && result) {
            result.error = undefined
            result.result = mockResult
          }
        })

        await route.fulfill({ response, json })
      }
      catch (error) {
        const message = error instanceof Error ? error.message : String(error)

        if (!/Route is already handled|Target page.*closed/i.test(message)) {
          console.warn('[mockTokenBalances] handler error:', message)
        }

        try {
          await route.abort()
        }
        catch {}
      }
    }

    await page.route(gnosisRpcMatch, handler)
  }
)
