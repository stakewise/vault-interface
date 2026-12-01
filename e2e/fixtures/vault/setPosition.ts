import { parseEther } from 'ethers'


type PositionValues = {
  apy: number
  assets: string
}

type Input = {
  current: PositionValues
  next: PositionValues
}

export type SetPosition = (values: Input) => Promise<void>

type Wrapper = E2E.FixtureMethod<SetPosition, 'page'>

const getPosition = ({ apy, assets }: PositionValues) => ({
  apy,
  totalAssets: parseEther(assets),
})

export const createSetPosition: Wrapper = ({ page }) => (
  async (values: Input) => {
    const { current, next } = values

    const data = {
      current: getPosition(current),
      next: getPosition(next),
    }

    await page.evaluate((payload) => {
      window.e2e = {
        ...window.e2e,
        ['fixtures/vault/setPosition']: payload,
      }
    }, data)
  }
)
