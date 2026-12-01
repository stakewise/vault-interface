import {  useMemo } from 'react'
import { useConfig } from 'config'
import { formatEther } from 'ethers'
import { useStore, useFiatValues } from 'hooks'
import { methods, getters, commonMessages } from 'helpers'

import { swapCtx, vaultHooks, getApyValue } from 'views/SwapView/util'
import { TableProps } from 'views/SwapView/common'


const storeSelector = (store: Store) => ({
  userApy: store.vault.user.balances.userAPY,
  stakedAssets: store.vault.user.balances.stakedAssets,
  boostedShares: store.vault.user.balances.boost.shares,
})

const useOptions = () => {
  const { sdk } = useConfig()
  const { unboost } = swapCtx.useData()
  const { userApy, stakedAssets, boostedShares } = useStore(storeSelector)

  const isDustStake = getters.isDustStake({ stakedAssets, boostedShares })
  const baseApy = isDustStake ? 0 : userApy
  const [ queueDays, queueDaysTooltip ] = vaultHooks.helpers.useQueueDays()

  const { newAPY, isFetching: isApyFetching } = vaultHooks.helpers.usePositionPreview({
    type: 'unboost',
    field: unboost.percentField,
  })

  const { fiatTransactionPrice } = useFiatValues({
    fiatTransactionPrice: {
      value: formatEther(unboost.transactionPrice),
      token: sdk.config.tokens.mintToken,
      isMinimal: true,
    },
  })

  const {
    receiveShares,
    receiveAssets,
  } = vaultHooks.helpers.useUnboostReceive(unboost.percentField)

  const isFetching = unboost.isUnboostLoading

  return useMemo(() => {
    const options: TableProps['options'] = [
      {
        text: {
          ...commonMessages.exitingToken,
          values: {
            token: sdk.config.tokens.mintToken,
          },
        },
        value: `${methods.formatTokenValue(receiveShares)} ${sdk.config.tokens.mintToken}`,
        tooltip: {
          ...commonMessages.tooltip.queue,
          values: {
            token: sdk.config.tokens.mintToken,
          },
        },
        isFetching,
        dataTestId: 'table-exiting-shares',
      },
      {
        text: commonMessages.exitDuration,
        tooltip: queueDaysTooltip,
        value: queueDays,
        dataTestId: 'table-exit-time',
      },
    ]

    if (Number(receiveAssets)) {
      options.push({
        text: {
          ...commonMessages.exitingToken,
          values: {
            token: sdk.config.tokens.depositToken,
          },
        },
        tooltip: {
          ...commonMessages.tooltip.queue,
          values: {
            token: sdk.config.tokens.depositToken,
          },
        },
        value: `${methods.formatTokenValue(receiveAssets)} ${sdk.config.tokens.depositToken}`,
        isFetching,
        dataTestId: 'table-exiting-rewards',
      })
    }

    if (fiatTransactionPrice) {
      options.push({
        text: commonMessages.transaction.price,
        value: fiatTransactionPrice.formattedValue,
        isFetching,
        icon: 'icon/gas',
        dataTestId: 'table-gas',
      })
    }

    options.unshift({
      ...getApyValue({ currentApy: baseApy, nextApy: newAPY }),
      text: commonMessages.apy,
      isFetching: isApyFetching,
      dataTestId: 'table-apy',
    })

    return options
  }, [
    sdk,
    newAPY,
    baseApy,
    queueDays,
    isApyFetching,
    isFetching,
    receiveShares,
    receiveAssets,
    queueDaysTooltip,
    fiatTransactionPrice,
  ])
}


export default useOptions
