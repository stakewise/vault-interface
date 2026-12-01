import { useMemo, useEffect, useCallback } from 'react'
import { useConfig } from 'config'
import { useStore, useObjectState, useFieldListener, useLatestRequest } from 'hooks'

import getPreview from './getPreview'
import getPositionChanges from './getPositionChanges'
import type { Deltas, ActionType } from './getPositionChanges'


type Modifier = (value: bigint) => bigint

type Input = {
  type: ActionType
  field: Forms.Field<bigint | string>
  modifier?: Modifier
}

type Output = {
  deltas: Deltas
  newAPY: number
  isFetching: boolean
  prevAssets: bigint
  nextAssets: bigint | null
}

const emptyDeltas: Deltas = {
  stakedAssetsDelta: 0n,
  mintedSharesDelta: 0n,
  boostedSharesDelta: 0n,
}

const storeSelector = (store: Store) => ({
  userAPY: store.vault.user.balances.userAPY,
  vaultAddress: store.vault.base.data.vaultAddress,
  stakedAssets: store.vault.user.balances.stakedAssets,
  positionData: store.vault.user.balances.positionData,
  boostedShares: store.vault.user.balances.boost.shares,
  isV2Version: store.vault.base.data.versions.isV2Version,
  totalShares: store.vault.user.balances.boost.totalShares,
})

const usePositionPreview = (values: Input): Output => {
  const { type, field, modifier } = values

  const {
    userAPY,
    totalShares,
    isV2Version,
    stakedAssets,
    positionData,
    boostedShares,
    vaultAddress,
  } = useStore(storeSelector)

  const { sdk, address, signSDK } = useConfig()

  const latestRequest = useLatestRequest()

  const [ state, setState ] = useObjectState({
    deltas: emptyDeltas,
    isFetching: false,
  })

  const handleChange = useCallback(async (currentField: Forms.Field<bigint | string>) => {
    const isLatestRequest = latestRequest.start()

    const { value, error } = currentField
    const isValid = Number(value) !== 0 && !error

    if (!value || !isValid || !address) {
      setState({
        deltas: emptyDeltas,
        isFetching: false,
      })

      return
    }

    setState({ isFetching: true })

    try {
      const deltas = await getPositionChanges({
        type,
        value,
        address,
        signSDK,
        vaultAddress,
        boostedShares: totalShares,
        modifier,
      })

      if (isLatestRequest()) {
        setState({
          deltas,
          isFetching: false,
        })
      }
    }
    catch (error) {
      console.error('Position preview error', error as Error)

      if (isLatestRequest()) {
        setState({
          deltas: emptyDeltas,
          isFetching: false,
        })
      }
    }
  }, [
    type,
    address,
    signSDK,
    totalShares,
    vaultAddress,
    latestRequest,
    modifier,
    setState,
  ])

  useFieldListener(field, handleChange, 0)

  useEffect(() => {
    handleChange(field)
  }, [ field, handleChange ])

  return useMemo(() => {
    const { deltas, isFetching } = state

    const preview = getPreview({
      sdk,
      type,
      deltas,
      userAPY,
      isV2Version,
      stakedAssets,
      positionData,
      boostedShares,
    })

    return {
      ...preview,
      deltas,
      isFetching,
    }
  }, [
    sdk,
    type,
    state,
    userAPY,
    isV2Version,
    stakedAssets,
    positionData,
    boostedShares,
  ])
}


export type { ActionType }

export default usePositionPreview
