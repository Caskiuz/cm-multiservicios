import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CtaBand } from "@/components/site/CtaBand";
import { JsonLd } from "@/components/site/JsonLd";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { fleet, site } from "@/content/site";
import {
  breadcrumbJsonLd,
  organizationJsonLd,
  pageMetadata,
} from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Empresa",
  description:
    "Conoce CM Multiservicios: un equipo que reúne pintura, reparaciones, instalaciones y construcción para hogares y negocios.",
  path: "/empresa",
});

const principles = [
  {
    number: "01",
    title: "Escuchamos",
    text: "Antes de proponer, entendemos qué necesitas, cómo se usa el espacio y qué te gustaría conseguir.",
  },
  {
    number: "02",
    title: "Planificamos",
    text: "Ordenamos trabajos, materiales y tiempos para que cada oficio llegue cuando toca.",
  },
  {
    number: "03",
    title: "Cuidamos el detalle",
    text: "Revisamos los acabados y dejamos el espacio ordenado antes de darlo por terminado.",
  },
] as const;

export default function CompanyPage() {
  return (
    <>
      <PageHero
        eyebrow="Empresa"
        title={
          <>
            Más que un oficio.
            <br />{" "}
            Un equipo completo.
          </>
        }
        lead="En CM Multiservicios reunimos cuatro oficios que suelen contratarse por separado. Nosotros los coordinamos para que tu proyecto avance con una sola conversación."
        marker="/ EMPRESA"
      >
        <Link href="/contacto" className="btn btn-primary">
          Hablemos de tu proyecto
          <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </PageHero>

      <section className="about-story" aria-labelledby="about-story-title">
        <div className="container about-story-grid">
          <Reveal className="about-story-copy">
            <p className="eyebrow">Quiénes somos</p>
            <h2 id="about-story-title" className="section-title">
              Todo lo que tu espacio necesita, sin saltar de un contacto a otro.
            </h2>
            <p>
              Pintar una habitación, cambiar un grifo, reparar una humedad o
              acometer una reforma. Son trabajos distintos, pero comparten algo:
              alguien tiene que coordinarlos.
            </p>
            <p>
              En CM Multiservicios ponemos ese papel en manos de un mismo
              equipo. Tú nos cuentas qué necesitas; nosotros ordenamos el
              trabajo, coordinamos los oficios y respondemos por el resultado.
            </p>
            <blockquote className="about-quote">
              “Un solo equipo. Un solo lugar.”
            </blockquote>
            <Link href="/servicios" className="text-link">
              Ver lo que hacemos
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </Reveal>

          <Reveal className="about-brand-card" delay={100}>
            <div className="about-brand-image">
              <Image
                src="/brand/brand-board.webp"
                alt={`Identidad visual de ${site.name}: emblema de casa con herramientas y el eslogan ${site.slogan}`}
                width={1536}
                height={1024}
                sizes="(max-width: 900px) 92vw, 46vw"
                quality={86}
              />
            </div>
            <p className="about-brand-caption">
              Cuatro herramientas, cuatro oficios, una misma forma de trabajar.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="about-principles" aria-labelledby="about-principles-title">
        <div className="container">
          <div className="about-principles-head">
            <p className="eyebrow">Nuestra forma de trabajar</p>
            <h2 id="about-principles-title" className="section-title">
              Planificar antes de ejecutar.
            </h2>
          </div>
          <div className="about-principles-grid">
            {principles.map((principle, index) => (
              <Reveal
                as="article"
                key={principle.number}
                className="about-principle"
                delay={index * 80}
              >
                <span>{principle.number}</span>
                <h3>{principle.title}</h3>
                <p>{principle.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="about-fleet" aria-labelledby="about-fleet-title">
        <div className="container">
          <div className="about-fleet-head">
            <Reveal>
              <p className="eyebrow">En la calle</p>
              <h2 id="about-fleet-title" className="section-title">
                Así llegamos.
              </h2>
            </Reveal>
            <Reveal delay={80}>
              <p>
                Vehículos de servicio, herramientas y materiales. Queremos que
                sepas quién está trabajando en tu espacio.
              </p>
            </Reveal>
          </div>
          <div className="about-fleet-grid">
            {fleet.map((van, index) => (
              <Reveal
                as="figure"
                key={van.image}
                className="about-van-card"
                delay={index * 80}
              >
                <div className="about-van-image">
                  <Image
                    src={van.image}
                    alt={van.alt}
                    fill
                    sizes="(max-width: 800px) 92vw, 47vw"
                    quality={88}
                    style={{ objectFit: "contain" }}
                  />
                </div>
                <figcaption>
                  <span>{van.label}</span>
                  <p>{van.caption}</p>
                </figcaption>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        title="¿QUIERES CONOCERNOS MEJOR?"
        text="Cuéntanos qué necesitas y te decimos con claridad cómo podemos ayudarte."
      />

      <JsonLd
        data={[
          organizationJsonLd(),
          breadcrumbJsonLd([
            { name: "Inicio", path: "/" },
            { name: "Empresa", path: "/empresa" },
          ]),
        ]}
      />
    </>
  );
}
