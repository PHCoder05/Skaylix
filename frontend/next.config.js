/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    // Increase timeout for font fetching to prevent AbortErrors
    experimental: {
        fetchCacheKeyPrefix: '',
    },
    // Configure font optimization
    optimizeFonts: true,
    async rewrites() {
        return [
            {
                source: '/api/:path*',
                destination: process.env.NEXT_PUBLIC_API_URL + '/:path*',
            },
        ];
    },
};

module.exports = nextConfig;
