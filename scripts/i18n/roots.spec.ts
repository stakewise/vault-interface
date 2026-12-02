import { repoRoot, checkIsMessagesFile } from './roots'


const checkIsMessagesPath = (relativePath: string) => checkIsMessagesFile(`${repoRoot}/${relativePath}`)

describe('scripts/i18n/roots', () => {

  it('matches translation files of the app', () => {
    const paths = [
      'src/views/SwapView/content/Unstake/UnstakeContent/util/messages.ts',
      'src/helpers/messages/index.ts',
      'src/helpers/messages/status.ts',
      'src/layouts/AppLayout/Header/Settings/util/messages.ts',
    ]

    paths.forEach((path) => {
      expect(checkIsMessagesPath(path)).toBe(true)
    })
  })

  it('skips other files', () => {
    const paths = [
      'src/views/SwapView/SwapView.tsx',
      'src/views/SwapView/messages.spec.ts',
      'src/helpers/messages/types.d.ts',
      'src/config/core/connectors/BinanceConnector.ts',
      'node_modules/some-package/messages.ts',
    ]

    paths.forEach((path) => {
      expect(checkIsMessagesPath(path)).toBe(false)
    })
  })

})
