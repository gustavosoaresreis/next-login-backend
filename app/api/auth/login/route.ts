import { createToken, TOKEN_TTL_SECONDS, verifyPassword } from "@/lib/auth";
import { errorResponse, readJson } from "@/lib/http";
import { findUserByEmail, toPublicUser } from "@/lib/users";
import { fieldErrors, loginSchema } from "@/lib/validation";

// POST /api/auth/login
// Corpo: { "email": "...", "password": "..." }
// Resposta: { token, expiresIn (segundos), user }
export async function POST(request: Request) {
  const parsed = loginSchema.safeParse(await readJson(request));
  if (!parsed.success) {
    return errorResponse(400, "Confira os dados informados.", fieldErrors(parsed.error));
  }

  const { email, password } = parsed.data;
  const user = await findUserByEmail(email);
  // A senha é conferida mesmo quando o e-mail não existe (ver DUMMY_HASH em lib/auth.ts).
  const passwordMatches = await verifyPassword(password, user?.password_hash);

  // E-mail que não existe e senha errada recebem a mesma mensagem, no mesmo tempo:
  // pelo login, quem está tentando adivinhar não descobre qual dos dois errou.
  if (!user || !passwordMatches) {
    return errorResponse(401, "E-mail ou senha inválidos.");
  }

  const token = await createToken(user.id);

  return Response.json({ token, expiresIn: TOKEN_TTL_SECONDS, user: toPublicUser(user) });
}
