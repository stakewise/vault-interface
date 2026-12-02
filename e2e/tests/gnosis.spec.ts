import { expect } from '@playwright/test'

import * as constants from '../constants'
import test from '../extendTest'


const { depositToken, mintToken } = constants.tokens.gnosis

test('Default & swap balances', async ({ page, api, helpers, wallet }) => {
  await api.mockTokenBalances({
    address: constants.addresses.genesisAdmin,
    balances: {
      [depositToken]: '0.01',
      [mintToken]: '0.01',
    },
  })

  await page.addInitScript(`document.cookie = '${constants.cookieNames.e2e}=true'`)
  await page.goto('/')
  await helpers.changeSelect('network-select', 'gnosis')

  await wallet.monitorAddress(constants.addresses.genesisAdmin)

  const maxStake = await page.waitForSelector(`[data-testid="amount-input-balance"]`)
  const stakeBalance = await maxStake.textContent()

  expect(stakeBalance).toMatch(/0\.01/)

  await helpers.checkBalances({
    GNO: '0.01',
    osGNO: '0.01',
  })
})
