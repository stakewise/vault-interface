import { fetch } from '../methods'


type Input = {
  url: string | readonly string[]
  vaultAddress: string
}

type Output = {
  availableSupply: bigint
  borrowLtv: bigint
  ltvPercent: bigint
  leverageMaxMintLtvPercent: bigint
} | null

export type BoostSupplyCapsQueryPayload = {
  aave: {
    osTokenSupplyCap: string
    osTokenTotalSupplied: string
    leverageMaxBorrowLtvPercent: string
  }
  vaults: Array<{
    osTokenConfig: {
      ltvPercent: string
      leverageMaxMintLtvPercent: string
    }
  }>
}

const fetchBoostSupplyCaps = async (values: Input): Promise<Output> => {
  const { url, vaultAddress } = values

  return fetch<BoostSupplyCapsQueryPayload>(url, {
    method: 'POST',
    body: JSON.stringify({
      query: `
        query BoostSupplyCaps(
          $vaultAddress: String!
        ) {
          aave(id: 1) {
            osTokenSupplyCap
            osTokenTotalSupplied
            leverageMaxBorrowLtvPercent
          }
          vaults(
            where: {
              addressString: $vaultAddress
            }
          ) {
            osTokenConfig {
              ltvPercent
              leverageMaxMintLtvPercent
            }
          }
        }
      `,
      variables: {
        vaultAddress: vaultAddress.toLowerCase(),
      },
    }),
  })
    .then((data) => {
      const osTokenConfig = data?.vaults?.[0]?.osTokenConfig

      if (data?.aave && osTokenConfig) {
        const { osTokenSupplyCap, osTokenTotalSupplied, leverageMaxBorrowLtvPercent } = data.aave

        return {
          availableSupply: BigInt(osTokenSupplyCap) - BigInt(osTokenTotalSupplied),
          borrowLtv: BigInt(leverageMaxBorrowLtvPercent),
          ltvPercent: BigInt(osTokenConfig.ltvPercent),
          leverageMaxMintLtvPercent: BigInt(osTokenConfig.leverageMaxMintLtvPercent),
        }
      }

      return null
    })
}


export default fetchBoostSupplyCaps
