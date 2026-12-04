import type { QueryResult } from "mysql2";
import mysql from "mysql2/promise";

const host = process.env.DB_HOST || "localhost";
const isLocalDatabase = host === "localhost" || host === "127.0.0.1";

// DB_SSL=true liga a criptografia da conexão com o banco na nuvem. O certificado não é
// conferido (rejectUnauthorized: false) porque o MySQL da Clever Cloud usa o certificado
// autoassinado que o próprio MySQL gera, e nenhuma CA confirma esse certificado. Os dados
// viajam criptografados, mas sem a garantia de que do outro lado está mesmo o servidor certo.
// Sem DB_SSL, como no MySQL instalado na própria máquina, conecta sem SSL.
const ssl = process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : undefined;

export const connectionOptions = {
  host,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl,
  // Desiste de conectar depois de 5 s. O front espera a API por até 10 s, então ainda dá
  // tempo de a API responder com erro, em vez de o front desistir no meio de um cadastro.
  connectTimeout: 5_000,
  // Sem SSL, o login do MySQL 8 (caching_sha2_password) precisa buscar a chave pública
  // do servidor. Só libero isso com o banco na mesma máquina, onde não há rede no meio
  // para alguém trocar a chave.
  allowPublicKeyRetrieval: isLocalDatabase,
};

// Abre uma conexão, roda a consulta e fecha. Não uso pool de conexões de propósito: na Vercel
// cada instância da função teria o próprio pool, com conexões paradas, e o plano grátis da
// Clever Cloud aceita só 5 conexões ao mesmo tempo. Assim nenhuma conexão sobra depois da requisição.
export async function query<T extends QueryResult>(sql: string, values: (string | number)[] = []) {
  const connection = await mysql.createConnection(connectionOptions);

  try {
    const [result] = await connection.execute<T>(sql, values);
    return result;
  } finally {
    await connection.end();
  }
}
