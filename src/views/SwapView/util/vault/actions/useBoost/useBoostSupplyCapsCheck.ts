import { useCallback, useEffect, useMemo } from 'react'
import { useObjectState, useStore, useLatestRequest } from 'hooks'
import { constants, requests } from 'helpers'
import { useConfig } from 'config'

import useHasBoostBalance from './useHasBoostBalance'
import getLeverageTotalLtv from './getLeverageTotalLtv'


// Boost works with Aave, and it's called “reserve”. Reserve has a limit on the number of deposits,
// we should check this limit as transactions will fall if the limit is reached
// One reserve is used for all vaults that have boost logic.

const storeSelector = (store: Store) => ({
  vaultAddress: store.vault.base.data.vaultAddress,
})

const useBoostSupplyCapsCheck = () => {
  const { sdk, isGnosis } = useConfig()
  const { vaultAddress } = useStore(storeSelector)

  const hasBoostBalance = useHasBoostBalance()

  const skip = isGnosis || !hasBoostBalance || !vaultAddress

  const latestRequest = useLatestRequest()

  const [ { totalLtv, supplyDiff, isFetching }, setState ] = useObjectState({
    totalLtv: 0n,
    supplyDiff: 0n,
    isFetching: !skip,
  })

  const fetchSupplyDiff = useCallback(async () => {
    const isLatestRequest = latestRequest.start()

    setState({ totalLtv: 0n, supplyDiff: 0n, isFetching: true })

    try {
      const supplyCaps = await requests.fetchBoostSupplyCaps({
        url: sdk.config.api.subgraph,
        vaultAddress,
      })

      if (!supplyCaps) {
        throw new Error('Invalid response from subgraph')
      }

      if (!isLatestRequest()) {
        return
      }

      const { availableSupply, borrowLtv, ltvPercent, leverageMaxMintLtvPercent } = supplyCaps

      setState({
        supplyDiff: availableSupply,
        totalLtv: getLeverageTotalLtv({ borrowLtv, ltvPercent, leverageMaxMintLtvPercent }),
        isFetching: false,
      })
    }
    catch (error) {
      console.error('Fetch supply diff error', error)

      if (isLatestRequest()) {
        setState({ isFetching: false })
      }
    }
  }, [ sdk, vaultAddress, latestRequest, setState ])

  const ownSupplyLtv = constants.blockchain.amount1 - totalLtv

  const checkSupplyCap = useCallback((value: bigint) => {
    if (!value) {
      return true
    }

    if (isFetching || !totalLtv) {
      return true
    }

    const totalSupplied = value * constants.blockchain.amount1 / ownSupplyLtv

    return supplyDiff >= totalSupplied
  }, [ ownSupplyLtv, totalLtv, supplyDiff, isFetching ])

  useEffect(() => {
    if (skip) {
      return
    }

    fetchSupplyDiff()
  }, [ skip, fetchSupplyDiff ])

  return useMemo(() => ({
    checkSupplyCap,
    isFetching,
  }), [ isFetching, checkSupplyCap ])
}


export default useBoostSupplyCapsCheck
