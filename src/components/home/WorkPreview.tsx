import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { WorkCard } from "@/components/site/WorkCard";
import { featuredProjects } from "@/content/projects";

export function WorkPreview() {
  return (
    <section
      id="trabajos"
      className="work-preview"
      aria-labelledby="work-preview-title"
    >
      <div className="container">
        <div className="work-preview-head">
          <Reveal>
            <p className="eyebrow">07 / Trabajos</p>
            <h2 id="work-preview-title" className="section-title">
              Hecho con oficio.
            </h2>
          </Reveal>
          <Reveal className="work-preview-side" delay={80}>
            <p>
              Una muestra visual de lo que hacemos. Estamos incorporando
              proyectos reales; hasta entonces, estas escenas muestran el tipo
              de transformación que buscamos.
            </p>
            <Link href="/trabajos" className="text-link">
              Ver galería
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </Reveal>
        </div>

        <div className="work-grid">
          {featuredProjects.map((project, index) => (
            <Reveal key={project.id} delay={index * 80}>
              <WorkCard project={project} index={index} />
            </Reveal>
          ))}
        </div>

        <p className="work-preview-note">
          Imágenes de visualización creadas para esta web. No representan
          obras ejecutadas.
        </p>
      </div>
    </section>
  );
}
