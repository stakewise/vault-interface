import { useCallback } from 'react'
import { methods } from 'helpers'

import { SetTransaction } from '../types'
import { TransactionStatus } from './useLogic'


type ActionInput = {
  step: string | number
  cancelErrors?: string[]
  isConfirmOptional?: boolean
  action: () => Promise<string>
  confirm: (values: { hash: string }) => Promise<any>
  setTransaction: SetTransaction
}

const useAction = () => {
  return useCallback(async (values: ActionInput) => {
    const { step, cancelErrors, isConfirmOptional, action, confirm, setTransaction } = values

    try {
      setTransaction(step, TransactionStatus.Confirm)

      const hash = await action()

      if (!hash && !isConfirmOptional) {
        return Promise.reject('No transaction hash returned')
      }

      setTransaction(step, TransactionStatus.Processing)

      await confirm({ hash })

      setTransaction(step, TransactionStatus.Success)
    }
    catch (error: any) {
      const isCancel = methods.checkIsRejected(error) || cancelErrors?.includes(error)

      setTransaction(step, isCancel ? TransactionStatus.Cancel : TransactionStatus.Fail, true)

      error.isCancel = isCancel

      return Promise.reject(error)
    }
  }, [])
}


export default useAction
