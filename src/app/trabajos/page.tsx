import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Info } from "lucide-react";
import { CtaBand } from "@/components/site/CtaBand";
import { JsonLd } from "@/components/site/JsonLd";
import { PageHero } from "@/components/site/PageHero";
import { Gallery } from "@/components/trabajos/Gallery";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Trabajos",
  description:
    "Galería visual de pintura, reparaciones, instalaciones y construcción. Escenas de visualización de los servicios de CM Multiservicios.",
  path: "/trabajos",
});

export default function WorksPage() {
  return (
    <>
      <PageHero
        eyebrow="Trabajos"
        title={
          <>
            Hecho con oficio.
            <br />{" "}
            Mirado de cerca.
          </>
        }
        lead="Una selección visual de lo que hacen nuestros servicios. Estamos incorporando proyectos reales; hasta entonces, estas escenas muestran el tipo de acabado y transformación que buscamos."
        marker="/ TRABAJOS"
      >
        <Link href="/contacto" className="btn btn-primary">
          Quiero algo así
          <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </PageHero>

      <section className="work-gallery" aria-labelledby="gallery-title">
        <div className="container">
          <div className="gallery-note" role="note">
            <Info size={18} aria-hidden="true" />
            <p>
              Las imágenes de esta galería son visualizaciones creadas para la
              web. No representan obras ejecutadas. Cuando publiquemos
              proyectos reales, los añadiremos con fotos propias.
            </p>
          </div>
          <h2 id="gallery-title" className="sr-only">
            Galería de visualizaciones
          </h2>
          <Gallery />
        </div>
      </section>

      <CtaBand
        title="¿QUIERES QUE EL PRÓXIMO SEA EL TUYO?"
        text="Cuéntanos qué tienes en mente. Te proponemos cómo llevarlo a cabo."
      />

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Inicio", path: "/" },
          { name: "Trabajos", path: "/trabajos" },
        ])}
      />
    </>
  );
}
