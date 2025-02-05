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
        hostname: 'mnlwlorwnqenaqbyqyvf.supabase.co',  // dev 
        pathname: '/storage/v1/**',
      }, {
        protocol: 'https',
        hostname: 'lpkesntrpfqshartjvay.supabase.co',  // prod
        pathname: '/storage/v1/**',
      }, {
        protocol: 'http',
        hostname: '127.0.0.1',  // local
        port: '54321',
        pathname: '/storage/v1/**',
      },
    ],
  },
};

export default nextConfig;
