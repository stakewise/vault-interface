import { isError } from 'ethers'
import type { Provider, TransactionReceipt } from 'ethers'


type Input = {
  hash: string
  provider: Provider
}

const retryInterval = 2000

const waitForReceipt = async ({ hash, provider }: Input): Promise<TransactionReceipt | null> => {
  let startBlock = 0

  while (true) {
    try {
      startBlock = startBlock || await provider.getBlockNumber()

      const transaction = await provider.getTransaction(hash)

      if (transaction) {
        return await transaction.replaceableTransaction(startBlock).wait()
      }

      const receipt = await provider.getTransactionReceipt(hash)

      if (receipt) {
        return receipt
      }
    }
    catch (error) {
      if (isError(error, 'CALL_EXCEPTION')) {
        return error.receipt || null
      }

      if (isError(error, 'TRANSACTION_REPLACED')) {
        if (error.reason === 'repriced') {
          return error.receipt
        }

        throw Object.assign(new Error(`Transaction replaced: ${hash}`), { isCancel: true })
      }

      console.error(error)
    }

    await new Promise((resolve) => setTimeout(resolve, retryInterval))
  }
}


export default waitForReceipt
