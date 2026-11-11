import { Link } from "@tanstack/react-router";
import { useCart } from "@/lib/cart";
import logoWord from "@/assets/logo-aura-word.png.asset.json";

export function Nav() {
  const items = useCart();
  const count = items.reduce((n, i) => n + i.quantity, 0);
  return (
    <header className="fixed top-0 inset-x-0 z-50 backdrop-blur-md bg-[color:var(--bone)]/70 border-b border-[color:var(--ink)]/10">
      <div className="mx-auto max-w-[1600px] px-6 md:px-12 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="text-xs tracking-editorial uppercase hidden md:block">Curadoria</Link>
        <Link to="/" className="flex items-center" aria-label="Aura Box — início">
          <img
            src={logoWord.url}
            alt="Aura Box"
            className="h-5 w-auto md:h-6 select-none"
            draggable={false}
          />
        </Link>
        <div className="flex items-center gap-5">
          <Link to="/aura-memories" className="text-xs tracking-editorial uppercase opacity-70 hover:opacity-100 hidden md:inline">
            AURA MEMORY
          </Link>
          <Link to="/carrinho" className="text-xs tracking-editorial uppercase opacity-70 hover:opacity-100">
            Carrinho{count > 0 ? ` (${count})` : ""}
          </Link>
          <a href="/#boxes" className="text-xs tracking-editorial uppercase border-b border-[color:var(--ink)] pb-0.5">
            Descobrir
          </a>
        </div>
      </div>
    </header>
  );
}
