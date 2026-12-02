import { createMockEstimateGas, MockEstimateGas } from './mockEstimateGas'
import { createMockTokenBalances, MockTokenBalances } from './mockTokenBalances'


export type ApiFixture = {
  mockEstimateGas: MockEstimateGas
  mockTokenBalances: MockTokenBalances
}

const api: E2E.Fixture<ApiFixture> = async ({ page }, use) => {
  await use({
    mockEstimateGas: createMockEstimateGas({ page }),
    mockTokenBalances: createMockTokenBalances({ page }),
  })
}


export default api
