# Runbook de Deploy e Operação — n8n Quotation AI Agent

> Actualizado: 2026-09-08

---

## 1. Topologia

```mermaid
flowchart TD
    Staff["Staff da loja\n(browser)"] --> FE["quotation-backoffice\nNext.js 14 — Railway\n(Docker standalone)"]
    FE -->|"DATABASE_URL"| PG["PostgreSQL\nRailway (interno)"]
    FE -->|"NEXT_PUBLIC_N8N_WEBHOOK_URL"| n8n["n8n\nRailway (existente)"]
    n8n -->|"OpenAI API key"| OpenAI["OpenAI API\n(via n8n AI nodes)"]
    n8n -->|"Supabase key"| SB["Supabase\n(logs de sessão)"]
    n8n --> n8n_redis["Redis\nRailway (existente)"]

    style FE fill:#000,color:#fff
    style n8n fill:#ea4b35,color:#fff
    style PG fill:#336791,color:#fff
```

**Serviços Railway neste projecto:**
- `quotation-backoffice` — Next.js frontend (novo, criado para este projecto)
- `n8n` — instância n8n existente do cliente
- `PostgreSQL` — Railway Postgres interno
- `Redis` — existente (usado pelo n8n, não pelo backoffice directamente)

---

## 2. Identificadores do ambiente

| Componente | Como identificar |
|---|---|
| Railway Project | Aceder a railway.app → projecto do cliente |
| Serviço frontend | `quotation-backoffice` no projecto Railway |
| Serviço n8n | Serviço `n8n` no mesmo projecto Railway |
| PostgreSQL | Serviço `Postgres` → Connection String |
| Supabase project | Ver credenciais n8n (não expostas aqui) |

---

## 3. Variáveis de ambiente (nomes e origem; nunca os valores)

### Frontend (`quotation-backoffice` no Railway)

| Variável | Origem | Onde está |
|---|---|---|
| `DATABASE_URL` | Railway Postgres (gerado automaticamente) | Railway → quotation-backoffice → Variables |
| `NEXT_PUBLIC_N8N_WEBHOOK_URL` | URL do webhook n8n em produção | Railway → quotation-backoffice → Variables |
| `ADMIN_EMAILS` | Lista de emails admin (separados por vírgula) | Railway → quotation-backoffice → Variables |
| `PORT` | Railway define automaticamente | Railway injected |

### n8n workflow (credentials n8n)

| Credencial | Tipo | Acesso a |
|---|---|---|
| OpenAI API | API Key | GPT-4o para os 7 agentes |
| Supabase | API Key | Logging de sessões |

---

## 4. Dockerfile

`frontend/Dockerfile` — build standalone Next.js:

```dockerfile
# Build stage
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
```

**Nota:** `next.config.js` deve ter `output: 'standalone'` para este Dockerfile funcionar.

---

## 5. Comandos do dia a dia

### Ver estado do deploy
```bash
# Verificar último deploy
railway status

# Ver logs em tempo real
railway logs --service quotation-backoffice
```

### Deploy manual (novo commit)
```bash
git add frontend/
git commit -m "descricao da alteracao"
git push origin main
# Railway auto-redeploy via Dockerfile
```

### Verificar que deploy foi aplicado
```bash
# Confirmar commit no origin
git log origin/main --oneline -3

# Verificar health da aplicação
curl https://[url-railway]/api/health
```

### Adicionar utilizador via SQL (emergência)
```sql
-- Ligar ao PostgreSQL Railway (via Railway CLI ou console)
INSERT INTO usuarios (email, loja, role)
VALUES ('novo@email.com', 'Lisboa', 'user');
```

### Importar workflow n8n (novo ambiente)
1. Abrir n8n → Workflows → Import
2. Upload `workflow/agente-orcamentos-fabrica.json`
3. Configurar credentials OpenAI e Supabase
4. Actualizar URL do webhook em `NEXT_PUBLIC_N8N_WEBHOOK_URL`
5. Activar workflow
6. Testar com mensagem `#OR Cabeceiras teste`

---

## 6. Procedimentos de incidente

### Frontend Railway down (503/timeout)

1. Verificar Railway dashboard → `quotation-backoffice` → status
2. Ver logs: `railway logs --service quotation-backoffice`
3. Verificar se build falhou (erro no Dockerfile ou dependências)
4. Se crash: verificar `DATABASE_URL` está correcta nas env vars
5. Redeploy manual: Railway → quotation-backoffice → Deploy → Redeploy

### Webhook n8n não responde (staff sem resposta > 30s)

1. Verificar painel n8n → workflow "Agente Orçamentos" → está activo?
2. Verificar execuções recentes — há erros?
3. Verificar URL do webhook em `NEXT_PUBLIC_N8N_WEBHOOK_URL` no Railway
4. Testar webhook directamente:
   ```bash
   curl -X POST [N8N_WEBHOOK_URL] \
     -H "Content-Type: application/json" \
     -d '{"chatInput": "#OR Cabeceiras teste", "sessionId": "test-123", "loja": "Lisboa"}'
   ```
5. Se n8n Railway down: verificar serviço n8n no Railway dashboard

### Utilizador não consegue fazer login

1. Verificar se email existe na DB:
   ```sql
   SELECT * FROM usuarios WHERE email = 'email@empresa.com';
   ```
2. Se não existe: adicionar via admin panel ou SQL (ver secção 5)
3. Se existe mas login falha: verificar logs Railway do frontend

### Routing incorrecto (mensagem vai para agente errado)

1. Verificar se prefixo `#OR` está correcto em `frontend/src/lib/config.ts`
2. Verificar Switch node no n8n — condição do case correcto?
3. Testar directamente via curl com o prefixo problemático

---

## 7. Rotação de credenciais

| Credencial | Frequência | Processo |
|---|---|---|
| `DATABASE_URL` (PostgreSQL) | Se comprometida | 1. Gerar nova password Railway → 2. Actualizar env var `DATABASE_URL` → 3. Redeploy frontend → 4. Verificar login funciona |
| OpenAI API key (n8n) | Anualmente ou se comprometida | 1. Gerar nova chave em platform.openai.com → 2. Actualizar credential n8n → 3. Testar com mensagem de teste → 4. Invalidar chave antiga |
| Supabase key (n8n) | Se comprometida | Revogar em Supabase → gerar nova → actualizar credential n8n |

---

## 8. Retenção de dados

| Dados | Retenção | Processo |
|---|---|---|
| Tabela `usuarios` | Permanente | Sem cron de limpeza — utilizadores removidos manualmente via admin panel |
| Logs de sessão Supabase | Não definida | Definir política de retenção com cliente |
| Logs Railway | 30 dias (Railway Pro) | Sem persistência externa configurada |
| Logs n8n | 7 dias (por defeito) | Sem persistência externa configurada |

---

## 9. Migração futura

| Condição | Migração para |
|---|---|
| Expansão a mais lojas | Adicionar linha em `frontend/src/lib/config.ts` + utilizador na DB |
| Integração com stock em tempo real | API REST dos agentes n8n extensível com nó HTTP Request |
| Auth com password | Adicionar campo `password_hash` na tabela `usuarios` + bcrypt no login route |
| OIDC (staff externo) | Substituir auth custom por NextAuth.js + provider OIDC |
| Multi-tenant (vários clientes) | Adicionar campo `tenant_id` na tabela + isolamento por tenant |
