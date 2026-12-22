"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { projects, projectCategories, type ProjectCategory } from "@/content/projects";
import { setPageScrollLocked } from "@/lib/scroll";

type Filter = ProjectCategory | "todo";

const categoryLabels: Record<ProjectCategory, string> = {
  construccion: "Construcción",
  reparaciones: "Reparaciones",
  instalaciones: "Instalaciones",
  pintura: "Pintura",
  interiores: "Interiores",
};

export function Gallery() {
  const [filter, setFilter] = useState<Filter>("todo");
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const visible = useMemo(
    () =>
      filter === "todo"
        ? projects
        : projects.filter((project) => project.category === filter),
    [filter],
  );

  const activeProject = openIndex === null ? undefined : visible[openIndex];
  const isOpen = Boolean(activeProject);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => setOpenIndex(null);
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen) {
      if (!dialog.open) dialog.showModal();
      setPageScrollLocked(true);
      const frame = requestAnimationFrame(() => closeRef.current?.focus());
      return () => {
        cancelAnimationFrame(frame);
        if (dialog.open) dialog.close();
        setPageScrollLocked(false);
      };
    }
    if (dialog.open) dialog.close();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        setOpenIndex((current) => {
          if (current === null || visible.length < 2) return current;
          const direction = event.key === "ArrowRight" ? 1 : -1;
          return (current + direction + visible.length) % visible.length;
        });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, visible.length]);

  const changeProject = (direction: 1 | -1) => {
    setOpenIndex((current) => {
      if (current === null || visible.length < 2) return current;
      return (current + direction + visible.length) % visible.length;
    });
  };

  const selectFilter = (next: Filter) => {
    setFilter(next);
    if (openIndex !== null) dialogRef.current?.close();
  };

  return (
    <div className="gallery">
      <div className="gallery-toolbar">
        <div className="gallery-filters" role="group" aria-label="Filtrar trabajos">
          {projectCategories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={`gallery-filter ${filter === category.id ? "is-active" : ""}`}
              aria-pressed={filter === category.id}
              onClick={() => selectFilter(category.id)}
            >
              {category.label}
            </button>
          ))}
        </div>
        <p className="gallery-count" role="status">
          {visible.length} {visible.length === 1 ? "visualización" : "visualizaciones"}
        </p>
      </div>

      <div className="gallery-grid">
        {visible.map((project, index) => (
          <button
            key={project.id}
            type="button"
            className="gallery-card"
            onClick={() => setOpenIndex(index)}
            aria-label={`Ampliar ${project.title}`}
          >
            <div className="gallery-card-image">
              <Image
                src={project.image}
                alt={project.alt}
                fill
                sizes="(max-width: 680px) 100vw, (max-width: 1100px) 50vw, 33vw"
                quality={84}
                style={{ objectPosition: project.imagePosition ?? "center" }}
              />
              <span className="gallery-card-chip">Visualización</span>
            </div>
            <div className="gallery-card-meta">
              <span>{categoryLabels[project.category]}</span>
              <span className="gallery-card-title">{project.title}</span>
            </div>
          </button>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className="lightbox"
        aria-label={activeProject ? `Visualización: ${activeProject.title}` : "Galería"}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
      >
        {activeProject && (
          <div className="lightbox-inner">
            <div className="lightbox-top">
              <div>
                <p className="eyebrow eyebrow-light">Galería / Visualización</p>
                <h2>{activeProject.title}</h2>
              </div>
              <button
                ref={closeRef}
                type="button"
                className="lightbox-close"
                aria-label="Cerrar imagen"
                onClick={() => dialogRef.current?.close()}
              >
                <X size={22} aria-hidden="true" />
              </button>
            </div>
            <figure className="lightbox-figure">
              <div className="lightbox-media">
                <Image
                  src={activeProject.image}
                  alt={activeProject.alt}
                  fill
                  sizes="92vw"
                  quality={90}
                  style={{ objectFit: "contain" }}
                />
              </div>
              <figcaption>
                <span>{categoryLabels[activeProject.category]}</span>
                <p>{activeProject.alt}</p>
              </figcaption>
            </figure>
            {visible.length > 1 && (
              <div className="lightbox-nav">
                <button
                  type="button"
                  className="lightbox-nav-button"
                  onClick={() => changeProject(-1)}
                  aria-label="Visualización anterior"
                >
                  <ChevronLeft size={20} aria-hidden="true" />
                  Anterior
                </button>
                <span>
                  {String((openIndex ?? 0) + 1).padStart(2, "0")} /{" "}
                  {String(visible.length).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  className="lightbox-nav-button"
                  onClick={() => changeProject(1)}
                  aria-label="Siguiente visualización"
                >
                  Siguiente
                  <ChevronRight size={20} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}
