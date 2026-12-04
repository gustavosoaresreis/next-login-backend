// Cria a tabela de usuários no banco configurado nas variáveis de ambiente.
// Uso: npm run db:setup (o script do package.json carrega o .env.local).
import { readFile } from "node:fs/promises";
import mysql from "mysql2/promise";
import { connectionOptions } from "../lib/db.ts";

const schema = await readFile(new URL("../database/schema.sql", import.meta.url), "utf8");

const connection = await mysql.createConnection({
  ...connectionOptions,
  // Permite rodar o arquivo .sql inteiro de uma vez, mesmo com mais de um comando.
  multipleStatements: true,
});

try {
  await connection.query(schema);
  console.log(`Tabela "users" pronta no banco "${connectionOptions.database}".`);
} finally {
  await connection.end();
}
