import { NextRequest } from 'next/server'
import allLanguages from 'scripts/languages'
import * as constants from 'helpers/constants'


const defaultLanguage = allLanguages[0]

const _getServerLanguage = (request: NextRequest) => {
  try {
    const queryLanguage = request.nextUrl.searchParams.get(constants.queryNames.language) || ''

    if (allLanguages.includes(queryLanguage?.toLowerCase() as Intl.LanguagesKeys)) {
      return queryLanguage.toLowerCase()
    }

    const savedLanguage = request.cookies.get(constants.cookieNames.language)?.value || ''

    if (allLanguages.includes(savedLanguage as Intl.LanguagesKeys)) {
      return savedLanguage
    }
    else if (savedLanguage) {
      return defaultLanguage
    }

    const acceptLanguageHeader = request.headers.get('accept-language') || ''
    const languages = acceptLanguageHeader.split(',')

    const languagePreferences = languages.map((item) => {
      const [ tag, ...params ] = item.split(';')
      const quality = params.find((param) => param.trim().startsWith('q='))

      return {
        priority: quality ? parseFloat(quality.trim().slice(2)) || 0 : 1.0,
        language: tag.trim().toLowerCase().replace(/-.*$/, ''),
      }
    })

    languagePreferences.sort((a, b) => b.priority - a.priority)

    const clientLanguage = languagePreferences.find(({ language }) => allLanguages.includes(language as Intl.LanguagesKeys))

    return clientLanguage?.language || defaultLanguage
  }
  catch (error) {
    console.error(error)

    return defaultLanguage
  }
}

const languageMiddleware = (request: NextRequest) => {
  const language = _getServerLanguage(request)

  return {
    value: language,
    name: constants.cookieNames.language,
  }
}


export default languageMiddleware
