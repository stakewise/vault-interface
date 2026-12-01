import { useMemo } from 'react'
import forms from 'modules/forms'
import { useConfig } from 'config'
import { useStore } from 'hooks'
import { constants, envFlags, commonMessages } from 'helpers'

import messages from './messages'


const storeSelector = (store: Store) => ({
  stakedAssets: store.vault.user.balances.stakedAssets,
  maxWithdrawAssets: store.vault.user.balances.maxWithdrawAssets,
})

type Input = {
  field: Forms.Field<bigint>
  maxUnstakeWithBurn: bigint
}

const useUnstakeDisabled = (values: Input) => {
  const { field, maxUnstakeWithBurn } = values

  const { stakedAssets, maxWithdrawAssets } = useStore(storeSelector)

  const { sdk, isReadOnlyMode } = useConfig()
  const { error } = forms.useFieldValue(field)
  const hasStake = stakedAssets > constants.blockchain.minimalAmount

  const hasUnstakeAmount = maxWithdrawAssets > 0n || maxUnstakeWithBurn > 0n

  const isUnstakeDisabled = !hasStake || !hasUnstakeAmount || isReadOnlyMode || envFlags.isUnstakeDisabled || Boolean(error)

  const unstakeDisabledTooltip = useMemo((): Intl.Message | undefined => {
    if (envFlags.isUnstakeDisabled) {
      return commonMessages.tooltip.temporarilyUnavailable
    }

    if (hasStake && !hasUnstakeAmount) {
      return {
        ...messages.tooltipFullyCollateralized,
        values: { mintToken: sdk.config.tokens.mintToken },
      }
    }
  }, [ sdk, hasStake, hasUnstakeAmount ])

  return useMemo(() => ({
    isUnstakeDisabled,
    unstakeDisabledTooltip,
  }), [
    isUnstakeDisabled,
    unstakeDisabledTooltip,
  ])
}


export default useUnstakeDisabled
