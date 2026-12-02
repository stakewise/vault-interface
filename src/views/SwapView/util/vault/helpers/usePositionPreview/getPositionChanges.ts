import { modifiers } from 'helpers'


export type ActionType = (
  'stake'
  | 'mint'
  | 'burn'
  | 'boost'
  | 'unstake'
  | 'unboost'
  | 'unstakeAssets'
)

type Params = {
  signSDK: SDK
  address: string
  type: ActionType
  vaultAddress: string
  value: bigint | string
  boostedShares?: bigint
  modifier?: (value: bigint) => bigint
}

export type Deltas = {
  stakedAssetsDelta: bigint
  mintedSharesDelta: bigint
  boostedSharesDelta: bigint
}

const getPositionChanges = async (params: Params): Promise<Deltas> => {
  const {
    type,
    address,
    signSDK,
    vaultAddress,
    boostedShares = 0n,
    modifier,
  } = params

  let stakedAssetsDelta = 0n
  let mintedSharesDelta = 0n
  let boostedSharesDelta = 0n

  if (type === 'unboost') {
    const percent = typeof params.value === 'string' ? params.value : '0'
    const [ exitShares ] = modifiers.splitPercent(boostedShares, percent)

    boostedSharesDelta = -exitShares

    return { stakedAssetsDelta, mintedSharesDelta, boostedSharesDelta }
  }

  let value = typeof params.value === 'bigint' ? params.value : 0n

  if (typeof modifier === 'function') {
    value = modifier(value)
  }

  if (!value) {
    return { stakedAssetsDelta, mintedSharesDelta, boostedSharesDelta }
  }

  if (type === 'stake') {
    stakedAssetsDelta = value
  }

  if (type === 'unstake') {
    stakedAssetsDelta = -value
  }

  if (type === 'mint') {
    mintedSharesDelta = value
  }

  if (type === 'burn') {
    mintedSharesDelta = -value
  }

  if (type === 'boost') {
    boostedSharesDelta = value
  }

  if (type === 'unstakeAssets') {
    const burnShares = await signSDK.osToken.getBurnAmountForUnstake({
      userAddress: address,
      vaultAddress,
      assets: value,
    })

    stakedAssetsDelta = -value
    mintedSharesDelta = -burnShares
  }

  return {
    stakedAssetsDelta,
    mintedSharesDelta,
    boostedSharesDelta,
  }
}


export default getPositionChanges
