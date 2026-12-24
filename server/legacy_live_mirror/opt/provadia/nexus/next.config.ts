import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: false, // R3F + imperative GPU resources: avoid double-mount churn
  transpilePackages: ['three'],
  experimental: {
    optimizePackageImports: ['@react-three/drei', 'framer-motion'],
  },
  webpack: (config) => {
    // Allow importing raw GLSL as strings from the shader library.
    config.module.rules.push({
      test: /\.(glsl|vs|fs|vert|frag)$/,
      type: 'asset/source',
    });
    return config;
  },
  headers: async () => [
    {
      // MediaPipe WASM + camera stream benefit from cross-origin isolation.
      source: '/(.*)',
      headers: [
        { key: 'Permissions-Policy', value: 'camera=(self)' },
      ],
    },
  ],
};

export default nextConfig;
