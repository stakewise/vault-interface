import { constants } from 'helpers'


type Input = {
  borrowLtv: bigint
  ltvPercent: bigint
  leverageMaxMintLtvPercent: bigint
}

const getLeverageTotalLtv = (values: Input) => {
  const { borrowLtv, ltvPercent, leverageMaxMintLtvPercent } = values

  const vaultLtv = ltvPercent < leverageMaxMintLtvPercent ? ltvPercent : leverageMaxMintLtvPercent

  return vaultLtv * borrowLtv / constants.blockchain.amount1
}


export default getLeverageTotalLtv
