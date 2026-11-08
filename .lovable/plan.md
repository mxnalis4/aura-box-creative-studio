# Aura Box — Diagnóstico e plano de expansão segura

## Objetivo e limites
Transformar o site existente em e-commerce com Asaas/Pix, frete real e administração integrada, preservando a identidade, as quatro boxes e a experiência Aura Memory. Esta entrega é a auditoria e a arquitetura para aprovação: não foram criadas tabelas, alteradas permissões, ativados pagamentos ou implementados os novos módulos.

A aprovação deste plano autoriza começar pela **Fase 1**, não executar tudo de uma vez. Cada fase termina com validação antes da próxima.

## 1. Diagnóstico do projeto existente

### Disponível e reutilizável
- Site editorial, header, manifesto, imagens, chave ornamentada, animações e Fraunces/Manrope. Spicy, Peace, Gym e Zen mantêm fotos/textos; compra hoje vai ao WhatsApp.
- Lovable Cloud ativo: consulta atual confirmou `profiles`, `user_roles`, `orders`, `aura_memories` e `memory_drafts`, todas com RLS.
- Contas, perfis e área de cliente existentes; reutilizar sem cadastro paralelo.
- Memory dinâmica em `/m/{slug}`, pública sem login: título, destinatário, mensagem, fotos/legendas, música, raspadinha e final. Criador com cinco fotos, rascunhos local/remoto, QR individual e kit PDF.
- Admin parcial com métricas de Memories, busca, edição limitada, ativação/desativação, exclusão e kit.
- Armazenamento privado confirmado; página pública recebe URLs assinadas temporárias.

### Ausente ou incompleto
Catálogo/preços/estoque persistentes; carrinho; Asaas/Pix; frete real e etiquetas; pedidos com valores/endereço/itens/histórico; estados financeiros e operacionais separados; banco de QR permanente com lote/vínculo posterior; administração completa; login administrativo por senha/recuperação. Não foram encontrados testes de aplicação.

### Integrações
Restam código e dependências de Stripe, sem fluxo comercial completo reconciliado com pedidos. Não há Asaas ou Melhor Envio implementados nem conexões reutilizáveis na consulta disponível. Não ativar outros provedores nem reutilizar credenciais externas: a escolha é Asaas.

## 2. Riscos identificados

**Antes de abrir vendas:**
1. Pedidos têm padrão `paid`, clientes podem inserir pedidos próprios e existe função autenticada de pedido simulado pago. Não há prova financeira: bloquear esses caminhos e não contar histórico legado como faturamento confirmado.
2. Admin exige login na tela, mas falta guarda por papel. Operações verificam papel no servidor; uniformizar ambas as camadas e consultar papel como usuário autenticado antes de carregar acesso privilegiado.
3. Criação de Memory verifica proprietário do pedido, mas não pagamento/direito comercial. Políticas precisam garantir relação proprietário–pedido–Memory.
4. URLs de fotos não são suficientemente limitadas por origem/propriedade: impedir assinatura de arquivo alheio; validar pasta, host, tipo e tamanho.

**Integridade e privacidade:**
- Contador público sem limites/deduplicação efetivos; função de banco executável por anônimos.
- QR salvo como caminho e algumas leituras esperam URL: validar assinatura/download com registros reais.
- Consulta de perfil no admin usa relação divergente do destino da chave estrangeira: revisar sem exposição a terceiros.
- Rascunhos não têm vínculo de banco com pedido; validar propriedade ao salvar.
- Privilégios de tabela amplos para anônimos, apesar da RLS bloquear dados privados: restringir ao necessário. Isso isoladamente não prova vazamento.
- Bucket sem limites configurados de tipo/tamanho; prever limpeza segura de órfãos.
- Exclusões em cascata antigas podem apagar Memories; usar cancelamento/arquivamento de pedidos, sem exclusão destrutiva.
- Metadados de páginas incompletos e fotos pessoais em prévias sociais: revisar política de compartilhamento/privacidade.

**Limites:** tabelas, vínculos, RLS, permissões efetivas e armazenamento foram consultados. Configurações hospedadas de login/recuperação, contas administrativas e fluxo autenticado não foram validados. Nenhum pagamento, envio ou QR impresso foi testado. Home abriu sem erros após atualização obrigatória de segurança.

## 3. Modelo de dados proposto — seção técnica

Aproveitar as tabelas atuais, adicionando campos/tabelas sem apagar histórico. Estados novos começam em campos separados dos estados legados; nenhum registro antigo será convertido automaticamente em venda paga.

| Estrutura | Responsabilidade |
|---|---|
| `profiles`, `user_roles` | Contas existentes e papéis protegidos; administrador concedido por operação autorizada e auditada, nunca por metadados editáveis |
| `products`, `product_images` | SKU único, categoria, textos, preços em centavos BRL, peso/dimensões, itens inclusos, publicação, disponibilidade, ordem e inclusão de Memory |
| `inventory_movements`, `stock_reservations` | Entradas/saídas, estoque físico, reservas temporárias e liberação em falha/expiração; transações evitam venda acima do disponível |
| `orders` ampliada, `order_items` | Número único, proprietário, valores, totais, endereço necessário, itens com preço/texto congelados na compra; estados financeiro e operacional separados |
| `payments`, `payment_events` | Referências Asaas por ambiente, valor esperado, estado, expiração e eventos únicos para deduplicação/reprocessamento |
| `shipping_quotes`, `shipments` | Cotação real, serviço, validade, volume, preço, prazo, etiqueta e rastreio |
| `order_history`, `admin_audit_log` | Histórico de estados e ações administrativas, sem tokens ou dados sensíveis desnecessários |
| `aura_memories`, `memory_drafts` | Preservar conteúdo e slug; acrescentar estado de ciclo de vida e direito comercial sem quebrar `active/disabled` legado |
| `qr_codes`, `qr_link_history` | Token permanente exclusivo, disponibilidade, vínculo único, ativação e histórico de alterações |
| `commerce_settings`, `content_settings` | Origem, preparação, retirada, promoções de frete e conteúdo comercial permitido |

