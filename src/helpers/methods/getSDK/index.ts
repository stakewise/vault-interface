import { Network, StakeWiseSDK } from 'sdk'

import getUrls from './getUrls'
import checkIsE2E from '../checkIsE2E'


type Input = {
  chainId: Network
  library?: any
}

const sdkList = {} as Record<Network, StakeWiseSDK>

const getSDK = ({ chainId, library }: Input) => {
  if (!sdkList[chainId] || library) {
    const endpoints: StakeWise.Options['endpoints'] = getUrls({ chainId })

    const sdk = new StakeWiseSDK({
      endpoints,
      provider: library,
      network: chainId,
    })

    if (!library) {
      sdkList[chainId] = sdk
    }

    if (checkIsE2E() && typeof window !== 'undefined') {
      window.e2e = {
        ...window.e2e,
        sdk,
      }
    }

    return sdk
  }

  return sdkList[chainId]
}


export default getSDK
