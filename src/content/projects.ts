export type ProjectCategory =
  | "construccion"
  | "reparaciones"
  | "instalaciones"
  | "pintura"
  | "interiores";

export type Project = {
  id: string;
  title: string;
  category: ProjectCategory;
  image: string;
  alt: string;
  imagePosition?: string;
  featured?: boolean;
};

export const projectCategories: readonly {
  id: ProjectCategory | "todo";
  label: string;
}[] = [
  { id: "todo", label: "Todo" },
  { id: "construccion", label: "Construcción" },
  { id: "reparaciones", label: "Reparaciones" },
  { id: "instalaciones", label: "Instalaciones" },
  { id: "pintura", label: "Pintura" },
  { id: "interiores", label: "Interiores" },
];

export const projects: readonly Project[] = [
  {
    id: "casa-terminada",
    title: "Casa terminada",
    category: "construccion",
    image: "/media/gallery/exterior-terminada.webp",
    alt: "Fachada de una vivienda unifamiliar terminada al atardecer, con ventanas iluminadas y jardín",
    featured: true,
  },
  {
    id: "estructura-en-obra",
    title: "Estructura en obra",
    category: "construccion",
    image: "/media/gallery/exterior-estructura.webp",
    alt: "Estructura de hormigón de una vivienda en construcción con grúa y andamios",
    featured: true,
  },
  {
    id: "reforma-integral",
    title: "Reforma integral",
    category: "reparaciones",
    image: "/media/gallery/interior-obra.webp",
    alt: "Estancia diáfana en obras con paredes de cemento, cables vistos y materiales",
    imagePosition: "center 42%",
  },
  {
    id: "acabados",
    title: "Cocina y acabados",
    category: "instalaciones",
    image: "/media/gallery/interior-acabados.webp",
    alt: "Cocina blanca y estancia renovada y vacía con suelo de madera clara",
    featured: true,
  },
  {
    id: "salon-cocina",
    title: "Salón y cocina",
    category: "interiores",
    image: "/media/gallery/interior-terminado.webp",
    alt: "Salón y cocina contemporáneos terminados, con sofás, comedor y luz natural",
  },
  {
    id: "detalle-acabado",
    title: "Detalle de acabado",
    category: "pintura",
    image: "/media/gallery/interior-detalle.webp",
    alt: "Puerta de madera con marco oscuro sobre una pared blanca cálida iluminada por el sol",
    imagePosition: "center 60%",
  },
  {
    id: "fachada-atardecer",
    title: "Fachada al atardecer",
    category: "construccion",
    image: "/media/gallery/exterior-alternativa.webp",
    alt: "Fachada de una casa mediterránea con paredes claras y ventanas iluminadas al atardecer",
    imagePosition: "center 35%",
  },
] as const;

export const featuredProjects = projects.filter((project) => project.featured);
