# Plano — Painel Admin + Auto-Save

Dois blocos grandes. Quero confirmar antes de codar porque mexe em schema, rotas e fluxo.

---

## Bloco 1 — Painel Admin `/admin`

**Estado atual:** já existe `/admin/memories` (lista + busca + PDF do kit). Vou expandi-lo, não recriar.

**O que muda no banco (migration):**
- Adicionar em `aura_memories`:
  - `status text not null default 'active'` (`active` | `disabled`)
  - `view_count int not null default 0`
- Função `increment_memory_view(slug)` (SECURITY DEFINER) chamada pela página pública `/m/$slug` para contar visualizações.
- Policies: admin já cobre via `has_role`. Adicionar `UPDATE/DELETE` para admin (já existe). Página pública só lê se `status='active'`.

**Rotas novas / atualizadas:**
- `/_authenticated/admin/index.tsx` — **Dashboard** com cards:
  - Total de páginas criadas
  - Total ativas / desativadas
  - Total de visualizações (soma de `view_count`)
  - Total de pedidos vinculados
- `/_authenticated/admin/memories.tsx` (existente) — adicionar colunas Status + Visualizações e ações:
  - Visualizar (já tem)
  - **Editar** → `/_authenticated/admin/memories/$id/edit.tsx` (reaproveita o wizard em modo edição)
  - **Desativar / Reativar** (toggle `status`)
  - **Excluir** (confirm + delete)
  - **Baixar QR** (já existe via PDF; adiciono download .png direto)
- Busca já existe (nome, título, email). Adiciono busca por **ID/slug**.
- Nav: link "Admin" no topo apenas para `has_role('admin')`.

**Server fns novas em `src/lib/memories.functions.ts`:**
- `getAdminDashboardStats`
- `updateMemoryAdmin({ id, patch })`
- `deleteMemoryAdmin({ id })`
- `incrementMemoryView({ slug })` (pública, rate-limited por IP via simples upsert)

**URL pública:** mantém `/m/$slug` (já implementado, mais curto que `/memory/slug`). Posso trocar para `/memory/$slug` se quiser — confirmar.

---

## Bloco 2 — Auto-Save do formulário

**Problema:** hoje só existe `memory-draft.ts` em `sessionStorage` para passar dados do form público pro wizard logado. Foto, etapa atual e progresso não persistem.

**Solução em camadas:**

### 2a. LocalStorage (instantâneo, offline)
- Novo `src/lib/memory-autosave.ts`:
  - Salva a cada keystroke (debounce 400ms): `recipientName`, `memoryTitle`, `message`, `spotifyUrl`, `step`, `photos[]` (apenas URLs já upadas — File não serializa).
  - Chave por usuário: `aura-memory-draft-{userId}-{orderId}`.
- Ao abrir `/memories/new`, se existir rascunho com idade < 30 dias, mostrar modal:
  > "Encontramos um rascunho salvo da sua Aura Memory."
  > [Continuar de onde parei] [Começar novamente]

### 2b. Upload imediato das fotos
- Hoje as fotos só são upadas no submit final. Mudança: assim que o usuário seleciona foto na etapa 4, faz upload pro bucket `aura-memories` em `{userId}/drafts/{orderId}/...` e guarda a URL no rascunho.
- Indicador de progresso por foto.
- Ao submeter, as URLs já existem — submit só cria registro em `aura_memories`.
- Limpeza: fotos órfãs do draft removidas após 7 dias (cron simples ou no próximo login).

### 2c. Backup no Supabase (draft persistente entre devices)
- Nova tabela `memory_drafts`:
  - `user_id` (PK junto com `order_id`)
  - `order_id`
  - `data jsonb` (todos os campos do form + step)
  - `updated_at`
- Server fn `upsertMemoryDraft` chamada com debounce 5s.
- Server fn `getMemoryDraft({ orderId })` consultada ao abrir o wizard. Se draft remoto > local → usa remoto.
- Limpado automaticamente quando a memória é criada.

### 2d. UX
- Indicador discreto no topo: "Salvo agora" / "Salvando…" / "Offline — salvo localmente".
- Funciona sem conexão (localStorage) e sincroniza ao voltar.

---

## Detalhes técnicos

- Migration única para: campos novos em `aura_memories`, tabela `memory_drafts` (com GRANTs + RLS), função `increment_memory_view`, função `has_role` admin já existe.
- `/m/$slug` passa a respeitar `status='active'` (404 se desativada) e chama `incrementMemoryView` em mount (uma vez por sessão via sessionStorage).
- Edição admin reaproveita componentes do wizard num modo `edit`.

---

## Perguntas rápidas antes de codar

1. **URL pública:** manter `/m/{slug}` ou mudar para `/memory/{slug}` como no exemplo?
2. **Desativar página:** quando admin desativa, mostrar 404 ou uma página tipo "esta memória está temporariamente indisponível"?
3. **Limite de fotos no draft:** mantém 5 (limite atual) ou aumentar?
4. **"Total de páginas visualizadas":** quer contagem total de views (somatório) ou contagem distinta de páginas que receberam ≥1 view?

Posso ir codando com defaults sensatos (`/m/{slug}`, 404 quando desativada, 5 fotos, somatório de views) se preferir não responder — só me confirma "pode ir" que eu mando ver.
