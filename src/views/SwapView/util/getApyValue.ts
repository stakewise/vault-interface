import { methods } from 'helpers'

import type { TableProps } from 'views/SwapView/common'


type Option = TableProps['options'][number]

type Input = {
  currentApy: number
  nextApy: number
}

const getApyValue = (values: Input): Pick<Option, 'value' | 'values'> => {
  const { currentApy, nextApy } = values

  const prev = methods.formatApy(currentApy)
  const next = methods.formatApy(nextApy)

  if (prev === next) {
    return { value: next }
  }

  return {
    values: {
      prev,
      next,
    },
  }
}


export default getApyValue
