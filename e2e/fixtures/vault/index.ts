import { createSetPosition, SetPosition } from './setPosition'
import { createSetVaultData, SetVaultData } from './setVaultData'


export type VaultFixture = {
  setPosition: SetPosition
  setVaultData: SetVaultData
}

const vault: E2E.Fixture<VaultFixture> = async ({ page, wallet }, use) => {
  await use({
    setPosition: createSetPosition({ page }),
    setVaultData: createSetVaultData({ page, wallet }),
  })
}


export default vault
