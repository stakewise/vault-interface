import { Network } from 'sdk'

import checkIsE2E from './checkIsE2E'


const getRpcForE2E = (network?: Network) => {
  if (typeof window === 'undefined') {
    return null
  }

  const isE2E = checkIsE2E()

  if (isE2E) {
    if (network === Network.Gnosis) {
      return 'https://gnosis-rpc.publicnode.com'
    }

    if (network === Network.Mainnet) {
      return 'http://localhost:8545'
    }
  }

  return null
}


export default getRpcForE2E
