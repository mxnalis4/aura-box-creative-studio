# Aura Box — Diagnóstico e plano de expansão segura

## Objetivo e limites
Transformar o site existente em e-commerce com Asaas/Pix, frete real e administração integrada, preservando a identidade, as quatro boxes e a experiência Aura Memory. Esta entrega é a auditoria e a arquitetura para aprovação: não foram criadas tabelas, alteradas permissões, ativados pagamentos ou implementados os novos módulos.

A aprovação deste plano autoriza começar pela **Fase 1**, não executar tudo de uma vez. Cada fase termina com validação antes da próxima.

## 1. Diagnóstico do projeto existente

### Disponível e reutilizável
- Site editorial com header, manifesto, imagens, efeitos de descoberta, chave ornamentada, animações e tipografia Fraunces/Manrope.
- Spicy, Peace, Gym e Zen estão definidas no site com fotos e textos; compra atualmente direcionada ao WhatsApp.
- Lovable Cloud ativo. Consulta atual confirmou cinco tabelas: `profiles`, `user_roles`, `orders`, `aura_memories` e `memory_drafts`, todas com RLS.
- Autenticação existente, área de cliente e separação entre páginas públicas e páginas que exigem login. Reutilizar contas e perfis, sem outro cadastro paralelo.
- Aura Memory dinâmica por `/m/{slug}`: título, destinatário, mensagem, fotos, legendas, música, surpresa/raspadinha e mensagem final. Página pública sem login, com acesso pelo link/QR.
- Criador com até cinco fotos, salvamento local e rascunho remoto; QR individual e kit PDF.
- Administração parcial: visão geral de Memories, listagem, busca, edição limitada, ativação/desativação, exclusão e download de kit.
- Arquivos de imagens da Memory em armazenamento privado, confirmado na configuração atual. A página pública recebe URLs assinadas de duração limitada.

### Ausente ou incompleto
- Catálogo persistente de produtos, preços, estoque e embalagem; as quatro boxes ainda vêm do código.
- Carrinho, checkout Asaas, cobrança Pix integrada ao pedido, confirmação financeira e tratamento de eventos.
- Cotação de frete, contratação de etiquetas, rastreamento e regras administrativas de entrega.
- Pedidos comerciais completos: valores, itens, endereço, frete, pagamento, separação de estados financeiros/operacionais e histórico.
- Central de QR Codes permanentes, pré-impressão em lote e vínculo posterior.
- Administração completa com menu lateral e indicadores comerciais reais.
- Login administrativo por senha e recuperação conforme o briefing, proteção específica por papel em todas as telas administrativas e auditoria de ações.
- Não foram encontrados testes de aplicação existentes.

### Integrações encontradas
Há código e dependências residuais de Stripe, mas não um fluxo comercial completo vinculado aos pedidos. Não há integração Asaas ou Melhor Envio na aplicação. A consulta de conexões disponíveis não encontrou conexões reutilizáveis. Não ativar Stripe/Paddle nem reutilizar credenciais externas: a escolha é Asaas.

## 2. Riscos identificados e prioridade

**Corrigir antes de abrir vendas:**
1. `orders.status` tem padrão `paid`; a política permite ao cliente inserir seu próprio pedido. Existe também função autenticada que cria pedido simulado já pago. Esses caminhos não comprovam pagamento e não podem alimentar faturamento ou liberar produção.
2. A proteção atual do grupo administrativo exige login, mas não verifica papel no acesso à tela. As funções administrativas verificam papel no servidor; uniformizar as duas camadas, mantendo a verificação em cada operação.
3. A verificação administrativa atual usa acesso privilegiado para consultar o papel. Ajustar para a consulta autenticada permitida pela RLS antes de carregar o acesso privilegiado.
4. A validação da Memory verifica propriedade do pedido, mas não pagamento nem direito comercial à Memory. Políticas atuais também não garantem integralmente a relação proprietário–pedido–Memory.
5. URLs de fotos são validadas como URLs, mas o servidor não restringe de forma suficiente sua origem e propriedade. Impedir que um usuário induza assinatura de arquivo de outra pessoa; validar pasta, bucket, host, tipo e tamanho.

**Integridade e funcionamento:**
- O contador de visualizações pode ser chamado publicamente sem limite efetivo; a função de banco também é executável anonimamente. Implementar deduplicação e limites persistentes, não depender só do navegador.
- O QR é armazenado como caminho, enquanto algumas leituras esperam uma URL; revisar download, assinatura e reimpressão com registros reais.
- A consulta administrativa de perfil usa uma relação que não corresponde ao destino da chave estrangeira encontrada. Verificar e corrigir a leitura de clientes sem expor dados a terceiros.
- Rascunhos não têm vínculo de banco com o pedido; garantir que salvamentos referenciem pedido permitido.
- Há permissões de tabela amplas inclusive para anônimos, embora RLS atualmente bloqueie as leituras privadas. Restringir privilégios ao necessário, sem assumir que privilégios amplos isoladamente provam vazamento.
- Armazenamento não tem limites de tamanho/tipo configurados; definir limites e limpeza segura de arquivos órfãos.
- Vínculos antigos com exclusão em cascata podem apagar Memories se um pedido for removido. Não excluir pedidos comerciais; usar cancelamento/arquivamento e preservar histórico.
- Metadados de compartilhamento estão incompletos em algumas páginas; a página pública pode apresentar fotos pessoais em prévias sociais. Definir proteção de privacidade e política de prévia sem alterar o conteúdo personalizado.

**Limites da auditoria:** políticas, tabelas, vínculos, permissões efetivas e armazenamento foram consultados. Configurações hospedadas de login/recuperação, contas administrativas e o fluxo completo autenticado não foram validados. Nenhum pagamento, envio ou leitura de QR impresso foi executado. A home continuou abrindo sem erro após a atualização obrigatória de segurança.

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
