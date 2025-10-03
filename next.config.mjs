import createMDX from '@next/mdx';
import { withSentryConfig } from '@sentry/nextjs';

const withMDX = createMDX({
  extension: /\.(md|mdx)$/,
  options: {
    remarkPlugins: [],
    rehypePlugins: []
  }
});

const nextConfig = {
  pageExtensions: ['ts', 'tsx', 'md', 'mdx'],
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb'
    },
    serverComponentsExternalPackages: ['@prisma/client', 'bcrypt', 'zod']
  }
};

const config = withMDX(nextConfig);

export default withSentryConfig(
  config,
  {
    silent: true,
    disableServerWebpackPlugin: false,
    disableClientWebpackPlugin: false
  },
  {
    hideSourceMaps: true
  }
);
