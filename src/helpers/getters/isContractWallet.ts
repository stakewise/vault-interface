import type { Provider } from 'ethers'


type Input = {
  address: string
  provider: Provider
}

const eip7702Prefix = '0xef0100'

const isContractWallet = async ({ address, provider }: Input) => {
  const code = await provider.getCode(address)
  const isEip7702Delegated = code.toLowerCase().startsWith(eip7702Prefix)

  return code !== '0x' && !isEip7702Delegated
}


export default isContractWallet
