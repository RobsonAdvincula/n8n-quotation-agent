# Plano Estratégico — n8n Quotation AI Agent

> Estado: CONGELADO — criado 2026-03-27. Se houver revisão de escopo, criar novo documento com nova data.

---

## Objectivo e critério de sucesso

**Objectivo:** Substituir o fluxo de orçamentos via Microsoft Teams por um backoffice web dedicado com 7 agentes AI (um por categoria de produto), controlo de acesso por loja, e logging completo de sessões. Sistema para uso exclusivo de staff interno de empresa de mobiliário, Norte de Portugal.

**Critério de sucesso (escrito antes do primeiro teste):**

| Nível | Métrica | Alvo |
|---|---|---|
| Primária | Routing correcto por prefixo #OR | 100% (determinístico) |
| Guarda | Tempo de resposta ao staff | < 30 segundos |
| Segurança | Staff de loja A acede dados de loja B | 0 ocorrências |
| Guarda 2 | Sessões não registadas em log | 0 |

**Gate:** qualquer falha de isolamento de loja bloqueia o go-live. O routing é testado com todos os 7 prefixos antes de qualquer sessão real de staff.

---

## Decisões fechadas

| # | Decisão | Escolha | Nota |
|---|---|---|---|
| D1 | Interface de entrada | Backoffice web dedicado (Next.js 14) | Elimina dependência Microsoft Teams; mais controlo de UX |
| D2 | Auth | Email-only (sem password) | Staff é conjunto controlado de emails corporativos; password aumenta fricção sem valor de segurança material |
| D3 | Routing de agentes | Prefixo #OR + Switch node n8n | Determinístico, sem ambiguidade, fácil de extender com nova categoria |
| D4 | Número de agentes | 7 (um por categoria de produto) | Prompts especializados > agente genérico com tools; testado com equipa comercial |
| D5 | DB de utilizadores | PostgreSQL (Railway) | Mesma infra do n8n; evita serviço adicional |
| D6 | Deploy frontend | Railway + Docker standalone | `output: 'standalone'` minimiza tamanho da imagem |
| D7 | Logging de sessões | Supabase | Histórico separado da BD operacional; fácil de exportar |
| D8 | Modelo AI | OpenAI (via n8n AI Agent nodes) | Decisão do cliente anterior à migração; mantida por continuidade |
| D9 | Seed de admins | Via env var ADMIN_EMAILS no primeiro boot | Elimina setup manual de BD no Railway |

---

## Arquitectura (estado planeado = estado actual)

```mermaid
flowchart TD
    Staff["Staff da loja"] --> FE["Next.js 14\n(Railway)"]
    FE -->|POST chatInput, sessionId, loja| WH["n8n Webhook\n/webhook/orcamentos"]
    WH --> NI["Normaliza Input"]
    NI --> F["Filter\n#OR obrigatório"]
    F --> SW["Switch\n(routing por produto)"]
    SW --> A1["AI Cabeceiras"]
    SW --> A2["AI Sofás"]
    SW --> A3["AI Camas"]
    SW --> A4["AI Sommiers"]
    SW --> A5["AI Mesas Jantar"]
    SW --> A6["AI Mesas Cabeceira"]
    SW --> A7["AI Aparadores"]
    A1 & A2 & A3 & A4 & A5 & A6 & A7 --> R["Respond to Webhook\n+ LOG + Supabase"]
    R --> FE
    FE --> Staff
```

**Contrato webhook:**
```
POST /webhook/orcamentos
Body: { chatInput, sessionId, loja }
Response: { output }
```

---

## Fronteiras legais e de privacidade

- Sistema interno — não exposto a consumidores finais.
- Dados processados: mensagens de staff sobre produtos e orçamentos. Sem dados pessoais de clientes.
- OpenAI API: mensagens de orçamento passam pela API OpenAI. Coberto por termos empresariais (não treino).
- Logs de sessão em Supabase: acesso restrito a admins. Não contêm dados pessoais de consumidores finais.
- RGPD: verificar se mensagens incluem dados de clientes finais (nome, contacto) — se sim, definir política de retenção antes de Fase 2.

---

## Custo estimado

| Componente | Custo estimado |
|---|---|
| OpenAI (orçamentos — ~500 tokens/sessão) | ~$0.005–$0.02 por sessão |
| Railway (frontend + n8n + Postgres) | Infra existente do cliente |
| **Total para 200 sessões/mês** | **~$1–$4/mês (só AI)** |

---

## O que não é escopo deste projecto

- Integração com sistema de gestão de stock (preços em tempo real)
- Exportação de orçamentos em PDF
- Histórico de orçamentos por cliente final
- Autenticação externa (OIDC) — só relevante se sistema abrir a externos
