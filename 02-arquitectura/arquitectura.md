# Arquitectura — n8n Quotation AI Agent

> Actualizado: 2026-09-08 — reflecte o estado real em produção.

---

## Em uma imagem

```mermaid
flowchart TD
    Staff["Staff da loja\n(browser)"] --> FE["Next.js 14 Frontend\nRailway — Docker"]
    FE -->|"POST /webhook/orcamentos\n{chatInput, sessionId, loja}"| WH["n8n Webhook\nRailway"]
    WH --> NI["Normaliza Input\n(Set node)"]
    NI --> F["Filter\n#OR obrigatório"]
    F -->|"sem #OR"| REJ["Rejeitado\n(sem resposta)"]
    F -->|"com #OR"| SW["Switch\n(routing por produto)"]
    SW -->|"#OR Cabeceiras"| A1["AI Agent\nCabeceiras"]
    SW -->|"#OR Sofá"| A2["AI Agent\nSofás"]
    SW -->|"#OR Cama"| A3["AI Agent\nCamas"]
    SW -->|"#OR Sommier"| A4["AI Agent\nSommiers"]
    SW -->|"#OR Mesa jantar"| A5["AI Agent\nMesas Jantar"]
    SW -->|"#OR mesa de cabeceira"| A6["AI Agent\nMesas Cabeceira"]
    SW -->|"#OR aparador"| A7["AI Agent\nAparadores"]
    A1 & A2 & A3 & A4 & A5 & A6 & A7 --> R["Respond to Webhook\n{output}"]
    A1 & A2 & A3 & A4 & A5 & A6 & A7 --> LOG["LOG\n+ Supabase"]
    R --> FE
    FE --> Staff

    style FE fill:#000,color:#fff
    style WH fill:#ea4b35,color:#fff
    style A1 fill:#10a37f,color:#fff
    style A2 fill:#10a37f,color:#fff
    style A3 fill:#10a37f,color:#fff
    style A4 fill:#10a37f,color:#fff
    style A5 fill:#10a37f,color:#fff
    style A6 fill:#10a37f,color:#fff
    style A7 fill:#10a37f,color:#fff
```

---

## Um turno completo do início ao fim

```mermaid
sequenceDiagram
    participant Staff as Staff (browser)
    participant FE as Next.js Frontend
    participant DB as PostgreSQL
    participant WH as n8n Webhook
    participant AI as AI Agent (OpenAI)
    participant SB as Supabase (logs)

    Staff->>FE: Login (email)
    FE->>DB: SELECT * FROM usuarios WHERE email = ?
    DB->>FE: { email, loja, role }
    FE->>Staff: Mostra selector de loja + categoria

    Staff->>FE: Selecciona categoria + envia mensagem
    FE->>FE: Prepend #OR [categoria] à mensagem
    FE->>WH: POST { chatInput: "#OR Cabeceiras [msg]", sessionId, loja }
    WH->>WH: Normaliza Input → Filter (#OR presente)
    WH->>WH: Switch → route para AI Cabeceiras
    WH->>AI: Prompt especializado + mensagem do staff
    AI->>WH: Resposta de orçamento
    WH->>SB: LOG sessão
    WH->>FE: { output: "resposta do agente" }
    FE->>Staff: Mostra resposta no chat
```

---

## Regra que organiza tudo

**Routing determinístico antes de qualquer IA.** O Switch node do n8n roteia com base no prefixo `#OR` — não há ambiguidade, não há modelo a decidir para onde vai a mensagem. A IA só entra depois do routing. O frontend prepend o prefixo automaticamente ao seleccionar categoria — o utilizador nunca o digita.

---

## Contrato do webhook

```
POST /webhook/orcamentos
Content-Type: application/json

Body:
{
  "chatInput": "#OR Cabeceiras [mensagem do staff]",
  "sessionId": "uuid-v4",
  "loja": "Lisboa"
}

Response 200:
{
  "output": "[resposta do agente AI]"
}
```

---

## Base de dados — tabela `usuarios`

```sql
CREATE TABLE IF NOT EXISTS usuarios (
  id         SERIAL PRIMARY KEY,
  email      TEXT UNIQUE NOT NULL,
  loja       TEXT NOT NULL,        -- nome da loja ou '*' para todas
  role       TEXT NOT NULL DEFAULT 'user',  -- 'user' ou 'admin'
  created_at TIMESTAMP DEFAULT NOW()
);
```

- Auto-criada no primeiro boot (`frontend/src/lib/db.ts:4-13`)
- Admins seed via `ADMIN_EMAILS` env var se tabela vazia (`frontend/src/lib/db.ts:16-26`)
- Isolamento: queries de loja filtram por `loja = ?` — staff não vê dados de outras lojas

---

## Lojas activas e categorias de routing

**Lojas** (`frontend/src/lib/config.ts:1`): Fábrica, Lisboa, Sintra, Cascais, Setúbal, Almada

**Routing** (`frontend/src/lib/config.ts:3-11`):

| Tag | Agente |
|---|---|
| `#OR Cabeceiras` | AI Agent Cabeceiras |
| `#OR Sofá` | AI Agent Sofás |
| `#OR Cama` | AI Agent Camas |
| `#OR Sommier` | AI Agent Sommiers |
| `#OR Mesa jantar` | AI Agent Mesas Jantar |
| `#OR mesa de cabeceira` | AI Agent Mesas Cabeceira |
| `#OR aparador` | AI Agent Aparadores |

---

## Decisões que não são negociáveis

1. **Prefixo #OR gerado pelo frontend** — o utilizador selecciona categoria; o sistema adiciona o prefixo. Zero risco de mensagem mal roteada por erro de digitação.
2. **Isolamento por loja na query SQL** — não apenas no frontend. Defence in depth.
3. **Admins seeds via env var** — não há setup manual de BD no Railway.
4. **Docker standalone build** — `output: 'standalone'` em `next.config.js` para imagem mínima no Railway.
5. **Um agente por categoria** — prompts especializados por produto, não agente genérico com tools.
6. **Logging obrigatório** — toda a sessão é registada em Supabase antes de responder ao webhook.
