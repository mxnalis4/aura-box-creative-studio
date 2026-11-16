import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { listShippingOptions, placeOrder } from "@/lib/orders.functions";
import { formatBRL } from "@/lib/money";
import { cart } from "@/lib/cart";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Nav } from "@/components/Nav";
import { CartSummary } from "@/components/CartSummary";
import { catalogQuery } from "@/lib/catalog";
import { resolveCart, useCart } from "@/lib/cart";
import { getPaymentAvailability } from "@/lib/checkout.functions";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Finalizar pedido — Aura Box" },
      { name: "description", content: "Informe seus dados, endereço e forma de pagamento para receber sua Aura Box." },
      { property: "og:title", content: "Finalizar pedido — Aura Box" },
      { property: "og:description", content: "Informe seus dados, endereço e forma de pagamento para receber sua Aura Box." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  errorComponent: ({ error }) => <div role="alert" className="p-10">{error instanceof Error ? error.message : "Erro ao carregar."}</div>,
  notFoundComponent: () => <div className="p-10">Página não encontrada.</div>,
  component: CheckoutPage,
});

const STEPS = ["Seus dados", "Endereço e frete", "Pagamento"];
const FORM_KEY = "aura-checkout-form";
type Form = Record<"name" | "email" | "phone" | "cpf" | "cep" | "street" | "number" | "complement" | "district" | "city" | "state", string>;
const empty: Form = { name: "", email: "", phone: "", cpf: "", cep: "", street: "", number: "", complement: "", district: "", city: "", state: "" };
const field = "mt-1 w-full border-b border-[color:var(--ink)]/25 bg-transparent py-2 focus:outline-none focus:border-[color:var(--ink)]";

