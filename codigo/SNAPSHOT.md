# Snapshot do Código — n8n Quotation AI Agent

> Gerado: 2026-09-08
> Commit de referência: `94c6470` (docs: add Results section with production metrics)
> Para regenerar: `git archive HEAD | tar -t`

---

## Árvore de ficheiros

```
n8n-quotation-agent/
├── README.md                             ← documentação pública do projecto
│
├── workflow/
│   └── agente-orcamentos-fabrica.json   ← workflow n8n completo (importável)
│
├── docs/
│   └── architecture.md                  ← relatório técnico completo (migração Teams → Webhook)
│
├── frontend/
│   ├── .env.example                     ← variáveis de ambiente necessárias (nomes, sem valores)
│   ├── .gitignore                       ← inclui .env.local
│   ├── Dockerfile                       ← build standalone Next.js para Railway
│   ├── next.config.js                   ← output: 'standalone' obrigatório
│   ├── next-env.d.ts
│   ├── package.json
│   ├── railway.json                     ← configuração de deploy Railway
│   ├── tsconfig.json
│   └── src/
│       ├── app/
│       │   ├── globals.css              ← estilos globais (dark navy + gold)
│       │   ├── layout.tsx               ← layout raiz
│       │   ├── page.tsx                 ← interface de chat (login + selector loja/categoria + chat)
│       │   ├── admin/
│       │   │   └── page.tsx             ← admin panel (CRUD utilizadores)
│       │   └── api/
│       │       ├── auth/login/
│       │       │   └── route.ts         ← POST /api/auth/login — verifica email na DB
│       │       └── users/
│       │           └── route.ts         ← GET/POST/DELETE /api/users — gestão de utilizadores
│       └── lib/
│           ├── config.ts                ← ALL_STORES (6 lojas) + PRODUCT_CATEGORIES (7 categorias) + N8N_WEBHOOK_URL
│           └── db.ts                    ← initDb + getUsuario + getAllUsuarios + upsertUsuario + deleteUsuario
│
├── 01-planeamento/
│   └── plano-estrategico-2026-03-27.md
├── 02-arquitectura/
│   └── arquitectura.md
├── 03-seguranca-e-privacidade/
│   └── seguranca-assessment.md
├── 04-observabilidade/
│   └── observabilidade.md
├── 05-autenticacao/
│   └── autenticacao.md
├── 06-avaliacao-baterias/
│   └── baterias.md
├── 07-deploy-e-operacao/
│   └── runbook-deploy.md
├── 08-cliente-e-demo/
│   └── demo.md
├── 09-decisoes-e-licoes/
│   └── decisoes-de-arquitectura.md
└── codigo/
    └── SNAPSHOT.md                       ← este ficheiro
```

---

## Ficheiros chave e o que contêm

| Ficheiro | Conteúdo relevante |
|---|---|
| `workflow/agente-orcamentos-fabrica.json` | Workflow n8n completo: Webhook, Normaliza Input, Filter (#OR), Switch (7 rotas), 7 AI Agents, Respond to Webhook, LOG, Supabase |
| `frontend/src/lib/config.ts` | `ALL_STORES` (Fábrica, Lisboa, Sintra, Cascais, Setúbal, Almada) + `PRODUCT_CATEGORIES` (7 categorias com tags #OR) |
| `frontend/src/lib/db.ts` | `initDb` (auto-cria tabela + seed admins) + `getUsuario` + `getAllUsuarios` + `upsertUsuario` + `deleteUsuario` |
| `frontend/src/app/api/auth/login/route.ts` | POST login — verifica email na DB, retorna `{ email, loja, role }` |
| `frontend/src/app/api/users/route.ts` | GET/POST/DELETE utilizadores — só para admins |
| `frontend/Dockerfile` | Build multi-stage: `node:20-alpine` builder + runner com standalone output |
| `frontend/railway.json` | Configuração de deploy Railway |
| `docs/architecture.md` | Relatório técnico completo: contexto, nós removidos/adicionados, contrato webhook, schema DB, env vars |

---

## Símbolos importantes (com referência de linha)

| Símbolo | Ficheiro | Linha |
|---|---|---|
| `ALL_STORES` | `frontend/src/lib/config.ts` | :1 |
| `PRODUCT_CATEGORIES` | `frontend/src/lib/config.ts` | :3 |
| `N8N_WEBHOOK_URL` | `frontend/src/lib/config.ts` | :13 |
| `initDb()` | `frontend/src/lib/db.ts` | :5 |
| Seed admins | `frontend/src/lib/db.ts` | :16–26 |
| `getUsuario()` | `frontend/src/lib/db.ts` | :29 |
| `getAllUsuarios()` | `frontend/src/lib/db.ts` | :36 |
| `upsertUsuario()` | `frontend/src/lib/db.ts` | :40 |
| `deleteUsuario()` | `frontend/src/lib/db.ts` | :47 |

---

## Instruções para regenerar

```bash
# Árvore completa
git archive HEAD | tar -t

# Só o código frontend
find ./frontend/src -type f | sort

# Ver diff desde o último snapshot
git diff 94c6470 HEAD --name-only
```
