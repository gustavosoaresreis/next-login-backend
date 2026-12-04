import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Tira o header X-Powered-By: Next.js da página 404, a única resposta em HTML da API.
  poweredByHeader: false,
};

export default nextConfig;
