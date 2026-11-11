import { useSuspenseQuery } from "@tanstack/react-query";
import { BoxFeature } from "./BoxFeature";
import { Stagger, RevealItem } from "./Reveal";
import { catalogQuery } from "@/lib/catalog";
import spicyAsset from "@/assets/vibe-spicy.png.asset.json";
import peaceAsset from "@/assets/vibe-peace.png.asset.json";
import gymAsset from "@/assets/vibe-gym.png.asset.json";
import zen from "@/assets/vibe-zen.jpg";

// Apenas a identidade visual de cada vibe. Nome, preço, textos e fotos vêm do painel.
const VIBES = [
  { key: "spicy", vibeVar: "--spicy", textOnVibe: "var(--bone)", ritual: "Ritual da noite", image: spicyAsset.url },
  { key: "peace", vibeVar: "--peace", textOnVibe: "var(--ink)", ritual: "Ritual da manhã", image: peaceAsset.url },
  { key: "gym", vibeVar: "--gym", textOnVibe: "var(--bone)", ritual: "Ritual da disciplina", image: gymAsset.url },
  { key: "zen", vibeVar: "--zen", textOnVibe: "var(--ink)", ritual: "Ritual do bem-estar", image: zen },
];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

export function Boxes() {
  const { data: products } = useSuspenseQuery(catalogQuery);
  return (
    <div id="boxes">
      <Stagger className="bg-[color:var(--bone)] py-20 text-center" stagger={0.12}>
        <RevealItem className="text-xs tracking-editorial uppercase text-[color:var(--stone)]">— A coleção</RevealItem>
        <RevealItem as="h2" className="mt-6 font-display text-5xl md:text-7xl leading-none">
          Transforme Presentes
          <span className="italic"> em Experiencias.</span>
        </RevealItem>
        <RevealItem as="p" className="mt-6 max-w-lg mx-auto text-[color:var(--stone)] px-6">
          Cada box guarda uma aura única, uma intenção especial e uma experiência
          a ser vivida. Escolha a sensação que deseja despertar.
        </RevealItem>
      </Stagger>

      {products.length === 0 && (
        <p className="pb-24 text-center text-sm text-[color:var(--stone)]">Novas boxes chegam em breve.</p>
      )}

      {products.map((p, i) => {
        const vibe = VIBES.find((v) => p.slug.includes(v.key) || (p.category ?? "").toLowerCase().includes(v.key)) ?? VIBES[i % VIBES.length];
        const words = p.name.trim().split(/\s+/);
        return (
          <BoxFeature
            key={p.id}
            box={{
              id: p.id,
              index: ROMAN[i] ?? String(i + 1),
              name: p.name,
              first: words.length > 1 ? words.slice(0, -1).join(" ") : p.name,
              italic: words.length > 1 ? words[words.length - 1] : "",
              traits: (p.category ?? "").split(/[,·|]/).map((t) => t.trim()).filter(Boolean),
              ritual: vibe.ritual,
              copy: p.short_description || p.description || "",
              image: p.main_image || vibe.image,
              vibeVar: vibe.vibeVar,
              textOnVibe: vibe.textOnVibe,
              align: i % 2 === 0 ? "left" : "right",
              priceCents: p.price_cents,
              promoCents: p.promo_price_cents,
              soldOut: p.status === "sold_out" || p.stock <= 0,
            }}
          />
        );
      })}
    </div>
  );
}
