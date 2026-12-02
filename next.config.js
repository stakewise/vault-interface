const path = require('path')
const webpack = require('webpack')
const TerserPlugin = require('terser-webpack-plugin')
const CircularDependencyPlugin = require('circular-dependency-plugin')
const dictionaries = require('./scripts/i18n/plugin')
const { checkIsMessagesFile } = require('./scripts/i18n/roots')
const { getDictionaryUrls } = require('./scripts/i18n/dictionaries')


const mainRPC = process.env.NEXT_PUBLIC_MAINNET_NETWORK_URL
const fallbackRPC = process.env.NEXT_PUBLIC_MAINNET_FALLBACK_URL
const isProduction = process.env.VERCEL_ENV === 'production'

console.log('-------------------------------information---------------------------------')
console.log('Main RPC:', mainRPC)
console.log('Fallback RPC:', fallbackRPC)
console.log('This is production build:', isProduction ? 'YES' : 'NO')
console.log('---------------------------------------------------------------------------')

const contentSecurityPolicy = (process.env.NEXT_PUBLIC_CONTENT_SECURITY_POLICY || '').trim()
const extraFrameAncestors = contentSecurityPolicy ? ` ${contentSecurityPolicy}` : ''

/**
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  reactStrictMode: false,
  allowedDevOrigins: [
    'local.stakewise.io',
  ],
  sassOptions: {
    additionalData: `
      @use 'variables' as *;
      @use 'mixins/media' as *;
      @use 'mixins/common' as *;
      @use 'mixins/animation' as *;
    `,
    loadPaths: [
      path.join(__dirname, 'src', 'styles'),
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: "Access-Control-Allow-Origin",
            value: '*',
          },
          {
            key: "Access-Control-Allow-Methods",
            value: 'GET',
          },
          {
            key: "Access-Control-Allow-Headers",
            value: 'X-Requested-With, content-type, Authorization',
          },
          {
            key: "Content-Security-Policy",
            // https://ethereum.stackexchange.com/questions/145491/getting-the-app-doesnt-support-safe-app-functionality
            value: `frame-ancestors 'self'${extraFrameAncestors};`,
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000',
          },
        ],
      },
    ]
  },
  webpack: (config, ctx) => {
    const isMessagesSplitBuild = !ctx.dev

    config.resolve = {
      ...config.resolve,
      fallback: {
        ...config.resolve.fallback,
        net: false,
        tls: false,
      },
    }

    config.externals.push(
      'pino-pretty'
    )

    config.plugins.push(
      new webpack.DefinePlugin({
        'IS_PROD': isProduction,
        'IS_E2E_ALLOWED': process.env.E2E_ALLOWED === 'true' || process.env.NODE_ENV === 'development',
        // Technical variable
        'IS_LIGHTWEIGHT_MODE': false,
        'DICTIONARY_URLS': JSON.stringify(isMessagesSplitBuild ? getDictionaryUrls() : {}),
        // Creates a unique identifier where this variable is used in code
        'UNIQUE_FILE_ID': webpack.DefinePlugin.runtimeValue(
          (compiler) => {
            const filePath = compiler.module.resource

            return JSON.stringify(filePath)
          }, []
        ),
      }),
      new webpack.NormalModuleReplacementPlugin(/(.*\.graphql)$/m, (resource) => {
        resource.request = resource.request.replace(/(.*\.graphql)$/m, '$1.ts')
      })
    )

    if (isMessagesSplitBuild && !ctx.isServer) {
      config.plugins.push(dictionaries)
      config.module.rules.push({
        test: checkIsMessagesFile,
        enforce: 'pre',
        use: [
          {
            loader: require.resolve('./scripts/i18n/loader'),
          },
        ],
      })
    }

    const prefix = config.assetPrefix || ''
    const basePath = config.basePath || ''

    config.module.rules.push({
      test: /\.(mp4|webm|mov|ogg|swf|ogv)$/,
      use: [
        {
          loader: require.resolve('file-loader'),
          options: {
            publicPath: `${prefix || basePath}/_next/static/videos/`,
            outputPath: `static/videos/`,
            name: '[name]-[hash].[ext]',
          },
        },
      ],
    })

    if (!isProduction) {
      config.plugins.push(
        new CircularDependencyPlugin({
          include: /src/,
          failOnError: true,
          cwd: process.cwd(),
          allowAsyncCycles: false,
          exclude: /a\.js|node_modules/,
        })
      )

      return config
    }

    config.optimization = {
      ...config.optimization,
      minimize: true,
      minimizer: [
        new TerserPlugin({
          terserOptions: {
            compress: true,
            mangle: true,
          },
        }),
      ],
    }

    return config
  },
}


module.exports = nextConfig
