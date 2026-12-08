# Blog API

API REST do blog: login único do dono, posts em seções e blocos, tags, imagens, configuração da home e analytics.

Fastify 5, Zod (`fastify-type-provider-zod`), Drizzle ORM sobre Neon (`neon-http`) e Swagger com Scalar. A estrutura segue a do projeto Lynko.

## Rodando

Na raiz do monorepo, depois do `bun install`:

```bash
cp api/.env.example api/.env
```

```bash
bun run db:migrate
```

```bash
bun run dev:api
```

A API sobe em http://localhost:8080 e a documentação interativa (Scalar) fica em http://localhost:8080/docs.

## Variáveis de ambiente

Validadas em [`src/config/env.ts`](src/config/env.ts); a API não sobe com valor inválido. Use `process.env` só nesse arquivo.

| Variável                        | Obrigatória  | Uso                                                                  |
| ------------------------------- | ------------ | -------------------------------------------------------------------- |
| `DATABASE_URL`                  | sim          | conexão Postgres (Neon)                                              |
| `JWT_SECRET`                    | sim          | segredo do access token, mínimo de 32 caracteres                     |
| `ADMIN_EMAIL`                   | sim          | e-mail do único usuário                                              |
| `ADMIN_PASSWORD_HASH`           | sim          | hash bcrypt da senha, gerado por `bun run hash-password`             |
| `JWT_EXPIRES_IN`                | não (15m)    | validade do access token                                             |
| `REFRESH_TOKEN_EXPIRES_IN_DAYS` | não (30)     | validade do refresh token                                            |
| `CORS_ORIGIN`                   | não          | origens do front, separadas por vírgula                              |
| `INTERNAL_API_SECRET`           | em produção  | igual ao do front; limite de login por visitante, mínimo de 32       |
| `TOTP_ENCRYPTION_KEY`           | para o 2FA   | 32 bytes em base64; cifra o segredo do app autenticador              |
| `PORT`                          | não (8080)   | porta HTTP                                                           |
| `NODE_ENV`                      | não          | `development`, `test` ou `production`                                |
| `AWS_REGION`, `S3_BUCKET`       | não          | bucket das imagens; sem eles `/admin/media` responde 503             |
| `CDN_URL`                       | não          | URL pública das imagens (CloudFront); sem ela as imagens vêm sem URL |
| `MEDIA_MAX_BYTES`               | não (5 MB)   | tamanho máximo de uma imagem                                         |
| `AI_BASE_URL`, `AI_MODEL`       | não          | IA do post para o LinkedIn; sem as duas só o modelo fixo funciona    |
| `AI_API_KEY`                    | não          | chave da IA; dispensável em modelo local                             |
| `SITE_URL`                      | não          | endereço do blog no link do post; padrão: primeira origem do CORS    |
| `REDIS_URL`                     | não          | cache das rotas públicas; sem ela a leitura vai direto ao banco      |
| `CACHE_TTL_SECONDS`             | não (7 dias) | validade do cache, mínimo de 60                                      |

As credenciais da AWS (`AWS_ACCESS_KEY_ID` e `AWS_SECRET_ACCESS_KEY`) vêm do ambiente.

## Login

Um único usuário, definido por `ADMIN_EMAIL` e `ADMIN_PASSWORD_HASH`.

1. Gere o hash: `bun run hash-password`. O script mostra a linha pronta para o `.env`, com os `$` escapados (o Bun expande `$` no `.env`).
2. Em produção (Railway), use o hash puro, sem as barras.
3. O login devolve um access token (JWT, enviado como `Bearer`) e grava o refresh token em um cookie `httpOnly`. O refresh é rotacionado a cada uso e, se um token antigo for reutilizado, a sessão é revogada.

O front (Next.js) guarda os tokens no servidor, como no Lynko.

### Login em duas etapas

Ativado no painel, em **Segurança**, com um app autenticador (Google Authenticator, Authy, 1Password). Exige `TOTP_ENCRYPTION_KEY`.

1. Com o 2FA ativo, `POST /auth/login` devolve `{ twoFactorRequired, challengeToken }` em vez do token. O desafio vale 5 minutos e deixa de valer se a senha mudar.
2. `POST /auth/login/two-factor` recebe o desafio e o código do app ou um código de recuperação. Cada código vale uma vez; 5 erros bloqueiam esse passo por 15 minutos.
3. Ativar encerra as outras sessões e devolve 10 códigos de recuperação, mostrados uma vez só. O segredo fica cifrado (AES-256-GCM) e os códigos, só em HMAC.

Erros contam juntos no login, ao desativar e ao trocar os códigos: 5 erros travam por 15 minutos. Os códigos de recuperação não dependem de `TOTP_ENCRYPTION_KEY`: se a chave mudar, o código do app para de funcionar (503), mas um código de recuperação ainda entra; desative e ative de novo. Se perder o celular e os códigos, apague a linha da tabela `two_factor` no banco para voltar ao login só com senha.

