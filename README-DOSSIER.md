# Mapa do Dossier — n8n Quotation AI Agent

> Backoffice web para orçamentos de mobiliário com 7 agentes AI, controlo de acesso por loja, e deploy em Railway.
> Sistema em produção para empresa de mobiliário, Norte de Portugal.

---

## Ficheiros raiz

| Ficheiro | Para que serve | Quando ler |
|---|---|---|
| `plan.md` | Contrato de execução — objectivo, critérios de sucesso, estado actual | No início de qualquer sessão de trabalho |
| `output.md` | Diário cronológico — decisões, desvios, o "porquê" | Quando precisar de perceber o que aconteceu e porquê |
| `README-DOSSIER.md` | Este ficheiro — mapa do dossier | Na primeira visita |
| `README.md` | Documentação pública do projecto | Para partilhar externamente |

---

## Pastas do dossier

### `01-planeamento/`
Decisões estratégicas fechadas antes do build. Documento congelado — não se reabre.

- `plano-estrategico-2026-03-27.md` — escopo, decisões de migração Teams → Webhook, arquitectura escolhida

### `02-arquitectura/`
Como o sistema foi efectivamente construído (não como se planeou).

- `arquitectura.md` — diagrama mermaid do fluxo completo, contrato webhook, DB schema, estrutura frontend

### `03-seguranca-e-privacidade/`
Avaliação Lethal Trifecta, controlo de acesso, e controlos de privacidade.

- `seguranca-assessment.md` — veredicto de segurança, isolamento por loja, OWASP LLM Top 10

### `04-observabilidade/`
Estado actual da observabilidade e o que falta para produção completa.

- `observabilidade.md` — logs Railway disponíveis, ausência de métricas formais, roadmap de observabilidade

### `05-autenticacao/`
Sistema de auth email-only com PostgreSQL.

- `autenticacao.md` — fluxo de login, isolamento por loja, seed de admins, como dar/retirar acesso

### `06-avaliacao-baterias/`
Este sistema tem routing determinístico, não agente conversacional aberto. Testes de routing documentados.

- `baterias.md` — validação dos 7 prefixos #OR, testes de isolamento por loja

### `07-deploy-e-operacao/`
Topologia Railway, variáveis de ambiente, comandos de operação.

- `runbook-deploy.md` — topologia completa, IDs Railway, env vars, Dockerfile, comandos do dia a dia

### `08-cliente-e-demo/`
Script de demo cronometrado para empresa de mobiliário, Norte de Portugal.

- `demo.md` — guião de demo de 15 minutos com checklist de entrada e plano B

### `09-decisoes-e-licoes/`
Registo datado de todas as decisões de arquitectura não-óbvias.

- `decisoes-de-arquitectura.md` — tabela com data, decisão, motivo, fonte

### `codigo/`
Snapshot da estrutura de ficheiros do repositório.

- `SNAPSHOT.md` — árvore do repo com instrução de regeneração

---

## Código e workflow

| Pasta | Conteúdo |
|---|---|
| `workflow/` | `agente-orcamentos-fabrica.json` — workflow n8n importável |
| `frontend/` | Next.js 14 + TypeScript + PostgreSQL — backoffice web completo |
| `docs/` | `architecture.md` — relatório técnico completo do sistema |
