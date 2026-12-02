import cookie from 'helpers/cookie'
import * as constants from 'helpers/constants'


const checkIsE2E = () => {
  return Boolean(IS_E2E_ALLOWED && cookie.get(constants.cookieNames.e2e))
}


export default checkIsE2E
