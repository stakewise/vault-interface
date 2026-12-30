import { useEffect, useRef } from 'react'
import { useConfig } from 'config'
import { useActions } from 'hooks'

import useAutoFetchBalances from './useAutoFetchBalances'


const useAccount = () => {
  useAutoFetchBalances()

  const actions = useActions()
  const { address } = useConfig()

  const addressRef = useRef<string>(null)

  useEffect(() => {
    if (address) {
      addressRef.current = address
    }
    else {
      if (addressRef.current) {
        actions.account.balances.resetData()
      }
    }
  }, [ address, actions ])
}


export default useAccount
