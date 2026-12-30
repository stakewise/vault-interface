import React from 'react'
import { useConfig } from 'config'
import { methods } from 'helpers'

import Text from '../../Text/Text'

import messages from './messages'


type DetailsProps = {
  className?: string
  maxBoostApy: number
  withText?: boolean
}

const Details: React.FC<DetailsProps> = (props) => {
  const { className, withText, maxBoostApy } = props

  const { sdk } = useConfig()

  return (
    <div className={className}>
      {
        withText && (
          <Text
            className="text-center opacity-70 font-medium"
            size="sm"
            color="dark"
            message={{
              ...messages.tooltip,
              values: {
                percent: methods.formatApy(maxBoostApy),
                mintToken: sdk.config.tokens.mintToken,
              },
            }}
          />
        )
      }
    </div>
  )
}


export default React.memo(Details)
