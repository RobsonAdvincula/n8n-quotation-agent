# n8n Quotation AI Agent + Web Backoffice

> A production AI agent for furniture retail quotations, replacing a Microsoft Teams integration with a dedicated web backoffice. Built with n8n, Next.js, PostgreSQL, and deployed on Railway.

![n8n](https://img.shields.io/badge/n8n-workflow-orange)
![Next.js](https://img.shields.io/badge/Next.js-14-black)
![TypeScript](https://img.shields.io/badge/TypeScript-blue)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-database-336791)
![Railway](https://img.shields.io/badge/Deploy-Railway-blueviolet)
![License](https://img.shields.io/badge/license-MIT-lightgrey)

---

## What It Does

A fully operational quotation system where store staff chat with an AI agent to generate product quotes across multiple product lines:

- **Multi-product routing** — one webhook, 7 AI agents (headboards, sofas, beds, mattresses, tables, bedside tables, sideboards)
- **Per-store access control** — staff only see their own store
- **Admin panel** — add/edit/remove users, assign stores and roles
- **Session logging** — all interactions stored in Supabase for audit
- **Real-time chat UI** — branded interface, animated loading, keyboard shortcuts

---

## Results

Deployed in production for a furniture retail group (North Portugal — client anonymised):

| Metric | Before | After |
|--------|--------|-------|
| Quotation channel | Microsoft Teams (manual) | Dedicated web backoffice |
| Routing | Manual — person selects agent | Automatic via `#OR` prefix |
| Product lines covered | Handled case by case | 7 agents, always available |
| Response to staff | Minutes to hours | < 30 seconds |
| Access control | None | Per-store login |
| Audit trail | None | Full session log in Supabase |

- **7 AI agents** in production, one per product category
- **Zero manual routing** — single webhook dispatches to the right agent automatically
- **Multiple stores** — each with isolated access; staff only see their own store data
- **All interactions logged** — full audit trail for every quotation session

---

## Architecture

```
Store Staff
    │
    ▼
Next.js Frontend (Railway)
    │  POST { chatInput, sessionId, loja }
    ▼
n8n Webhook
    │
    ├── Filter (#OR prefix check)
    │
    └── Switch (product routing)
         ├── #OR Cabeceiras  → AI Agent (Headboards)
         ├── #OR Sofá        → AI Agent (Sofas)
         ├── #OR Cama        → AI Agent (Beds)
         ├── #OR Sommier     → AI Agent (Mattresses)
         ├── #OR Mesa jantar → AI Agent (Dining Tables)
         ├── #OR mesa de cabeceira → AI Agent (Bedside Tables)
         └── #OR aparador    → AI Agent (Sideboards)
              │
              ▼
         Respond to Webhook + LOG + Supabase
```

---

## Stack

| Layer | Technology |
|-------|------------|
| Orchestration | n8n (self-hosted on Railway) |
| Frontend | Next.js 14, TypeScript, App Router |
| Auth | Email lookup (PostgreSQL) |
| Database | PostgreSQL (Railway) |
| AI | OpenAI (via n8n AI Agent nodes) |
| Deploy | Railway + Docker |
| Version control | GitHub (auto-deploy on push) |

---

## Project Structure

```
n8n-quotation-agent/
├── workflow/
│   └── agente-orcamentos-fabrica.json   ← n8n workflow (import-ready)
├── frontend/
│   ├── Dockerfile
│   ├── docker-compose.yml               ← local dev
│   ├── railway.json
│   ├── .env.example
│   └── src/
│       ├── app/
│       │   ├── page.tsx                 ← chat interface
│       │   └── admin/page.tsx           ← admin panel
│       ├── app/api/
│       │   ├── auth/login/route.ts      ← POST login
│       │   └── users/route.ts           ← user CRUD
│       └── lib/
│           ├── config.ts                ← stores + categories
│           └── db.ts                    ← PostgreSQL queries
└── docs/
    └── architecture.md                  ← full technical writeup
```

---

## Getting Started

### 1. Import the n8n workflow

Import `workflow/agente-orcamentos-fabrica.json` into your n8n instance and configure:
- Your AI credentials (OpenAI or compatible)
- Google Sheets / Supabase connections (for logging)

### 2. Set up the frontend

```bash
cd frontend
cp .env.example .env.local
# Fill in your values
npm install
npm run dev
```

### 3. Environment variables

```env
DATABASE_URL=postgresql://user:password@host:5432/dbname
NEXT_PUBLIC_N8N_WEBHOOK_URL=https://your-n8n-instance.com/webhook/orcamentos
ADMIN_EMAILS=admin@yourcompany.com
```

### 4. Docker (local)

```bash
cd frontend
docker-compose up
```

### 5. Deploy to Railway

Push to GitHub — Railway auto-deploys via the Dockerfile.

---

## Key Design Decisions

- **No passwords** — auth is email-only, relying on controlled email lists. Simple and suitable for internal staff tools.
- **`#OR` prefix routing** — allows the same webhook to serve multiple product agents without extra infrastructure.
- **Standalone Next.js build** — Docker image uses `output: 'standalone'` for minimal footprint on Railway.
- **Auto-seed admins** — on first boot, `ADMIN_EMAILS` env var seeds the admin users, removing the need for manual DB setup.

---

## License

MIT — free to use, adapt, and build on.

---

*Built by [Robson Advincula](https://linkedin.com/in/robsonadvincula) — AI & Automation Consultant*
