import { insertMockE2E } from '../../methods'


type Position = ReturnType<SDK['vault']['helpers']['calculateAllocatorPosition']>

type PositionMock = {
  current: Position
  next: Position
}

type Input = {
  sdk: SDK
  isStaker?: boolean
  stakedAssetsDelta?: bigint
  mintedSharesDelta?: bigint
  boostedSharesDelta?: bigint
  data: Store['vault']['user']['balances']['positionData']
}

const calculatePosition = (values: Input): Position | null => {
  const { sdk, isStaker, ...params } = values
  const { data, stakedAssetsDelta, mintedSharesDelta, boostedSharesDelta } = params

  const mockE2E = insertMockE2E<PositionMock>('fixtures/vault/setPosition')

  if (mockE2E) {
    const hasDeltas = Boolean(stakedAssetsDelta || mintedSharesDelta || boostedSharesDelta)

    return hasDeltas ? mockE2E.next : mockE2E.current
  }

  if (!data.vault) {
    return null
  }

  if (isStaker) {
    return sdk.vault.helpers.calculateStakerPosition(params)
  }

  return sdk.vault.helpers.calculateAllocatorPosition(params)
}


export default calculatePosition