## Rotas

Só as rotas de `/admin` exigem `Authorization: Bearer <token>`. As outras são públicas; `/auth/refresh` e `/auth/logout` agem sobre o cookie do refresh token.

| Método             | Caminho                            | Faz                                                              |
| ------------------ | ---------------------------------- | ---------------------------------------------------------------- |
| GET                | `/health`                          | responde `{ "status": "ok" }`                                    |
| POST               | `/auth/login`                      | login (5 por minuto)                                             |
| POST               | `/auth/refresh`                    | troca o refresh token por um access token novo                   |
| POST               | `/auth/login/two-factor`           | segundo passo do login, com o código do app ou de recuperação    |
| POST               | `/auth/logout`                     | revoga a sessão                                                  |
| GET                | `/posts`                           | publicados: `page`, `limit`, `q`, `tag`, `from`, `to` e `order`  |
| GET                | `/posts/:slug`                     | post publicado com seções, blocos, referências, capa e posição   |
| GET                | `/tags`                            | tags com posts publicados e a contagem                           |
| GET                | `/site`                            | textos da home, rodapé e post em destaque                        |
| POST               | `/analytics/views/:slug`           | conta uma visita (30 por minuto por IP)                          |
| GET                | `/analytics/popular`               | posts mais vistos                                                |
| GET                | `/admin/posts`                     | posts com `status` e `q`, visitas por post e contagem por status |
| POST               | `/admin/posts`                     | cria um rascunho; o slug sai do título                           |
| GET, PATCH, DELETE | `/admin/posts/:id`                 | lê, edita (`null` limpa um campo) ou apaga um post               |
| PUT                | `/admin/posts/:id/content`         | substitui seções, blocos e referências                           |
| PUT                | `/admin/posts/:id/tags`            | define as tags do post                                           |
| POST               | `/admin/posts/:id/publish`         | publica (precisa de pelo menos um bloco)                         |
| POST               | `/admin/posts/:id/unpublish`       | volta para rascunho                                              |
| POST               | `/admin/posts/:id/linkedin`        | texto para o LinkedIn, com `mode` `ai` ou `template`             |
| GET, POST          | `/admin/tags`                      | lista e cria tags                                                |
| PATCH, DELETE      | `/admin/tags/:id`                  | renomeia e apaga uma tag                                         |
| GET                | `/admin/skills`                    | tags estudadas, com contagem e datas, para LinkedIn e currículo  |
| GET                | `/admin/two-factor`                | status do 2FA e códigos de recuperação restantes                 |
| POST               | `/admin/two-factor/setup`          | confere a senha e cria o segredo (QR code)                       |
| POST               | `/admin/two-factor/enable`         | ativa com um código do app e devolve os códigos de recuperação   |
| POST               | `/admin/two-factor/disable`        | desativa com senha e código                                      |
| POST               | `/admin/two-factor/recovery-codes` | troca os códigos de recuperação                                  |
| GET, PUT           | `/admin/site`                      | lê e substitui a configuração da home                            |
| POST               | `/admin/media/presign`             | cria a URL de upload direto ao S3                                |
| POST               | `/admin/media/:id/confirm`         | valida o arquivo enviado e o publica                             |
| GET, DELETE        | `/admin/media/:id`                 | lê ou apaga uma imagem (409 se algum post a usa)                 |
| GET                | `/admin/dashboard`                 | totais, visitas dos últimos 30 dias e posts mais vistos          |

### Filtros da lista pública

`GET /posts` aceita `limit` até 50, `tag` com até 10 slugs separados por vírgula (vale qualquer um), `from` e `to` (dia de publicação no horário de São Paulo, incluídos) e `order` (`recent`, padrão, ou `oldest`).

### Conteúdo de um post

`PUT /admin/posts/:id/content` recebe `sections` e `references`. Cada seção tem `label`, `title` e `blocks`. Tipos de bloco: `text`, `image`, `code`, `callout`, `cards` e `quote`. Blocos com o mesmo `groupId` na mesma seção ficam lado a lado.

### Upload de imagem

1. `POST /admin/media/presign` com `contentType`, `size` e, se quiser, `width`, `height` e `alt`.
2. `PUT` do arquivo na `uploadUrl` devolvida, com o mesmo `Content-Type`.
3. `POST /admin/media/:id/confirm`. A API confere o tamanho e os bytes iniciais e devolve a `url` da CDN.
4. Use o `id` como `mediaId` de um bloco de imagem ou como `coverMediaId` do post.

O bucket precisa de CORS liberando `PUT` a partir do domínio do front.

## Post para o LinkedIn

