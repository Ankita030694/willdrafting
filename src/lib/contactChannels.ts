/**
 * The phone number visitors can call or WhatsApp before they buy.
 *
 * Digits only, with the country code and no "+" or spaces, for example "919876543210".
 * While this is empty, every call / WhatsApp button on the site stays hidden, so nothing
 * ever points at a wrong or placeholder number.
 */
export const SUPPORT_PHONE: string = "";

/** WhatsApp number, if it differs from the calling number. Same format as SUPPORT_PHONE. */
export const WHATSAPP_PHONE: string = SUPPORT_PHONE;

/** Text already typed in the chat when a visitor opens WhatsApp from the site. */
export const WHATSAPP_GREETING = "Hi, I have a question about making my Will on WillDrafting.in";

export const hasPhone = SUPPORT_PHONE.length >= 10;
export const hasWhatsApp = WHATSAPP_PHONE.length >= 10;

/** "919876543210" -> "+91 98765 43210"; other lengths are shown as "+<digits>". */
export function formatPhone(digits: string): string {
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return `+${digits}`;
}

export function whatsappUrl(): string {
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(WHATSAPP_GREETING)}`;
}
