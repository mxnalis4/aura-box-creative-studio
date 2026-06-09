# Fluxo completo Aura — Memories + Checkout + Curadoria

Esse plano tem 3 frentes que vamos entregar numa rodada só. Estado atual: o backend de Memories já existe parcialmente (tabelas `aura_memories` + `orders`, função `createMemory` com QR code, página pública `/m/$slug`, painel admin esqueleto). Falta conectar tudo e o pagamento.

---

## Frente 1 — Aura Memories ponta a ponta

### Fluxo do usuário (cliente final)
```text
/aura-memories (formulário público, sem login)
        │  Continuar →
        ▼
Login rápido / cadastro (e-mail + Google)
        │
        ▼
Salva no banco + upload fotos + gera slug + gera QR PNG
        │
        ▼
Tela "Memória pronta": preview + QR code + link /m/[slug] + botão baixar QR
```

### O que vou implementar
- Reescrever `src/routes/aura-memories.tsx` para coletar todos os campos com `react-hook-form` + `zod` (nome, título, mensagem, fotos, Spotify, data).
- Form público pré-preenche, mas no Continuar pede login (modal) → ao logar, chama `createMemory` server fn.
- Upload das fotos pro bucket privado `aura-memories/{userId}/photos/{nanoid}.jpg` antes de submeter; passar URLs no payload.
- Após sucesso: tela editorial mostrando QR + link copiar + botão "Baixar QR em PDF" (uso `jspdf` no client).
- `/m/$slug` já existe — vou polir o visual da "abertura" (efeito reveal + galeria masonry + player Spotify).
- Adicionar `/memories/[slug]/preview` para o cliente ver antes de finalizar.

### Painel admin (você)
- `/admin/memories` lista todas com: data, destinatário, cliente (e-mail), status, preview, **botão Baixar QR (PNG)** e **botão Baixar Kit de Impressão (PDF A6)** com QR + nome destinatário + URL.
- Filtro por data, busca por nome destinatário/cliente, contagem total.
- Para acessar, você precisa estar marcado como `admin` em `user_roles` — vou te orientar a rodar 1 SQL pra promover seu usuário.

---

## Frente 2 — Stripe (Lovable Payments) nos botões "Comprar"

### Decisão técnica
- Stripe (Lovable Payments seamless) — **não Paddle** (Paddle não cobre produto físico no BR).
- Modo: tax calculation only (`automatic_tax: { enabled: true }`) — Stripe calcula imposto, você fica responsável por emissão fiscal/NF.
- 4 produtos criados via `batch_create_product` após enable: Spicy / Peace / Gym / Zen Box.

### Fluxo de compra
```text
Home /boxes → clica "Comprar" em uma box
        ▼
Server fn createCheckout (cria Stripe Checkout Session)
        ▼
Stripe Checkout hospedado (cartão, Pix, boleto, Apple/Google Pay)
        ▼
Webhook /api/public/webhooks/stripe → cria order com status='paid'
        ▼
Redireciona /pedido/sucesso?order=xxx
        │
        ▼
CTA: "Crie a Aura Memory deste presente" → leva pra /aura-memories pré-vinculado ao order_id
```

### O que vou implementar
- Botão "Comprar" em cada `BoxFeature` chama server fn.
- Webhook verifica assinatura, insere `orders`.
- Página `/pedido/sucesso` com CTA editorial para criar a memória.
- Liga o `orderId` ao `createMemory` automaticamente.

### Ação sua (necessária — não consigo fazer por você)
1. Aprovar o tool `enable_stripe_payments` (vai abrir formulário pedindo nome/email/dados do negócio).
2. Depois eu crio os 4 produtos com preços que **você me passar agora ou depois** (ex: Spicy R$ 189, Peace R$ 169, Gym R$ 199, Zen R$ 229 — só exemplos).

---

## Frente 3 — Botão flutuante WhatsApp (curadoria)

- Componente `WhatsAppFloat.tsx` global no `__root.tsx`.
- Ícone minimalista (não verde berrante — vou usar variant editorial: círculo bone/ink com ícone fino), canto inferior direito.
- Hover revela tooltip "Falar com a curadoria".
- Abre `https://wa.me/55XXXXXXXXXXX?text=Olá, gostaria de conversar sobre uma Aura Box`.
- Aparece após 800ms de scroll (não atrapalha o hero).

### Ação sua
- Me passa o **número de WhatsApp** com DDD (ex: `5511999999999`). Sem ele coloco um placeholder.

---

## Resumo de arquivos
**Novos:** `src/lib/checkout.functions.ts`, `src/routes/api/public/webhooks/stripe.ts`, `src/routes/pedido.sucesso.tsx`, `src/components/WhatsAppFloat.tsx`, `src/components/MemorySuccess.tsx`.
**Editados:** `src/routes/aura-memories.tsx`, `src/routes/m.$slug.tsx`, `src/components/BoxFeature.tsx`, `src/routes/__root.tsx`, `src/routes/_authenticated/admin/memories.tsx`, `src/routes/_authenticated/memories/index.tsx`.

---

## O que preciso de você antes de começar

1. ✅ Confirmar: pode habilitar **Stripe** agora? (vai abrir formulário)
2. 💰 Preços das 4 boxes (ou autorizo eu colocar valores sugeridos e você ajusta depois?)
3. 📱 Número de WhatsApp da curadoria
4. 👤 E-mail da sua conta no app (pra eu te promover a admin via SQL)

Pode responder em 1 mensagem só com tudo. Depois eu executo as 3 frentes em sequência.