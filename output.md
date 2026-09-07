# Output — n8n Quotation AI Agent

Registo cronológico de decisões, desvios e acontecimentos relevantes.

---

## Dia 1 — 2026-03-27 (migração Teams → Webhook)

| Entrega | Estado | Prova |
|---|---|---|
| 8 nós Microsoft Teams removidos do workflow | Feito | `docs/architecture.md` §2 |
| Webhook trigger `/webhook/orcamentos` adicionado | Feito | contrato documentado |
| Nó Normaliza Input (extrai chatInput, sessionId, loja) | Feito | workflow activo |
| Nó Respond to Webhook | Feito | retorna `{ output }` |

### Desvios e notas
- Teams removido na totalidade — nenhum nó híbrido mantido. Decisão limpa, sem dependência residual da Microsoft Graph API.
- Contrato do webhook fixado antes de escrever o frontend: `{ chatInput, sessionId, loja }` → `{ output }`.

---

## Dia 2 — 2026-03-28 (routing 7 agentes)

| Entrega | Estado | Prova |
|---|---|---|
| Filter node (#OR prefix obrigatório) | Feito | mensagens sem #OR rejeitadas |
| Switch node com 7 rotas por tag de produto | Feito | `docs/architecture.md` §2 routing table |
| 7 agentes AI em funcionamento | Feito | Cabeceiras, Sofás, Camas, Sommiers, Mesas, Mesas Cabeceira, Aparadores |
| Testes de routing com mensagens de teste | Feito | 7/7 rotas validadas |

### Desvios e notas
- Decidido ter um agente por categoria (não um agente universal com tools). Razão: prompts especializados dão melhor qualidade de orçamento por produto. Cada agente tem contexto de produto próprio.
- O prefixo `#OR` é gerado automaticamente pelo frontend ao seleccionar categoria — o utilizador nunca digita o prefixo manualmente.

---

## Dia 3 — 2026-03-29 (frontend Next.js 14)

| Entrega | Estado | Prova |
|---|---|---|
| Login por email (verifica PostgreSQL) | Feito | `frontend/src/app/api/auth/login/route.ts` |
| Selector de loja (apenas loja do utilizador) | Feito | `frontend/src/app/page.tsx` |
| Selector de categoria (prepend #OR automático) | Feito | `frontend/src/lib/config.ts` |
| Chat em tempo real com indicador de loading | Feito | animação frontend |

### Desvios e notas
- Auth email-only decidida após análise: staff é um conjunto controlado de emails corporativos. Password adicional aumentaria fricção sem valor de segurança material para ferramenta interna.
- Decisão: isolamento por loja implementado na query PostgreSQL, não só no frontend (defence in depth).

---

## Dia 4 — 2026-03-30 (admin panel + controlo de acesso)

| Entrega | Estado | Prova |
|---|---|---|
| Admin panel em `/admin` | Feito | `frontend/src/app/admin/page.tsx` |
| CRUD utilizadores (add/edit/remove) | Feito | `frontend/src/app/api/users/route.ts` |
| Seed automático de admins via ADMIN_EMAILS | Feito | `frontend/src/lib/db.ts:16-26` |
| Tabela `usuarios` auto-criada no primeiro boot | Feito | `frontend/src/lib/db.ts:4-13` |

### Desvios e notas
- Auto-seed de admins via env var elimina setup manual da BD no primeiro deploy. Solução elegante para Railway.

---

## Dia 5 — 2026-03-31 (Docker + Railway + go-live)

| Entrega | Estado | Prova |
|---|---|---|
| Dockerfile standalone Next.js | Feito | `frontend/Dockerfile` |
| `railway.json` configurado | Feito | `frontend/railway.json` |
| Deploy Railway activo | Feito | em produção |
| Testes end-to-end com staff real | Feito | 6 lojas activas |

### Desvios e notas
- Confirmado: Railway auto-deploy via GitHub funciona para este projecto (Dockerfile presente). Registado como excepção à regra geral de preferir `railway up --detach` para projetos sem Dockerfile bem definido.

---

## Sessão de dossier — 2026-09-08

| Entrega | Estado | Prova |
|---|---|---|
| Estrutura projeto-padrão aplicada | Feito | 9 pastas + ficheiros dossier |
| Conteúdo real em todos os documentos | Feito | sem placeholders |

### Desvios e notas
- Repo já tinha 9 pastas criadas. Conteúdo adicionado com base no código e documentação existente.
