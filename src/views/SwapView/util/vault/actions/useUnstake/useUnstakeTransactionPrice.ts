import { useState, useCallback } from 'react'
import { useStore, useAutoFetch } from 'hooks'
import { useConfig } from 'config'


type Input = {
  assets: bigint
  isBurnSelected: boolean
}

const storeSelector = (store: Store) => ({
  vaultAddress: store.vault.base.data.vaultAddress,
})

const useUnstakeTransactionPrice = (values: Input) => {
  const { assets, isBurnSelected } = values

  const { vaultAddress } = useStore(storeSelector)

  const { signSDK, address, isReadOnlyMode } = useConfig()
  const [ transactionPrice, setTransactionPrice ] = useState(0n)

  const isSkipFetch = !address || !vaultAddress || isReadOnlyMode || !assets

  const fetchTransactionPrice = useCallback(async () => {
    if (isSkipFetch) {
      return
    }

    try {
      const params = {
        assets,
        userAddress: address,
        vaultAddress,
      }

      const gas = isBurnSelected
        ? await signSDK.vault.burnAndWithdraw.estimateGas(params)
        : await signSDK.vault.withdraw.estimateGas(params)

      setTransactionPrice(gas)
    }
    catch {
      setTransactionPrice(0n)
    }
  }, [ signSDK, assets, address, vaultAddress, isBurnSelected, isSkipFetch ])

  useAutoFetch({
    action: fetchTransactionPrice,
    skip: isSkipFetch,
    interval: 30_000,
  })

  return transactionPrice
}


export default useUnstakeTransactionPrice
