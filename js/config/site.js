// Single source of truth for brand + business information.
// Values that are `null` are NOT yet provided by the business: UI hides or disables the related action.

export const SITE = {
  brand: {
    en: 'ROYAL',
    enFull: 'ROYAL | Aluminum Works, Trading & System',
    tagline: 'ALUMINUM WORKS, TRADING & SYSTEM',
    ar: 'رويال لأعمال الألومونيوم',
  },
  // TODO(business): production domain, used for canonical / OG / structured data.
  url: 'https://royal-aluminium.example',
  location: {
    lat: 30.1094970703125,
    lng: 31.30357551574707,
    ar: 'القاهرة، مصر',
    en: 'Cairo, Egypt',
  },
  // TODO(business): fill these. Keep null until real values are confirmed.
  contact: {
    phone: '+201299965064', // main number (shown first)
    phones: ['+201299965064', '+201271150752'], // every number to show/call
    whatsapp: '201299965064', // first number is the WhatsApp number (international digits)
    email: 'amir.hanna1@outlook.com',
    hours: null, // { ar: '...', en: '...' }
  },
  social: { facebook: null, instagram: null },
  // Backend integration points. When null, requests are only stored in this browser and
  // delivered by the customer via WhatsApp / email.
  api: {
    quotationEndpoint: null, // POST JSON -> { ref?: string } (takes priority over Formgong when set)
    contactEndpoint: null,
    // Formgong (same service the template's forms use). Paste the access key from your Formgong
    // dashboard here ONCE: it is used by the calculator AND written into the forms on both pages.
    formgong: { endpoint: 'https://formgong.com/submit', accessKey: null }, // e.g. 'fk_xxxxxxxx'
  },
};

const { lat, lng } = SITE.location;
export const MAPS = {
  view: `https://www.google.com/maps?q=${lat},${lng}&z=17&hl=en`,
  embed: `https://www.google.com/maps?q=${lat},${lng}&z=17&hl=en&output=embed`,
  directions: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
};

export function whatsappLink(text = '') {
  const n = SITE.contact.whatsapp;
  if (!n) return null;
  return `https://wa.me/${String(n).replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}
