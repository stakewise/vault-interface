import { Contract, JsonRpcProvider, parseEther, toBeHex } from 'ethers'

import { chains, tokens } from './chains'
import type { SupportedNetwork } from './chains'
import { impersonate } from './helpers'
import type { Token } from './setBalance'
import type { State } from './init'


type Input = {
  token: Token
  amount: string
  chainId?: SupportedNetwork
}

export type TransferOut = (input: Input) => Promise<void>

const transferAbi = [
  {
    inputs: [
      { internalType: 'address', name: 'recipient', type: 'address' },
      { internalType: 'uint256', name: 'amount', type: 'uint256' },
    ],
    name: 'transfer',
    outputs: [ { internalType: 'bool', name: '', type: 'bool' } ],
    stateMutability: 'nonpayable',
    type: 'function',
  },
]

const tokenAddresses: Partial<Record<Token, string>> = {
  osETH: tokens.mainnet.mintToken,
}

type Wrapper = (deps: { state: State }) => TransferOut

const walletEthHex = toBeHex(parseEther('100'))

export const createTransferOut: Wrapper = ({ state }) => (
  async ({ token, amount, chainId }) => {
    if (!state.address) {
      throw new Error('Wallet not initialized - call wallet.init() first')
    }

    const tokenAddress = tokenAddresses[token]

    if (!tokenAddress) {
      throw new Error(`transferOut: missing address mapping for token ${token}`)
    }

    const targetChainId = chainId || state.chainId
    const chainEntry = chains[targetChainId]
    const holder = chainEntry.holders[tokenAddress]

    if (!holder) {
      throw new Error(
        `No known holder for token ${tokenAddress} on chain ${targetChainId}. Add it to chains.ts holders map.`
      )
    }

    const rpc = new JsonRpcProvider(chainEntry.rpcUrl)

    try {
      await impersonate({ rpc, rpcUrl: chainEntry.rpcUrl, address: state.address })
      await rpc.send('anvil_setBalance', [ state.address, walletEthHex ])

      const signer = await rpc.getSigner(state.address)
      const contract = new Contract(tokenAddress, transferAbi, signer)

      try {
        const tx = await contract.transfer(holder, parseEther(amount))

        await rpc.waitForTransaction(tx.hash, 1, 30_000)
      }
      catch (error) {
        const message = error instanceof Error ? error.message : String(error)

        throw new Error(
          `transferOut: transfer failed (token=${tokenAddress}, sender=${state.address}, holder=${holder}, ` +
            `chainId=${targetChainId}): ${message}`,
          { cause: error }
        )
      }
    }
    finally {
      rpc.destroy()
    }
  }
)
