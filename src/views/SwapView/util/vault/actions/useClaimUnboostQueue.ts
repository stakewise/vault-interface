import { useCallback, useMemo, useState } from 'react'
import { Action, openTxCompletedModal } from 'layouts/modals/TxCompletedModal/TxCompletedModal'
import type { TokenData } from 'layouts/modals/TxCompletedModal/TxCompletedModal'
import { useStore, useActions, useBalances, useSubgraphUpdate, useTxErrorNotification } from 'hooks'
import { commonMessages, constants, envFlags } from 'helpers'
import { useConfig } from 'config'

import vaultHooks from '../index'


type Input = {
  fetchAllUserData: ReturnType<typeof vaultHooks.useUser>['fetchAllUserData']
}

const storeSelector = (store: Store) => ({
  vaultAddress: store.vault.base.data.vaultAddress,
  unboostQueue: store.vault.user.unboostQueue.data,
  isUnboostQueueFetching: store.vault.user.unboostQueue.isFetching,
})


const useClaimUnboostQueue = (values: Input) => {
  const { fetchAllUserData } = values

  const actions = useActions()
  const subgraphUpdate = useSubgraphUpdate()
  const notifyError = useTxErrorNotification()
  const { signSDK, chainId, address, isReadOnlyMode, cancelOnChange } = useConfig()
  const { unboostQueue, vaultAddress, isUnboostQueueFetching } = useStore(storeSelector)

  const {
    refetchDepositTokenBalance,
    refetchNativeTokenBalance,
    refetchMintTokenBalance,
  } = useBalances()

  const [ isSubmitting, setSubmitting ] = useState(false)

  const claim = useCallback(async () => {
    if (address && unboostQueue.position && vaultAddress) {
      try {
        setSubmitting(true)

        actions.ui.setBottomLoader({
          content: commonMessages.notification.waitingConfirmation,
        })

        const onSuccess = () => cancelOnChange({
          address,
          chainId,
          logic: () => {
            fetchAllUserData()
            refetchMintTokenBalance()
            refetchNativeTokenBalance()
            refetchDepositTokenBalance()
          },
        })

        const hash = await signSDK.boost.claimQueue({
          position: unboostQueue.position,
          userAddress: address,
          vaultAddress,
        })

        if (hash) {
          const confirmedHash = await subgraphUpdate({ hash })
          await onSuccess()

          setSubmitting(false)

          const tokens: TokenData[] = [
            {
              token: signSDK.config.tokens.mintToken,
              action: Action.Receive,
              value: unboostQueue.exitingShares,
            },
          ]

          if (unboostQueue.exitingAssets > constants.blockchain.minimalAmount) {
            tokens.push({
              token: signSDK.config.tokens.depositToken,
              action: Action.Receive,
              value: unboostQueue.exitingAssets,
            })
          }

          openTxCompletedModal({ tokens, hash: confirmedHash })
        }
      }
      catch (error: any) {
        actions.ui.resetBottomLoader()

        setSubmitting(false)

        notifyError(error)
      }
    }
  }, [
    chainId,
    signSDK,
    actions,
    address,
    vaultAddress,
    unboostQueue,
    cancelOnChange,
    notifyError,
    subgraphUpdate,
    fetchAllUserData,
    refetchMintTokenBalance,
    refetchNativeTokenBalance,
    refetchDepositTokenBalance,
  ])

  const isClaimUnboostQueueDisabled = (
    !address
    || isReadOnlyMode
    || !unboostQueue.isClaimable
    || envFlags.isUnboostQueueDisabled
  )

  const isClaimUnboostQueueLoading = isSubmitting || isUnboostQueueFetching

  return useMemo(() => ({
    isClaimUnboostQueueLoading,
    isClaimUnboostQueueDisabled,
    claim,
  }), [
    isClaimUnboostQueueLoading,
    isClaimUnboostQueueDisabled,
    claim,
  ])
}

useClaimUnboostQueue.mock = {
  claim: () => Promise.resolve(),
  isClaimUnboostQueueLoading: false,
  isClaimUnboostQueueDisabled: false,
} as ReturnType<typeof useClaimUnboostQueue>


export default useClaimUnboostQueue
