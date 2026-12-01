import React from 'react'
import cx from 'classnames'
import { Viewport } from 'next'
import Script from 'next/script'
import { Inter } from 'next/font/google'
import { commonMessages } from 'helpers'
import { getLocale } from 'modules/intl/_SSR'
import { ThemeColor } from 'modules/theme/enum'
import { getServerTheme } from 'modules/theme/_SSR'
import { getServerDevice } from 'modules/device/_SSR'
import { getNetworkId } from 'config/core/config/_SSR'
import { fetchStoreWithVaultData, fetchVault } from 'helpers/requests/_SSR'
import GlobalLayout from 'layouts/GlobalLayout/GlobalLayout'

import 'focus-visible'
import 'styles/globals.scss'
import 'styles/tailwind/config.css'


const envTitle = process.env.NEXT_PUBLIC_TITLE || ''
const domain = process.env.NEXT_PUBLIC_OWNER_DOMAIN || ''
const ownerTwitter = process.env.NEXT_PUBLIC_OWNER_X_ACCOUNT || ''

const dictionaryUrls = DICTIONARY_URLS

export const generateMetadata: GenerateMetadata = async () => {
  const locale = await getLocale()
  const metaDescription = commonMessages.meta.home.description[locale] || ''

  let title = commonMessages.meta.home.title[locale]
  let description = envTitle ? `${envTitle} | ${metaDescription}` : metaDescription
  let image = '/og-image.png'

  const url = `https://${domain}/`

  try {
    const vaultData = await fetchVault()

    if (vaultData?.displayName) {
      title = envTitle ? `${vaultData.displayName} | ${envTitle}` : vaultData.displayName
    }
    if (vaultData?.description) {
      description = vaultData.description
    }
    if (vaultData?.imageUrl) {
      image = vaultData.imageUrl
    }
  }
  catch {}

  description = description.replace(/^(\n|\s)+|(\n|\s)+$/g, '')

  return {
    description,
    metadataBase: new URL(url),
    applicationName: envTitle ? `${envTitle} Vault Interface` : 'Vault Interface',
    manifest: new URL('/manifest.json', url),
    keywords: [ envTitle, 'staking', 'ETH', 'osETH' ].filter(Boolean),
    title: {
      template: envTitle ? `${envTitle} | %s` : '%s',
      absolute: title,
    },
    icons: {
      icon: [
        { url: '/logo512.png' }, new URL('/logo512.png', url),
      ],
      apple: [
        { url: '/logo180.png' },
        { url: '/logo180.png', sizes: '180x180', type: 'image/png' },
      ],
      shortcut: [ '/logo192.png' ],
    },
    alternates: {
      canonical: url,
      languages: {
        'en-US': url,
        'fr-FR': `${url}?language=fr`,
        'ru-RU': `${url}?language=ru`,
        'de-DE': `${url}?language=de`,
        'es-ES': `${url}?language=es`,
        'pt-PT': `${url}?language=pt`,
        'zh-CN': `${url}?language=zh`,
      },
    },
    openGraph: {
      url,
      title,
      description,
      type: 'website',
      images: image,
      siteName: envTitle,
    },
    twitter: {
      url,
      title,
      domain,
      description,
      siteName: envTitle,
      images: {
        url: image,
        alt: envTitle ? `${envTitle} logo` : 'logo',
      },
      creator: ownerTwitter,
      card: 'summary_large_image',
    },
  }
}

const viewport: Viewport = {
  // TODO add verification after release
  // https://nextjs.org/docs/app/api-reference/functions/generate-metadata#verification
  colorScheme: 'light dark',
  themeColor: '#eeebf3',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

export { viewport }

type RootLayoutProps = {
  children: React.ReactNode
}

const font = Inter({
  preload: true,
  display: 'block',
  weight: [ '400', '500', '700' ],
  subsets: [ 'latin', 'cyrillic' ],
})

const RootLayout = async (props: RootLayoutProps) => {
  const { children } = props

  const [ locale, networkId, serverTheme, device, serializedStore ] = await Promise.all([
    getLocale(),
    getNetworkId(),
    getServerTheme(),
    getServerDevice(),
    fetchStoreWithVaultData(),
  ])

  const dictionaryUrl = dictionaryUrls[locale]

  return (
    <html lang={locale}>
      <body
        className={cx(font.className, {
          'body-dark-theme': serverTheme.value === ThemeColor.Dark,
          'body-light-theme': serverTheme.value === ThemeColor.Light,
        })}
      >
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if (${serverTheme.isSystemTheme}) {
                const isDarkTheme = (
                  window.matchMedia
                  && window.matchMedia('(prefers-color-scheme: dark)').matches
                );
      
                if (isDarkTheme) {
                  document.body.classList.add('body-dark-theme');
                  document.body.classList.remove('body-light-theme');
                }
                else {
                  document.body.classList.add('body-light-theme');
                  document.body.classList.remove('body-dark-theme');
                }
              }
            `,
          }}
        />
        {
          Boolean(dictionaryUrl) && (
            <Script src={dictionaryUrl} strategy="beforeInteractive" />
          )
        }
        {/* special div for 404 page */}
        <div id="global-wrapper">
          <GlobalLayout
            locale={locale}
            networkId={networkId}
            serverDevice={device}
            serverTheme={serverTheme}
            serializedStore={serializedStore}
            dictionaryUrls={dictionaryUrls}
          >
            {children}
          </GlobalLayout>
        </div>
      </body>
    </html>
  )
}


export default RootLayout
