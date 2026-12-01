import { useMemo } from 'react'
import { envFlags } from 'helpers'
import { useStore } from 'hooks'

import vaultHooks from '../../index'

import useUnstakeForm from './useUnstakeForm'
import useUnstakeSubmit from './useUnstakeSubmit'
import useUnstakeDisabled from './useUnstakeDisabled'
import useFullUnstakeBurnAmount from '../useBurn/useFullUnstakeBurnAmount'
import useUnstakeTransactionPrice from './useUnstakeTransactionPrice'


type Input = {
  fetchAllUserData: ReturnType<typeof vaultHooks.useUser>['fetchAllUserData']
}


const storeSelector = (store: Store) => ({
  isBalancesFetching: store.vault.user.balances.isFetching,
})

const useUnstake = (values: Input) => {
  const { fetchAllUserData } = values

  const { isBalancesFetching } = useStore(storeSelector)

  const fullUnstakeBurnAmount = useFullUnstakeBurnAmount()

  const isBurnAvailable = Boolean(fullUnstakeBurnAmount) && !envFlags.isBurnDisabled

  const {
    field,
    isBurnSelected,
    maxUnstakeAmount,
    extraActionField,
    maxUnstakeWithBurn,
    isExtraActionDisabled,
    resetExtraAction,
  } = useUnstakeForm({ isBurnAvailable })

  const { isUnstakeDisabled, unstakeDisabledTooltip } = useUnstakeDisabled({
    field,
    maxUnstakeWithBurn: isBurnAvailable ? maxUnstakeWithBurn : 0n,
  })

  const transactionPrice = useUnstakeTransactionPrice({ assets: maxUnstakeAmount, isBurnSelected })

  const { submit, isSubmitting } = useUnstakeSubmit({
    field,
    isBurnSelected,
    fetchAllUserData,
  })

  const isUnstakeLoading = isSubmitting || isBalancesFetching

  return useMemo(() => ({
    field,
    isBurnSelected,
    extraActionField,
    maxUnstakeAmount,
    transactionPrice,
    isUnstakeLoading,
    isUnstakeDisabled,
    maxUnstakeWithBurn,
    isExtraActionDisabled,
    unstakeDisabledTooltip,
    isExtraActionAvailable: isBurnAvailable,
    submit,
    resetExtraAction,
  }), [
    field,
    isBurnSelected,
    extraActionField,
    maxUnstakeAmount,
    transactionPrice,
    isUnstakeLoading,
    isUnstakeDisabled,
    maxUnstakeWithBurn,
    isBurnAvailable,
    isExtraActionDisabled,
    unstakeDisabledTooltip,
    submit,
    resetExtraAction,
  ])
}

useUnstake.mock = {
  transactionPrice: 0n,
  isBurnSelected: false,
  maxUnstakeAmount: 0n,
  maxUnstakeWithBurn: 0n,
  isUnstakeLoading: false,
  isUnstakeDisabled: false,
  unstakeDisabledTooltip: undefined,
  isExtraActionDisabled: false,
  isExtraActionAvailable: false,
  field: {} as Forms.Field<bigint>,
  extraActionField: {} as Forms.Field<boolean>,
  submit: () => {},
  resetExtraAction: () => {},
} as ReturnType<typeof useUnstake>


export default useUnstake
