import checkIsE2E from './checkIsE2E'


const getRpcForE2E = () => {
  if (typeof window === 'undefined') {
    return null
  }

  return checkIsE2E() ? 'http://localhost:8545' : null
}


export default getRpcForE2E
