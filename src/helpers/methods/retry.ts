type Input<T> = {
  error?: unknown
  attempts: number
  action: () => Promise<T>
  delay: (attempt: number) => number
  isDone?: (result: T) => boolean
  isCancelled?: () => boolean
}

const retry = async <T>(values: Input<T>): Promise<T> => {
  const { attempts, action, delay, isDone, isCancelled, error = new Error('Retry attempts are over') } = values

  let lastError: unknown = error

  for (let attempt = 0; attempt < attempts && !isCancelled?.(); attempt++) {
    try {
      const result = await action()

      if (!isDone || isDone(result)) {
        return result
      }

      lastError = error
    }
    catch (actionError) {
      lastError = actionError
    }

    if (attempt < attempts - 1) {
      await new Promise((resolve) => setTimeout(resolve, delay(attempt)))
    }
  }

  return Promise.reject(lastError)
}


export default retry
