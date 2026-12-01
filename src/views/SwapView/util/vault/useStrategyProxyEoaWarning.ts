import { useCallback, useEffect } from 'react'
import { useConfig } from 'config'
import {
  useStore,
  useObjectState,
  useLatestRequest,
} from 'hooks'


const storeSelector = (store: Store) => ({
  vaultAddress: store.vault.base.data.vaultAddress,
  boostedShares: store.vault.user.balances.boost.shares,
  exitingPercent: store.vault.user.balances.boost.exitingPercent,
})

const useStrategyProxyEoaWarning = () => {
  const { sdk, address, isReadOnlyMode, isGnosis } = useConfig()

  const { vaultAddress, boostedShares, exitingPercent } = useStore(storeSelector)

  const hasBoost = Boolean(boostedShares || exitingPercent > 0)
  const skip = isGnosis || isReadOnlyMode || !address || !vaultAddress || hasBoost

  const latestRequest = useLatestRequest()

  const [ { isExist, isFetching }, setState ] = useObjectState({
    isExist: hasBoost,
    isFetching: !skip,
  })

  const checkStrategyProxyAddress = useCallback(async () => {
    const isLatestRequest = latestRequest.start()

    if (skip) {
      return
    }

    try {
      const proxyAddress = await sdk.boost.getLeverageStrategyProxy({
        userAddress: address,
        vaultAddress,
      })

      const code = await sdk.provider.getCode(proxyAddress)
      const isExist = code !== '0x'

      if (isLatestRequest()) {
        setState({ isExist, isFetching: false })
      }
    }
    catch (error) {
      console.error(error)

      if (isLatestRequest()) {
        setState({ isExist: false, isFetching: false })
      }
    }
  }, [ skip, sdk, address, vaultAddress, latestRequest, setState ])

  useEffect(() => {
    checkStrategyProxyAddress()
  }, [ checkStrategyProxyAddress ])

  return !isExist && !skip && !isFetching
}


export default useStrategyProxyEoaWarning
