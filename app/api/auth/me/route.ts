import { connection } from "next/server";
import { getUserIdFromRequest } from "@/lib/auth";
import { errorResponse } from "@/lib/http";
import { findUserById, toPublicUser } from "@/lib/users";

// GET /api/auth/me
// Header: Authorization: Bearer <token>
// Devolve os dados de quem está logado. É assim que o front confirma se o token ainda vale.
export async function GET(request: Request) {
  // Avisa o Next que a resposta depende da requisição antes de ler o header
  // (mesmo motivo do app/api/health/route.ts).
  await connection();

  const userId = await getUserIdFromRequest(request);
  // O token só guarda o id. Nome e e-mail vêm do banco; se o usuário foi apagado depois
  // do login, a busca não acha ninguém e a resposta é 401.
  const user = userId === null ? null : await findUserById(userId);

  if (!user) {
    return errorResponse(401, "Sessão inválida ou expirada. Faça login de novo.");
  }

  return Response.json({ user: toPublicUser(user) });
}
