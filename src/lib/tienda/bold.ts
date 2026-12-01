import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";

// Usa el par de pruebas de https://developers.bold.co/pagos-en-linea/llaves-de-integracion
// El ambiente lo determina el par de llaves: https://developers.bold.co/pagos-en-linea/boton-de-pagos/ambiente-pruebas
export function leerLlavesBold() {
  const { NEXT_PUBLIC_BOLD_API_KEY, BOLD_SECRET_KEY } = process.env;
  const apiKey = NEXT_PUBLIC_BOLD_API_KEY?.trim();
  const secret = BOLD_SECRET_KEY?.trim();
  return apiKey && secret ? { apiKey, secret } : null;
}

// https://developers.bold.co/pagos-en-linea/boton-de-pagos/integracion-manual/integracion-manual
export function firmarPago(orderId: string, monto: number, moneda: "COP", secreto: string) {
  return createHash("sha256").update(`${orderId}${monto}${moneda}${secreto}`).digest("hex");
}

// https://developers.bold.co/webhook
export function verificarFirmaBold(cuerpo: Buffer, firma: string, secreto: string) {
  if (!/^[a-f\d]{64}$/i.test(firma)) return false;
  const esperada = createHmac("sha256", secreto).update(cuerpo.toString("base64")).digest();
  return timingSafeEqual(esperada, Buffer.from(firma, "hex"));
}
