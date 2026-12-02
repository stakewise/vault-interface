import getDictionary from './getDictionary'


type Input = {
  url: string
  locale: Intl.LanguagesKeys
}

const loadings: Partial<Record<string, Promise<void>>> = {}

const injectScript = ({ url, locale }: Input) => new Promise<void>((resolve, reject) => {
  const script = document.createElement('script')

  script.src = url

  script.onload = () => {
    if (getDictionary(locale)) {
      resolve()
    }
    else {
      reject(new Error(`Intl error: dictionary script ${url} has no ${locale} translations`))
    }
  }

  script.onerror = () => {
    script.remove()
    reject(new Error(`Intl error: failed to load dictionary ${url}`))
  }

  document.head.appendChild(script)
})

const loadDictionary = (values: Input) => {
  const { url, locale } = values

  if (getDictionary(locale)) {
    return Promise.resolve()
  }

  if (!loadings[url]) {
    loadings[url] = injectScript(values).catch((error) => {
      delete loadings[url]

      throw error
    })
  }

  return loadings[url]
}


export default loadDictionary
