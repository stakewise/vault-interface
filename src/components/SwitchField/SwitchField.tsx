import React from 'react'
import cx from 'classnames'
import forms from 'modules/forms'

import Text from '../Text/Text'
import Switch from '../Switch/Switch'
import Tooltip from '../Tooltip/Tooltip'
import type { TextColor } from '../Text/Text'


export type SwitchFieldProps = {
  className?: string
  message: Intl.Message | string
  field: Forms.Field<boolean>
  tooltip?: Intl.Message
  textColor?: TextColor
  dataTestId?: string
  disabled?: boolean
  inModal?: boolean
}

const SwitchField: React.FC<SwitchFieldProps> = (props) => {
  const { className, field, message, tooltip, disabled, inModal, textColor, dataTestId } = props

  const { value: isChecked } = forms.useFieldValue<boolean>(field)

  return (
    <div className={cx(className, 'flex')}>
      <Tooltip
        wrapperClassName="inline-flex"
        content={tooltip}
        placement="top-start"
        inModal={inModal}
      >
        <label
          className={cx('flex items-center', {
            'cursor-pointer': !disabled,
          })}
        >
          <Switch
            color="primary"
            active={Boolean(isChecked)}
            disabled={disabled}
            ariaLabel={message}
            dataTestId={dataTestId}
            onChange={(value) => field.setValue(value)}
          />
          <Text
            className={cx('ml-8', {
              'text-dark/50': !isChecked && !textColor,
              'opacity-50': disabled,
            })}
            tag="span"
            message={message}
            size="sm"
            color={isChecked ? 'primary' : textColor || 'inherit'}
          />
        </label>
      </Tooltip>
    </div>
  )
}


export default React.memo(SwitchField)
