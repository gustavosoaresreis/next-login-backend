import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { query } from "./db";

type UserRow = RowDataPacket & {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  // Em segundos desde 1970, porque as consultas usam UNIX_TIMESTAMP(created_at).
  created_at: number;
};

// O que a API devolve sobre um usuário. O hash da senha nunca vai na resposta.
export type PublicUser = {
  id: number;
  name: string;
  email: string;
  createdAt: string;
};

export function toPublicUser(user: UserRow): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: new Date(user.created_at * 1000).toISOString(),
  };
}

// Todas as consultas usam "?" no lugar dos valores (prepared statements).
// O mysql2 envia os valores separados do SQL, então não tem como injetar SQL por eles.
//
// UNIX_TIMESTAMP devolve a data em segundos desde 1970 (UTC). Assim ela não depende do fuso
// horário configurado no MySQL nem no servidor da API (a Vercel, por exemplo, roda em UTC).
export async function findUserByEmail(email: string) {
  const rows = await query<UserRow[]>(
    "SELECT id, name, email, password_hash, UNIX_TIMESTAMP(created_at) AS created_at FROM users WHERE email = ? LIMIT 1",
    [email],
  );
  return rows[0] ?? null;
}

export async function findUserById(id: number) {
  const rows = await query<UserRow[]>(
    "SELECT id, name, email, password_hash, UNIX_TIMESTAMP(created_at) AS created_at FROM users WHERE id = ? LIMIT 1",
    [id],
  );
  return rows[0] ?? null;
}

// Retorna o id do novo usuário, ou null se o e-mail já estiver cadastrado.
export async function createUser(name: string, email: string, passwordHash: string) {
  try {
    const result = await query<ResultSetHeader>(
      "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
      [name, email, passwordHash],
    );
    return result.insertId;
  } catch (error) {
    // Um SELECT antes do INSERT não resolveria: dois cadastros ao mesmo tempo passariam os dois
    // pelo SELECT. Quem garante o e-mail único é o índice UNIQUE da tabela, que recusa o segundo.
    if (isDuplicateEntry(error)) return null;
    throw error;
  }
}

function isDuplicateEntry(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "ER_DUP_ENTRY"
  );
}
