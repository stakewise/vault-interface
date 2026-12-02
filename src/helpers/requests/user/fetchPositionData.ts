type Input = {
  sdk: SDK
  userAddress: string
  vaultAddress: string
}

type Output = Store['vault']['user']['balances']['positionData']

const fetchPositionData = async (values: Input): Promise<Output> => {
  const { sdk, userAddress, vaultAddress } = values

  const data = await sdk.vault.getPositionData({ userAddress, vaultAddress })

  return data
}


export default fetchPositionData
