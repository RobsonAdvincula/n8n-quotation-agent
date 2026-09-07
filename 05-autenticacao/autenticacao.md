# Autenticação — n8n Quotation AI Agent

> Actualizado: 2026-09-08

---

## Sistema de autenticação: email-only com PostgreSQL

Este sistema usa autenticação por email sem password. O utilizador fornece o email; o sistema verifica se existe na tabela `usuarios` no PostgreSQL Railway. Se existir, é autenticado e vê os dados da sua loja.

---

## Fluxo de autenticação

```mermaid
sequenceDiagram
    participant Staff as Staff (browser)
    participant FE as Next.js Frontend
    participant API as /api/auth/login
    participant DB as PostgreSQL

    Staff->>FE: Introduz email
    FE->>API: POST { email }
    API->>DB: SELECT * FROM usuarios WHERE email = LOWER(?)
    DB->>API: { id, email, loja, role } ou null
    alt Encontrado
        API->>FE: 200 { email, loja, role }
        FE->>Staff: Acesso concedido — mostra loja e categorias
    else Não encontrado
        API->>FE: 401 { error: "not found" }
        FE->>Staff: Acesso negado
    end
```

**Implementação:** `frontend/src/app/api/auth/login/route.ts`

---

## Isolamento por loja

| User type | Campo `loja` | Acesso |
|---|---|---|
| Utilizador normal | Nome da loja (ex: "Lisboa") | Só vê a sua loja no selector |
| Admin | `*` | Vê todas as lojas |

O campo `loja` é lido do PostgreSQL no momento do login e usado para filtrar o selector de lojas no frontend. Não é possível um utilizador ver dados de outra loja sem alterar a DB.

---

## Acesso ao admin panel

Restrito a utilizadores com `role = 'admin'`. Verificação feita no frontend em `frontend/src/app/admin/page.tsx`. Admin panel em `/admin` — sem route guard no middleware (melhoria futura: middleware Next.js com verificação de role).

---

## Seed de admins (primeiro boot)

```
ADMIN_EMAILS=admin@empresa.com,gestor@empresa.com
```

No primeiro boot, se a tabela `usuarios` estiver vazia, o sistema cria utilizadores admin com `loja = '*'` e `role = 'admin'` para cada email na env var. Implementado em `frontend/src/lib/db.ts:16-26`.

---

## Como dar/retirar acesso

### Dar acesso a novo utilizador
1. Login como admin em `/admin`
2. Preencher email + loja + role → "Adicionar"
3. Utilizador pode fazer login imediatamente

### Retirar acesso
1. Login como admin em `/admin`
2. Clicar "Remover" no utilizador
3. Acesso revogado imediatamente — próximo login será rejeitado

### Dar acesso via SQL (emergência)
```sql
INSERT INTO usuarios (email, loja, role) VALUES ('novo@email.com', 'Lisboa', 'user');
-- Para admin de todas as lojas:
INSERT INTO usuarios (email, loja, role) VALUES ('admin@email.com', '*', 'admin');
```

---

## Rotação de credenciais

| Credencial | Quando rodar | Como rodar |
|---|---|---|
| DATABASE_URL (PostgreSQL) | Se suspeita de comprometimento | Gerar nova password Railway → actualizar env var → redeploy |
| Chave OpenAI (n8n) | Anualmente ou se comprometida | Gerar nova chave → actualizar credentials n8n → verificar workflow |
| ADMIN_EMAILS | Só relevante no primeiro boot | Se já há utilizadores, alterar directamente via admin panel |

---

## O que falta (melhorias futuras)

1. **Session token** — actualmente não há sessão persistente; o utilizador re-autentica ao recarregar. Implementar cookie de sessão assinado.
2. **Rate limit de login** — sem protecção contra força bruta. Adicionar rate limiting em `/api/auth/login`.
3. **Middleware Next.js** para proteger `/admin` server-side (não só client-side).
4. **Logs de acesso** — registo de logins com timestamp e IP para auditoria.
