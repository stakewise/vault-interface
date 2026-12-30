import { Network } from 'sdk'
import { ZeroAddress } from 'ethers'


const addresses = {
  [Network.Mainnet]: {
    cow: {
      vaultRelayer: '0xc92e8bdf79f0507f65a392b0ab4667716bfe0110',
      nativeToken: '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE',
    },
  },
  [Network.Hoodi]: {
    cow: {
      vaultRelayer: ZeroAddress,
      nativeToken: ZeroAddress,
    },
  },
  [Network.Gnosis]: {
    cow: {
      vaultRelayer: '0xc92e8bdf79f0507f65a392b0ab4667716bfe0110',
      nativeToken: '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE',
    },
  },
}


export default addresses
