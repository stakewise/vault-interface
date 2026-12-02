import { configs, Network } from 'sdk'


const defaultType = 'prod'

const apiUrls = {
  [Network.Gnosis]: {
    backend: configs[Network.Gnosis].api.backend,
    web3: [
      process.env.NEXT_PUBLIC_GNOSIS_NETWORK_URL || 'https://rpc.gnosis.gateway.fm',
      process.env.NEXT_PUBLIC_GNOSIS_FALLBACK_URL || 'https://rpc.gnosischain.com',
    ],
    subgraph: IS_PROD
      ? (process.env.NEXT_PUBLIC_GNOSIS_SUBGRAPH_URL as string || configs[Network.Gnosis].api.subgraph)
      : `https://graphs.stakewise.io/gnosis/subgraphs/name/stakewise/${defaultType}`,
  },
  [Network.Mainnet]: {
    backend: configs[Network.Mainnet].api.backend,
    web3: [
      process.env.NEXT_PUBLIC_MAINNET_NETWORK_URL || '',
      process.env.NEXT_PUBLIC_MAINNET_FALLBACK_URL || '',
    ],
    subgraph: IS_PROD
      ? configs[Network.Mainnet].api.subgraph
      : [
        `https://graphs.stakewise.io/mainnet-a/subgraphs/name/stakewise/${defaultType}`,
        `https://graphs.stakewise.io/mainnet-b/subgraphs/name/stakewise/${defaultType}`,
      ],
  },
  [Network.Hoodi]: {
    backend: configs[Network.Hoodi].api.backend,
    web3: [
      process.env.NEXT_PUBLIC_HOODI_NETWORK_URL || 'https://eth-hoodi.stakewise.io',
      process.env.NEXT_PUBLIC_HOODI_FALLBACK_URL || '',
    ].filter(Boolean),
    subgraph: IS_PROD
      ? configs[Network.Hoodi].api.subgraph
      : `https://graphs.stakewise.io/hoodi/subgraphs/name/stakewise/${defaultType}`,
  },
} as const


export default apiUrls
