import { hashPassword } from "@/lib/auth";
import { errorResponse, readJson } from "@/lib/http";
import { createUser } from "@/lib/users";
import { fieldErrors, registerSchema } from "@/lib/validation";

// POST /api/auth/register
// Corpo: { "name": "...", "email": "...", "password": "..." }
export async function POST(request: Request) {
  const parsed = registerSchema.safeParse(await readJson(request));
  if (!parsed.success) {
    return errorResponse(400, "Confira os dados informados.", fieldErrors(parsed.error));
  }

  const { name, email, password } = parsed.data;
  const userId = await createUser(name, email, await hashPassword(password));

  if (userId === null) {
    return errorResponse(409, "Não foi possível criar a conta.", {
      email: "Este e-mail já está cadastrado.",
    });
  }

  return Response.json({ user: { id: userId, name, email } }, { status: 201 });
}
