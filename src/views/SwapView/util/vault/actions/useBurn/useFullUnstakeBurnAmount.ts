import { useCallback, useState, useEffect } from 'react'
import { parseEther } from 'ethers'
import { useConfig } from 'config'
import { methods } from 'helpers'
import { useStore, useLatestRequest } from 'hooks'


const storeSelector = (store: Store) => ({
  isVaultFetching: store.vault.base.isFetching,
  vaultAddress: store.vault.base.data.vaultAddress,
  isBalancesFetching: store.vault.user.balances.isFetching,
  hasMintBalance: store.vault.user.balances.mintToken.hasMintBalance,
})

const minBurnAmount = parseEther('0.00001')

const useFullUnstakeBurnAmount = () => {
  const { sdk, address } = useConfig()

  const {
    vaultAddress,
    hasMintBalance,
    isVaultFetching,
    isBalancesFetching,
  } = useStore(storeSelector)

  const latestRequest = useLatestRequest()
  const [ fullUnstakeBurnAmount, setFullUnstakeBurnAmount ] = useState<bigint | null>(null)

  const isFetching = isBalancesFetching || isVaultFetching

  const calculateBurn = useCallback(async () => {
    const isLatestRequest = latestRequest.start()

    if (isFetching) {
      return
    }

    if (!hasMintBalance || !address) {
      setFullUnstakeBurnAmount(null)

      return
    }

    try {
      const mockE2E = methods.insertMockE2E<bigint>('user/setFullUnstakeBurnAmount')

      const sharesToBurn = mockE2E
        ? mockE2E
        : await sdk.osToken.getBurnAmountForUnstake({
          userAddress: address,
          vaultAddress,
        })

      if (isLatestRequest()) {
        setFullUnstakeBurnAmount(sharesToBurn > minBurnAmount ? sharesToBurn : null)
      }
    }
    catch (error) {
      console.error('calculateBurn error', error as Error)

      return Promise.reject(error)
    }
  }, [
    sdk,
    address,
    isFetching,
    vaultAddress,
    latestRequest,
    hasMintBalance,
  ])

  useEffect(() => {
    calculateBurn()
  }, [ calculateBurn ])

  return fullUnstakeBurnAmount
}


export default useFullUnstakeBurnAmount
