import { truncates } from "bcryptjs";
import { z } from "zod";

// O e-mail é normalizado (sem espaços e em minúsculas) antes de validar e de ir para o banco.
const email = z
  .string("Informe o e-mail.")
  .trim()
  .toLowerCase()
  .max(255, "E-mail longo demais.")
  .pipe(z.email("Informe um e-mail válido."));

// O bcrypt só considera os primeiros 72 bytes da senha. Em vez de cortar sem avisar, recuso.
// (São bytes, não letras: letra com acento e emoji ocupam mais de um.)
const password = z
  .string("Informe a senha.")
  .min(1, "Informe a senha.")
  .refine((value) => !truncates(value), "Senha longa demais.");

export const loginSchema = z.object({
  email,
  password,
});

export const registerSchema = z.object({
  name: z
    .string("Informe seu nome.")
    .trim()
    .min(1, "Informe seu nome.")
    .min(2, "O nome precisa ter pelo menos 2 letras.")
    .max(100, "Nome longo demais."),
  email,
  password: password.min(8, "A senha precisa ter pelo menos 8 caracteres."),
});

// Transforma os erros do zod em { campo: "primeira mensagem" }, o formato que o front espera.
// Se o erro não for de nenhum campo (ex.: corpo que não é JSON), devolve undefined.
export function fieldErrors(error: z.ZodError) {
  const flat = z.flattenError(error);
  const result: Record<string, string> = {};

  for (const [field, messages] of Object.entries(flat.fieldErrors)) {
    if (Array.isArray(messages) && messages[0]) result[field] = messages[0];
  }

  return Object.keys(result).length > 0 ? result : undefined;
}
