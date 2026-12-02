import { envFlags } from 'helpers'
import { useConfig } from 'config'
import forms from 'modules/forms'


type Input = {
  field: Forms.Field<bigint>
}


const useStakeDisabled = (values: Input) => {
  const { field } = values

  const { error } = forms.useFieldValue(field)
  const { address, isReadOnlyMode } = useConfig()

  const isStakeDisabled = (
    !address
    || Boolean(error)
    || isReadOnlyMode
    || envFlags.isStakeDisabled
  )

  return isStakeDisabled
}


export default useStakeDisabled
