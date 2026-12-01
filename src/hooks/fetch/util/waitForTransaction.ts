import { methods } from 'helpers'
import notifications from 'modules/notifications'

import commonMessages from 'helpers/messages'


export type OnSuccessOutput = {
  isDataDelayed?: boolean
}

type Input = {
  hash: string
  provider: StakeWise.Provider
  onSuccess?: (receiptHash: string) => Promise<OnSuccessOutput | void>
}

type GetSuccessTextInput = {
  isDataDelayed?: boolean
}

const getSuccessText = ({ isDataDelayed }: GetSuccessTextInput) => {
  if (isDataDelayed) {
    return commonMessages.notification.successDataDelayed
  }

  return commonMessages.notification.success
}

const waitForTransaction = async ({ hash, provider, onSuccess }: Input) => {
  const thread = `tx-${hash}`

  notifications.open({
    type: 'success',
    thread,
    text: commonMessages.notification.sent,
  })

  try {
    const receipt = await methods.waitForReceipt({ hash, provider })

    if (receipt?.status !== 1) {
      const isE2E = methods.checkIsE2E()

      if (!isE2E) {
        throw new Error(`Transaction reverted: ${hash}`)
      }
    }

    const confirmedHash = receipt?.hash || hash

    const result = typeof onSuccess === 'function'
      ? await onSuccess(confirmedHash)
      : undefined

    notifications.open({
      type: 'success',
      thread,
      text: getSuccessText({ isDataDelayed: result?.isDataDelayed }),
    })

    return confirmedHash
  }
  catch (error) {
    notifications.closeThread(thread)

    throw error
  }
}


export default waitForTransaction
