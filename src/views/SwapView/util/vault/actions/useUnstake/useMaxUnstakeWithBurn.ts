import { useState, useEffect, useCallback } from 'react'
import { useConfig } from 'config'
import { methods } from 'helpers'
import { useStore, useLatestRequest } from 'hooks'


const storeSelector = (store: Store) => ({
  maxWithdrawAssets: store.vault.user.balances.maxWithdrawAssets,
  vaultAddress: store.vault.base.data.vaultAddress,
  walletMintedShares: store.account.balances.mintToken,
  isBalancesFetching: store.vault.user.balances.isFetching,
})

const useMaxUnstakeWithBurn = () => {
  const { signSDK, address } = useConfig()
  const {
    vaultAddress,
    maxWithdrawAssets,
    walletMintedShares,
    isBalancesFetching,
  } = useStore(storeSelector)

  const latestRequest = useLatestRequest()
  const [ maxUnstakeWithBurn, setMaxUnstakeWithBurn ] = useState(maxWithdrawAssets)

  const fetchMaxUnstakeWithBurn = useCallback(async () => {
    const isLatestRequest = latestRequest.start()

    if (!address || !vaultAddress || isBalancesFetching) {
      return
    }

    try {
      const mockE2E = methods.insertMockE2E<bigint>('user/balances/setMaxUnstakeWithBurn')

      if (mockE2E) {
        setMaxUnstakeWithBurn(mockE2E)

        return
      }

      const max = await signSDK.vault.getMaxWithdrawAmount({
        userAddress: address,
        vaultAddress,
        withBurn: true,
      })

      if (isLatestRequest()) {
        setMaxUnstakeWithBurn(max)
      }
    }
    catch (error) {
      console.error('useMaxUnstakeWithBurn error', error as Error)

      if (isLatestRequest()) {
        setMaxUnstakeWithBurn(maxWithdrawAssets)
      }
    }
  }, [ signSDK, address, vaultAddress, latestRequest, maxWithdrawAssets, isBalancesFetching ])

  useEffect(() => {
    fetchMaxUnstakeWithBurn()
  }, [ fetchMaxUnstakeWithBurn, walletMintedShares ])

  return maxUnstakeWithBurn
}


export default useMaxUnstakeWithBurn
