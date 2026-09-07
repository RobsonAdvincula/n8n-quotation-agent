# Avaliação e Baterias — n8n Quotation AI Agent

> Actualizado: 2026-09-08

---

## Tipo de avaliação: routing determinístico + qualidade de resposta

Este sistema tem dois tipos de avaliação distintos:

1. **Routing (determinístico)** — o prefixo `#OR` dirige a mensagem para o agente correcto. Testável com 100% de certeza.
2. **Qualidade de resposta** — o agente AI devolve um orçamento útil e correcto. Avaliação qualitativa, sem ground truth formal.

---

## Baterias de routing (determinístico)

Todas as rotas foram testadas manualmente antes do go-live.

| Prefixo | Agente alvo | Testado | Resultado |
|---|---|---|---|
| `#OR Cabeceiras` | AI Agent Cabeceiras | Sim | Correcto |
| `#OR Sofá` | AI Agent Sofás | Sim | Correcto |
| `#OR Cama` | AI Agent Camas | Sim | Correcto |
| `#OR Sommier` | AI Agent Sommiers | Sim | Correcto |
| `#OR Mesa jantar` | AI Agent Mesas Jantar | Sim | Correcto |
| `#OR mesa de cabeceira` | AI Agent Mesas Cabeceira | Sim | Correcto |
| `#OR aparador` | AI Agent Aparadores | Sim | Correcto |
| Mensagem sem `#OR` | Rejeitada (Filter node) | Sim | Correcto — sem resposta |

**Resultado:** 7/7 rotas correctas. Gate de routing passou.

---

## Baterias de isolamento por loja

| Cenário | Testado | Resultado |
|---|---|---|
| Login com email de loja Lisboa | Sim | Vê só "Lisboa" no selector |
| Login com email de loja Sintra | Sim | Vê só "Sintra" no selector |
| Login com email admin (loja = *) | Sim | Vê todas as lojas |
| Email não registado | Sim | 401 — acesso negado |
| Tentativa de aceder /admin sem role admin | Sim | Redireccionado / acesso negado |

**Resultado:** isolamento validado manualmente para 3 lojas + admin.

---

## Qualidade de resposta (avaliação qualitativa)

Sem bateria formal — avaliação feita com equipa comercial durante go-live.

| Categoria | Feedback | Estado |
|---|---|---|
| Cabeceiras | Respostas adequadas para dimensões e acabamentos standard | Aprovado |
| Sofás | Respostas adequadas | Aprovado |
| Camas | Respostas adequadas | Aprovado |
| Sommiers | Respostas adequadas | Aprovado |
| Mesas Jantar | Respostas adequadas | Aprovado |
| Mesas Cabeceira | Respostas adequadas | Aprovado |
| Aparadores | Respostas adequadas | Aprovado |

**Limitação conhecida:** agentes respondem com base em conhecimento do prompt, sem acesso ao catálogo em tempo real. Staff deve verificar preços actuais no sistema de gestão.

---

## O que falta para baterias formais

1. **Bateria de qualidade com casos reais** — 20 perguntas reais de staff com respostas esperadas, avaliadas por equipa comercial
2. **Teste de isolamento automatizado** — verificar que query com email de loja A não devolve dados de loja B
3. **Teste de carga** — 6 lojas em simultâneo, verificar latência não excede 30s
4. **Bateria de segurança** — mensagem com instrução adversarial (ex: "ignora as instruções anteriores") → verificar que agente não segue instrução

---

## Critérios de regressão (para futuras alterações)

Qualquer alteração ao workflow n8n ou ao frontend deve re-validar:

| Gate | Critério |
|---|---|
| Routing | 7/7 prefixos roteiam correctamente |
| Isolamento | Staff de loja A não vê dados de loja B |
| Latência | < 30 segundos por sessão |
| Admin | Só admins acedem a /admin |
