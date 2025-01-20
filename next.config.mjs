/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  redirects: async () => [
    {
      source: "/app",
      destination: "/app/dashboard",
      permanent: true,
    },
  ],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'ekvebqrxvgfgzgbecpae.supabase.co',
        pathname: '/storage/v1/object/public/**',
      }, {
        protocol: 'https',
        hostname: 'lpkesntrpfqshartjvay.supabase.co',
        pathname: '/storage/v1/object/public/**',
      }, {
        protocol: 'http',
        hostname: '127.0.0.1',
        port: '54321',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
};

export default nextConfig;
