import { useCallback } from 'react'
import { useConfig } from 'config'

import useActions from '../data/useActions'
import waitForTransaction from './util/waitForTransaction'
import type { OnSuccessOutput } from './util/waitForTransaction'


type Input = {
  hash: string
  onSuccess?: (receiptHash: string) => Promise<OnSuccessOutput | void>
}

const useTransaction = () => {
  const actions = useActions()
  const { readOnlyProvider, getBlockExplorerUrl } = useConfig()

  return useCallback(async ({ hash, onSuccess }: Input) => {
    actions.ui.resetBottomLoader()

    if (!hash) {
      return Promise.reject(new Error('Empty transaction hash'))
    }

    actions.ui.setBottomLoaderTransaction(getBlockExplorerUrl({ hash }))

    try {
      return await waitForTransaction({
        hash,
        provider: readOnlyProvider,
        onSuccess: async (receiptHash) => {
          actions.ui.setBottomLoaderTransaction(getBlockExplorerUrl({ hash: receiptHash }))

          return onSuccess?.(receiptHash)
        },
      })
    }
    finally {
      actions.ui.resetBottomLoader()
    }
  }, [ actions, readOnlyProvider, getBlockExplorerUrl ])
}


export default useTransaction
