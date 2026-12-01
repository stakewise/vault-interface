import { parseEther } from 'ethers'

import { mockCustomData } from './helpers'


type Wrapper = E2E.FixtureMethod<MockAllocatorsData, 'page'>

export type MockAllocatorsData = (amount: string) => Promise<void>

export const createMockAllocatorsData: Wrapper = ({ page }) => (
  async (amount: string) => {
    const assets = Number(amount) ? parseEther(amount).toString() : ''

    await mockCustomData<any>({
      page,
      name: 'Allocators',
      data: {
        allocators: assets ? [ { assets } ] : [],
      },
    })
  }
)
