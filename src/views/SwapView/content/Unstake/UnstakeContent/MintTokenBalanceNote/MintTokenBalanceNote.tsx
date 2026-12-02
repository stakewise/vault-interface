import React from 'react'
import cx from 'classnames'
import { useConfig } from 'config'
import { methods } from 'helpers'
import { useStore } from 'hooks'

import { Text, Icon, Tooltip } from 'components'
import { swapCtx } from 'views/SwapView/util'

import messages from './messages'


type MintTokenBalanceNoteProps = {
  className?: string
}

const storeSelector = (store: Store) => ({
  stakedAssets: store.vault.user.balances.stakedAssets,
})

const MintTokenBalanceNote: React.FC<MintTokenBalanceNoteProps> = (props) => {
  const { className } = props

  const { sdk } = useConfig()
  const { burn } = swapCtx.useData()
  const { stakedAssets } = useStore(storeSelector)

  if (!burn.fullUnstakeBurnAmount) {
    return null
  }

  const text = {
    ...messages.text,
    values: {
      staked: methods.formatTokenValue(stakedAssets),
      depositToken: sdk.config.tokens.depositToken,
    },
  }

  const link = {
    ...messages.link,
    values: {
      mintToken: sdk.config.tokens.mintToken,
      minted: methods.formatTokenValue(burn.fullUnstakeBurnAmount),
    },
  }

  const tooltip = {
    ...messages.tooltip,
    values: {
      mintToken: sdk.config.tokens.mintToken,
      depositToken: sdk.config.tokens.depositToken,
    },
  }

  return (
    <div className={cx(className, 'flex justify-start items-center')}>
      <Tooltip content={tooltip}>
        <Icon
          name="icon/info"
          color="secondary"
          size={16}
        />
      </Tooltip>
      <Text
        className="ml-8"
        message={text}
        color="secondary"
        size="sm"
      />
      &nbsp;
      <Text
        message={link}
        color="secondary"
        size="sm"
      />
    </div>
  )
}


export default React.memo(MintTokenBalanceNote)
