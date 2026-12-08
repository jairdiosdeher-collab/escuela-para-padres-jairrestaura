/**
 * CONFIGURACIÓN DEL NÚMERO DE WHATSAPP – PASTOR PSICÓLOGO JAIR HERNÁNDEZ
 * ----------------------------------------------------------------------
 * Para activar el botón permanente "HABLAR CON EL PASTOR PSICÓLOGO",
 * ingresa aquí el número telefónico real incluyendo el indicativo de Colombia (57).
 *
 * Ejemplo de formato válido (los espacios, signos + y guiones se limpian automáticamente):
 *   export const WHATSAPP_PASTOR_NUMBER = '573001234567';
 *
 * IMPORTANTE:
 * - No uses números ficticios o de prueba.
 * - Mientras permanezca vacío (''), la aplicación no generará enlaces falsos
 *   y mostrará un aviso para completar esta configuración en el Panel Administrativo.
 */
export const WHATSAPP_PASTOR_NUMBER = "573124710702";

export const WHATSAPP_INITIAL_MESSAGE =
  'Hola, Pastor Jair. Estoy visitando la Escuela para Padres JAIRRESTAURA y deseo recibir orientación y acompañamiento familiar. ¿Podría ayudarme, por favor?';

export const WHATSAPP_PRESENTATION_TEXT =
  'En JAIRRESTAURA creemos que las familias necesitan ser escuchadas, orientadas y fortalecidas. Si deseas conversar sobre una situación familiar, puedes comunicarte con el Pastor Psicólogo.';

export function sanitizeWhatsAppNumber(rawNumber: string = WHATSAPP_PASTOR_NUMBER): string {
  const cleaned = rawNumber.replace(/[\s+\-()]/g, '').replace(/\D/g, '');
  if (!cleaned) return '';
  // Si se ingresó un número celular colombiano de 10 dígitos sin indicativo, anteponer 57
  if (cleaned.length === 10 && !cleaned.startsWith('57')) {
    return `57${cleaned}`;
  }
  return cleaned;
}

export function isWhatsAppConfigured(rawNumber: string = WHATSAPP_PASTOR_NUMBER): boolean {
  const sanitized = sanitizeWhatsAppNumber(rawNumber);
  return sanitized.length >= 11;
}

export function buildPastorWhatsAppUrl(rawNumber: string = WHATSAPP_PASTOR_NUMBER): string | null {
  if (!isWhatsAppConfigured(rawNumber)) return null;
  const sanitized = sanitizeWhatsAppNumber(rawNumber);
  return `https://wa.me/${sanitized}?text=${encodeURIComponent(WHATSAPP_INITIAL_MESSAGE)}`;
}
