// Cria a tabela de usuários no banco configurado nas variáveis de ambiente.
// Uso: npm run db:setup (o script do package.json carrega o .env.local).
import { readFile } from "node:fs/promises";
import { query } from "../lib/db.ts";

const schema = await readFile(new URL("../database/schema.sql", import.meta.url), "utf8");

// O schema.sql tem um comando só, então serve a mesma query() que a API usa.
await query(schema);
console.log(`Tabela "users" pronta no banco "${process.env.DB_NAME}".`);
