'use client'
import { useCallback, useEffect, useRef } from 'react'

import * as constants from 'helpers/constants'
import cookie from 'helpers/cookie'
import useObjectState from 'hooks/controls/useObjectState'

import getDictionary from './getDictionary'
import loadDictionary from './loadDictionary'


const isIpfs = process.env.NEXT_PUBLIC_IPFS === 'true'

const getInitialLocale = (locale?: Intl.LanguagesKeys): Intl.LanguagesKeys => {
  if (isIpfs) {
    const saved = cookie.get(constants.cookieNames.language) as Intl.LanguagesKeys

    if (saved) {
      return saved
    }
  }

  return locale || 'en'
}

export type Input = {
  locale?: Intl.LanguagesKeys
  locales: Intl.LanguagesKeys[]
  dictionaryUrls?: Intl.DictionaryUrls
  onSetLocale?: (locale: Intl.LanguagesKeys) => void
  onDictionaryError?: (error: Error) => void
}

type State = {
  locale: Intl.LanguagesKeys
  dictionaryLocale?: Intl.LanguagesKeys
}

type Output = State & {
  setLocale: (locale: Intl.LanguagesKeys) => Promise<void>
}

const useLocale = (values: Input): Output => {
  const {
    locale: initialLocale,
    locales = [],
    dictionaryUrls,
    onSetLocale,
    onDictionaryError,
  } = values

  // The module can take control of any kind of router, or we can save locale in state (if control via a router is not suitable for us)
  const [ { locale, dictionaryLocale }, setState ] = useObjectState<State>({
    locale: getInitialLocale(initialLocale),
  })

  const requestedLocaleRef = useRef(locale)

  useEffect(() => {
    const url = dictionaryUrls?.[locale]

    if (url && !getDictionary(locale)) {
      loadDictionary({ url, locale })
        .then(() => setState({ dictionaryLocale: locale }))
        .catch((error) => {
          console.error(error)

          if (typeof onDictionaryError === 'function') {
            onDictionaryError(error)
          }
        })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const setLocale = useCallback(async (value: Intl.LanguagesKeys) => {
    const isValid = locales.includes(value)

    if (!isValid) {
      console.error(`${value} translation is not supported`)

      return
    }

    requestedLocaleRef.current = value

    const url = dictionaryUrls?.[value]

    if (url) {
      try {
        await loadDictionary({ url, locale: value })
      }
      catch (error) {
        const isLatestRequest = requestedLocaleRef.current === value

        if (isLatestRequest) {
          if (typeof onDictionaryError === 'function') {
            onDictionaryError(error as Error)
          }

          throw error
        }

        return
      }
    }

    const isOutdatedRequest = requestedLocaleRef.current !== value

    if (isOutdatedRequest) {
      return
    }

    setState({ locale: value })

    cookie.set(constants.cookieNames.language, value, {
      expires: 365 * 10,
    })

    if (typeof onSetLocale === 'function') {
      onSetLocale(value)
    }
  }, [ locales, dictionaryUrls, onSetLocale, onDictionaryError, setState ])

  return {
    locale,
    dictionaryLocale,
    setLocale,
  }
}


export default useLocale
