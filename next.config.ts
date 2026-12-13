import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  outputFileTracingIncludes: {
    '/*': ['./locales/*.yaml'],
    '/posts': ['./posts/*.md'],
    '/posts/*': ['./posts/*.md'],
    '/api/media/*': ['./content/media/**/*'],
    '/api/admin/media': ['./content/media/**/*'],
    '/api/admin/posts': ['./posts/*.md'],
    '/photos': ['./photos/**/*'],
    '/photos/*': ['./photos/**/*'],
    '/api/admin/photos': ['./photos/**/*', './content/media/photos/**/*'],
  },
  async rewrites() {
    return [
      {
        destination: '/api/media/:path*',
        source: '/media/:path*',
      },
    ];
  },
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
