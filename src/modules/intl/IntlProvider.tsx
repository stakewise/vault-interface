import React, { useMemo } from 'react'

import IntlContext from './IntlContext'
import createIntl from './createIntl'
import useLocale from './useLocale'
import type { Input as UseLocaleInput } from './useLocale'


type IntlProviderProps = UseLocaleInput & {
  children: React.ReactNode
}

const IntlProvider: React.FC<IntlProviderProps> = (props) => {
  const { children, ...rest } = props

  const { locale, dictionaryLocale, setLocale } = useLocale(rest)

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const intl = useMemo(() => createIntl({ locale, setLocale }), [ locale, dictionaryLocale, setLocale ])

  return (
    <IntlContext.Provider value={intl}>
      {children}
    </IntlContext.Provider>
  )
}


export default IntlProvider
