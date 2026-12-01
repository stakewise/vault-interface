import React from 'react'
import intl from 'modules/intl'
import type { Placement } from '@floating-ui/react'

import Icon from '../Icon/Icon'
import Text from '../Text/Text'

import { useTooltip } from './util'
import TooltipContent from './TooltipContent/TooltipContent'
import TooltipTrigger from './TooltipTrigger/TooltipTrigger'

import messages from './messages'


export type TooltipData = ReturnType<typeof useTooltip>

export type TooltipProps = {
  children: React.ReactNode
  content?: React.ReactNode | Intl.Message
  wrapperClassName?: string
  textCenter?: boolean
  dataTestId?: string
  placement?: Placement
  className?: string
  inModal?: boolean
  ariaLabel?: Intl.Message | string
}

const Tooltip: React.FC<TooltipProps> = props => {
  const {
    children,
    wrapperClassName,
    textCenter,
    dataTestId,
    placement,
    inModal,
    content,
    ariaLabel,
  } = props

  const tooltip = useTooltip({ placement })
  const translations = intl.useIntl()

  if (!content) {
    return children
  }

  const isIconOnly = React.isValidElement(children) && children.type === Icon
  const labelMessage = ariaLabel || (isIconOnly ? messages.moreInfo : undefined)

  const label = typeof labelMessage === 'object'
    ? translations.formatMessage(labelMessage)
    : labelMessage

  return (
    <>
      <TooltipTrigger
        data={tooltip}
        ariaLabel={label}
        wrapperClassName={wrapperClassName}
      >
        {children}
      </TooltipTrigger>
      <TooltipContent
        data={tooltip}
        inModal={inModal}
        textCenter={textCenter}
        dataTestId={dataTestId}
      >
        {
          React.isValidElement(content) ? (
            content
          ) : (
            <Text
              className="py-8 px-16"
              dataTestId={`${dataTestId}-content`}
              message={content as Intl.Message}
              color="white"
              size="xs"
              html
            />
          )
        }
      </TooltipContent>
    </>
  )
}


export default React.memo(Tooltip)
