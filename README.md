# next-login-backend

API de cadastro e login feita com Next.js (Route Handlers) e MySQL.
As telas ficam em outro repositório: [next-login-frontend](https://github.com/gustavosoaresreis/next-login-frontend).

**No ar:** https://next-login-backend.vercel.app (para usar o sistema, abra as telas em https://next-login-frontend.vercel.app).

## Endpoints

| Método | Rota | O que faz |
| --- | --- | --- |
| POST | `/api/auth/register` | Cria a conta e já devolve `{ token, expiresIn, user }`, como o login. Corpo: `{ name, email, password }` |
| POST | `/api/auth/login` | Confere e-mail e senha e devolve `{ token, expiresIn, user }` |
| GET | `/api/auth/me` | Dados de quem está logado. Header `Authorization: Bearer <token>` |
| GET | `/api/health` | Confere se a API consegue falar com o banco |
| GET | `/` | Lista os endpoints (para ver que a API está no ar) |

Os erros de validação e de login voltam no formato `{ "error": "mensagem", "fields": { "campo": "mensagem" } }`
(`fields` só aparece quando o erro é de um campo), com status 400 (dados inválidos), 401 (login ou token
inválido) ou 409 (e-mail já cadastrado). Um erro inesperado, como o banco fora do ar, volta 500 sem corpo.

## Rodando localmente

Precisa de Node.js 24 (ou 22.18+) e MySQL 8.

```bash
npm install
cp .env.example .env.local   # preencha com os dados do seu MySQL
npm run db:setup             # cria a tabela users
npm run dev                  # http://localhost:3001
```

O banco informado em `DB_NAME` precisa existir antes do `db:setup` (`CREATE DATABASE next_login;`).

Para testar sem o front:

```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Maria","email":"maria@exemplo.com","password":"senha-forte-123"}'
```

## Deploy

A API está na Vercel e o banco é um MySQL 8 no plano gratuito da Clever Cloud. As variáveis da tabela
do fim deste arquivo ficam nas configurações do projeto na Vercel, com `DB_SSL=true`. A tabela `users`
foi criada com o mesmo `scripts/setup-db.ts`, apontando para esse banco. Cada push na `main` publica uma versão nova.

## Organização

```
app/route.ts                     índice da API (GET /)
app/api/auth/register/route.ts   cadastro
app/api/auth/login/route.ts      login (gera o token)
app/api/auth/me/route.ts         usuário logado (valida o token)
app/api/health/route.ts          health check
lib/db.ts                        conexão com o MySQL
lib/users.ts                     consultas da tabela users
lib/auth.ts                      hash de senha e token JWT
lib/validation.ts                regras dos campos (zod)
lib/http.ts                      formato dos erros e leitura do JSON
database/schema.sql              estrutura da tabela
scripts/setup-db.ts              cria a tabela (npm run db:setup)
```

Os `route.ts` cuidam do HTTP: ler a requisição, validar e montar a resposta.
As consultas da tabela `users` ficam em `lib/users.ts`, e o hash de senha e o token ficam em `lib/auth.ts`.

## Decisões

- A senha é guardada só como hash bcrypt. O bcrypt considera no máximo 72 bytes, então a validação recusa senhas maiores em vez de cortar sem avisar.
- O token é um JWT (HS256) que vale 8 horas e leva só o id do usuário. O login e o cadastro devolvem `expiresIn` para o front usar a mesma validade no cookie.
- Quem garante o e-mail único é o índice `UNIQUE` da tabela. Um SELECT antes do INSERT não resolveria dois cadastros ao mesmo tempo (os dois veriam o e-mail livre), por isso o cadastro só faz o INSERT e trata o erro de duplicado com 409.
- Todas as consultas usam parâmetros (`?`), nunca valores concatenados no SQL.
- O login responde com a mesma mensagem e no mesmo tempo para e-mail inexistente e para senha errada: quando o e-mail não existe, a senha é comparada com um hash qualquer.
- Já o cadastro avisa quando o e-mail tem conta. É uma escolha de usabilidade, e significa que dá para descobrir pelo cadastro se um e-mail está cadastrado.
- Cada consulta abre e fecha a própria conexão, sem pool: na Vercel cada instância da função teria o próprio pool, e o plano grátis de MySQL da Clever Cloud, onde o banco está, aceita só 5 conexões ao mesmo tempo.
- A conexão com o banco na Clever Cloud é criptografada, mas o certificado não é conferido: o servidor usa o certificado autoassinado que o próprio MySQL gera. Num projeto de verdade eu usaria um banco com certificado verificável.
- As rotas `/api` não liberam CORS: o navegador nunca chama esta API, quem chama é o servidor do frontend.

## Próximos passos

- Limite de tentativas (rate limit) no login e no cadastro.
- Testes automatizados das rotas.
- Sair de verdade no servidor: hoje o logout só apaga o cookie, e o token continua válido até expirar.

## Variáveis de ambiente

| Variável | Para quê |
| --- | --- |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Conexão com o MySQL |
| `DB_SSL` | `true` para criptografar a conexão com o banco na nuvem |
| `JWT_SECRET` | Segredo que assina os tokens (pelo menos 32 caracteres) |

Evite `$` nos valores do `.env.local`. O Next lê `$NOME` como referência a outra variável, e o
`npm run db:setup`, que lê o arquivo com o próprio Node, não entende o escape `\$`.
