import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/checkout/return")({
  validateSearch: (s: Record<string, unknown>): { session_id?: string } => ({
    session_id: typeof s.session_id === "string" ? s.session_id : undefined,
  }),
  head: () => ({ meta: [{ title: "Pedido confirmado — Aura Box" }] }),
  component: CheckoutReturn,
});

function CheckoutReturn() {
  const { session_id } = Route.useSearch();
  return (
    <div className="min-h-screen flex items-center justify-center bg-[color:var(--bone)] px-6">
      <div className="max-w-lg text-center">
        <div className="text-[10px] tracking-editorial uppercase text-[color:var(--stone)]">— Pedido confirmado</div>
        <h1 className="mt-4 font-display text-6xl leading-none">Obrigada.</h1>
        <p className="mt-6 text-[color:var(--stone)] leading-relaxed">
          Sua box está sendo preparada à mão. Em breve você receberá um e-mail com os próximos passos
          e nossa curadora entrará em contato pelo WhatsApp para alinhar o bilhete e a data de entrega.
        </p>
        {session_id && (
          <p className="mt-4 text-[10px] tracking-editorial uppercase text-[color:var(--stone)]">
            Pedido #{session_id.slice(-10)}
          </p>
        )}
        <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/aura-memories" className="inline-flex items-center justify-center bg-[color:var(--ink)] text-[color:var(--bone)] px-6 py-3 text-xs tracking-editorial uppercase">
            Criar Aura Memory
          </Link>
          <Link to="/" className="inline-flex items-center justify-center border border-current px-6 py-3 text-xs tracking-editorial uppercase">
            Voltar ao início
          </Link>
        </div>
      </div>
    </div>
  );
}
