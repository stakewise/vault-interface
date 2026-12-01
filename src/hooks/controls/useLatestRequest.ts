import { useMemo, useRef } from 'react'


const useLatestRequest = () => {
  const requestIdRef = useRef(0)

  return useMemo(() => ({
    start: () => {
      const requestId = ++requestIdRef.current

      return () => requestId === requestIdRef.current
    },
    cancel: () => {
      ++requestIdRef.current
    },
  }), [])
}


export default useLatestRequest
