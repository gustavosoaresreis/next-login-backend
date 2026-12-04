// Os erros que a API trata saem sempre no mesmo formato: { error: "mensagem", fields?: { campo: "mensagem" } }.
// Assim o front sempre sabe onde procurar a mensagem para mostrar.
export function errorResponse(status: number, error: string, fields?: Record<string, string>) {
  return Response.json({ error, fields }, { status });
}

// request.json() lança erro quando o corpo não é um JSON válido.
// Nesse caso devolvo null e deixo a validação responder com 400.
export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
