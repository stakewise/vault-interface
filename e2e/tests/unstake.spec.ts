import { formatEther } from 'ethers'
import { expect } from '@playwright/test'

import test from '../extendTest'
import * as constants from '../constants'


const maxDustShares = 0.0001


test.beforeEach(async ({ wallet }) => {
  await wallet.init()
})

test('Connect button', async ({ swap }) => {
  await swap.openPage()
  await swap.tab('unstake', true)
  await swap.helpers.checkConnectButton()
})

test('Max balance', async ({ swap, wallet, user }) => {
  const stakeAmount = '10'

  await user.balances.setMaxUnstakeWithBurn(stakeAmount)

  await swap.openPage()

  await wallet.connectWithBalance({ ETH: '50' })

  await swap.setSdkTransactions({ deposit: stakeAmount })

  await swap.tab('unstake', true)

  await swap.input.fill()

  const value = await swap.input.value()

  expect(value).toEqual(stakeAmount)
})

test('Unstake info', async ({ wallet, swap, user }) => {
  const stakeAmount = '10'
  const userAPY = 5

  await swap.openPage()

  await wallet.connectWithBalance({ ETH: '50' })

  await user.balances.setUserApy(userAPY)

  await swap.setSdkTransactions({ deposit: stakeAmount })

  await swap.tab('unstake', true)

  await swap.input.fill('5')

  const value = await swap.input.value()

  const [
    stakeToken,
    apy,
    assetPrev,
    assetNext,
    unstakeQueue,
  ] = await Promise.all([
    swap.input.token(),
    swap.helpers.getSwapInfoItem('apy'),
    swap.helpers.getSwapInfoItem('asset-prev'),
    swap.helpers.getSwapInfoItem('asset-next'),
    swap.helpers.getSwapInfoItem('unstake-queue'),
  ])

  expect(stakeToken).toBe('ETH')
  expect(parseFloat(apy)).toEqual(userAPY)
  expect(parseFloat(assetPrev)).toEqual(Number(stakeAmount))
  expect(parseFloat(assetNext)).toEqual(Number(value))
  expect(parseFloat(unstakeQueue)).toEqual(Number(value))
})

test('Unstake with burn info', async ({ wallet, swap, user, vault, page }) => {
  const userAPY = 5
  const nextAPY = 5.5

  await swap.openPage()

  await wallet.connectWithBalance({ ETH: '50' })

  await user.balances.setUserApy(userAPY)

  await swap.setSdkTransactions({ deposit: '20', mint: '5' })

  await swap.tab('unstake', true)

  await page.getByTestId('unstake-burn-switch').waitFor()

  await vault.setPosition({
    current: { apy: userAPY, assets: '20' },
    next: { apy: nextAPY, assets: '15' },
  })

  await swap.input.fill()

  const [
    apyPrev,
    apyNext,
  ] = await Promise.all([
    swap.helpers.getSwapInfoItem('apy-prev'),
    swap.helpers.getSwapInfoItem('apy-next'),
  ])

  expect(parseFloat(apyPrev)).toEqual(userAPY)
  expect(parseFloat(apyNext)).toEqual(nextAPY)
})

test('Unstake max without burn', async ({ wallet, swap, page }) => {
  await swap.openPage()
  await wallet.connectWithBalance({ ETH: '50' })

  await swap.setSdkTransactions({ deposit: '20', mint: '5' })

  await swap.tab('unstake', true)

  const burnSwitch = page.getByTestId('unstake-burn-switch')

  await burnSwitch.waitFor()
  await burnSwitch.click()

  await swap.input.fill()

  const value = await swap.input.value()

  expect(Math.round(Number(value))).toEqual(15)
  await expect(page.getByTestId('table-burn-shares')).toHaveCount(0)
})

test('Unstake max limited by wallet balance', async ({ wallet, swap, page }) => {
  const stakeAmount = '20'

  await swap.openPage()
  await wallet.connectWithBalance({ ETH: '50' })

  await swap.setSdkTransactions({ deposit: stakeAmount, mint: '5' })

  await wallet.transferOut({ token: 'osETH', amount: '3' })

  await page.reload()
  await page.waitForSelector('[data-testid="tab-stake"]')

  await swap.tab('unstake', true)

  await page.getByTestId('unstake-burn-switch').waitFor()

  await swap.input.fill()

  const value = await swap.input.value()

  const maxWithBurn = await page.evaluate(async (values) => {
    const max = await window.e2e.sdk.vault.getMaxWithdrawAmount({ ...values, withBurn: true })

    return max.toString()
  }, {
    userAddress: wallet.getAddress(),
    vaultAddress: constants.genesisAddress.mainnet,
  })

  expect(Number(value)).toBeLessThan(Number(stakeAmount))
  expect(Number(value)).toBeCloseTo(Number(formatEther(maxWithBurn)), 6)
})

test('Unstake with burn', async ({ wallet, swap, sdk, page, transactions }) => {
  await swap.openPage()
  await wallet.connectWithBalance({ ETH: '50' })

  await swap.setSdkTransactions({ deposit: '20', mint: '5' })

  await swap.tab('unstake', true)

  await page.getByTestId('unstake-burn-switch').waitFor()

  await swap.input.fill()

  const value = await swap.input.value()

  expect(Math.round(Number(value))).toEqual(20)

  await swap.submit()

  await transactions.checkTxCompletedModal(
    {
      action: 'burn',
      more: '0',
    },
    {
      action: 'exitQueue',
      startsWith: value,
    }
  )

  const mintedShares = await sdk.getMintedShares(constants.genesisAddress.mainnet)

  expect(Number(mintedShares)).toBeLessThan(maxDustShares)
})

test('Unstake', async ({ wallet, swap }) => {
  await swap.openPage()
  await wallet.connectWithBalance({ ETH: '50' })

  await swap.setSdkTransactions({ deposit: '20' })

  await swap.actions.unstake()
})
