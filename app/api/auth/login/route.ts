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
  // A senha é conferida mesmo quando o e-mail não existe (contra o DUMMY_HASH de lib/auth.ts).
  // Assim e-mail inexistente e senha errada têm a mesma resposta, no mesmo tempo, e quem
  // tenta adivinhar não descobre qual dos dois errou.
  const passwordMatches = await verifyPassword(password, user?.password_hash);

  if (!user || !passwordMatches) {
    return errorResponse(401, "E-mail ou senha inválidos.");
  }

  const token = await createToken(user.id);

  return Response.json({ token, expiresIn: TOKEN_TTL_SECONDS, user: toPublicUser(user) });
}
