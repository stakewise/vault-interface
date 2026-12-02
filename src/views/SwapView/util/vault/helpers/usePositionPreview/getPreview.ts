import { getters, requests, constants } from 'helpers'

import type { Deltas, ActionType } from './getPositionChanges'


type Balances = Store['vault']['user']['balances']

type Input = {
  sdk: SDK
  deltas: Deltas
  type: ActionType
  userAPY: number
  isV2Version: boolean
  stakedAssets: bigint
  boostedShares: bigint
  positionData: Balances['positionData']
}

const getPreview = (values: Input) => {
  const {
    sdk,
    type,
    deltas,
    userAPY,
    isV2Version,
    stakedAssets,
    positionData,
    boostedShares,
  } = values

  const { stakedAssetsDelta, mintedSharesDelta, boostedSharesDelta } = deltas

  const hasChanges = Boolean(stakedAssetsDelta || mintedSharesDelta || boostedSharesDelta)
  const nextPosition = hasChanges
    ? requests.user.calculatePosition({ sdk, data: positionData, stakedAssetsDelta, mintedSharesDelta, boostedSharesDelta })
    : null

  const prevAssets = stakedAssets
  const rawNextAssets = stakedAssetsDelta ? stakedAssets + stakedAssetsDelta : null
  const nextAssets = rawNextAssets !== null && rawNextAssets < constants.blockchain.minimalAmount ? 0n : rawNextAssets
  const isAssetsChanged = nextAssets !== null && nextAssets !== prevAssets

  const isDustStake = getters.isDustStake({ boostedShares, stakedAssets: prevAssets })
  const baseApy = isDustStake ? 0 : userAPY

  const isQueuedUnstake = !isV2Version && (type === 'unstake' || type === 'unstakeAssets')
  const hasQueuedUnstakeChanges = isQueuedUnstake && Boolean(mintedSharesDelta || boostedSharesDelta)

  const queuedUnstakePosition = hasQueuedUnstakeChanges
    ? requests.user.calculatePosition({ sdk, mintedSharesDelta, boostedSharesDelta, data: positionData })
    : null

  const apyPosition = isQueuedUnstake ? queuedUnstakePosition : nextPosition

  const isApyChanged = type !== 'unboost' && apyPosition !== null
  const changedApy = isApyChanged ? apyPosition.apy : baseApy

  const isNextDustStake = apyPosition !== null && getters.isDustStake({
    stakedAssets: apyPosition.totalAssets,
    boostedShares: boostedShares + boostedSharesDelta,
  })

  return {
    prevAssets,
    newAPY: isNextDustStake ? 0 : changedApy,
    nextAssets: isAssetsChanged ? nextAssets : null,
  }
}


export default getPreview
