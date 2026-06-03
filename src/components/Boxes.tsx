import { BoxFeature } from "./BoxFeature";
import spicy from "@/assets/vibe-spicy.jpg";
import peace from "@/assets/vibe-peace.jpg";
import gym from "@/assets/vibe-gym.jpg";
import zen from "@/assets/vibe-zen.jpg";

export function Boxes() {
  return (
    <div id="boxes">
      <div className="bg-[color:var(--bone)] py-20 text-center">
        <div className="text-xs tracking-editorial uppercase text-[color:var(--stone)]">— A coleção</div>
        <h2 className="mt-6 font-display text-5xl md:text-7xl leading-none">
          Transforme Presentes
          <span className="italic"> em Experiencias.</span>
        </h2>
        <p className="mt-6 max-w-lg mx-auto text-[color:var(--stone)] px-6">
          Cada box guarda uma aura única, uma intenção especial e uma experiência
          a ser vivida. Escolha a sensação que deseja despertar.
        </p>
      </div>

      <BoxFeature
        box={{
          index: "I",
          name: "Spicy Box",
          italic: "Box",
          traits: ["Intenso", "Romântico", "Sensorial"],
          ritual: "Ritual da noite",
          copy:
            "Veludo, cereja, lábios. Uma caixa para acender o quarto, baixar a luz e lembrar de tudo aquilo que se diz sem palavras.",
          image: spicy,
          vibeVar: "--spicy",
          textOnVibe: "var(--bone)",
          align: "left",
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
            "Preto fosco, peso, repetição. Uma caixa para quem entendeu que a melhor versão é construída — não esperada.",
          image: gym,
          vibeVar: "--gym",
          textOnVibe: "var(--bone)",
          align: "left",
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
            "Pele, água, vapor. Uma caixa para devolver a alguém aquele tempo gentil que ela esqueceu de reservar para si.",
          image: zen,
          vibeVar: "--zen",
          textOnVibe: "var(--ink)",
          align: "right",
        }}
      />
    </div>
  );
}
