import type { ReactNode } from "react";

type PageHeroProps = {
  eyebrow: string;
  title: ReactNode;
  lead: string;
  marker?: string;
  children?: ReactNode;
};

export function PageHero({
  eyebrow,
  title,
  lead,
  marker = "CM / MULTISERVICIOS",
  children,
}: PageHeroProps) {
  return (
    <section className="page-hero">
      <div className="container page-hero-grid">
        <div className="page-hero-copy">
          <p className="eyebrow hero-eyebrow">{eyebrow}</p>
          <h1 className="page-title">{title}</h1>
          <p className="page-lead">{lead}</p>
          {children}
        </div>
        <div className="page-hero-hud" aria-hidden="true">
          <span className="hud-cross">+</span>
          <span className="hud-vertical">{marker}</span>
          <span className="hud-rule" />
          <span className="hud-coordinate">SOLUCIONES EN UN SOLO LUGAR</span>
        </div>
      </div>
    </section>
  );
}
