import { Link } from "@tanstack/react-router";
import { Stagger, RevealItem } from "./Reveal";

type Box = {
  index: string;
  name: string;
  italic: string;
  traits: string[];
  ritual: string;
  copy: string;
  image: string;
  vibeVar: string;
  textOnVibe: string;
  align: "left" | "right";
  boxSlug: "spicy" | "peace" | "gym" | "zen";
};

export function BoxFeature({ box }: { box: Box }) {
  const isRight = box.align === "right";
  return (
    <section
      id={box.name.toLowerCase().replace(/\s/g, "-")}
      className="relative overflow-hidden"
      style={{ backgroundColor: `var(${box.vibeVar})`, color: box.textOnVibe }}
    >
      <div className="mx-auto max-w-[1600px] px-6 md:px-12 py-24 md:py-40 grid md:grid-cols-12 gap-10 items-center">
        <RevealItem className={`md:col-span-6 ${isRight ? "md:order-2" : ""}`}>
          <div className="aspect-[4/5] overflow-hidden">
            <img
              src={box.image}
              alt={box.name}
              className="w-full h-full object-cover"
              loading="lazy"
              width={1200}
              height={1500}
            />
          </div>
        </RevealItem>

        <Stagger className={`md:col-span-5 ${isRight ? "md:order-1 md:col-start-2" : "md:col-start-8"}`} stagger={0.1}>
          <RevealItem className="flex items-center gap-4 text-[10px] tracking-editorial uppercase opacity-80">
            <span>Aura {box.index}</span>
            <span className="h-px flex-1 bg-current opacity-40" />
            <span>{box.ritual}</span>
          </RevealItem>

          <RevealItem as="h3" className="mt-8 font-display text-7xl md:text-[8rem] leading-[0.85]">
            {box.name.split(" ")[0]}
            <span className="italic font-light block">{box.italic}</span>
          </RevealItem>

          <RevealItem className="mt-10 flex flex-wrap gap-2">
            {box.traits.map((t) => (
              <span
                key={t}
                className="text-[10px] tracking-editorial uppercase border border-current px-3 py-2"
              >
                {t}
              </span>
            ))}
          </RevealItem>

          <RevealItem className="mt-6 inline-flex items-center gap-2 text-[10px] tracking-editorial uppercase opacity-80">
            <span>✓</span>
            <span>Inclui Aura Memory exclusiva</span>
          </RevealItem>

          <RevealItem as="p" className="mt-6 text-lg leading-relaxed opacity-90 max-w-md font-light text-justify">
            {box.copy}
          </RevealItem>

          <RevealItem className="mt-10 flex flex-wrap items-center gap-6">
            <a
              href={`https://wa.me/5561981201377?text=${encodeURIComponent(
                `Olá, quero adquirir uma ${box.name}.`,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 px-8 py-4 text-xs tracking-editorial uppercase hover:opacity-90 transition"
              style={{ backgroundColor: box.textOnVibe, color: `var(${box.vibeVar})` }}
            >
              Comprar pelo WhatsApp →
            </a>
            <Link
              to="/aura-memories"
              className="inline-flex items-center gap-3 text-xs tracking-editorial uppercase border-b border-current pb-1 hover:opacity-70 transition"
            >
              Criar Aura Memory →
            </Link>
          </RevealItem>
        </Stagger>
      </div>
    </section>
  );
}
