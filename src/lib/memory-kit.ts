// Cliente-only: gera um PDF A6 (105×148mm) com QR code centralizado,
// nome do destinatário e a URL — pronto para imprimir e colocar dentro da box.
import { jsPDF } from "jspdf";

export type KitInput = {
  qrDataUrl: string;        // data:image/png;base64,... ou URL absoluta
  recipientName: string;
  memoryUrl: string;
  slug: string;
};

// Converte uma URL remota em data URL (necessário para embutir no PDF).
async function toDataUrl(url: string): Promise<string> {
  if (url.startsWith("data:")) return url;
  const res = await fetch(url);
  const blob = await res.blob();
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function downloadMemoryKit(input: KitInput) {
  const qrData = await toDataUrl(input.qrDataUrl);

  // Formato A6 retrato — encaixa naturalmente dentro de uma box premium.
  const pdf = new jsPDF({ unit: "mm", format: "a6", orientation: "portrait" });
  const w = 105;
  const h = 148;

  // Fundo bone (#F5F2EE).
  pdf.setFillColor(245, 242, 238);
  pdf.rect(0, 0, w, h, "F");

  // Borda fina editorial.
  pdf.setDrawColor(26, 26, 26);
  pdf.setLineWidth(0.2);
  pdf.rect(6, 6, w - 12, h - 12, "S");

  // Eyebrow superior.
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(7);
  pdf.setTextColor(120, 115, 110);
  pdf.text("— AURA MEMORY", w / 2, 18, { align: "center", charSpace: 1.2 });

  // Título destinatário (display serif simulado com Times).
  pdf.setFont("times", "normal");
  pdf.setFontSize(18);
  pdf.setTextColor(26, 26, 26);
  pdf.text(`Para ${input.recipientName}`, w / 2, 30, { align: "center" });

  // QR Code central — 60×60mm.
  const qrSize = 60;
  pdf.addImage(qrData, "PNG", (w - qrSize) / 2, 42, qrSize, qrSize);

  // Instruções.
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.setTextColor(80, 75, 70);
  pdf.text("Aponte a câmera do celular para o código", w / 2, 116, { align: "center" });
  pdf.text("e abra sua memória.", w / 2, 121, { align: "center" });

  // URL pequena para fallback.
  pdf.setFontSize(6);
  pdf.setTextColor(140, 135, 130);
  pdf.text(input.memoryUrl.replace(/^https?:\/\//, ""), w / 2, 132, { align: "center" });

  // Assinatura.
  pdf.setFont("times", "italic");
  pdf.setFontSize(8);
  pdf.setTextColor(26, 26, 26);
  pdf.text("— Aura Box", w / 2, 140, { align: "center" });

  pdf.save(`aura-memory-${input.slug}.pdf`);
}
