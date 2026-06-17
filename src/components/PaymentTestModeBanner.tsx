const clientToken = import.meta.env.VITE_PAYMENTS_CLIENT_TOKEN as string | undefined;

export function PaymentTestModeBanner() {
  if (!clientToken) {
    return (
      <div className="w-full bg-red-100 border-b border-red-300 px-4 py-2 text-center text-xs tracking-editorial uppercase text-red-800">
        Pagamentos em produção ainda não configurados.
      </div>
    );
  }
  if (clientToken.startsWith("pk_test_")) {
    return (
      <div className="w-full bg-[color:var(--bone)] border-b border-[color:var(--stone)]/30 px-4 py-2 text-center text-[10px] tracking-editorial uppercase text-[color:var(--stone)]">
        Ambiente de teste — pagamentos não são reais. Cartão 4242 4242 4242 4242.
      </div>
    );
  }
  return null;
}
