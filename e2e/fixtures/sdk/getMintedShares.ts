import { formatEther } from 'ethers'


type Wrapper = E2E.FixtureMethod<GetMintedShares, 'page' | 'wallet'>

export type GetMintedShares = (vaultAddress: string) => Promise<string>

export const createGetMintedShares: Wrapper = ({ page, wallet }) => (
  async (vaultAddress: string) => {
    const shares = await page.evaluate(async ({ vaultAddress, userAddress }) => {
      const sdk = window.e2e.sdk

      const minted = await sdk.osToken.getBalance({ vaultAddress, userAddress })

      return minted.shares.toString()
    }, {
      vaultAddress,
      userAddress: wallet.getAddress(),
    })

    return formatEther(shares)
  }
)
