import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'], // AVIF pesa menos: a foto de abertura aparece antes no celular
    remotePatterns: [new URL('https://inaturalist-open-data.s3.amazonaws.com/photos/**'), new URL('https://static.inaturalist.org/photos/**')]
  }
}

export default nextConfig
