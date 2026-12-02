import { useMemo } from 'react'
import { useConfig } from 'config'
import { formatEther } from 'ethers'
import { useStore, useFiatValues } from 'hooks'
import { commonMessages, getters } from 'helpers'

import { TableProps } from 'views/SwapView/common'
import { swapCtx, vaultHooks, getApyValue } from 'views/SwapView/util'


const storeSelector = (store: Store) => ({
  userApy: store.vault.user.balances.userAPY,
  stakedAssets: store.vault.user.balances.stakedAssets,
  boostedShares: store.vault.user.balances.boost.shares,
})

const useOptions = (gasPrice: bigint) => {
  const { sdk } = useConfig()

  const { boost } = swapCtx.useData()
  const { userApy, stakedAssets, boostedShares } = useStore(storeSelector)

  const isDustStake = getters.isDustStake({ stakedAssets, boostedShares })
  const baseApy = isDustStake ? 0 : userApy

  const { newAPY, isFetching: isApyFetching } = vaultHooks.helpers.usePositionPreview({
    type: 'boost',
    field: boost.field,
  })

  const { fiatGas } = useFiatValues({
    fiatGas: {
      token: sdk.config.tokens.mintToken,
      value: formatEther(gasPrice),
      isMinimal: true,
    },
  })

  return useMemo<TableProps['options']>(() => {
    const initialOptions: TableProps['options'] = []

    if (gasPrice) {
      initialOptions.push({
        text: commonMessages.transaction.price,
        value: fiatGas.formattedValue,
        dataTestId: 'table-gas',
        icon: 'icon/gas',
      })
    }

    initialOptions.unshift({
      ...getApyValue({ currentApy: baseApy, nextApy: newAPY }),
      text: commonMessages.apy,
      isFetching: isApyFetching,
      dataTestId: 'table-apy',
    })

    return initialOptions
  }, [ fiatGas, gasPrice, newAPY, baseApy, isApyFetching ])
}


export default useOptions
