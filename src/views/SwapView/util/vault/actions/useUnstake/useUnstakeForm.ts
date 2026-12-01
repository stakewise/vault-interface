import { useRef, useMemo } from 'react'
import forms from 'modules/forms'
import { useStore, useChangeEffect } from 'hooks'

import { useExtraActionField } from '../util'

import useMaxUnstakeWithBurn from './useMaxUnstakeWithBurn'


const storeSelector = (store: Store) => ({
  maxWithdrawAssets: store.vault.user.balances.maxWithdrawAssets,
})

type Input = {
  isBurnAvailable: boolean
}

const useUnstakeForm = (values: Input) => {
  const { isBurnAvailable } = values

  const { maxWithdrawAssets } = useStore(storeSelector)

  const maxUnstakeWithBurn = useMaxUnstakeWithBurn()

  const balanceRef = useRef<bigint>(0n)

  const field = forms.useField<bigint>({
    valueType: 'bigint',
    validators: [
      forms.validators.numberWithDot,
      forms.validators.sufficientBalance(balanceRef),
    ],
  })

  const {
    isChecked,
    extraActionField,
    isExtraActionDisabled,
    resetExtraAction,
  } = useExtraActionField({
    isInitialChecked: true,
    forcedValue: maxWithdrawAssets ? undefined : true,
  })

  const isBurnSelected = isBurnAvailable && isChecked

  const maxUnstakeAmount = isBurnSelected ? maxUnstakeWithBurn : maxWithdrawAssets
  balanceRef.current = maxUnstakeAmount

  useChangeEffect<[ boolean ]>(() => {
    field.reset()
  }, [ isChecked ])

  return useMemo(() => ({
    field,
    isBurnSelected,
    extraActionField,
    maxUnstakeAmount,
    maxUnstakeWithBurn,
    isExtraActionDisabled,
    resetExtraAction,
  }), [
    field,
    isBurnSelected,
    extraActionField,
    maxUnstakeAmount,
    maxUnstakeWithBurn,
    isExtraActionDisabled,
    resetExtraAction,
  ])
}


export default useUnstakeForm
