import React, { ReactNode, RefObject, useRef, useCallback } from 'react'
import { useEventListener } from 'hooks'
import { methods } from 'helpers'
import NextLink from 'next/link'
import intl from 'modules/intl'


export type HrefProps = {
  children: ReactNode
  className?: string
  to?: string
  tabIndex?: string
  dataTestId?: string
  targetBlank?: boolean
  nofollow?: boolean
  ariaLabel?: string | Intl.Message
  ref?: React.RefObject<HTMLAnchorElement>
  onClick?: (event: any) => void
}

const Href: React.FC<HrefProps> = (props) => {
  const { children, className, to, ref, targetBlank, dataTestId, ariaLabel, nofollow = true, onClick, ...otherProps } = props

  const htmlAttrs = methods.getGlobalHtmlAttrs(otherProps)

  const isSafeLink = !to || /^(https?:\/\/|mailto:|\/(?![/\\\s])|#|\?)/i.test(to)
  const href = isSafeLink ? to : undefined
  const isInternal = href && !/^(https?:|mailto:)/i.test(href)

  const componentRef = useRef<HTMLAnchorElement>(null)
  const _ref = (ref || componentRef) as RefObject<HTMLAnchorElement>

  const translations = intl.useIntl()

  const _ariaLabel = typeof ariaLabel === 'object'
    ? translations.formatMessage(ariaLabel, ariaLabel.values)
    : ariaLabel

  // Handle enter click on focused link
  const handler = useCallback((event: any) => {
    if (event.keyCode === 13 && typeof onClick === 'function') {
      onClick(event)
    }
  }, [ onClick ])

  useEventListener('keyup', handler, _ref)

  const isTargetBlank = Boolean(to || targetBlank)

  let rel = isTargetBlank ? 'noreferrer' : ''

  if (nofollow) {
    rel = 'noopener noreferrer nofollow'
  }

  if (isInternal) {
    return (
      <NextLink
        className={className}
        data-testid={dataTestId}
        aria-label={_ariaLabel}
        target={targetBlank ? '_blank' : undefined}
        ref={_ref}
        href={href}
        passHref
        onClick={onClick}
        {...htmlAttrs}
      >
        {children}
      </NextLink>
    )
  }

  return (
    // eslint-disable-next-line react/jsx-no-target-blank
    <a
      // @ts-ignore
      ref={_ref}
      className={className}
      href={href}
      target={isTargetBlank ? '_blank' : undefined}
      onClick={onClick}
      aria-label={_ariaLabel}
      data-testid={dataTestId}
      rel={rel}
      {...htmlAttrs}
    >
      {children}
    </a>
  )
}

Href.displayName = 'Href'


export default React.memo(Href)
