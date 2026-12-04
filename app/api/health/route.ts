import { connection } from "next/server";
import { query } from "@/lib/db";

// GET /api/health
// Confere se a API está no ar e se consegue falar com o MySQL.
export async function GET() {
  // connection() avisa o Next que esta resposta depende da requisição. Sem ele, o Next rodaria
  // este GET durante o build para tentar deixar a resposta pronta, e o build conectaria no banco.
  await connection();

  try {
    await query("SELECT 1");
    return Response.json({ status: "ok", database: "ok" });
  } catch (error) {
    console.error("Falha ao conectar no banco:", error);
    return Response.json({ status: "error", database: "unavailable" }, { status: 503 });
  }
}
