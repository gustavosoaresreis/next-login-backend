import bcrypt from "bcryptjs";
import { jwtVerify, SignJWT } from "jose";

// Custo 10 = 2^10 rodadas de hash. Deixa cada tentativa lenta o bastante para
// atrapalhar ataque de força bruta, sem o usuário sentir diferença no login.
const BCRYPT_ROUNDS = 10;

// Hash (custo 10) de uma senha aleatória que foi descartada: nenhuma senha bate com ele.
// Quando o e-mail não existe, o login compara a senha com este hash só para gastar o mesmo
// tempo de uma senha errada. Sem isso, a resposta mais rápida entregaria que o e-mail não existe.
const DUMMY_HASH = "$2b$10$66uWkTijn4Cy55KiwlzfXOQ.60Dzhp.PKPJ2dpQQnaE19ZjwTqMLi";

// O token vale 8 horas. A API devolve esse valor no login e no cadastro (expiresIn)
// para o front usar a mesma validade no cookie.
export const TOKEN_TTL_SECONDS = 8 * 60 * 60;

function getSecret() {
  const secret = process.env.JWT_SECRET;
  // Qualquer usuário consegue ver o próprio token. Com um segredo curto, daria para
  // descobri-lo por tentativa e erro a partir do token e assinar tokens falsos.
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET precisa ter pelo menos 32 caracteres.");
  }
  return new TextEncoder().encode(secret);
}

export function hashPassword(password: string) {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export function verifyPassword(password: string, hash: string | undefined) {
  return bcrypt.compare(password, hash ?? DUMMY_HASH);
}

export function createToken(userId: number) {
  return new SignJWT()
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(userId))
    .setIssuedAt()
    .setExpirationTime(`${TOKEN_TTL_SECONDS}s`)
    .sign(getSecret());
}

// Lê o header "Authorization: Bearer <token>" e devolve o id do usuário,
// ou null se o token estiver ausente, adulterado ou expirado.
export async function getUserIdFromRequest(request: Request) {
  const [scheme, token] = request.headers.get("authorization")?.split(" ") ?? [];
  // O nome do esquema não diferencia maiúsculas: "Bearer" e "bearer" valem igual.
  if (scheme?.toLowerCase() !== "bearer" || !token) return null;

  // Fica fora do try de propósito: se faltar o JWT_SECRET, a API tem que falhar com erro 500,
  // e não responder 401 para todo mundo como se os tokens fossem inválidos.
  const secret = getSecret();

  try {
    // Fixar o algoritmo impede que alguém mande um token assinado de outro jeito.
    const { payload } = await jwtVerify(token, secret, { algorithms: ["HS256"] });
    const userId = Number(payload.sub);
    return Number.isInteger(userId) ? userId : null;
  } catch {
    return null;
  }
}
