import { withPayload } from '@payloadcms/next/withPayload'

const supabaseHostname = process.env.S3_ENDPOINT
  ? (() => {
      try {
        return new URL(process.env.S3_ENDPOINT).hostname
      } catch {
        return undefined
      }
    })()
  : undefined

const remotePatterns = [
  ...(supabaseHostname
    ? [
        {
          protocol: 'https',
          hostname: supabaseHostname,
        },
      ]
    : []),
  {
    protocol: 'https',
    hostname: '**.supabase.co',
  },
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns,
  },
  async headers() {
    return [
      {
        source: '/((?!admin|_next/static|_next/image|favicon.ico).*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
    ]
  },
}

export default withPayload(nextConfig)
