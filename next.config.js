/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      // Vercel assets
      {
        protocol: 'https',
        hostname: 'assets.vercel.com',
        pathname: '/image/upload/**',
      },
      // Prismic (repo "fazag")
      {
        protocol: 'https',
        hostname: 'images.prismic.io',
        pathname: '/fazag/**',
      },
      // Google user content (abrange lh3, lh4, lh5, lh6...)
      {
        protocol: 'https',
        hostname: 'lh*.googleusercontent.com',
      },
      // Firebase Storage (via API REST v0)
      {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com',
        pathname: '/v0/b/**',
      },
      // Se você também usa URLs de "download" com tokens variados,
      // troque o pathname acima para '/**'
    ],
  },

  async rewrites() {
    return [
      { source: '/api/matriculas/create', destination: '/api/leads/create' },
      { source: '/fazag-informa', destination: '/fazaginforma' },
    ];
  },
};

module.exports = nextConfig;
