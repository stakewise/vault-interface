import React from 'react'
import cx from 'classnames'
import intl from 'modules/intl'
import { Switch as HeadlessSwitch } from '@headlessui/react'

import s from './Switch.module.scss'


export type SwitchProps = {
  className?: string
  containerClassName?: string
  handleClassName?: string
  active: boolean
  disabled?: boolean
  dataTestId?: string
  color?: 'dark' | 'primary'
  ariaLabel?: string | Intl.Message
  onChange: (value: boolean) => void
}

const Switch: React.FC<SwitchProps> = (props) => {
  const { className, containerClassName, handleClassName, active, disabled, color = 'dark', dataTestId, ariaLabel, onChange } = props

  const isPrimary = color === 'primary'

  const rootClassName = cx(s.container, containerClassName, 'relative bg-secondary/10 border', {
    [s.active]: active,
    'border-dark': !isPrimary && active,
    'border-dark/50': !isPrimary && !active,
    'border-secondary/30': !isPrimary,
    'border-dark/20': isPrimary,
    'opacity-50 cursor-default': disabled,
  })

  const translations = intl.useIntl()

  const _ariaLabel = typeof ariaLabel === 'object'
    ? translations.formatMessage(ariaLabel, ariaLabel.values)
    : ariaLabel

  return (
    <div className={cx(className, 'flex')}>
      <HeadlessSwitch
        className={rootClassName}
        checked={active}
        disabled={disabled}
        aria-label={_ariaLabel}
        data-testid={dataTestId}
        onChange={onChange}
      >
        <div
          className={cx(s.handle, handleClassName, 'absolute rounded-full', {
            [s.primaryHandle]: isPrimary && !active,
            'bg-primary': isPrimary && active,
            'bg-dark/80': !isPrimary && active,
            'bg-secondary/60': !isPrimary && !active,
          })}
        />
      </HeadlessSwitch>
    </div>
  )
}


export default React.memo(Switch)
