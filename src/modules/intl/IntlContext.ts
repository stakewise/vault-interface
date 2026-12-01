'use client'
import React from 'react'

import createIntl from './createIntl'


const Context = React.createContext<ReturnType<typeof createIntl>>({
  locale: 'en',
  setLocale: async () => {},
  formatMessage: () => '',
})


export default Context
