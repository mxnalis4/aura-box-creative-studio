import { BoxFeature } from "./BoxFeature";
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
      <div className="bg-[color:var(--bone)] py-20 text-center">
        <div className="text-xs tracking-editorial uppercase text-[color:var(--stone)]">— A coleção</div>
        <h2 className="mt-6 font-display text-5xl md:text-7xl leading-none">
          Não apresentamos produtos.
          <span className="italic block">Apresentamos emoções.</span>
        </h2>
        <p className="mt-6 max-w-lg mx-auto text-[color:var(--stone)] px-6 font-light">
          Cada box guarda uma aura única, uma intenção especial e uma experiência
          a ser vivida. Escolha a sensação que deseja despertar.
        </p>
      </div>

      <BoxFeature
        box={{
          index: "I",
          name: "Date Box",
          italic: "Box",
          traits: ["Conexão", "Presença", "Memórias"],
          ritual: "Ritual a dois",
          copy:
            "Momentos especiais não acontecem por acaso. Eles são criados. Uma experiência pensada para transformar tempo juntos em lembranças inesquecíveis.",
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
          traits: ["Pausa", "Conforto", "Presença"],
          ritual: "Ritual da manhã",
          copy:
            "O cheiro do café antes do mundo despertar. Uma caixa criada para desacelerar. Para transformar alguns minutos do dia em um pequeno ritual de bem-estar.",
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
          traits: ["Disciplina", "Superação", "Evolução"],
          ritual: "Ritual da constância",
          copy:
            "Para quem entende que cada treino é um compromisso silencioso consigo mesmo. Uma experiência criada para celebrar a constância.",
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
          ritual: "Ritual do bem-estar",
          copy:
            "A sutil arte de desacelerar. Um rito completo que combina autocuidado premium e a delicadeza da aromaterapia para acolher os sentidos em um estado de absoluta calmaria.",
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
