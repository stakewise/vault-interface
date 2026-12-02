import { parseEther } from 'ethers'


export type SetMaxUnstakeWithBurn = (asset: string) => Promise<void>

type Wrapper = E2E.FixtureMethod<SetMaxUnstakeWithBurn, 'page'>

export const createSetMaxUnstakeWithBurn: Wrapper = ({ page }) => (
  async (asset: string) => {
    await page.addInitScript((payload) => {
      window.e2e = {
        ...window.e2e,
        ['user/balances/setMaxUnstakeWithBurn']: BigInt(payload),
      }
    }, parseEther(asset).toString())
  }
)
