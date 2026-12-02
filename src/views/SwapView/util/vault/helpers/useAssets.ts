import { useMemo } from 'react'
import { useConfig } from 'config'
import { commonMessages, methods } from 'helpers'

import type { LogoName } from 'components'

import type { ActionType } from './usePositionPreview'


type Input = {
  type: ActionType
  prevAssets: bigint
  nextAssets: bigint | null
}

const useAssets = ({ type, prevAssets, nextAssets }: Input) => {
  const { sdk } = useConfig()

  const depositToken = sdk.config.tokens.depositToken

  return useMemo(() => {
    if (type === 'stake' || type === 'unstake') {
      const prev = methods.formatTokenValue(prevAssets)

      const amounts = nextAssets === null
        ? { value: prev }
        : {
          values: {
            prev,
            next: methods.formatTokenValue(nextAssets),
          },
        }

      const result = {
        ...amounts,
        text: {
          ...commonMessages.staked,
          values: { depositToken },
        },
        logo: `token/${depositToken}` as LogoName,
        dataTestId: 'table-asset',
      }

      return result
    }

    return null
  }, [ type, depositToken, prevAssets, nextAssets ])
}


export default useAssets
