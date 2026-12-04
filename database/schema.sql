-- Estrutura do banco usada pela API.
-- Para aplicar: npm run db:setup (usa as variáveis do .env.local).

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  -- Guarda só o hash gerado pelo bcrypt, nunca a senha.
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  -- Quem garante que não existem dois cadastros com o mesmo e-mail é o próprio banco.
  UNIQUE KEY users_email_unique (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
