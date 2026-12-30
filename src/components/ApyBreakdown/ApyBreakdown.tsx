import React, { ReactNode } from 'react'

import PopupInfo from '../PopupInfo/PopupInfo'

import Details from './Details/Details'


export type ApyBreakdownProps = {
  className?: string
  withText?: boolean
  maxBoostApy: number
  children: ReactNode
}

const ApyBreakdown: React.FC<ApyBreakdownProps> = (props) => {
  const { className, children, withText, maxBoostApy } = props

  return (
    <PopupInfo
      className={className}
      headNode={children}
    >
      <Details
        withText={withText}
        maxBoostApy={maxBoostApy}
      />
    </PopupInfo>
  )
}


export default React.memo(ApyBreakdown)