Regras: GRANTs e RLS explícitos, isolamento por cliente, preço/estoque/pagamento protegidos, fotos privadas e restrição transacional de vínculo único do QR. Novos vínculos seguem as regras da plataforma; não remover chaves antigas.

## 4. Arquitetura das integrações — seção técnica

### Asaas / Pix
- Servidor valida usuário, recalcula preços/descontos/frete e cria pedido pendente com reserva de estoque e chave idempotente.
- Criar cobrança Pix em testes; guardar cliente/cobrança/valor/ambiente e devolver somente instruções Pix e validade.
- Webhook dedicado verifica o mecanismo oficial de autenticação do Asaas antes de escrever; confirmar documentação na implementação, sem assumir HMAC genérico.
- Evento persistido por ID único; conferir cobrança, pedido, valor, método e ambiente. Navegador nunca confirma pagamento.
- Reconciliar duplicação, eventos fora de ordem e falhas após criação externa antes de tentar novamente. Tratar vencimento, cancelamento, estorno e pagamento tardio.
- Liberação inicial de produção apenas em recebimento verificado (`PAYMENT_RECEIVED`); `PAYMENT_CONFIRMED` não significa saldo disponível. Conflito de estoque em pagamento tardio exige análise administrativa.
- Credenciais exclusivas deste projeto protegidas no servidor via configuração segura, nunca pelo chat. Ativação de cobranças reais exige autorização separada.

### Frete
Proposta: Melhor Envio, após confirmar operação/conta. Cotação real no servidor por CEP e embalagem; guardar e revalidar serviço, preço e validade antes de cobrar. OAuth/renovação protegidos no servidor. Separar cotação de contratação de etiqueta; contratar somente pedido elegível, sem duplicação. Retirada e promoções dependem de configuração válida. Unidades: centímetros, quilogramas e BRL.

### Aura Memory e QR permanente
Preservar `/m/{slug}` e QRs existentes. Novos códigos pré-impressos usam `/q/{token}`, resolvendo vínculo atual ou mostrando experiência pendente sem dados pessoais. Vínculo único garantido no banco; alterações autorizadas e auditadas. Arquivamento bloqueia exposição. PNG/SVG com margem e contraste próprios para impressão, testados em leitura real. URLs públicas sem login; edição restrita ao proprietário/admin. Não usar identificadores sequenciais como chave pública.

## 5. Fases de implementação

### Fase 1 — Base segura e administração
Corrigir pagamento simulado, permissões, propriedade e uploads. Reutilizar contas/perfis; adicionar login administrativo e-mail/senha e recuperação pública, preservando login de clientes. Primeiro administrador por autorização explícita, sem credenciais fixas. Expandir `/admin` com menu lateral e controle em cada operação. Validar admin, cliente, visitante e sessão expirada; nunca exibir indicadores fictícios.

### Fase 2 — Catálogo e estoque
Integrar quatro boxes sem perder fotos/textos nem mudar layout. Cadastro, edição, duplicação com SKU novo, organização, publicação, disponibilidade, uploads e estoque. Preços e embalagens apenas com dados fornecidos. Atualizações públicas após salvamento autorizado.

### Fase 3 — Memories e QR Codes (prioritária)
Completar estados, prévias, direito comercial, vínculo autorizado e geração em lote PNG/SVG. Testar QR antigo, pendente, ativo, arquivado e concorrência de vínculos; preservar a experiência atual.

### Fase 4 — Pedidos e frete
Itens/valores congelados, reserva, endereço, cotação e histórico. Meus Pedidos isolado por cliente; administração operacional e rejeição de frete inválido/expirado.

### Fase 5 — Asaas em testes
Pix, webhook autenticado, reconciliação, idempotência, expiração e estorno. Sucesso somente após confirmação real, com pedido, resumo e botões solicitados. Testar duplicações, valor divergente, webhook falso/repetido, pagamento tardio e falta de estoque.

### Fase 6 — Operação e liberação
Etiquetas/rastreio, clientes, pagamentos, conteúdo comercial e configurações. Validar desktop/mobile, isolamento entre dois clientes, impressão/scan de QR e regressões visuais. Cobranças reais somente após aprovação e validação da conta, preços, entrega e políticas.

## 6. Informações necessárias, no momento de cada fase
- Conta que receberá a primeira autorização administrativa, confirmada de forma segura.
- Preços, SKUs, estoque inicial, pesos, dimensões e prazo de preparação das quatro boxes.
- Conta Asaas de testes e credenciais pelo formulário seguro, nunca no chat; posteriormente conta apta a operar ao vivo.
- CEP de origem, serviços/regiões de entrega, retirada e regras de promoção; confirmar uso de Melhor Envio.
- Regras de cancelamento, estorno, reserva de estoque e vínculo de Memory por pedido/Box, incluindo compras com múltiplas boxes.
- Política de privacidade/retenção e autorização de prévias sociais com fotos pessoais.

## Referências consultadas
- Asaas: https://docs.asaas.com/reference/create-new-payment
- Eventos Asaas: https://docs.asaas.com/docs/payment-events
- Webhooks Asaas: https://docs.asaas.com/docs/webhooks-and-events
- Melhor Envio OAuth: https://docs.melhorenvio.com.br/docs/autenticacao
- Fretes: https://docs.melhorenvio.com.br/docs/cotacao-de-fretes
