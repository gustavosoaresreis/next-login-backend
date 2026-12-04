// GET /
// Só para quem abrir o endereço da API ver que ela está no ar e o que ela oferece.
export function GET() {
  return Response.json({
    name: "next-login-backend",
    endpoints: [
      "POST /api/auth/register",
      "POST /api/auth/login",
      "GET /api/auth/me",
      "GET /api/health",
    ],
  });
}
