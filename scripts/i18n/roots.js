const path = require('path')


const repoRoot = path.resolve(__dirname, '../..')

const messagesFilePatterns = [
  /^src\/([^/]+\/)*(\w+M|m)essages\.ts$/,
  /^src\/helpers\/messages\/([^/]+\/)*\w+\.ts$/,
]

const getRelativePath = (filePath) => path.relative(repoRoot, filePath).split(path.sep).join('/')

const checkIsMessagesFile = (filePath) => {
  const relativePath = getRelativePath(filePath)

  return !relativePath.includes('node_modules') && messagesFilePatterns.some((pattern) => pattern.test(relativePath))
}


module.exports = {
  repoRoot,
  getRelativePath,
  checkIsMessagesFile,
}
