import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/content/projects";

type WorkCardProps = {
  project: Project;
  index?: number;
  className?: string;
};

const labels: Record<Project["category"], string> = {
  construccion: "Construcción",
  reparaciones: "Reparaciones",
  instalaciones: "Instalaciones",
  pintura: "Pintura",
  interiores: "Interiores",
};

export function WorkCard({ project, index = 0, className }: WorkCardProps) {
  return (
    <Link
      href="/trabajos"
      className={`work-card ${className ?? ""}`}
      aria-label={`${project.title}, ver galería de trabajos`}
    >
      <div className="work-card-image">
        <Image
          src={project.image}
          alt={project.alt}
          fill
          sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw"
          style={{ objectPosition: project.imagePosition ?? "center" }}
          quality={86}
        />
        <span className="work-card-chip">Visualización</span>
      </div>
      <div className="work-card-meta">
        <div>
          <span className="work-card-index">{String(index + 1).padStart(2, "0")}</span>
          <span className="work-card-category">{labels[project.category]}</span>
        </div>
        <h3>{project.title}</h3>
        <span className="work-card-arrow" aria-hidden="true">
          <ArrowUpRight size={18} />
        </span>
      </div>
    </Link>
  );
}
