/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.intra.42.fr',
        pathname: '/users/**',
      },
    ],
    domains: ['localhost'],
  },
};

module.exports = nextConfig;
