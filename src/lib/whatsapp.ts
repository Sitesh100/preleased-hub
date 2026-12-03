// PreleaseHub's official WhatsApp Business number (country code + number, digits only).
// ponytail: plain wa.me deep link; central agent inbox / CRM sync needs the WhatsApp Business Platform (BSP) on the backend.
export const WHATSAPP_BUSINESS_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";

export function whatsappEnquiryLink(leadId: string, propertyCode: string, propertyName: string) {
  const text = `Hello PreleaseHub, I am interested in ${propertyName} (${propertyCode}). My enquiry reference is ${leadId}.`;
  return `https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=${encodeURIComponent(text)}`;
}
