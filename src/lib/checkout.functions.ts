import { createServerFn } from "@tanstack/react-start";

/** Informa se o pagamento (Asaas) já está configurado. Nunca expõe a chave. */
export const getPaymentAvailability = createServerFn({ method: "GET" }).handler(async () => {
  return { available: Boolean(process.env["ASAAS_API_KEY"]) };
});