function CheckoutPage() {
  const { data: catalog } = useSuspenseQuery(catalogQuery);
  const lines = resolveCart(useCart(), catalog);
  const payment = useQuery({ queryKey: ["payment-availability"], queryFn: () => getPaymentAvailability() });
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<Form>(empty);
  const [method, setMethod] = useState<"pix" | "card">("pix");
  const [notice, setNotice] = useState<string | null>(null);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [shipId, setShipId] = useState<string>("");
  const [gift, setGift] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const place = useServerFn(placeOrder);
  const fetchShip = useServerFn(listShippingOptions);
  useEffect(() => { supabase.auth.getUser().then(({ data }) => setSignedIn(!!data.user)); }, []);
  const ships = useQuery({ queryKey: ["shipping"], queryFn: () => fetchShip(), enabled: signedIn === true });
  const ship = ships.data?.find((o) => o.id === shipId);

  useEffect(() => {
    try { const s = sessionStorage.getItem(FORM_KEY); if (s) setForm({ ...empty, ...JSON.parse(s) }); } catch { /* ignore */ }
  }, []);
  useEffect(() => { sessionStorage.setItem(FORM_KEY, JSON.stringify(form)); }, [form]);

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const step0Ok = form.name.trim().length > 2 && /^\S+@\S+\.\S+$/.test(form.email) && form.phone.replace(/\D/g, "").length >= 10 && form.cpf.replace(/\D/g, "").length === 11;
  const addrOk = form.cep.replace(/\D/g, "").length === 8 && form.street && form.number && form.district && form.city && form.state.length === 2;
  const step1Ok = !!ship && (ship.kind === "pickup" || addrOk);

  async function lookupCep() {
    const cep = form.cep.replace(/\D/g, "");
    if (cep.length !== 8) return;
    try {
      const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const d = await r.json();
      if (!d.erro) setForm((f) => ({ ...f, street: d.logradouro || f.street, district: d.bairro || f.district, city: d.localidade || f.city, state: d.uf || f.state }));
    } catch { /* preenchimento manual */ }
  }

  async function pay() {
    if (!ship) return;
    setBusy(true); setNotice(null);
    const d = (v: string) => v.replace(/\D/g, "");
    try {
      const r = await place({ data: {
        items: lines.map((l) => ({ productId: l.product.id, quantity: l.quantity })),
        customer: { name: form.name, email: form.email, phone: d(form.phone), cpf: d(form.cpf) },
        address: ship.kind === "delivery" ? { cep: d(form.cep), street: form.street, number: form.number, complement: form.complement, district: form.district, city: form.city, state: form.state } : null,
        shippingOptionId: ship.id, paymentMethod: method, giftMessage: gift || null,
      } });
      cart.clear();
      navigate({ to: "/meus-pedidos/$id", params: { id: r.id } });
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Não foi possível registrar o pedido.");
    } finally { setBusy(false); }
  }

  if (lines.length === 0) {
    return (
      <div className="bg-[color:var(--bone)] text-[color:var(--ink)] min-h-screen">
        <Nav />
        <main className="mx-auto max-w-3xl px-6 pt-32 pb-24">
          <h1 className="font-display text-5xl">Carrinho vazio</h1>
          <Link to="/" hash="boxes" className="mt-6 inline-block text-xs tracking-editorial uppercase border-b border-current pb-1">Ver a coleção →</Link>
        </main>
      </div>
    );
  }

  if (signedIn === false) {
    return (
      <div className="bg-[color:var(--bone)] text-[color:var(--ink)] min-h-screen">
        <Nav />
        <main className="mx-auto max-w-3xl px-6 pt-32 pb-24">
          <h1 className="font-display text-5xl">Entre para <span className="italic">finalizar</span></h1>
          <p className="mt-4 text-[color:var(--stone)]">Seu carrinho fica salvo. Entre para acompanhar seu pedido depois.</p>
          <Link to="/auth" search={{ redirect: "/checkout" }} className="mt-8 inline-block bg-[color:var(--ink)] text-[color:var(--bone)] px-8 py-4 text-xs tracking-editorial uppercase">Entrar ou criar conta</Link>
        </main>
      </div>
    );
  }

  return (
    <div className="bg-[color:var(--bone)] text-[color:var(--ink)] min-h-screen">
      <Nav />
      <main className="mx-auto max-w-5xl px-6 pt-32 pb-24">
        <div className="text-xs tracking-editorial uppercase text-[color:var(--stone)]">— Checkout</div>
        <h1 className="mt-4 font-display text-5xl md:text-6xl">Finalizar <span className="italic">pedido</span></h1>
        <ol className="mt-10 flex flex-wrap gap-6 text-[10px] tracking-editorial uppercase">
          {STEPS.map((s, i) => (
            <li key={s} className={i === step ? "border-b border-current pb-1" : "opacity-40"}>{String(i + 1).padStart(2, "0")} {s}</li>
          ))}
        </ol>

        <div className="mt-10 grid md:grid-cols-[1fr_340px] gap-10 items-start">
          <section>
            {step === 0 && (
              <div className="grid gap-6">
                <label className="text-xs tracking-editorial uppercase">Nome completo<input className={field} value={form.name} onChange={set("name")} autoComplete="name" /></label>
                <label className="text-xs tracking-editorial uppercase">E-mail<input className={field} type="email" value={form.email} onChange={set("email")} autoComplete="email" /></label>
                <div className="grid sm:grid-cols-2 gap-6">
                  <label className="text-xs tracking-editorial uppercase">Telefone<input className={field} value={form.phone} onChange={set("phone")} autoComplete="tel" inputMode="tel" /></label>
                  <label className="text-xs tracking-editorial uppercase">CPF<input className={field} value={form.cpf} onChange={set("cpf")} inputMode="numeric" /></label>
                </div>
              </div>
            )}
            {step === 1 && (
              <div className="grid gap-6">
                <fieldset className="grid gap-3">
                  <legend className="text-xs tracking-editorial uppercase mb-2">Entrega</legend>
                  {ships.data?.length === 0 && <p className="text-sm text-[color:var(--stone)]">Nenhuma forma de entrega disponível no momento.</p>}
                  {ships.data?.map((o) => (
                    <label key={o.id} className={`flex items-center gap-4 border p-4 cursor-pointer ${shipId === o.id ? "border-[color:var(--ink)]" : "border-[color:var(--ink)]/15"}`}>
                      <input type="radio" name="ship" checked={shipId === o.id} onChange={() => setShipId(o.id)} />
                      <span className="flex-1">{o.name}{o.eta ? <span className="block text-xs text-[color:var(--stone)]">{o.eta}</span> : null}</span>
                      <span>{o.price_cents === 0 ? "Grátis" : formatBRL(o.price_cents)}</span>
                    </label>
                  ))}
                </fieldset>
                {ship?.kind !== "pickup" && (<>
                <label className="text-xs tracking-editorial uppercase">CEP<input className={field} value={form.cep} onChange={set("cep")} onBlur={lookupCep} inputMode="numeric" autoComplete="postal-code" /></label>
                <div className="grid sm:grid-cols-[1fr_120px] gap-6">
                  <label className="text-xs tracking-editorial uppercase">Rua<input className={field} value={form.street} onChange={set("street")} /></label>
                  <label className="text-xs tracking-editorial uppercase">Número<input className={field} value={form.number} onChange={set("number")} /></label>
                </div>
                <label className="text-xs tracking-editorial uppercase">Complemento<input className={field} value={form.complement} onChange={set("complement")} /></label>
                <div className="grid sm:grid-cols-[1fr_1fr_80px] gap-6">
                  <label className="text-xs tracking-editorial uppercase">Bairro<input className={field} value={form.district} onChange={set("district")} /></label>
                  <label className="text-xs tracking-editorial uppercase">Cidade<input className={field} value={form.city} onChange={set("city")} /></label>
                  <label className="text-xs tracking-editorial uppercase">UF<input className={field} maxLength={2} value={form.state} onChange={(e) => setForm((f) => ({ ...f, state: e.target.value.toUpperCase() }))} /></label>
                </div>
                </>)}
                <label className="text-xs tracking-editorial uppercase">Mensagem para o presente (opcional)<textarea maxLength={500} rows={3} className={field} value={gift} onChange={(e) => setGift(e.target.value)} /></label>
              </div>
            )}
            {step === 2 && (
              <div className="grid gap-4">
                {(["pix", "card"] as const).map((m) => (
                  <label key={m} className={`flex items-center gap-4 border p-5 cursor-pointer ${method === m ? "border-[color:var(--ink)]" : "border-[color:var(--ink)]/15"}`}>
                    <input type="radio" name="method" checked={method === m} onChange={() => setMethod(m)} />
                    <span className="font-display text-xl">{m === "pix" ? "Pix" : "Cartão de crédito"}</span>
                  </label>
                ))}
                {ship && <p className="text-sm">Frete: {ship.price_cents === 0 ? "Grátis" : formatBRL(ship.price_cents)} · Total: {formatBRL(lines.reduce((s, l) => s + l.totalCents, 0) + ship.price_cents)}</p>}
                {payment.data && !payment.data.available && (
                  <p role="status" className="border border-[color:var(--ink)]/20 p-4 text-sm">O pagamento online ainda não está ativo. Seu pedido será registrado como “aguardando pagamento” e nada será cobrado agora.</p>
                )}
                {notice && <p role="alert" className="text-sm">{notice}</p>}
              </div>
            )}

            <div className="mt-10 flex gap-4">
              {step > 0 && <button className="px-6 py-4 text-xs tracking-editorial uppercase border border-current" onClick={() => setStep(step - 1)}>← Voltar</button>}
              {step < 2 ? (
                <button
                  className="bg-[color:var(--ink)] text-[color:var(--bone)] px-8 py-4 text-xs tracking-editorial uppercase disabled:opacity-40"
                  disabled={step === 0 ? !step0Ok : !step1Ok}
                  onClick={() => setStep(step + 1)}
                >Continuar →</button>
              ) : (
                <button
                  className="bg-[color:var(--ink)] text-[color:var(--bone)] px-8 py-4 text-xs tracking-editorial uppercase disabled:opacity-40"
                  disabled={busy || !ship}
                  onClick={pay}
                >{busy ? "Aguarde..." : payment.data?.available ? `Pagar com ${method === "pix" ? "Pix" : "cartão"}` : "Registrar pedido"}</button>
              )}
            </div>
          </section>
          <CartSummary lines={lines} />
        </div>
      </main>
    </div>
  );
}
