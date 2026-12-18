export const site = {
  name: 'Fase Viva',
  tagline: 'Electricidad y domótica en fase',
  locale: 'es-AR',
  owner: 'Felipe Machado',
  city: 'Córdoba',
  region: 'Córdoba',
  country: 'AR',
  description:
    'Electricidad y domótica en fase. Guías claras para hogares de Córdoba: instalaciones, tableros, seguridad y domótica.',
};

/**
 * Datos reales de contacto.
 * Teléfono, WhatsApp y calle quedan vacíos hasta tenerlos: el sitio no los inventa.
 */
export const contact = {
  email: 'hablemos@faseviva.com',
  phone: '',
  whatsapp: '',
  streetAddress: '',
};

export const social = [
  {
    label: 'Instagram',
    handle: '@faseviva.ok',
    href: 'https://instagram.com/faseviva.ok',
  },
  {
    label: 'YouTube',
    handle: '@fasevivaok',
    href: 'https://youtube.com/@fasevivaok',
  },
] as const;

export const categoryIds = [
  'instalacion',
  'seguridad',
  'tableros',
  'domotica',
  'normativa',
] as const;

export type CategoryId = (typeof categoryIds)[number];

export const categories: Record<CategoryId, { label: string; description: string }> = {
  instalacion: {
    label: 'Instalación',
    description:
      'Señales, criterios y decisiones para mirar la instalación eléctrica de una casa en Córdoba.',
  },
  seguridad: {
    label: 'Seguridad',
    description:
      'Disyuntores, tormentas y hábitos concretos para cuidar personas y equipos en casa.',
  },
  tableros: {
    label: 'Tableros',
    description:
      'Cómo pensar el tablero de una vivienda: circuitos, rótulos, protecciones y lugar para crecer.',
  },
  domotica: {
    label: 'Domótica',
    description:
      'Por dónde empezar la domótica de una casa, desde la instalación y no desde el catálogo.',
  },
  normativa: {
    label: 'Normativa',
    description:
      'Electricista habilitado y certificado de instalación en Córdoba, explicados para quien vive en la casa.',
  },
};

export const nav = [
  { href: '/', label: 'Inicio' },
  { href: '/blog/', label: 'Blog' },
  { href: '/servicios/', label: 'Servicios' },
  { href: '/sobre/', label: 'Sobre' },
  { href: '/contacto/', label: 'Contacto' },
] as const;

export const services = [
  {
    title: 'Revisión de instalaciones',
    text: 'Tablero, circuitos, tierra y esos puntos que se calientan, saltan o quedaron a medias después de una reforma.',
    href: '/blog/senales-de-que-tu-instalacion-electrica-pide-revision/',
  },
  {
    title: 'Tableros y protecciones',
    text: 'Circuitos separados, rótulos que se entienden y un diferencial puesto para cuidar a las personas.',
    href: '/blog/como-elegir-el-tablero-electrico/',
  },
  {
    title: 'Domótica de la casa',
    text: 'Luces, cortinas y clima, pensados desde el cableado y no desde una caja de aparatos sueltos.',
    href: '/blog/domotica-para-tu-casa-por-donde-empezar/',
  },
  {
    title: 'Tormentas y sobretensión',
    text: 'Cómo cuidar equipos y tablero cuando el verano cordobés corta la luz y la devuelve de golpe.',
    href: '/blog/tormentas-de-verano-y-picos-de-tension-en-cordoba/',
  },
] as const;

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function telHref(phone: string) {
  const cleaned = phone.replace(/[^\d+]/g, '');
  return cleaned.length >= 6 ? `tel:${cleaned}` : '';
}

export function whatsappHref(value: string) {
  const digits = value.replace(/\D/g, '');
  return digits.length >= 8 ? `https://wa.me/${digits}` : '';
}

export function contactChannels() {
  const channels: { label: string; href: string; text: string }[] = [];
  const email = contact.email.trim();
  if (isEmail(email)) channels.push({ label: 'Correo', href: `mailto:${email}`, text: email });
  const phone = contact.phone.trim();
  const tel = telHref(phone);
  if (tel) channels.push({ label: 'Teléfono', href: tel, text: phone });
  const whatsapp = contact.whatsapp.trim();
  const wa = whatsappHref(whatsapp);
  if (wa) channels.push({ label: 'WhatsApp', href: wa, text: whatsapp });
  return channels;
}
