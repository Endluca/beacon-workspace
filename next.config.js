/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['localhost'],
  },
  // 优化性能配置
  experimental: {
    // 启用 PPR (Partial Prerendering) 以提高性能
    ppr: false,
    // 优化服务器组件
    serverComponentsExternalPackages: [],
  },
  // 压缩配置
  compress: true,
  // 优化构建
  swcMinify: true,
  // 修复 RSC 相关问题
  typescript: {
    ignoreBuildErrors: false,
  },
  eslint: {
    ignoreDuringBuilds: false,
  },
  // 网络优化
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
        ],
      },
    ]
  },
}

module.exports = nextConfig