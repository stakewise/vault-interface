import { useMemo, useEffect, useRef, useCallback } from 'react'
import forms from 'modules/forms'


type Input = {
  isInitialChecked: boolean
  forcedValue?: boolean
}

const useExtraActionField = (values: Input) => {
  const { isInitialChecked, forcedValue } = values

  const extraActionField = forms.useField<boolean>({
    valueType: 'boolean',
    initialValue: isInitialChecked,
  })

  const { value = false } = forms.useFieldValue<boolean>(extraActionField)

  const isExtraActionDisabled = forcedValue !== undefined
  const isChecked = forcedValue ?? value

  const isInitialCheckedRef = useRef(isInitialChecked)
  isInitialCheckedRef.current = isInitialChecked

  const resetExtraAction = useCallback(() => {
    extraActionField.setValue(isInitialCheckedRef.current)
  }, [ extraActionField ])

  useEffect(() => {
    extraActionField.setValue(isInitialChecked)
  }, [ extraActionField, isInitialChecked ])

  useEffect(() => {
    if (isExtraActionDisabled && value !== forcedValue) {
      extraActionField.setValue(forcedValue)
    }
  }, [ extraActionField, isExtraActionDisabled, value, forcedValue ])

  return useMemo(() => ({
    isChecked,
    extraActionField,
    isExtraActionDisabled,
    resetExtraAction,
  }), [
    isChecked,
    extraActionField,
    isExtraActionDisabled,
    resetExtraAction,
  ])
}


export default useExtraActionField
