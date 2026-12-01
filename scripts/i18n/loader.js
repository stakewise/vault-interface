const { getRelativePath } = require('./roots')
const { extractMessages, replaceMessages } = require('./extractMessages')


function i18nSplitLoader(source) {
  const relativePath = getRelativePath(this.resourcePath)
  const messages = extractMessages(source, relativePath)

  return replaceMessages(source, messages)
}


module.exports = i18nSplitLoader
