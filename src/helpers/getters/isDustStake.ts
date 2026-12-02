import * as constants from 'helpers/constants'


type Input = {
  stakedAssets: bigint
  boostedShares: bigint
}

const isDustStake = (values: Input): boolean => {
  const { stakedAssets, boostedShares } = values

  return !boostedShares && stakedAssets < constants.blockchain.minimalAmount
}


export default isDustStake
