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
        hostname: 'scwgbtuiuwnbpdgmkeed.supabase.co',
        pathname: '/storage/v1/**',
      }, {
        protocol: 'https',
        hostname: 'lpkesntrpfqshartjvay.supabase.co',
        pathname: '/storage/v1/**',
      }, {
        protocol: 'http',
        hostname: '127.0.0.1',
        port: '54321',
        pathname: '/storage/v1/**',
      },
    ],
  },
};

export default nextConfig;
