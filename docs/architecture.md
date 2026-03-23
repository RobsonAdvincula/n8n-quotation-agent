# Technical Report — Quotation AI Agent

**Date:** March 2026
**Project:** Furniture Retail — Quotation Backoffice
**Built by:** Wise Pirates

---

## 1. Context

The client was using Microsoft Teams as the interface for an AI-powered quotation agent (n8n workflow). The decision was made to replace Teams with a dedicated web backoffice to:

- Eliminate dependency on Microsoft Teams as the chat interface
- Create a web backoffice with per-store access control
- Host code on GitHub with automated deploy via Railway

---

## 2. n8n Workflow Changes

### Nodes removed (8)
| Node | Type |
|------|------|
| Microsoft Teams Trigger | Entry trigger via Teams |
| Get Chat ID & Message ID | Teams ID extraction |
| Descodifica Mensagem | HTTP Request to Graph API |
| Limpa Formatação | Teams HTML cleanup |
| Microsoft Teams | Send reply to Teams |
| Create chat message (×3) | Agent tool nodes for Teams |

### Nodes added (3)
| Node | Function |
|------|----------|
| **Webhook** | POST trigger `/webhook/orcamentos` |
| **Normaliza Input** | Set node — extracts `chatInput`, `sessionId`, `loja` |
| **Respond to Webhook** | Returns `{ output }` to frontend |

### Current flow
```
Webhook (POST)
  → Normaliza Input
  → Filter (chatInput contains "#OR")
  → Switch (routing by product)
  → AI Agent (Headboards / Sofas / Beds / Mattresses / Tables / Sideboards)
  → Respond to Webhook + LOG + Supabase
```

### Webhook contract
```
POST /webhook/orcamentos

Body:
{
  "chatInput": "#OR Headboards [user message]",
  "sessionId": "uuid",
  "loja": "Store Name"
}

Response:
{
  "output": "AI agent response"
}
```

### Product routing (Switch node)
| Tag | Agent |
|-----|-------|
| `#OR Cabeceiras` | AI CABECEIRAS |
| `#OR Sofá` | AI SOFAS |
| `#OR Cama` | AI CAMAS |
| `#OR Sommier` | Mattress Assistant |
| `#OR Mesa jantar` | Tables Assistant |
| `#OR mesa de cabeceira` | Tables Assistant |
| `#OR aparador` | Sideboards Assistant |

---

## 3. Frontend — Quotation Backoffice

### Stack
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Database:** PostgreSQL
- **Containerization:** Docker (standalone build)
- **Deploy:** Railway

### Project structure
```
frontend/
├── Dockerfile
├── railway.json
├── next.config.js
├── package.json
├── .env.example
└── src/
    ├── app/
    │   ├── layout.tsx
    │   ├── page.tsx        ← chat interface
    │   ├── globals.css
    │   └── admin/
    │       └── page.tsx    ← admin panel
    ├── api/
    │   ├── auth/login/     ← POST authentication
    │   └── users/          ← GET/POST/DELETE user management
    └── lib/
        ├── config.ts       ← stores, categories, webhook URL
        └── db.ts           ← PostgreSQL connection + queries
```

### Database — `usuarios` table
```sql
CREATE TABLE usuarios (
  id         SERIAL PRIMARY KEY,
  email      TEXT UNIQUE NOT NULL,
  loja       TEXT NOT NULL,        -- store name or '*' for all
  role       TEXT DEFAULT 'user',  -- 'user' or 'admin'
  created_at TIMESTAMP DEFAULT NOW()
)
```

The table is auto-created on first boot. Admins defined in `ADMIN_EMAILS` are seeded automatically if the table is empty.

### Environment variables
| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXT_PUBLIC_N8N_WEBHOOK_URL` | n8n webhook endpoint |
| `ADMIN_EMAILS` | Comma-separated admin emails for initial seed |
| `PORT` | App port (default: 3000) |

---

## 4. Features

### Chat Interface (`/`)
- Email-based login — verified against PostgreSQL
- **Store** selector (dropdown — shows only user's stores)
- **Product/category** selector — auto-prepends `#OR` prefix
- Real-time chat with AI agent
- Animated loading indicator
- Enter to send, Shift+Enter for new line
- Session message history

### Access control
| User type | Access |
|-----------|--------|
| Admin | All stores |
| Store user | Assigned store only |

### Admin Panel (`/admin`)
- Restricted to `role = 'admin'` users
- Add, edit, remove users
- Full listing with creation date

### Design
- Dark navy + gold brand colors
- Client logo (favicon + login + topbar)
- "by Wise Pirates" footer
- Responsive

---

## 5. Infrastructure

```
Railway Project
├── n8n (primary)         → webhook endpoint
├── Postgres              → internal DB
├── Redis
├── Workers
└── quotation-backoffice  ← NEW (this project)
```

---

## 6. Deploy

Any code change triggers automatic redeploy:

```bash
git add .
git commit -m "description"
git push origin main
# Railway auto-redeploys via Dockerfile
```
