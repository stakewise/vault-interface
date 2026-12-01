const { getDictionaryFiles } = require('./dictionaries')


module.exports = {
  apply(compiler) {
    const { Compilation, sources } = compiler.webpack

    compiler.hooks.thisCompilation.tap('DictionariesPlugin', (compilation) => {
      compilation.hooks.processAssets.tap(
        {
          name: 'DictionariesPlugin',
          stage: Compilation.PROCESS_ASSETS_STAGE_ADDITIONAL,
        },
        () => {
          getDictionaryFiles().forEach(({ fileName, content }) => {
            compilation.emitAsset(fileName, new sources.RawSource(content))
          })
        }
      )
    })
  },
}
