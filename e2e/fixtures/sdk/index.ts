import { createMint, Mint } from './mint'
import { createDeposit, Deposit } from './deposit'
import { createGetMintedShares, GetMintedShares } from './getMintedShares'


export type SDKFixture = {
  mint: Mint
  deposit: Deposit
  getMintedShares: GetMintedShares
}

const sdk: E2E.Fixture<SDKFixture> = async ({ page, wallet }, use) => {
  await use({
    mint: createMint({ page, wallet }),
    deposit: createDeposit({ page, wallet }),
    getMintedShares: createGetMintedShares({ page, wallet }),
  })
}


export default sdk
