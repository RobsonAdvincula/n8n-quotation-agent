# Assessment de Segurança — n8n Quotation AI Agent

> Actualizado: 2026-09-08

---

## Lethal Trifecta (Palo Alto)

| Vértice | Presente? | Onde | Mitigação |
|---|---|---|---|
| Acesso a dados privados | Sim (limitado) | Base de dados PostgreSQL com utilizadores e lojas; logs Supabase de sessões | Acesso à DB via DATABASE_URL em env var Railway; não exposto publicamente; queries parametrizadas (sem SQL injection) |
| Exposição a conteúdo não confiável | Sim | Mensagens de staff enviadas ao agente AI | Staff é conjunto controlado de emails corporativos; mensagens são de orçamento (produto, dimensão, cor) — baixo risco de injecção adversarial |
| Comunicação/escrita externa | Sim | Agente AI responde ao staff; LOG para Supabase | Resposta apenas para o utilizador que enviou a mensagem; Supabase em conta controlada; sem escrita em sistemas externos |

**Veredicto: ISOLADO**

Dois vértices com mitigações sólidas; terceiro (escrita externa) limitado a resposta ao utilizador e log interno. Sem execução de código, sem acção em sistemas externos baseada em conteúdo de mensagem.

**O que seria necessário para SANDBOX:** guardrails de output (verificar que resposta não contém instruções ou dados de outras lojas), auditoria de sessões com alerta automático por anomalia, e re-autenticação periódica.

---

## Isolamento por loja — controlo crítico

O isolamento por loja é o controlo de segurança mais crítico deste sistema.

| Camada | Controlo | Implementação |
|---|---|---|
| Frontend | Selector de loja mostra só loja do utilizador | `frontend/src/app/page.tsx` |
| API | Query SQL filtra por loja do utilizador autenticado | `frontend/src/lib/db.ts:getUsuario` |
| n8n | Campo `loja` passa no body do webhook — agente tem contexto de loja | `docs/architecture.md` §2 |
| Admin | Apenas `role = 'admin'` acede ao `/admin` | `frontend/src/app/admin/page.tsx` |

**O que falta:** teste automático de isolamento (staff de loja A não deve receber resposta com dados de loja B). Actualmente validado manualmente.

---

## OWASP LLM Top 10

| Risco | Controlo | Estado |
|---|---|---|
| LLM01 Prompt injection | Mensagens de staff são de orçamento (produto, dimensão, cor); prefixo #OR é gerado pelo sistema, não pelo utilizador | Mitigado por design |
| LLM02 Sensitive info disclosure | Agentes têm contexto de produto — sem acesso a dados de outras lojas ou utilizadores | Mitigado |
| LLM05 Improper output handling | Resposta do agente é string simples passada ao frontend; sem execução de código | Mitigado |
| LLM06 Excessive agency | Agentes só respondem — sem ferramentas de escrita em sistemas externos | Mitigado |
| LLM07 System prompt leakage | Prompts dos agentes residem no n8n self-hosted; não expostos no frontend | Mitigado |
| LLM09 Misinformation | Agentes podem dar preços incorrectos — sem validação contra catálogo real | Em aberto — sem integração com stock/preços em tempo real |
| LLM10 Unbounded consumption | Webhook só acessível via frontend autenticado; sem endpoint público | Mitigado |

---

## Scan de credenciais (2026-09-08)

- `frontend/.env.example` no repo — contém apenas nomes de variáveis, sem valores
- `DATABASE_URL`, `ADMIN_EMAILS`, `NEXT_PUBLIC_N8N_WEBHOOK_URL` configuradas nas env vars Railway
- Credenciais OpenAI configuradas no n8n (não no repo)
- `frontend/.gitignore` inclui `.env.local`
- Resultado: sem credenciais expostas no código ou histórico git

---

## O que fica em aberto

1. **Preços desactualizados** — agentes AI respondem com base em conhecimento do prompt, sem acesso ao catálogo em tempo real. Staff deve verificar preços no sistema de gestão.
2. **Auth email-only** — sem password. Adequado para staff interno controlado. Se sistema abrir a externos, necessário adicionar autenticação mais forte.
3. **Auditoria de respostas** — logs em Supabase registam sessão mas não há alertas automáticos por anomalia (ex: resposta com dados de outra loja).
4. **Rotação de credenciais OpenAI** — não documentada. Sem processo formal de rotação.

---

## Privacidade — facto vs intenção

| Regra | Estado | Evidência |
|---|---|---|
| Staff só vê dados da sua loja | VERIFICADO — query SQL filtra por loja | `frontend/src/lib/db.ts:getUsuario` |
| Mensagens de orçamento não contêm dados pessoais de clientes finais | INTENÇÃO — depende de comportamento do staff | Não verificado programaticamente |
| Logs Supabase acessíveis só a admins | INTENÇÃO — depende de configuração Supabase | Não verificado programaticamente |
| OpenAI não usa mensagens de orçamento para treino | INTENÇÃO — coberto por termos API | Política OpenAI API |
