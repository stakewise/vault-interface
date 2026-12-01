import { useCallback } from 'react'
import notifications from 'modules/notifications'
import { methods, commonMessages } from 'helpers'


const useTxErrorNotification = () => (
  useCallback((error: any) => {
    if (methods.checkIsRejected(error)) {
      notifications.open({
        text: commonMessages.notification.cancelled,
        type: 'info',
      })
    }
    else {
      console.error(error)

      notifications.open({
        text: commonMessages.notification.failed,
        type: 'error',
      })
    }
  }, [])
)


export default useTxErrorNotification
