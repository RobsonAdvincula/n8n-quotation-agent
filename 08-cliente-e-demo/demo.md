# Guião de Demo — n8n Quotation AI Agent

> Audiência: gestão da empresa de mobiliário / novos utilizadores de staff
> Duração total: 15 minutos
> Data: usar sempre a versão mais recente deste documento

---

## Checklist de entrada (verificar antes de começar)

- [ ] Workflow n8n activo (toggle ON no painel)
- [ ] Frontend aberto no browser (URL Railway de produção)
- [ ] Utilizador de demo criado na DB com loja = "Lisboa"
- [ ] Email de demo disponível para login
- [ ] Painel n8n aberto num separador separado (para mostrar logs)
- [ ] Cronómetro pronto

---

## Bloco 1 — O problema (2 minutos)

**O que mostrar:** nenhuma janela aberta ainda

**O que dizer:**
> "Antes, o staff de cada loja enviava mensagens pelo Microsoft Teams para pedir orçamentos de produto. Havia uma pessoa a encaminhar manualmente para o agente certo — cabeceiras, sofás, camas. O tempo de resposta era de minutos a horas. Não havia controlo de acesso: qualquer pessoa via tudo. Não havia histórico das conversas.
>
> O que vamos ver hoje substituiu completamente esse fluxo. O staff de cada loja faz login, selecciona a categoria de produto, e tem uma resposta em menos de 30 segundos. Automaticamente."

---

## Bloco 2 — Login e controlo de acesso (2 minutos)

**O que mostrar:** ecrã de login do backoffice

1. Abrir URL do frontend Railway
2. Introduzir email do utilizador de demo (loja Lisboa)
3. Mostrar que após login aparece só "Lisboa" no selector de loja
4. "Cada utilizador só vê a sua loja. Não há acesso cruzado."
5. Mostrar também: "Se eu entrar com um admin, vejo todas as lojas."

---

## Bloco 3 — Pedido de orçamento ao vivo (6 minutos)

### Passo 1 — Seleccionar categoria (30 segundos)
- No dropdown de categoria, seleccionar "Cabeceiras"
- "O sistema vai encaminhar esta mensagem para o agente especializado em cabeceiras. Automaticamente — sem routing manual."

### Passo 2 — Enviar pedido (30 segundos + aguardar)
- Escrever: "Preciso de orçamento para cabeceira estofada 160cm, acabamento em veludo cinzento, com iluminação LED."
- Carregar Enter ou botão de envio
- **Iniciar cronómetro**

### Passo 3 — Resposta do agente (enquanto aguarda)
- Mostrar animação de loading: "O agente está a processar."
- Quando resposta chegar: **parar cronómetro**, ler o tempo em voz alta
- Mostrar a resposta — comentar a qualidade e especificidade

### Passo 4 — Segunda categoria (2 minutos)
- Mudar selector para "Sofás"
- Enviar nova mensagem: "Orçamento sofá 3 lugares, tecido impermeável, cinzento escuro."
- Mostrar que a resposta vem do agente correcto (diferente do de cabeceiras)
- "O mesmo sistema, o mesmo webhook — 7 agentes diferentes, cada um especializado."

### Passo 5 — Mostrar painel n8n (1 minuto)
- Abrir separador n8n → execuções recentes
- Mostrar as duas execuções dos pedidos da demo
- "Cada sessão fica registada — quem pediu, que loja, que produto, que resposta."

---

## Bloco 4 — Admin panel (2 minutos)

- Fazer login com conta admin
- Mostrar `/admin` — lista de utilizadores, lojas, roles
- "Adicionar um novo utilizador: email + loja + role. Acesso imediato."
- "Remover um utilizador: um clique. Acesso revogado imediatamente."
- "Sem dependências de IT. A gestão de acesso está aqui."

---

## Bloco 5 — O que falta para ligar (3 minutos)

**Dependências do cliente (se aplicável a novo cliente):**
1. Conta Railway com projecto configurado
2. PostgreSQL Railway provisionado
3. n8n com workflow importado e credentials OpenAI configuradas
4. Lista de emails de admin para seed inicial (`ADMIN_EMAILS`)
5. URL do webhook n8n configurada no frontend

**O que se entrega:** workflow n8n importável + código frontend + documentação de configuração.

**Próximo passo se avançar:** sessão de setup com equipa técnica (~2 horas).

---

## Plano B (se o sistema falhar durante a demo)

| Problema | Solução |
|---|---|
| Frontend Railway down | Mostrar screenshots da interface + `docs/architecture.md` com diagrama |
| n8n não responde (> 30s) | Mostrar execuções históricas no painel n8n com respostas reais |
| Login falha (utilizador não existe) | Adicionar via SQL directo Railway e tentar novamente |
| Routing incorrecto | Testar via curl directo ao webhook e mostrar resultado correcto |

---

## Métricas a citar durante a demo

| Métrica | Antes | Depois | Fonte |
|---|---|---|---|
| Canal de orçamentos | Microsoft Teams (manual) | Backoffice dedicado | `docs/architecture.md` |
| Routing | Manual — pessoa encaminha | Automático via #OR | `workflow/agente-orcamentos-fabrica.json` |
| Tempo de resposta | Minutos a horas | < 30 segundos | Medido em produção |
| Agentes disponíveis | Caso a caso | 7, sempre disponíveis | `frontend/src/lib/config.ts` |
| Controlo de acesso | Nenhum | Por loja, gerido por admin | `frontend/src/lib/db.ts` |
| Histórico de sessões | Nenhum | Completo em Supabase | `docs/architecture.md` |
