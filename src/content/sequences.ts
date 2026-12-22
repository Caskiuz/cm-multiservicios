export type SequenceStage = {
  at: number;
  label: string;
  title: string;
  text: string;
};

export type SequenceAct = {
  id: "seq-a" | "seq-b";
  basePath: string;
  actNumber: string;
  kicker: string;
  title: string;
  intro: string;
  startImage: string;
  posterImage: string;
  wideAlt: string;
  posterAlt: string;
  stages: readonly SequenceStage[];
};

export const sequenceActs: Record<SequenceAct["id"], SequenceAct> = {
  "seq-a": {
    id: "seq-a",
    basePath: "/sequences/seq-a",
    actNumber: "03",
    kicker: "En obra",
    title: "DE LA OBRA A TU CASA.",
    intro:
      "Así avanza un proyecto cuando cada oficio llega en el momento correcto. De la estructura a los últimos acabados.",
    startImage: "/media/gallery/exterior-estructura.webp",
    posterImage: "/media/gallery/exterior-terminada.webp",
    wideAlt:
      "Secuencia visual de una vivienda que pasa de una estructura de hormigón en obras a una casa terminada al atardecer",
    posterAlt: "Vivienda unifamiliar terminada al atardecer con ventanas encendidas",
    stages: [
      {
        at: 0,
        label: "Estructura",
        title: "Primero, el esqueleto.",
        text: "Cimientos, pilares y forjados. La parte que sostiene todo lo demás.",
      },
      {
        at: 0.29,
        label: "En obra",
        title: "Cada capa en su sitio.",
        text: "Cerramientos, instalaciones y todo lo que no se ve pero hace que funcione.",
      },
      {
        at: 0.59,
        label: "Terminada",
        title: "Lista para vivir.",
        text: "Acabados, carpintería y luz cálida. El resultado que imaginaste.",
      },
    ],
  },
  "seq-b": {
    id: "seq-b",
    basePath: "/sequences/seq-b",
    actNumber: "05",
    kicker: "Transformación",
    title: "EL ANTES QUEDA ATRÁS.",
    intro:
      "Mismo espacio. Otra forma de vivirlo. Mira lo que ocurre cuando el trabajo se hace con calma y criterio.",
    startImage: "/media/gallery/interior-obra.webp",
    posterImage: "/media/gallery/interior-terminado.webp",
    wideAlt:
      "Secuencia visual de una estancia en obras que se transforma en un salón y una cocina terminados",
    posterAlt: "Salón y cocina terminados, luminosos y amueblados",
    stages: [
      {
        at: 0,
        label: "Obra",
        title: "Empezamos por el origen.",
        text: "Retiramos lo que ya no sirve y preparamos bien la base.",
      },
      {
        at: 0.29,
        label: "Acabados",
        title: "Todo empieza a encajar.",
        text: "Suelos, pintura y carpintería. El espacio cambia de piel.",
      },
      {
        at: 0.59,
        label: "Hogar",
        title: "Un lugar que apetece habitar.",
        text: "El resultado final: luz, confort y cada detalle en su sitio.",
      },
    ],
  },
};
