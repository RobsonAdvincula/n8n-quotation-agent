# Observabilidade — n8n Quotation AI Agent

> Actualizado: 2026-09-08

---

## Estado actual: logs básicos disponíveis

Este sistema tem logging básico mas não tem observabilidade formal com métricas, painel ou alertas.

| O que existe | Onde | Limitação |
|---|---|---|
| Logs de execução n8n | Painel n8n Railway (7 dias por defeito) | Sem persistência externa; sem alertas automáticos |
| Logs de sessão | Supabase (tabela de sessões) | Registo existe mas sem painel ou alertas |
| Logs Railway (stdout) | Railway Logs | Sem estrutura; sem métricas agregadas |
| Erros de execução n8n | Painel n8n (execuções falhadas) | Manual — sem alerta automático |

---

## O que não existe e porquê

Não há:
- Painel de métricas (latência por agente, sessões/hora, custo por orçamento)
- Alertas automáticos (falha de webhook, agente sem resposta)
- OTel traces (sem exportador configurado)
- Health check endpoint (`/health` com versão)

**Razão:** sistema foi colocado em produção com foco na substituição do Teams. Observabilidade foi identificada como gap pós-go-live.

**O que mudaria para aplicar:**
- Volume > 50 sessões/dia → latência e disponibilidade precisam de monitorização
- SLA formal com empresa de mobiliário → alertas de indisponibilidade obrigatórios
- Expansão a mais lojas → métricas por loja necessárias

---

## O que seria necessário (roadmap)

### Eventos de produto (sem PII)

| Evento | Dados | Para quê |
|---|---|---|
| `sessao.iniciada` | timestamp, loja, categoria | volume por loja/categoria |
| `sessao.roteada` | timestamp, prefixo_or, agente | validar routing |
| `sessao.respondida` | timestamp, duracao_ms, agente | latência |
| `sessao.erro` | timestamp, tipo_erro | alertas |
| `login.tentativa` | timestamp, resultado (ok/nao_encontrado) | auditoria |

### Métricas mínimas para painel

| Métrica | Alvo |
|---|---|
| Sessões/dia por loja | Tendência |
| Sessões/dia por categoria | Tendência (identifica produto mais pedido) |
| Latência mediana webhook → resposta | < 30 segundos |
| Taxa de erro (n8n execuções falhadas) | < 1% |
| Custo OpenAI/mês | Alerta se > $50 |

### Health check (a implementar)

```typescript
// GET /api/health
// Resposta: { status: "ok", version: "1.0.0", db: "ok", timestamp: "ISO" }
```

### Alertas mínimos

| Alerta | Condição |
|---|---|
| Webhook indisponível | n8n não responde em 30s |
| Frontend Railway down | HTTP != 200 em /health |
| Erro de login repetido | > 10 tentativas falhadas/hora (mesma loja) |
| Agente sem resposta | Sessão sem resposta em > 60s |

---

## Como activar (quando justificado)

1. Adicionar endpoint `/api/health` ao Next.js com versão e estado da DB
2. Configurar webhook de erro no n8n → alerta Slack/email imediato
3. Criar painel Supabase com queries de agregação (sessões/dia, por loja, por categoria)
4. Configurar uptime monitor Railway ou externo (ex: Betterstack) para URL de produção
