import { getMessageId, extractMessages, replaceMessages, registerMessageIds } from './extractMessages'


const relativePath = 'src/test.ts'

const transform = (source: string) => replaceMessages(source, extractMessages(source, relativePath))

describe('scripts/i18n/extractMessages', () => {

  describe('transformed shapes', () => {

    it('keeps only id and en of a message', () => {
      const source = 'export default {\n  save: {\n    en: \'Save\',\n    ru: \'Сохранить\',\n  },\n}\n'
      const id = getMessageId(relativePath, 'default.save')

      expect(transform(source)).toEqual(`export default {\n  save: {id:"${id}",en:"Save"}\n\n\n,\n}\n`)
    })

    it('keeps the number of lines', () => {
      const source = 'export default {\n  a: {\n    en: `\n      Multi\n      line\n    `,\n    zh: \'多\',\n  },\n}\n'

      expect(transform(source).split('\n')).toHaveLength(source.split('\n').length)
    })

    it('collects all languages, escapes and template literals without expressions', () => {
      const source = 'export default { a: { en: \'It\\\'s\', fr: `C\'est`, de: "Es ist", es: \'Es\', pt: \'É\', zh: \'是\', ru: \'Это\' } }'
      const [ message ] = extractMessages(source, relativePath)

      expect(message.translations).toEqual({ en: 'It\'s', fr: 'C\'est', de: 'Es ist', es: 'Es', pt: 'É', zh: '是', ru: 'Это' })
    })

    it('builds key paths of nested objects, arrays, variables and `as const`', () => {
      const source = [
        'const local = { title: { en: \'Title\', ru: \'Заголовок\' } }',
        'export const list = [ { en: \'First\' }, { en: \'Second\' } ]',
        'export default { status: { \'in-progress\': { en: \'In progress\' } }, deep: ({ en: \'Deep\' }) as const }',
      ].join('\n')

      const keyPaths = extractMessages(source, relativePath).map(({ keyPath }) => keyPath)

      expect(keyPaths).toEqual([ 'local.title', 'list.0', 'list.1', 'default.status.in-progress', 'default.deep' ])
    })

    it('accepts a message with English only', () => {
      expect(transform('export default { a: { en: \'A\' } }')).toEqual(
        `export default { a: {id:"${getMessageId(relativePath, 'default.a')}",en:"A"} }`
      )
    })

  })

  describe('stable ids', () => {

    it('does not depend on the text', () => {
      const [ before ] = extractMessages('export default { a: { en: \'A\', ru: \'А\' } }', relativePath)
      const [ after ] = extractMessages('export default { a: { en: \'B\', ru: \'Б\' } }', relativePath)

      expect(before.id).toEqual(after.id)
      expect(before.id).toMatch(/^[0-9a-f]{8}$/)
    })

    it('depends on the file and the key path', () => {
      const source = 'export default { a: { en: \'A\' }, b: { en: \'A\' } }'
      const [ a, b ] = extractMessages(source, relativePath)
      const [ otherFile ] = extractMessages(source, 'src/other.ts')

      expect(a.id).not.toEqual(b.id)
      expect(a.id).not.toEqual(otherFile.id)
    })

  })

  describe('collisions', () => {

    it('throws on the same id from different messages', () => {
      const source = 'export default { key116615: { en: \'A\' }, key134962: { en: \'B\' } }'
      const messages = extractMessages(source, relativePath)

      expect(messages[0].id).toEqual(messages[1].id)
      expect(() => registerMessageIds(new Map(), messages, relativePath)).toThrow('message id collision')
    })

    it('throws on the same key path in one file', () => {
      const source = 'export default { \'a.b\': { en: \'A\' }, a: { b: { en: \'B\' } } }'
      const messages = extractMessages(source, relativePath)

      expect(() => registerMessageIds(new Map(), messages, relativePath)).toThrow('message id collision')
    })

  })

  describe('skipped objects', () => {

    const skippedSources = {
      'a value with an expression': 'export default { a: { en: \'A\' + b, ru: \'А\' } }',
      'a template with ${}': 'export default { a: { en: `A ${b}`, ru: \'А\' } }',
      'a missed en': 'export default { a: { ru: \'А\', fr: \'A\' } }',
      'a foreign key': 'export default { a: { en: \'A\', values: \'b\' } }',
      'a spread': 'export default { a: { ...b, en: \'A\' } }',
      'a computed key path': 'export default { [key]: { en: \'A\' } }',
      'a function argument': 'export default getMessage({ en: \'A\' })',
      'a variable inside a function': 'const get = () => { const a = { en: \'A\' }; return a }',
    }

    Object.entries(skippedSources).forEach(([ name, source ]) => {
      it(`leaves ${name} untouched`, () => {
        expect(extractMessages(source, relativePath)).toEqual([])
        expect(transform(source)).toEqual(source)
      })
    })

  })

})
