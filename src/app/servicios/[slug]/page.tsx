import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import type { CSSProperties } from "react";
import { CtaBand } from "@/components/site/CtaBand";
import { JsonLd } from "@/components/site/JsonLd";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { ServiceIcon } from "@/components/site/ServiceIcon";
import { getService, services } from "@/content/services";
import {
  breadcrumbJsonLd,
  pageMetadata,
  serviceJsonLd,
} from "@/lib/seo";

type ServicePageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return {};
  return pageMetadata({
    title: service.seoTitle,
    description: service.seoDescription,
    path: `/servicios/${service.slug}`,
  });
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  const others = services.filter((item) => item.slug !== service.slug);

  return (
    <>
      <PageHero
        eyebrow={service.eyebrow}
        title={service.headline}
        lead={service.intro}
        marker={`/ SERVICIO ${service.number}`}
      >
        <Link
          href={`/contacto?servicio=${service.slug}`}
          className="btn btn-primary"
        >
          Pedir cotización
          <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </PageHero>

      <section
        className="service-detail"
        style={{ "--accent": service.accent } as CSSProperties}
        aria-labelledby="service-detail-title"
      >
        <div className="container service-detail-grid">
          <Reveal className="service-detail-media">
            <Image
              src={service.image}
              alt={service.imageAlt}
              fill
              sizes="(max-width: 900px) 100vw, 54vw"
              quality={88}
              style={{
                objectFit: "cover",
                objectPosition: service.imagePosition ?? "center",
              }}
            />
            <span className="media-chip">Visualización</span>
          </Reveal>
          <Reveal className="service-detail-copy" delay={100}>
            <p className="eyebrow">Qué incluye</p>
            <h2 id="service-detail-title" className="service-detail-title">
              {service.name}, bien hecho.
            </h2>
            <ul className="check-list">
              {service.includes.map((item) => (
                <li key={item}>
                  <span aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="service-detail-note">{service.note}</p>
          </Reveal>
        </div>
      </section>

      <section className="service-process" aria-labelledby="service-process-title">
        <div className="container">
          <div className="service-process-head">
            <p className="eyebrow">Cómo lo hacemos</p>
            <h2 id="service-process-title" className="section-title">
              Tres pasos claros.
            </h2>
          </div>
          <ol className="service-process-steps">
            {service.process.map((step, index) => (
              <Reveal as="li" key={step.title} delay={index * 80}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="service-related" aria-labelledby="service-related-title">
        <div className="container">
          <div className="service-related-head">
            <p className="eyebrow">Sigue mirando</p>
            <h2 id="service-related-title" className="section-title">
              Otros servicios.
            </h2>
          </div>
          <div className="service-related-grid">
            {others.map((item) => (
              <Link
                key={item.slug}
                href={`/servicios/${item.slug}`}
                className="service-related-card"
                style={{ "--accent": item.accent } as CSSProperties}
              >
                <span className="service-related-icon">
                  <ServiceIcon icon={item.icon} size={22} />
                </span>
                <div>
                  <h3>{item.name}</h3>
                  <p>{item.summary}</p>
                </div>
                <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            ))}
          </div>
          <Link href="/servicios" className="text-link service-related-back">
            Volver a todos los servicios
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <CtaBand
        title={`¿HABLAMOS DE TU PROYECTO DE ${service.name.toUpperCase()}?`}
        text="Escríbenos una idea general y te explicamos cómo la abordaríamos."
      />

      <JsonLd
        data={[
          serviceJsonLd(service),
          breadcrumbJsonLd([
            { name: "Inicio", path: "/" },
            { name: "Servicios", path: "/servicios" },
            { name: service.name, path: `/servicios/${service.slug}` },
          ]),
        ]}
      />
    </>
  );
}
