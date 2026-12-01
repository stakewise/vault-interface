import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useConfig } from 'config'
import { ZeroAddress } from 'ethers'
import { createErc20Contract } from 'sdk'

import { commonMessages, methods } from 'helpers'
import notifications from 'modules/notifications'

import useObjectState from '../controls/useObjectState'
import useTransaction from './useTransaction'


type State = {
  allowance: bigint
  isFetching: boolean
}

const initialState: State = {
  allowance: 0n,
  isFetching: false,
}

export type CheckAllowanceInput = {
  allowance: bigint
  hash?: string
}

type Input = {
  recipient: string
  tokenAddress: string
  skip?: boolean
}

const checkDelay = 250
const checkAttempts = 21

const useAllowance = (values: Input) => {
  const { recipient, tokenAddress, skip: isSkipRequested } = values

  const { address, readOnlyProvider } = useConfig()

  const isRequestDisabled = !address || recipient === ZeroAddress
  const skip = isSkipRequested || isRequestDisabled || !tokenAddress

  const handleTransaction = useTransaction()

  const [ { allowance, isFetching }, setState ] = useObjectState<State>({
    allowance: initialState.allowance,
    isFetching: !skip,
  })

  const allowanceRef = useRef(allowance)
  allowanceRef.current = allowance

  const requestAllowance = useCallback(() => {
    const tokenContract = createErc20Contract(tokenAddress, readOnlyProvider)

    return tokenContract.allowance(address as string, recipient)
  }, [ address, tokenAddress, recipient, readOnlyProvider ])

  const fetchAllowance = useCallback(async () => {
    if (isRequestDisabled) {
      return allowanceRef.current
    }

    try {
      const allowance = await requestAllowance()

      setState({
        allowance,
        isFetching: false,
      })

      return allowance
    }
    catch (error) {
      console.error('UseAllowance: can\'t fetch allowance', error as Error)

      setState({ isFetching: false })

      notifications.open({
        text: commonMessages.notification.somethingWentWrong,
        type: 'error',
      })

      return allowanceRef.current
    }
  }, [ isRequestDisabled, requestAllowance, setState ])

  useEffect(() => {
    if (skip) {
      setState(initialState)

      return () => {
        setState({ isFetching: true })
      }
    }
    else {
      fetchAllowance()
    }
  }, [ skip, fetchAllowance, setState ])

  const checkAllowance = useCallback(async ({ allowance, hash }: CheckAllowanceInput) => {
    if (hash) {
      await handleTransaction({ hash })
    }

    if (isRequestDisabled) {
      return Promise.reject('The allowance has not changed')
    }

    const newAllowance = await methods.retry({
      attempts: checkAttempts,
      delay: (attempt) => checkDelay * attempt,
      action: requestAllowance,
      isDone: (result) => result !== allowance,
      error: 'The allowance has not changed',
    })

    setState({
      allowance: newAllowance,
      isFetching: false,
    })
  }, [ isRequestDisabled, requestAllowance, handleTransaction, setState ])

  return useMemo(() => ({
    allowance,
    isFetching,
    checkAllowance,
  }), [
    allowance,
    isFetching,
    checkAllowance,
  ])
}


export default useAllowance
