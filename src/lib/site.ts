// Single source of truth for NexNish contact details.

export const CONTACT_EMAIL = "nexnishbd@gmail.com";

/** WhatsApp / phone number in international format without "+" (used by wa.me). */
export const WHATSAPP_NUMBER = "8801818763824";
export const PHONE_DISPLAY = "+880 1818-763824";
export const PHONE_TEL = `+${WHATSAPP_NUMBER}`;

/** Build a wa.me link, optionally with a pre-filled message. */
export function whatsappLink(text?: string) {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

/** Social profiles — leave empty to hide the icon. */
export const SOCIAL_LINKS = {
  twitter: "",
  github: "",
  linkedin: "",
};
