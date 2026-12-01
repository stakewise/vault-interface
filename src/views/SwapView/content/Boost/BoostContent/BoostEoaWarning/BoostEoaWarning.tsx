import React from 'react'
import { commonMessages } from 'helpers'
import { vaultHooks } from 'views/SwapView/util'

import { Note } from 'components'


type BoostEoaWarningProps = {
  className?: string
}

const BoostEoaWarning: React.FC<BoostEoaWarningProps> = (props) => {
  const { className } = props

  const isWarningShow = vaultHooks.useStrategyProxyEoaWarning()

  if (!isWarningShow) {
    return null
  }

  return (
    <Note
      className={className}
      type="info"
      center
      text={commonMessages.notification.boostEoaWarning}
      dataTestId="boost-eoa-warning"
    />
  )
}


export default React.memo(BoostEoaWarning)
