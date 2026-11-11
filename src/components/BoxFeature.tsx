import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Stagger, RevealItem } from "./Reveal";
import { cart } from "@/lib/cart";
import { formatBRL } from "@/lib/money";

type Box = {
  id: string;
  index: string;
  name: string;
  first: string;
  italic: string;
  traits: string[];
  ritual: string;
  copy: string;
  image: string;
  vibeVar: string;
  textOnVibe: string;
  align: "left" | "right";
  priceCents: number;
  promoCents: number | null;
  soldOut: boolean;
};

export function BoxFeature({ box }: { box: Box }) {
  const isRight = box.align === "right";
  const navigate = useNavigate();
  const [added, setAdded] = useState(false);
  const hasPromo = box.promoCents !== null && box.promoCents < box.priceCents;
  const purchasable = !box.soldOut && box.priceCents > 0;

  return (
    <section
      id={box.name.toLowerCase().replace(/\s/g, "-")}
      className="relative overflow-hidden"
      style={{ backgroundColor: `var(${box.vibeVar})`, color: box.textOnVibe }}
    >
      <div className="mx-auto max-w-[1600px] px-6 md:px-12 py-24 md:py-40 grid md:grid-cols-12 gap-10 items-center">
        <RevealItem className={`md:col-span-6 ${isRight ? "md:order-2" : ""}`}>
          <div className="aspect-[4/5] overflow-hidden">
            <img src={box.image} alt={box.name} className="w-full h-full object-cover" loading="lazy" width={1200} height={1500} />
          </div>
        </RevealItem>

        <Stagger className={`md:col-span-5 ${isRight ? "md:order-1 md:col-start-2" : "md:col-start-8"}`} stagger={0.1}>
          <RevealItem className="flex items-center gap-4 text-[10px] tracking-editorial uppercase opacity-80">
            <span>Aura {box.index}</span>
            <span className="h-px flex-1 bg-current opacity-40" />
            <span>{box.ritual}</span>
          </RevealItem>

          <RevealItem as="h3" className="mt-8 font-display text-7xl md:text-[8rem] leading-[0.85]">
            {box.first}
            {box.italic && <span className="italic font-light block">{box.italic}</span>}
          </RevealItem>

          {box.traits.length > 0 && (
            <RevealItem className="mt-10 flex flex-wrap gap-2">
              {box.traits.map((t) => (
                <span key={t} className="text-[10px] tracking-editorial uppercase border border-current px-3 py-2">{t}</span>
              ))}
            </RevealItem>
          )}

          <RevealItem className="mt-6 inline-flex items-center gap-2 text-[10px] tracking-editorial uppercase opacity-80">
            <span>✓</span>
            <span>Inclui Aura Memory exclusiva</span>
          </RevealItem>

          {box.copy && (
            <RevealItem as="p" className="mt-6 text-lg leading-relaxed opacity-90 max-w-md font-light text-justify">{box.copy}</RevealItem>
          )}

          <RevealItem className="mt-8 font-display text-3xl">
            {box.priceCents > 0 ? (
              hasPromo ? (
                <>
                  <span className="line-through opacity-50 text-xl mr-3">{formatBRL(box.priceCents)}</span>
                  {formatBRL(box.promoCents!)}
                </>
              ) : formatBRL(box.priceCents)
            ) : (
              <span className="text-base tracking-editorial uppercase opacity-70">Em breve</span>
            )}
            {box.soldOut && box.priceCents > 0 && <span className="ml-3 text-xs tracking-editorial uppercase opacity-70">Esgotado</span>}
          </RevealItem>

          <RevealItem className="mt-8 flex flex-wrap items-center gap-6">
            <button
              type="button"
              disabled={!purchasable}
              onClick={() => { cart.add(box.id); navigate({ to: "/checkout" }); }}
              className="inline-flex items-center gap-3 px-8 py-4 text-xs tracking-editorial uppercase hover:opacity-90 transition disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ backgroundColor: box.textOnVibe, color: `var(${box.vibeVar})` }}
            >
              Comprar agora →
            </button>
            <button
              type="button"
              disabled={!purchasable}
              onClick={() => { cart.add(box.id); setAdded(true); setTimeout(() => setAdded(false), 2000); }}
              className="inline-flex items-center gap-3 px-8 py-4 text-xs tracking-editorial uppercase border border-current hover:opacity-70 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {added ? "Adicionado ✓" : "Adicionar ao carrinho"}
            </button>
            <Link to="/aura-memories" className="inline-flex items-center gap-3 text-xs tracking-editorial uppercase border-b border-current pb-1 hover:opacity-70 transition">
              Criar Aura Memory →
            </Link>
          </RevealItem>
        </Stagger>
      </div>
    </section>
  );
}
