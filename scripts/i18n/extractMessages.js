const crypto = require('crypto')
const ts = require('typescript')


const languages = [ 'en', 'ru', 'fr', 'de', 'es', 'pt', 'zh' ]

const transparentKinds = [
  ts.SyntaxKind.AsExpression,
  ts.SyntaxKind.SatisfiesExpression,
  ts.SyntaxKind.ParenthesizedExpression,
]

const getMessageId = (relativePath, keyPath) => crypto
  .createHash('sha1')
  .update(`${relativePath}#${keyPath}`)
  .digest('hex')
  .slice(0, 8)

const getPropertyName = (name) => {
  const isStaticName = (
    ts.isIdentifier(name)
    || ts.isStringLiteral(name)
    || ts.isNumericLiteral(name)
  )

  return isStaticName ? name.text : null
}

const getStringValue = (node) => {
  const isStaticString = ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)

  return isStaticString ? node.text : null
}

const getTranslations = (node) => {
  const translations = {}

  for (const property of node.properties) {
    if (!ts.isPropertyAssignment(property)) {
      return null
    }

    const key = getPropertyName(property.name)
    const value = getStringValue(property.initializer)
    const isMessageProperty = languages.includes(key) && value !== null && !(key in translations)

    if (!isMessageProperty) {
      return null
    }

    translations[key] = value
  }

  return typeof translations.en === 'string' ? translations : null
}

const getKeyPath = (node) => {
  const segments = []
  let current = node

  while (current.parent) {
    const { parent } = current

    if (transparentKinds.includes(parent.kind)) {
      current = parent

      continue
    }

    if (ts.isPropertyAssignment(parent) && parent.initializer === current) {
      const name = getPropertyName(parent.name)

      if (name === null) {
        return null
      }

      segments.unshift(name)
      current = parent.parent

      continue
    }

    if (ts.isArrayLiteralExpression(parent)) {
      segments.unshift(String(parent.elements.indexOf(current)))
      current = parent

      continue
    }

    if (ts.isExportAssignment(parent)) {
      return [ 'default', ...segments ].join('.')
    }

    const isTopLevelVariable = Boolean(
      ts.isVariableDeclaration(parent)
      && ts.isIdentifier(parent.name)
      && parent.initializer === current
      && ts.isSourceFile(parent.parent.parent.parent)
    )

    if (isTopLevelVariable) {
      return [ parent.name.text, ...segments ].join('.')
    }

    return null
  }

  return null
}

const extractMessages = (source, relativePath) => {
  const sourceFile = ts.createSourceFile(relativePath, source, ts.ScriptTarget.Latest, true)

  const messages = []

  const visit = (node) => {
    const translations = ts.isObjectLiteralExpression(node) ? getTranslations(node) : null

    if (!translations) {
      ts.forEachChild(node, visit)

      return
    }

    const keyPath = getKeyPath(node)

    if (!keyPath) {
      return
    }

    messages.push({
      id: getMessageId(relativePath, keyPath),
      keyPath,
      start: node.getStart(sourceFile),
      end: node.end,
      translations,
    })
  }

  visit(sourceFile)

  return messages
}

const registerMessageIds = (registry, messages, relativePath) => {
  messages.forEach(({ id, keyPath }) => {
    const owner = `${relativePath}#${keyPath}`

    if (registry.has(id)) {
      throw new Error(`i18n: message id collision "${id}" for ${registry.get(id)} and ${owner}`)
    }

    registry.set(id, owner)
  })
}

const replaceMessages = (source, messages) => messages.reduceRight((result, message) => {
  const { id, start, end, translations } = message

  const lineBreaksCount = source.slice(start, end).split('\n').length - 1
  const sourceMapLinesKeeper = '\n'.repeat(lineBreaksCount)
  const replacement = `{id:${JSON.stringify(id)},en:${JSON.stringify(translations.en)}}${sourceMapLinesKeeper}`

  return `${result.slice(0, start)}${replacement}${result.slice(end)}`
}, source)


module.exports = {
  languages,
  getMessageId,
  extractMessages,
  replaceMessages,
  registerMessageIds,
}
