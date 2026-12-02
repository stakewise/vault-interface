type DictionariesHolder = {
  __swIntl?: Intl.Dictionaries
}

const getDictionary = (locale: string) => (globalThis as DictionariesHolder).__swIntl?.[locale as Intl.LanguagesKeys]


export default getDictionary
