const clean = (value: string | undefined) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

const digits = (value: string | null) => value?.replace(/[^\d]/g, "") ?? null;

const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : null;

export const SITE_URL = (
  clean(process.env.NEXT_PUBLIC_SITE_URL) ??
  productionHost ??
  "https://cm-multiservicios.vercel.app"
).replace(/\/$/, "");

export const site = {
  name: "CM Multiservicios",
  shortName: "CM",
  slogan: "Soluciones en un solo lugar",
  description:
    "Pintura, reparaciones, instalaciones y construcción para hogares y negocios. Un solo equipo para llevar tu proyecto del plano al acabado final.",
  url: SITE_URL,
  locale: "es_ES",
  ogImage: "/og.jpg",
};

export const contact = {
  whatsapp: clean(process.env.NEXT_PUBLIC_WHATSAPP),
  phone: clean(process.env.NEXT_PUBLIC_PHONE),
  email: clean(process.env.NEXT_PUBLIC_EMAIL),
  address: clean(process.env.NEXT_PUBLIC_ADDRESS),
  serviceArea: clean(process.env.NEXT_PUBLIC_SERVICE_AREA),
  hours: clean(process.env.NEXT_PUBLIC_HOURS),
};

export const hasConfiguredContact = Boolean(contact.whatsapp || contact.email);

export function whatsappHref(message?: string) {
  const number = digits(contact.whatsapp);
  if (!number) return null;
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${number}${query}`;
}

export function whatsappDisplay() {
  if (contact.phone) return contact.phone;
  if (!contact.whatsapp) return null;
  const number = digits(contact.whatsapp);
  if (number?.startsWith("34") && number.length === 11) {
    return `${number.slice(2, 5)} ${number.slice(5, 7)} ${number.slice(7, 9)} ${number.slice(9, 11)}`;
  }
  return contact.whatsapp;
}

export function emailHref() {
  return contact.email ? `mailto:${contact.email}` : null;
}

export const navigation = [
  { href: "/empresa", label: "Empresa" },
  { href: "/servicios", label: "Servicios" },
  { href: "/trabajos", label: "Trabajos" },
  { href: "/contacto", label: "Contacto" },
] as const;

export const reasons = [
  {
    number: "01",
    title: "Cumplimos con lo acordado",
    text: "Definimos contigo el alcance y los plazos antes de empezar, y los seguimos hasta el final.",
  },
  {
    number: "02",
    title: "Materiales de calidad",
    text: "Elegimos materiales adecuados para cada uso y presupuesto, sin sacrificar el resultado.",
  },
  {
    number: "03",
    title: "Espacios que se sienten bien",
    text: "No solo reparamos: pensamos en cómo se vive y cómo se usa cada rincón.",
  },
  {
    number: "04",
    title: "Precios claros",
    text: "Recibes una cotización detallada para saber qué incluye cada partida.",
  },
  {
    number: "05",
    title: "Nos adaptamos a ti",
    text: "Escuchamos tus necesidades y proponemos soluciones según tu espacio y tu ritmo.",
  },
  {
    number: "06",
    title: "Oficio y compromiso",
    text: "Cuidamos los detalles y respondemos por el trabajo terminado.",
  },
] as const;

export const processSteps = [
  {
    number: "01",
    title: "Cuéntanoslo",
    text: "Escríbenos por WhatsApp. Nos cuentas qué necesitas y, si hace falta, vemos el espacio.",
  },
  {
    number: "02",
    title: "Recibe tu cotización",
    text: "Te proponemos cómo hacerlo y te enviamos una cotización detallada para revisar.",
  },
  {
    number: "03",
    title: "Manos a la obra",
    text: "Organizamos oficios, materiales y tiempos. Tú tienes una persona de contacto.",
  },
  {
    number: "04",
    title: "Revisamos y entregamos",
    text: "Repasamos el resultado contigo y resolvemos los últimos detalles antes de cerrar.",
  },
] as const;

export const fleet = [
  {
    image: "/media/vans/van-01-livery.webp",
    alt: "Furgoneta de servicio de CM Multiservicios vista de tres cuartos, rotulada con el logotipo y el teléfono 655 36 01 18",
    label: "Vehículo de servicio",
    caption: "Preparados para llegar con herramientas y materiales.",
    position: "center",
  },
  {
    image: "/media/vans/van-02-livery.webp",
    alt: "Furgoneta de servicio de CM Multiservicios vista de tres cuartos, rotulada con el logotipo y el teléfono 655 36 01 18",
    label: "Unidad de trabajo",
    caption: "Vehículos de servicio para acercarnos a tu proyecto.",
    position: "center",
  },
] as const;

export const valuesStrip = [
  "Pintura",
  "Reparaciones",
  "Instalaciones",
  "Construcción",
] as const;
