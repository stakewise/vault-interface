import { useEffect } from 'react'
import { useConfig } from 'config'
import notifications from 'modules/notifications'

import messages from './messages'


const useSubgraphStatus = () => {
  const { sdk } = useConfig()

  useEffect(() => {
    const request = sdk.utils.getSubgraphStatus()

    request
      .then((status) => {
        const { isOutdated, hasIndexingErrors } = status

        if (isOutdated || hasIndexingErrors) {
          notifications.open({
            type: 'warning',
            text: messages.warning,
          })
        }
      })
      .catch((error) => {
        console.error('Subgraph status check failed', error)
      })

    return () => request.abort()
  }, [ sdk ])
}


export default useSubgraphStatus
