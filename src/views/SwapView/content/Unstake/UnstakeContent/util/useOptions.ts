import { useMemo } from 'react'
import { useConfig } from 'config'
import { formatEther } from 'ethers'
import { useFiatValues, useStore } from 'hooks'
import { commonMessages, methods, getters } from 'helpers'

import { swapCtx, vaultHooks, getApyValue } from 'views/SwapView/util'
import { TableProps } from 'views/SwapView/common'

import useBurnShares from './useBurnShares'

import messages from './messages'


type Output = TableProps['options']

const storeSelector = (store: Store) => ({
  userApy: store.vault.user.balances.userAPY,
  vaultVersion: store.vault.base.data.versions.version,
  stakedAssets: store.vault.user.balances.stakedAssets,
  boostedShares: store.vault.user.balances.boost.shares,
  isV2Version: store.vault.base.data.versions.isV2Version,
  isCollateralized: store.vault.base.data.isCollateralized,
})

const useOptions = () => {
  const { unstake } = swapCtx.useData()
  const { sdk, address, isReadOnlyMode, isGnosis, isEthereum } = useConfig()

  const {
    userApy,
    stakedAssets,
    boostedShares,
    isV2Version,
    vaultVersion,
    isCollateralized,
  } = useStore(storeSelector)

  const [ queueDays, queueDaysTooltip ] = vaultHooks.helpers.useQueueDays()

  const positionType = unstake.isBurnSelected ? 'unstakeAssets' : 'unstake'

  const { newAPY, prevAssets, nextAssets, isFetching: isApyFetching } = vaultHooks.helpers.usePositionPreview({
    type: positionType,
    field: unstake.field,
  })

  const { fiatGas } = useFiatValues({
    fiatGas: {
      token: sdk.config.tokens.nativeToken,
      value: formatEther(unstake.transactionPrice),
      isMinimal: true,
    },
  })

  const assets = vaultHooks.helpers.useAssets({
    type: 'unstake',
    prevAssets,
    nextAssets,
  })

  const burnShares = useBurnShares({
    field: unstake.field,
    isBurnSelected: unstake.isBurnSelected,
  })

  const noteMessage = useMemo(() => {
    return {
      ...(isV2Version
          ? commonMessages.tooltip.unstakeQueueV2
          : commonMessages.tooltip.unstakeQueueV1
      ),
      values: {
        queueDays,
        depositToken: sdk.config.tokens.depositToken,
      },
    }
  }, [ isV2Version, queueDays, sdk ])

  const isDustStake = getters.isDustStake({ stakedAssets, boostedShares })
  const baseApy = isDustStake ? 0 : userApy

  const isImmediateInGnosis = isGnosis && vaultVersion >= 3 && !isCollateralized
  const isImmediateInEthereum = !isV2Version && isEthereum && !isCollateralized

  const isImmediate = isImmediateInGnosis || isImmediateInEthereum

  return useMemo<Output>(() => {
    const items: TableProps['options'] = []

    const fieldAmount = methods.formatTokenValue(unstake.field.value || 0n)

    if (isImmediate) {
      items.push({
        text: messages.immediate,
        value: fieldAmount,
        logo: `token/${sdk.config.tokens.depositToken}`,
        dataTestId: 'table-unstake-queue',
      })
    }
    else {
      items.push({
        text: commonMessages.buttonTitle.unstakeQueue,
        tooltip: noteMessage,
        value: fieldAmount,
        logo: `token/${sdk.config.tokens.depositToken}`,
        dataTestId: 'table-unstake-queue',
      },
      {
        text: commonMessages.exitDuration,
        tooltip: queueDaysTooltip,
        value: queueDays,
        dataTestId: 'table-exit-time',
      })
    }

    if (assets) {
      items.push(assets)
    }

    if (unstake.isBurnSelected && burnShares > 0n) {
      items.push({
        text: messages.youBurn,
        value: methods.formatTokenValue(burnShares),
        logo: `token/${sdk.config.tokens.mintToken}`,
        dataTestId: 'table-burn-shares',
      })
    }

    if (address && !isReadOnlyMode) {
      items.push({
        text: commonMessages.transaction.networkCost,
        tooltip: {
          ...commonMessages.tooltip.gas,
          values: {
            nativeToken: sdk.config.tokens.nativeToken,
          },
        },
        value: fiatGas.formattedValue,
        icon: 'icon/gas',
        dataTestId: 'table-gas',
        isFetching: isApyFetching,
      } as TableProps['options'][number])
    }

    items.unshift({
      ...getApyValue({ currentApy: baseApy, nextApy: newAPY }),
      text: commonMessages.apy,
      isFetching: isApyFetching,
      dataTestId: 'table-apy',
    })

    return items
  }, [
    address,
    assets,
    burnShares,
    fiatGas,
    isApyFetching,
    isImmediate,
    isReadOnlyMode,
    queueDays,
    queueDaysTooltip,
    newAPY,
    baseApy,
    noteMessage,
    sdk,
    unstake,
  ])
}


export default useOptions
