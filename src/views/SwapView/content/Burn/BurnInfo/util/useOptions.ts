import { useMemo } from 'react'
import { useConfig } from 'config'
import { formatEther } from 'ethers'
import { useFiatValues, useStore } from 'hooks'
import { commonMessages, getters } from 'helpers'

import { swapCtx, vaultHooks, getApyValue } from 'views/SwapView/util'
import { TableProps } from 'views/SwapView/common'


const storeSelector = (store: Store) => ({
  userAPY: store.vault.user.balances.userAPY,
  stakedAssets: store.vault.user.balances.stakedAssets,
  boostedShares: store.vault.user.balances.boost.shares,
})

const useOptions = () => {
  const { address, sdk, isReadOnlyMode } = useConfig()

  const { userAPY, stakedAssets, boostedShares } = useStore(storeSelector)

  const isDustStake = getters.isDustStake({ stakedAssets, boostedShares })
  const baseApy = isDustStake ? 0 : userAPY

  const { burn } = swapCtx.useData()

  const { newAPY, isFetching: isApyFetching } = vaultHooks.helpers.usePositionPreview({
    field: burn.field,
    type: 'burn',
  })

  const shares = vaultHooks.helpers.useShares({
    field: burn.field,
    type: 'burn',
  })

  const { fiatGas } = useFiatValues({
    fiatGas: {
      token: sdk.config.tokens.nativeToken,
      value: formatEther(burn.transactionPrice),
      isMinimal: true,
    },
  })

  return useMemo<TableProps['options']>(() => {
    const result: TableProps['options'] = []

    if (shares) {
      result.push(shares)
    }

    if (address && !isReadOnlyMode) {
      result.push({
        text: commonMessages.transaction.networkCost,
        value: fiatGas.formattedValue,
        tooltip: {
          ...commonMessages.tooltip.gas,
          values: {
            nativeToken: sdk.config.tokens.nativeToken,
          },
        },
        icon: 'icon/gas',
        dataTestId: 'table-gas',
        isFetching: isApyFetching,
      })
    }

    result.unshift({
      ...getApyValue({ currentApy: baseApy, nextApy: newAPY }),
      text: commonMessages.apy,
      isFetching: isApyFetching,
      dataTestId: 'table-apy',
    })

    return result
  }, [ address, fiatGas, isApyFetching, isReadOnlyMode, newAPY, baseApy, sdk, shares ])
}


export default useOptions
