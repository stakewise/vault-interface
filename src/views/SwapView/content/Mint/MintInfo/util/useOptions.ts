import { useMemo } from 'react'
import { useConfig } from 'config'
import { formatEther } from 'ethers'
import { useFiatValues, useStore } from 'hooks'
import { commonMessages, methods, getters } from 'helpers'

import { swapCtx, vaultHooks, getApyValue } from 'views/SwapView/util'
import { TableProps } from 'views/SwapView/common'

import messages from './messages'


const storeSelector = (store: Store) => ({
  mintTokenRate: store.mintToken.rate,
  userAPY: store.vault.user.balances.userAPY,
  stakedAssets: store.vault.user.balances.stakedAssets,
  boostedShares: store.vault.user.balances.boost.shares,
  protocolFeePercent: store.vault.base.data.protocolFeePercent,
})

const useOptions = () => {
  const { address, sdk, isReadOnlyMode } = useConfig()

  const { userAPY, stakedAssets, boostedShares, protocolFeePercent, mintTokenRate } = useStore(storeSelector)

  const isDustStake = getters.isDustStake({ stakedAssets, boostedShares })
  const baseApy = isDustStake ? 0 : userAPY

  const rate = methods.formatTokenValue(mintTokenRate)

  const percent = String(protocolFeePercent)


  const { mint } = swapCtx.useData()

  const { newAPY, isFetching: isApyFetching } = vaultHooks.helpers.usePositionPreview({
    field: mint.field,
    type: 'mint',
  })

  const shares = vaultHooks.helpers.useShares({
    field: mint.field,
    type: 'mint',
  })

  const { fiatGas } = useFiatValues({
    fiatGas: {
      token: sdk.config.tokens.nativeToken,
      value: formatEther(mint.transactionPrice),
      isMinimal: true,
    },
  })

  return useMemo<TableProps['options']>(() => {
    const result: TableProps['options'] = [
      {
        text: messages.conversionRate,
        value: `1 ${sdk.config.tokens.mintToken} = ${rate} ${sdk.config.tokens.depositToken}`,
        dataTestId: 'table-rate',
      },
      {
        text: messages.stabilityFee,
        value: `${percent}%`,
        tooltip: {
          ...messages.tooltip.stabilityFee,
          values: {
            token: sdk.config.tokens.mintToken,
            percent,
          },
        },
        dataTestId: 'table-fee',
      },
    ]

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
  }, [
    sdk,
    rate,
    shares,
    newAPY,
    percent,
    address,
    fiatGas,
    baseApy,
    isApyFetching,
    isReadOnlyMode,
  ])
}


export default useOptions
