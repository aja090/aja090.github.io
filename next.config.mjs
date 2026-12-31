export default {
  // Static output belongs to the production build. Development serves dynamic routes directly.
  ...(process.env.NODE_ENV === 'production' ? { output: 'export' } : {}),
  trailingSlash: true,
  devIndicators: false,
  outputFileTracingRoot: process.cwd(),
  images: { unoptimized: true },
  experimental: { cpus: 3 },
}
