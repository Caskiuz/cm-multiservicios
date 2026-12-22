import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { CSSProperties } from "react";
import { CtaBand } from "@/components/site/CtaBand";
import { JsonLd } from "@/components/site/JsonLd";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { ServiceIcon } from "@/components/site/ServiceIcon";
import { services } from "@/content/services";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Servicios",
  description:
    "Pintura, reparaciones, instalaciones y construcción para viviendas, locales y oficinas. Un equipo, varios oficios.",
  path: "/servicios",
});

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Servicios"
        title={
          <>
            Cuatro oficios.
            <br />{" "}
            Un mismo equipo.
          </>
        }
        lead="Pintura, reparaciones, instalaciones y construcción. Si tiene que ver con tu casa o tu negocio, podemos ayudarte a resolverlo."
        marker="/ SERVICIOS"
      >
        <Link href="/contacto" className="btn btn-primary">
          Pedir cotización
          <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </PageHero>

      <section className="service-index" aria-labelledby="service-index-title">
        <div className="container">
          <div className="service-index-head">
            <p className="eyebrow">Nuestros servicios</p>
            <h2 id="service-index-title" className="service-index-title">
              Elige el punto de partida.
            </h2>
          </div>

          <div className="service-index-list">
            {services.map((service, index) => (
              <Reveal
                as="article"
                key={service.slug}
                className="service-index-row"
                delay={index * 60}
                style={
                  {
                    "--accent": service.accent,
                  } as CSSProperties
                }
              >
                <span className="service-index-number">{service.number}</span>
                <div className="service-index-copy">
                  <span className="service-index-icon">
                    <ServiceIcon icon={service.icon} size={26} />
                  </span>
                  <h3>{service.name}</h3>
                  <p>{service.summary}</p>
                  <Link href={`/servicios/${service.slug}`} className="text-link">
                    Ver servicio
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                </div>
                <div className="service-index-media">
                  <Image
                    src={service.image}
                    alt={service.imageAlt}
                    fill
                    sizes="(max-width: 860px) 100vw, 38vw"
                    quality={84}
                    style={{ objectFit: "cover", objectPosition: service.imagePosition ?? "center" }}
                  />
                  <span className="service-index-chip">Visualización</span>
                </div>
              </Reveal>
            ))}
          </div>

          <p className="service-index-note">
            ¿Tu necesidad no encaja en ninguna de estas cuatro? Pregúntanos
            igual. Si podemos ayudarte, te lo diremos.
          </p>
        </div>
      </section>

      <CtaBand
        title="¿NO SABES POR DÓNDE EMPEZAR?"
        text="Cuéntanos qué ocurre. Te orientamos y te proponemos cómo resolverlo."
      />

      <JsonLd data={breadcrumbJsonLd([{ name: "Inicio", path: "/" }, { name: "Servicios", path: "/servicios" }])} />
    </>
  );
}