`POST /admin/posts/:id/linkedin` devolve o texto de um post publicado, sem gravar nada. No modo `template`, usa título, resumo e títulos das seções. No modo `ai`, envia o artigo para `{AI_BASE_URL}/chat/completions`; com a OpenAI, `AI_BASE_URL="https://api.openai.com/v1"`. A API acrescenta o link e as hashtags, e o total não passa de 3.000 caracteres. Limite de 10 pedidos por minuto. Responde 409 para rascunho, 503 sem IA configurada e 502 quando a IA falha.

## Cache

Redis nas rotas públicas. Localmente, `bun run docker:dev:up` na raiz e `REDIS_URL="redis://localhost:6379"`.

| Guardado                                                                         | Validade            |
| -------------------------------------------------------------------------------- | ------------------- |
| `GET /posts` (sem busca, datas ou várias tags), `/posts/:slug`, `/tags`, `/site` | `CACHE_TTL_SECONDS` |
| id do post usado ao contar uma visita                                            | `CACHE_TTL_SECONDS` |
| `GET /analytics/popular`                                                         | 5 minutos           |

Não são guardados: buscas (`q`), respostas de erro e as rotas de `/admin`.

- **Invalidação:** toda escrita em `/admin` (criar, editar, apagar, publicar) troca a geração do cache antes de responder. O próximo pedido reconstrói cada chave. Uma visita não invalida nada.
- **Reconstrução:** com a chave vazia ou a menos de 30 segundos de vencer, um único pedido consulta o banco, com um lock no Redis; os outros esperam o resultado.
- **Redis fora do ar:** a API responde pelo banco. Se uma invalidação falhar, o processo ignora o cache até conseguir fazê-la.
- **Mudança direta no banco** (script ou Drizzle Studio) não passa pela API: reinicie a API, que invalida o cache ao subir.

O Redis precisa da política `volatile-lru`, para o contador de geração nunca ser descartado.

## Banco de dados

O schema fica em [`src/db/schema.ts`](src/db/schema.ts), com as tabelas nomeadas `xSchema` e `...timestamps`:

| Tabela             | Guarda                                                               |
| ------------------ | -------------------------------------------------------------------- |
| `sessions`         | sessões de login e o hash do refresh token                           |
| `two_factor`       | segredo cifrado do app autenticador e tentativas erradas             |
| `recovery_codes`   | hash dos códigos de recuperação do 2FA                               |
| `posts`            | slug, título, resumo, status, período estudado, capa                 |
| `sections`         | seções de um post, com rótulo, título e posição                      |
| `blocks`           | blocos de uma seção; blocos com o mesmo `group_id` ficam lado a lado |
| `post_references`  | referências usadas no post                                           |
| `media`            | imagens enviadas ao S3, com status `pending`, `ready` ou `failed`    |
| `tags`             | tags de conhecimento (nome e slug únicos)                            |
| `post_tags`        | ligação entre posts e tags                                           |
| `post_views_daily` | visitas por post e por dia                                           |
| `site_settings`    | uma linha com a configuração da home, em JSON                        |

Depois de mudar o schema, gere e aplique uma migration nova. Uma migration já aplicada não é reescrita. O `db:generate` faz perguntas (renomear ou criar coluna), então rode em um terminal interativo.

```bash
bun run db:generate
```

```bash
bun run db:migrate
```

## Estrutura

Cada domínio fica em `src/modules/<dominio>/`, com dependência em uma direção:

| Arquivo                   | Responsabilidade                  |
| ------------------------- | --------------------------------- |
| `<dominio>.routes.ts`     | rota, schema e chamada ao service |
| `<dominio>.service.ts`    | regras de negócio                 |
| `<dominio>.repository.ts` | consultas Drizzle                 |
| `<dominio>.dto.ts`        | schemas Zod de entrada e saída    |

Módulos: `auth`, `health`, `tags`, `posts`, `linkedin`, `two-factor`, `site`, `media` e `analytics`. O código compartilhado fica em `src/shared`, os plugins em `src/plugins` e a configuração em `src/config`. Os módulos são registrados em `src/app.ts`.

## Deploy (Railway)

- `NODE_ENV=production`, `CORS_ORIGIN` com o domínio do front e `ADMIN_PASSWORD_HASH` sem escape.
- Adicione um Redis ao projeto, aponte `REDIS_URL` para ele e use `maxmemory-policy volatile-lru`.
- Defina `INTERNAL_API_SECRET` com o mesmo valor na API e no front. Em produção a API não sobe sem ele.
- Em produção a API confia no primeiro proxy para ler o IP do cliente (limites por IP). Confira o `X-Forwarded-For` depois do primeiro deploy.

## Testes

```bash
bun run test
```

Testes unitários em `tests/unit`, com repositórios em memória (`tests/unit/support`) e requisições via `app.inject`. O `tests/support/env.ts` define as variáveis de ambiente falsas usadas nos testes.
