import React from 'react'
import forms from 'modules/forms'
import { useConfig } from 'config'
import { commonMessages } from 'helpers'

import { SwitchField } from 'components'
import { Table } from 'views/SwapView/common'
import { swapCtx } from 'views/SwapView/util'

import { useOptions } from './util'
import SubmitButton from './SubmitButton/SubmitButton'
import MintTokenBalanceNote from './MintTokenBalanceNote/MintTokenBalanceNote'

import messages from './messages'


type UnstakeContentProps = {
  className?: string
}

const UnstakeContent: React.FC<UnstakeContentProps> = (props) => {
  const { className } = props

  const { sdk } = useConfig()
  const { unstake } = swapCtx.useData()
  const items = useOptions()

  const { value, error } = forms.useFieldValue(unstake.field)

  const { extraActionField, isBurnSelected, isExtraActionDisabled, isExtraActionAvailable } = unstake

  const burnRequiredTooltip = {
    ...messages.burnRequiredTooltip,
    values: { mintToken: sdk.config.tokens.mintToken },
  }

  const switchNode = isExtraActionAvailable && (
    <SwitchField
      className="mb-16"
      field={extraActionField}
      message={{
        ...commonMessages.buttonTitle.burnMintToken,
        values: { mintToken: sdk.config.tokens.mintToken },
      }}
      tooltip={isExtraActionDisabled ? burnRequiredTooltip : undefined}
      disabled={isExtraActionDisabled}
      textColor="dark"
      dataTestId="unstake-burn-switch"
    />
  )

  const noteNode = isExtraActionAvailable && !isBurnSelected && (
    <MintTokenBalanceNote className="mb-16" />
  )

  if (!value || error) {
    return (
      <div className={className}>
        {switchNode}
        {noteNode}
        <SubmitButton isDisabled />
      </div>
    )
  }

  return (
    <div className={className}>
      {switchNode}
      {noteNode}
      <SubmitButton />
      <Table
        className="mt-8"
        options={items}
      />
    </div>
  )
}


export default React.memo(UnstakeContent)
