import type { NextConfig } from "next";

// Sem o cacheComponents que o create-next-app liga: ele serve para páginas, e esta API não tem
// nenhuma. Sem ele, o Next roda cada GET na hora da requisição, nunca durante o build.
const nextConfig: NextConfig = {
  // Tira o header X-Powered-By: Next.js da página 404, a única resposta em HTML da API.
  poweredByHeader: false,
};

export default nextConfig;
