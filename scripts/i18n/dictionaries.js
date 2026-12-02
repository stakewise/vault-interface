const fs = require('fs')
const path = require('path')
const crypto = require('crypto')

const { repoRoot, getRelativePath, checkIsMessagesFile } = require('./roots')
const { languages, extractMessages, registerMessageIds } = require('./extractMessages')


let dictionaryFiles = null

const getDictionaries = () => {
  const registry = new Map()
  const foreignLanguages = languages.filter((language) => language !== 'en')
  const dictionaries = Object.fromEntries(foreignLanguages.map((language) => [ language, {} ]))

  fs.globSync('src/**/*.ts', { cwd: repoRoot })
    .map((file) => path.join(repoRoot, file))
    .filter(checkIsMessagesFile)
    .sort()
    .forEach((filePath) => {
      const relativePath = getRelativePath(filePath)
      const messages = extractMessages(fs.readFileSync(filePath, 'utf8'), relativePath)

      registerMessageIds(registry, messages, relativePath)

      messages.forEach(({ id, translations }) => {
        foreignLanguages.forEach((language) => {
          if (typeof translations[language] === 'string') {
            dictionaries[language][id] = translations[language]
          }
        })
      })
    })

  return dictionaries
}

const getDictionaryFiles = () => {
  if (!dictionaryFiles) {
    dictionaryFiles = Object.entries(getDictionaries()).map(([ language, dictionary ]) => {
      const content = `globalThis.__swIntl=globalThis.__swIntl||{};globalThis.__swIntl.${language}=${JSON.stringify(dictionary)}\n`
      const hash = crypto.createHash('sha1').update(content).digest('hex').slice(0, 8)

      return {
        language,
        content,
        fileName: `static/i18n/${language}.${hash}.js`,
      }
    })
  }

  return dictionaryFiles
}

const getDictionaryUrls = () => Object.fromEntries(
  getDictionaryFiles().map(({ language, fileName }) => [ language, `/_next/${fileName}` ])
)


module.exports = { getDictionaryFiles, getDictionaryUrls }
