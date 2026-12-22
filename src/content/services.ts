export type ServiceProcessStep = {
  title: string;
  text: string;
};

export type Service = {
  slug: string;
  number: string;
  name: string;
  eyebrow: string;
  headline: string;
  summary: string;
  intro: string;
  accent: string;
  icon: "paint" | "repair" | "installation" | "construction";
  image: string;
  imageAlt: string;
  imagePosition?: string;
  includes: readonly string[];
  process: readonly ServiceProcessStep[];
  note: string;
  seoTitle: string;
  seoDescription: string;
};

export const services: readonly Service[] = [
  {
    slug: "pintura",
    number: "01",
    name: "Pintura",
    eyebrow: "Servicio 01 / Pintura",
    headline: "COLOR, PROTECCIÓN Y ACABADOS QUE SE NOTAN.",
    summary: "Interiores, fachadas y acabados con un resultado limpio y cuidado.",
    intro:
      "Una buena pintura no es solo cuestión de color. Preparamos la superficie, protegemos lo que hay alrededor y aplicamos el acabado adecuado para que dure y se vea bien.",
    accent: "#F47B1B",
    icon: "paint",
    image: "/media/gallery/interior-detalle.webp",
    imageAlt:
      "Detalle de una pared pintada en blanco cálido junto a una puerta de madera y un jarrón de barro",
    includes: [
      "Pintura de interiores y fachadas",
      "Preparación y reparación de superficies",
      "Alisado y acabados decorativos",
      "Protección de suelos, muebles y zonas de paso",
      "Asesoramiento de color y acabado",
      "Limpieza final de la zona",
    ],
    process: [
      {
        title: "Protegemos y preparamos",
        text: "Cubrimos lo que no se pinta y dejamos la superficie lista para recibir el color.",
      },
      {
        title: "Aplicamos con orden",
        text: "Trabajamos por zonas, respetando tiempos de secado y cuidando los bordes.",
      },
      {
        title: "Revisamos y limpiamos",
        text: "Repasamos el resultado contigo y dejamos el espacio listo para usar.",
      },
    ],
    note: "Trabajamos en hogares, locales y oficinas.",
    seoTitle: "Pintura de interiores y fachadas",
    seoDescription:
      "Pintura profesional para interiores y fachadas: preparación de superficies, acabados, asesoramiento de color y limpieza final.",
  },
  {
    slug: "reparaciones",
    number: "02",
    name: "Reparaciones",
    eyebrow: "Servicio 02 / Reparaciones",
    headline: "PEQUEÑOS ARREGLOS. GRANDES DIFERENCIAS.",
    summary: "Humedades, grietas, azulejos, puertas y arreglos que devuelven el orden.",
    intro:
      "Esa humedad, esa grieta o esa puerta que ya no cierra. Resolvemos los arreglos que deterioran tu espacio y te ayudamos a prevenir que vuelvan.",
    accent: "#D92D20",
    icon: "repair",
    image: "/media/gallery/interior-obra.webp",
    imageAlt:
      "Estancia en obras con paredes de cemento, cables vistos una escalera y cubos de pintura",
    includes: [
      "Reparación de grietas y desperfectos",
      "Tratamiento de humedades",
      "Reparación y reposición de azulejos",
      "Ajuste de puertas, ventanas y herrajes",
      "Pequeños trabajos de albañilería",
      "Mantenimiento preventivo",
    ],
    process: [
      {
        title: "Diagnóstico",
        text: "Vemos el origen del problema y te explicamos qué conviene hacer.",
      },
      {
        title: "Reparación",
        text: "Resolvemos la causa y dejamos el acabado integrado con el resto del espacio.",
      },
      {
        title: "Prevención",
        text: "Te indicamos cómo cuidar la zona y cuándo conviene revisarla de nuevo.",
      },
    ],
    note: "Reparaciones puntuales o mantenimiento periódico.",
    seoTitle: "Reparaciones y mantenimiento del hogar",
    seoDescription:
      "Reparación de humedades, grietas, azulejos, puertas y pequeños trabajos de albañilería para hogares y negocios.",
  },
  {
    slug: "instalaciones",
    number: "03",
    name: "Instalaciones",
    eyebrow: "Servicio 03 / Instalaciones",
    headline: "LO QUE NO SE VE, TAMBIÉN SE HACE BIEN.",
    summary: "Electricidad, fontanería e iluminación instaladas con método y limpieza.",
    intro:
      "Instalaciones eléctricas, de fontanería y de iluminación. Trabajamos con orden, comprobamos cada punto y dejamos el espacio limpio.",
    accent: "#0E78B8",
    icon: "installation",
    image: "/media/gallery/interior-acabados.webp",
    imageAlt:
      "Estancia renovada y vacía con cocina blanca, suelo de madera clara y luz natural",
    includes: [
      "Instalación y sustitución de puntos de luz",
      "Cambio de enchufes, interruptores y mecanismos",
      "Instalación y reparación de grifos y sanitarios",
      "Pequeñas reparaciones de fontanería",
      "Montaje de luminarias y ventiladores",
      "Comprobación y puesta en marcha",
    ],
    process: [
      {
        title: "Revisión",
        text: "Comprobamos lo que hay y definimos qué necesita sustitución o refuerzo.",
      },
      {
        title: "Instalación",
        text: "Trabajamos con orden, protegiendo el entorno y los acabados existentes.",
      },
      {
        title: "Comprobación",
        text: "Probamos cada punto contigo antes de dar el trabajo por terminado.",
      },
    ],
    note: "También resolvemos pequeños montajes y cambios de mecanismos.",
    seoTitle: "Instalaciones eléctricas y de fontanería",
    seoDescription:
      "Instalación de puntos de luz, mecanismos, luminarias, grifos y sanitarios con comprobación final y limpieza.",
  },
  {
    slug: "construccion",
    number: "04",
    name: "Construcción",
    eyebrow: "Servicio 04 / Construcción",
    headline: "DEL PLANO AL ÚLTIMO ACABADO.",
    summary: "Reformas, ampliaciones y obra nueva coordinadas de principio a fin.",
    intro:
      "Reformas integrales, ampliaciones y obra nueva. Coordinamos los oficios y los tiempos para que el proyecto avance sin que tengas que perseguir a nadie.",
    accent: "#4C9B16",
    icon: "construction",
    image: "/media/gallery/exterior-estructura.webp",
    imageAlt:
      "Estructura de hormigón de una vivienda en construcción al atardecer, con andamios y una grúa",
    includes: [
      "Reformas integrales de viviendas",
      "Reformas de cocinas y baños",
      "Ampliaciones y obra nueva",
      "Acondicionamiento de locales y oficinas",
      "Coordinación de oficios y suministros",
      "Seguimiento de plazos y acabados",
    ],
    process: [
      {
        title: "Planificación",
        text: "Traducimos tu idea en fases, materiales y tiempos que podamos cumplir.",
      },
      {
        title: "Ejecución",
        text: "Un responsable coordina a los oficios y te mantiene al tanto de los avances.",
      },
      {
        title: "Entrega",
        text: "Revisamos contigo los últimos detalles y cerramos la obra con orden y limpieza.",
      },
    ],
    note: "Una persona de contacto durante todo el proyecto.",
    seoTitle: "Construcción y reformas integrales",
    seoDescription:
      "Reformas integrales, cocinas, baños, ampliaciones y obra nueva con coordinación de oficios y seguimiento de plazos.",
  },
] as const;

export function getService(slug: string) {
  return services.find((service) => service.slug === slug);
}
