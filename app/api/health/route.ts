import { query } from "@/lib/db";

// GET /api/health
// Confere se a API está no ar e se consegue falar com o MySQL.
export async function GET() {
  try {
    await query("SELECT 1");
    return Response.json({ status: "ok", database: "ok" });
  } catch (error) {
    console.error("Falha ao conectar no banco:", error);
    return Response.json({ status: "error", database: "unavailable" }, { status: 503 });
  }
}
