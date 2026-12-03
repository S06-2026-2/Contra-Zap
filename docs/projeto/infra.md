# Infra, CI/CD e operação

Gotchas aprofundados em `.claude/skills/devops/SKILL.md` e
`DEV.md` → "Docker", "CI/CD" e `docs/backlog.md` → "Backlog de operação". Rode
`bash diagnostico.sh` antes de depurar ambiente.

## Docker

`Dockerfile` multi-stage, **Node 22 Alpine** (a mesma do `.nvmrc`; o `engines` do `package.json` pede `>=22`, mínimo do `better-sqlite3`):

1. `frontend-builder`: `npm ci` em `public/app`, depois `COPY . .` (o front
   importa `conexao/` e `bots/`) e `npm run build` → `/app/public/dist`.
2. `backend-deps`: `apk add python3 make g++` e `npm ci --omit=dev` (o
   `better-sqlite3` precisa compilar no Alpine/musl).
3. Final: copia `node_modules`, `package.json`, `Server.js`, `GameStart.js`,
   `banco.json`, `conexao/`, `game/`, `bots/`, `observabilidade/` e o
   `public/dist`. `NODE_ENV=production`, `PORT=3000`, `HEALTHCHECK` em
   `/health`. **Pasta nova de back-end precisa entrar nessa lista explícita.**

Não troque a versão do Node sem confirmar compatibilidade com
`better-sqlite3` (Node < 22 dá segfault).

`docker-compose.yml`: monta `banco.sqlite` e `jwt.secret` como arquivos
(rode `touch banco.sqlite jwt.secret` antes do primeiro `up`, senão o Docker
cria diretórios).

## Variáveis de ambiente

| Variável | Onde | Efeito |
|---|---|---|
| `PORT` | `Server.js` | porta (default 3000) |
| `NODE_ENV` | `conexao/db.js` | `production` pula o seed de `banco.json` |
| `DB_PATH` | `conexao/db.js` | caminho do SQLite (default `banco.sqlite` na raiz) |
| `JWT_SECRET` | `conexao/jwt.js` | segredo do JWT (senão usa/gera `jwt.secret`) |
| `VERIFICAR_NOME_MAX`, `ENTRAR_MAX`, `CADASTRAR_MAX` | `Server.js` | tetos de rate limit por IP |
| `E2E_SERVIDOR_EXTERNO`, `CI`, `RELATORIO_TELAS` | `playwright.config.js`, testes | controle do E2E/relatório |
| `DOCS_PORT`, `JOGO_HOST`, `JOGO_PORT` | `docs/servir.js` | servidor da documentação de API |
| `EVAL_SEED`, `COM_FLAG_APOSTOU`, `COM_MEMORIA_CARTAS` | `training/env_bridge.js` | treino |
| `PYTHON` | `tests/paridade/motores.test.js` | executável do Python 3 do teste de paridade (opcional) |

## CI (`.github/workflows/ci.yml`)

Em push/PR para `main`: `docker-build` (imagem exportada como artifact) →
`test` (`npm ci` + `npm test`, Node do `.nvmrc` e Python 3.12, teto de 20 min) → em paralelo `docs` (lint OpenAPI
com Redocly, validação AsyncAPI, sobe o servidor e roda Newman na coleção do
Postman) e `e2e` (roda a imagem com `NODE_ENV=test`, banco temporário e rate
limits altos na porta 3100; Playwright com `E2E_SERVIDOR_EXTERNO=true`).

O job `e2e` roda em `ubuntu-24.04` fixo, não `ubuntu-latest`: o
`@playwright/test` 1.56.1 não instala Chromium no Ubuntu 26.04. Ao atualizar
o Playwright, confira o suporte antes de voltar pro `latest`. Os outros jobs
seguem em `ubuntu-latest`.

## Deploy (`.github/workflows/deploy.yml`)

O deploy automático do Railway não funciona em repositório de organização,
então quem publica é um workflow. Ele dispara:

- **depois do CI** (`workflow_run`): o CI terminou verde num push na `main`
  (ex.: merge de PR). É o caminho normal; o merge chega à produção em ~5 min
  (~4 do CI + ~1 do `railway up`). Se a `main` já avançou de novo, ele pula e
  deixa o deploy para o CI do commit mais novo;
- **todo dia às 03:00 de Brasília** (06:00 UTC), como reserva. O GitHub atrasa
  o cron em horas;
- **à mão** (`workflow_dispatch`), com a opção `forcar`.

Ele compara `HEAD` da `main` com a tag `ultimo-deploy`; se há commit novo,
o CI está verde nesse commit e não há trava de rollback, roda
`railway up --service ... --ci`, move `deploy-anterior` para o que estava no
ar e `ultimo-deploy` para o commit novo. Precisa do secret `RAILWAY_TOKEN` (e
opcionalmente da variável `RAILWAY_SERVICE`). `forcar` ignora CI, novidade e
trava.

## Rollback (`.github/workflows/rollback.yml`)

Só à mão (`gh workflow run rollback.yml [-f alvo=<sha|tag>]`); passo a passo
na skill `rollback`. Publica de novo `deploy-anterior` (ou o `alvo`) sem
esperar CI, em ~1 min, e:

| Tag | Depois do rollback |
|---|---|
| `ultimo-deploy`, `rollback-para` | o commit restaurado |
| `rollback-de` | o que estava no ar (mantida se já havia rollback em aberto) |

Enquanto `rollback-de` existir, o `deploy.yml` só publica quando cada commit
de primeiro nível de `rollback-para..rollback-de` (os merges) tiver um commit
na `main` com "This reverts commit <sha>"; nesse deploy as duas tags são
apagadas. Sem isso, o próximo deploy publicaria de novo o que foi desfeito.
Deploy e rollback dividem o grupo de concorrência `deploy-railway`.

## Observabilidade

- `observabilidade/metricas.js`: registro `prom-client` com métricas
  padrão de processo + `contrazap_partidas_ativas`,
  `contrazap_jogadores_conectados`, latência de decisão do bot etc. Exposto
  em `GET /metrics`. Só define métricas e exporta funções `registrar*`.
- `observabilidade/prometheus/`: imagem e config do Prometheus que faz scrape
  da produção.
- Logs ainda em `console.*` puro (backlog).

## Limitações conhecidas

Single-process com estado em memória (sem adapter do Socket.IO) → não escala
horizontalmente; restart derruba salas/partidas. Sem HTTPS próprio (fica a
cargo da plataforma).
