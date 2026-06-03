# Aura Memories — Plano de Implementação

Funcionalidade central da Aura Box: cada compra desbloqueia uma página digital personalizada com mensagem, fotos, música e QR Code.

## 1. Backend (Lovable Cloud / Supabase)

Habilitar **Lovable Cloud** para ter banco, autenticação e storage.

**Tabelas**
- `profiles` — perfil básico do usuário (auto-criado via trigger no signup)
- `orders` — pedidos (id, user_id, box_type, status, created_at). Por ora um seed manual / criação simplificada (sem checkout real)
- `aura_memories` — conforme spec: id, user_id, order_id, recipient_name, memory_title, message, spotify_url, cover_photo, gallery_photos (jsonb), slug (unique), qr_code_url, created_at, updated_at
- `user_roles` + enum `app_role` (`admin`, `user`) + função `has_role()` (padrão seguro)

**RLS**
- `aura_memories`: SELECT público (para a página `/m/[slug]`); INSERT/UPDATE/DELETE apenas dono ou admin
- `orders`: dono lê os próprios; admin lê todos
- 1 memória por pedido garantida via `UNIQUE(order_id)`

**Storage**
- Bucket público `aura-memories` para capa e galeria

## 2. Autenticação

- Página `/auth` com email/senha (signup + login)
- Layout `_authenticated` para rotas protegidas
- Após login, redirect de volta ao fluxo desejado

## 3. Home — Seção de destaque

Substituir o componente atual `AuraMemories` por uma versão alinhada à spec:
- Título: "O presente não termina quando a caixa é aberta."
- Texto e botão **"Criar Minha Memória"**
- Lógica do botão:
  - Não logado → `/auth`
  - Logado sem pedido válido → modal/tela "Para criar uma Aura Memory, é necessário possuir uma Aura Box" + botão "Montar Minha Aura Box" → `#boxes`
  - Logado com pedido sem memória → `/memories/new?orderId=...`

Adicionar selo **"✓ Inclui Aura Memory exclusiva"** nos cards de produto em `Boxes.tsx`.

## 4. Fluxo de criação `/memories/new`

Wizard de 5 etapas (mobile-first, clean):
1. Nome do presenteado + título da memória
2. Mensagem (limite ~500 caracteres, contador)
3. Upload de até 5 fotos (primeira = capa) → Supabase Storage
4. Link do Spotify (validação básica + preview via oEmbed)
5. Pré-visualização (igual à página final)

Finalizar:
- Gerar slug aleatório seguro (nanoid, 6–8 chars, único)
- Gerar QR Code (lib `qrcode`) apontando para `https://<domínio>/m/<slug>`, salvar PNG no Storage
- Salvar registro, redirecionar para tela de sucesso com URL e botão **Baixar QR Code**

## 5. Página pública `/m/$slug`

Server function pública (admin client, projeção segura):
- Tela inicial: capa + nome + "Esta memória foi criada especialmente para você." + botão **Abrir Memória**
- Conteúdo: mensagem, galeria, player Spotify (embed)
- Encerramento: "Alguns presentes são abertos uma vez. Algumas memórias podem ser revisitadas para sempre."
- SEO/OG meta dinâmicas (título, descrição, og:image = capa)

## 6. Painel admin `/_authenticated/admin/memories`

Protegido por `has_role(uid, 'admin')`:
- Tabela: pedido, cliente, data, status da memória
- Ações: visualizar (`/m/slug`), editar, baixar QR Code

## 7. Dependências

- `qrcode` (geração do PNG do QR)
- `nanoid` (slug)
- `react-hook-form` + `zod` (validação do wizard) — já comum no projeto

## Detalhes técnicos

- Rotas TanStack: `src/routes/auth.tsx`, `src/routes/_authenticated/memories/new.tsx`, `src/routes/_authenticated/memories/index.tsx` (minhas memórias), `src/routes/_authenticated/admin/memories.tsx`, `src/routes/m.$slug.tsx` (pública, SSR com og:image)
- Server fns em `src/lib/memories.functions.ts` (criar, listar, atualizar) — `requireSupabaseAuth`
- Server fn pública `getMemoryBySlug` usando `supabaseAdmin` (import dinâmico dentro do handler) com projeção de colunas seguras
- Upload de imagens direto do browser para o bucket (RLS no `storage.objects`)
- QR code gerado no servidor (server fn) para garantir URL pública correta

## Escopo NÃO incluído (confirmar se deseja)

- Checkout/pagamento real — usaremos um botão "Simular compra" temporário que cria um `order` para testes, até integrarmos Stripe
- Edição completa da memória após criação (apenas admin por ora; cliente pode ser adicionado depois)

## Pergunta antes de começar

Confirma o escopo acima? Em especial:
1. OK simularmos a compra (cria `order`) sem checkout real por agora?
2. Login apenas email/senha, ou quer também Google?