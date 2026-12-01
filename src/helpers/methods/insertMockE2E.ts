import checkIsE2E from './checkIsE2E'


const insertMockE2E = <T>(key: string): T | undefined => {
  if (typeof window === 'undefined') {
    return
  }

  if (checkIsE2E()) {
    return window.e2e?.[key]
  }
}


export default insertMockE2E
