# Decisões de Arquitectura — n8n Quotation AI Agent

> Actualizado: 2026-09-08
> Regra: decisões não se apagam — riscam-se com nova decisão e data.

---

## Tabela de decisões

| Data | Decisão | Motivo | Fonte |
|---|---|---|---|
| 2026-03-27 | **Substituir Teams por backoffice web dedicado (Next.js 14)** | Microsoft Teams como interface de orçamentos criava dependência de licença Microsoft, sem controlo de UX, sem acesso a dados de loja, sem histórico. Backoffice web dedicado resolve todos estes problemas. | Decisão de arquitectura com cliente — `docs/architecture.md` §1 |
| 2026-03-27 | **Routing por prefixo #OR + Switch node (determinístico)** | Alternativa era agente universal com tools de routing — mais flexível mas menos fiável (o modelo decide para onde vai a mensagem). Prefixo #OR é determinístico: 100% de certeza no routing. | Requisito de fiabilidade — zero routing errado |
| 2026-03-27 | **Um agente por categoria de produto (7 agentes)** | Agente genérico com tools por categoria teria prompt mais complexo e menor qualidade por produto. Agentes especializados têm prompts mais curtos, mais focados, melhor qualidade de resposta. | Teste qualitativo com equipa comercial antes de go-live |
| 2026-03-27 | **Prefixo #OR gerado pelo frontend (não pelo utilizador)** | Se o utilizador digitasse o prefixo manualmente, erros de digitação (ex: `#OR Cabeceira` vs `#OR Cabeceiras`) causariam routing falhado. Frontend selecciona categoria e prepend o prefixo correcto — zero erros de routing por input. | Decisão de UX + fiabilidade |
| 2026-03-27 | **Auth email-only (sem password)** | Staff é conjunto controlado de emails corporativos. Password adiciona fricção para utilizadores internos sem ganho de segurança material. Se sistema abrir a externos, rever. | `docs/architecture.md` §Key Design Decisions |
| 2026-03-27 | **Isolamento por loja na query SQL (não só no frontend)** | Frontend pode ser manipulado (devtools, requests directos). Filtrar por loja no SQL garante que um utilizador autenticado nunca recebe dados de outra loja, mesmo com requests directos à API. | Defence in depth — `frontend/src/lib/db.ts:getUsuario` |
| 2026-03-27 | **PostgreSQL Railway (não Supabase) para tabela de utilizadores** | PostgreSQL Railway já existe no projecto. Adicionar Supabase para a tabela de utilizadores seria um serviço extra sem valor adicional. Supabase usado apenas para logs de sessão (decisão anterior do cliente). | Simplicidade de infra — evitar serviços desnecessários |
| 2026-03-27 | **Seed de admins via ADMIN_EMAILS env var no primeiro boot** | Setup manual de DB no Railway é frágil e propenso a erro. Env var seed garante que após deploy limpo os admins existem imediatamente sem intervenção manual. | `frontend/src/lib/db.ts:16-26` |
| 2026-03-27 | **Docker standalone Next.js (output: 'standalone')** | `output: 'standalone'` em `next.config.js` produz imagem Docker mínima sem dependências de desenvolvimento. Railway deploys são mais rápidos e o serviço ocupa menos memória. | `docs/architecture.md` §Key Design Decisions |
| 2026-03-27 | **Contrato webhook fixado antes de escrever o frontend** | Frontend e n8n desenvolvidos em paralelo. Fixar o contrato `{ chatInput, sessionId, loja } → { output }` antes de qualquer código evita incompatibilidades de integração. | Prática de desenvolvimento — `docs/architecture.md` §2 |
| 2026-03-28 | **Remover todos os nós Teams (não manter híbrido)** | Manter nós Teams e Webhook em simultâneo criaria dois canais de entrada com comportamento diferente. Remoção limpa evita divergência e simplifica manutenção. | `docs/architecture.md` §2 — 8 nós removidos |
| 2026-03-29 | **Logging obrigatório antes de Respond to Webhook** | Log de sessão escrito antes de responder ao frontend garante que mesmo que a resposta falhe, a sessão fica registada. Sem isto, uma falha de rede apagaria o histórico da interacção. | Decisão de fiabilidade de dados |
| 2026-09-08 | **Estrutura projeto-padrão aplicada ao dossier** | Alinhamento com o padrão Wise Pirates (referência: Medicapilar-Agente-IA). Dossier criado retroactivamente com base no código e documentação existente. | Skill `/projeto-padrao` — 2026-09-08 |
