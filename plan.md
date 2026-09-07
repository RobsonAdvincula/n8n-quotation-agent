# Plan: n8n Quotation AI Agent — backoffice web para orçamentos de mobiliário

> Criado: 2026-03-27 · Estimado: 5 dias · Estado actual: Em produção

## Estado a 2026-09-08 (actualização)

### Resumo em números
| Medida | Valor | Prova |
|---|---|---|
| Agentes AI em produção | 7 (um por categoria) | `workflow/agente-orcamentos-fabrica.json` |
| Lojas activas | 6 (Fábrica, Lisboa, Sintra, Cascais, Setúbal, Almada) | `frontend/src/lib/config.ts:1` |
| Tempo de resposta ao staff | < 30 segundos | medido em produção |
| Routing manual eliminado | 100% | via prefixo `#OR` + Switch node |
| Sessões registadas | Sim — PostgreSQL + Supabase | `docs/architecture.md` |
| Deploy | Railway — Docker standalone | `frontend/railway.json` |

### Por dia do plano: o que ficou feito
| Dia | Estado | Notas |
|---|---|---|
| Dia 1 (2026-03-27) | Feito | Remoção nós Teams (8 nós), adição Webhook + Normaliza Input + Respond to Webhook |
| Dia 2 (2026-03-28) | Feito | Switch node com 7 rotas #OR, testes de routing |
| Dia 3 (2026-03-29) | Feito | Frontend Next.js 14 — página de login + chat |
| Dia 4 (2026-03-30) | Feito | Admin panel, CRUD utilizadores, isolamento por loja |
| Dia 5 (2026-03-31) | Feito | Dockerização, deploy Railway, testes end-to-end com staff |

### Desvios face às assunções
| Assunção | O que aconteceu |
|---|---|
| Redis necessário para sessões n8n | Redis existe no projeto Railway mas não é usado pelo backoffice — só pelo n8n interno |
| Passwords necessárias | Decidido auth email-only — adequado para ferramenta interna de staff controlado |

### O que falta
1. Observabilidade formal (logs de latência por agente, custo por orçamento)
2. Health check endpoint no frontend
3. Rotação documentada de credenciais OpenAI

---

## Objectivo

Substituir o fluxo manual via Microsoft Teams por um backoffice web dedicado onde o staff de cada loja de mobiliário interage com 7 agentes AI (um por categoria de produto) com controlo de acesso por loja, logging completo e deploy autónomo em Railway.

## Critério de sucesso (escrito antes dos testes)

| Nível | Métrica | Alvo |
|---|---|---|
| Primária | Routing correcto por prefixo #OR | 100% (determinístico) |
| Guarda | Tempo de resposta ao staff | < 30 segundos |
| Segurança | Staff de loja A acede a dados de loja B | 0 ocorrências |
| Guarda 2 | Sessões não registadas | 0 (toda a interacção fica em log) |

**Gate:** se o routing falhar em mais de 0 casos nos testes de integração, o Switch node é revisto antes do go-live. O isolamento por loja é testado com utilizadores de lojas diferentes antes de qualquer sessão real.

## Assunções

| # | Assunção | Consequência se errada |
|---|---|---|
| 1 | Auth email-only adequado para staff interno controlado | Necessário adicionar password ou OIDC se o produto for aberto a externos |
| 2 | 7 categorias de produto cobre o catálogo actual | Necessário adicionar agentes se catálogo expandir |
| 3 | Railway suporta carga de 6 lojas em simultâneo | Necessário escalar instância Railway se performance degradar |
| 4 | OpenAI GPT-4o (via n8n) suficiente para qualidade de orçamento | Testar com modelo alternativo se custo crescer |

## Decisões que ficam para o cliente

| Decisão | Prazo | Recomendação |
|---|---|---|
| Adicionar mais lojas | Quando necessário | Adicionar linha em `config.ts` + utilizador na DB |
| Integração com sistema de gestão de stock | Futuro | API REST dos agentes pode ser estendida |
| Histórico de orçamentos exportável | Futuro | Query directa à tabela Supabase |

## Por dia do plano

| Dia | O que fica feito | Estado |
|---|---|---|
| Dia 1 | Migração workflow Teams → Webhook | Feito |
| Dia 2 | Routing 7 agentes, testes | Feito |
| Dia 3 | Frontend Next.js 14 (login + chat) | Feito |
| Dia 4 | Admin panel + controlo de acesso | Feito |
| Dia 5 | Docker + Railway deploy + go-live | Feito |
