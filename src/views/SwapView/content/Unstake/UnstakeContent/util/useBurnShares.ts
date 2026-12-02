import { useState, useEffect, useCallback } from 'react'
import { useConfig } from 'config'
import { useStore, useLatestRequest, useFieldListener } from 'hooks'


type Input = {
  field: Forms.Field<bigint>
  isBurnSelected: boolean
}

const storeSelector = (store: Store) => ({
  vaultAddress: store.vault.base.data.vaultAddress,
  walletMintedShares: store.account.balances.mintToken,
})

const useBurnShares = (values: Input) => {
  const { field, isBurnSelected } = values

  const { signSDK, address } = useConfig()
  const { vaultAddress, walletMintedShares } = useStore(storeSelector)

  const latestRequest = useLatestRequest()
  const [ requiredBurnShares, setRequiredBurnShares ] = useState(0n)

  const fetchBurnShares = useCallback(async () => {
    const isLatestRequest = latestRequest.start()
    const assets = field.value || 0n

    if (!address || !isBurnSelected || !assets || field.error) {
      setRequiredBurnShares(0n)

      return
    }

    try {
      const burnShares = await signSDK.osToken.getBurnAmountForUnstake({
        userAddress: address,
        vaultAddress,
        assets,
      })

      if (isLatestRequest()) {
        setRequiredBurnShares(burnShares)
      }
    }
    catch (error) {
      console.error('useBurnShares error', error as Error)

      if (isLatestRequest()) {
        setRequiredBurnShares(0n)
      }
    }
  }, [ field, signSDK, address, vaultAddress, isBurnSelected, latestRequest ])

  useFieldListener(field, fetchBurnShares, 0)

  useEffect(() => {
    fetchBurnShares()
  }, [ fetchBurnShares ])

  return requiredBurnShares > walletMintedShares ? walletMintedShares : requiredBurnShares
}


export default useBurnShares
