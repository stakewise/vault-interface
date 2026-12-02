import { useCallback, useMemo, useState } from 'react'
import { useConfig } from 'config'
import { commonMessages } from 'helpers'
import { useStore, useActions, useBalances, useSubgraphUpdate, useTxErrorNotification } from 'hooks'

import { Action, openTxCompletedModal } from 'layouts/modals/TxCompletedModal/TxCompletedModal'
import type { TokenData } from 'layouts/modals/TxCompletedModal/TxCompletedModal'

import vaultHooks from '../../index'


type Input = {
  field: Forms.Field<bigint>
  isBurnSelected: boolean
  fetchAllUserData: ReturnType<typeof vaultHooks.useUser>['fetchAllUserData']
}

const storeSelector = (store: Store) => ({
  vaultAddress: store.vault.base.data.vaultAddress,
  isCollateralized: store.vault.base.data.isCollateralized,
})

const useUnstakeSubmit = (values: Input) => {
  const { field, isBurnSelected, fetchAllUserData } = values

  const actions = useActions()
  const [ isSubmitting, setSubmitting ] = useState(false)
  const { signSDK, address, chainId, cancelOnChange } = useConfig()
  const { vaultAddress, isCollateralized } = useStore(storeSelector)

  const subgraphUpdate = useSubgraphUpdate()
  const notifyError = useTxErrorNotification()
  const { refetchDepositTokenBalance } = useBalances()

  const submit = useCallback(async () => {
    const assets = field.value || 0n

    if (!address || !assets) {
      return
    }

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
          refetchDepositTokenBalance()
        },
      })

      let burnShares = 0n

      if (isBurnSelected) {
        burnShares = await signSDK.osToken.getBurnAmountForUnstake({
          userAddress: address,
          vaultAddress,
          assets,
        })
      }

      const params = {
        userAddress: address,
        vaultAddress,
        assets,
      }

      const hash = burnShares
        ? await signSDK.vault.burnAndWithdraw(params)
        : await signSDK.vault.withdraw(params)

      if (hash) {
        const confirmedHash = await subgraphUpdate({ hash })
        await onSuccess()

        const tokens: TokenData[] = []

        if (burnShares) {
          tokens.push({
            action: Action.Burn,
            token: signSDK.config.tokens.mintToken,
            value: burnShares,
          })
        }

        let action = Action.Redeemed

        if (isCollateralized) {
          action = Action.ExitQueue
        }

        tokens.push({
          token: signSDK.config.tokens.depositToken,
          value: assets,
          action,
        })

        field.reset()
        openTxCompletedModal({ tokens, hash: confirmedHash })
      }
    }
    catch (error) {
      actions.ui.resetBottomLoader()

      notifyError(error)
    }
    finally {
      setSubmitting(false)
    }
  }, [
    field,
    chainId,
    isBurnSelected,
    signSDK,
    actions,
    address,
    vaultAddress,
    isCollateralized,
    notifyError,
    subgraphUpdate,
    cancelOnChange,
    fetchAllUserData,
    refetchDepositTokenBalance,
  ])

  return useMemo(() => ({
    isSubmitting,
    submit,
  }), [
    isSubmitting,
    submit,
  ])
}


export default useUnstakeSubmit
