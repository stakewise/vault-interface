import { useCallback } from 'react'
import { initialState } from 'store/store/vault'
import { requests } from 'helpers'
import { useConfig } from 'config'


type Input = {
  userAddress: string
  vaultAddress: string
}

type Output = Store['vault']['user']['balances']['positionData']

const usePositionData = () => {
  const { sdk } = useConfig()

  return useCallback(async (values: Input): Promise<Output> => {
    try {
      const data = await requests.user.fetchPositionData({ sdk, ...values })

      return data
    }
    catch (error) {
      console.error('fetch user position data error', error as Error)

      return initialState.user.balances.positionData
    }
  }, [ sdk ])
}


export default usePositionData
