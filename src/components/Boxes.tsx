import { BoxFeature } from "./BoxFeature";
import { Stagger, RevealItem } from "./Reveal";
import spicyAsset from "@/assets/vibe-spicy.png.asset.json";
const spicy = spicyAsset.url;
import peaceAsset from "@/assets/vibe-peace.png.asset.json";
const peace = peaceAsset.url;
import gymAsset from "@/assets/vibe-gym.png.asset.json";
const gym = gymAsset.url;
import zen from "@/assets/vibe-zen.jpg";

export function Boxes() {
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

      <BoxFeature
        box={{
          index: "I",
          name: "Spicy Box",
          italic: "Box",
          traits: ["Intenso", "Romântico", "Sensorial"],
          ritual: "Ritual da noite",
          copy:
            "Um toque de ousadia e paixão para acender os sentidos e transformar a rotina em um momento inesquecível a dois.",
          image: spicy,
          vibeVar: "--spicy",
          textOnVibe: "var(--bone)",
          align: "left",
          boxSlug: "spicy",
        }}
      />

      <BoxFeature
        box={{
          index: "II",
          name: "Peace Box",
          italic: "Box",
          traits: ["Calma", "Conforto", "FÉ"],
          ritual: "Ritual da manhã",
          copy:
            "O cheiro do café antes do mundo começar. Uma caixa para quem precisa lembrar que respirar fundo também é luxo.",
          image: peace,
          vibeVar: "--peace",
          textOnVibe: "var(--ink)",
          align: "right",
          boxSlug: "peace",
        }}
      />

      <BoxFeature
        box={{
          index: "III",
          name: "Gym Box",
          italic: "Box",
          traits: ["Foco", "RECOVERY", "MOTIVAÇÃO"],
          ritual: "Ritual da disciplina",
          copy:
            "Para quem não foge do foco: a dose exata de motivação e o alívio perfeito para o pós-treino.",
          image: gym,
          vibeVar: "--gym",
          textOnVibe: "var(--bone)",
          align: "left",
          boxSlug: "gym",
        }}
      />

      <BoxFeature
        box={{
          index: "IV",
          name: "Zen Box",
          italic: "Box",
          traits: ["Autocuidado", "Leveza", "Bem-estar"],
          ritual: "RITUAL DO BEM-ESTAR",
          copy:
            "A sutil arte de desacelerar. Um rito completo e sofisticado que combina autocuidado premium, elementos de proteção e a delicadeza da aromaterapia para acolher os sentidos em um estado de absoluta calmaria.",
          image: zen,
          vibeVar: "--zen",
          textOnVibe: "var(--ink)",
          align: "right",
          boxSlug: "zen",
        }}
      />
    </div>
  );
}
