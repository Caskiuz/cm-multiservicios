"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ServiceIcon } from "@/components/site/ServiceIcon";
import { services } from "@/content/services";

gsap.registerPlugin(ScrollTrigger);

function Blueprint() {
  return (
    <svg
      className="services-blueprint"
      viewBox="0 0 520 520"
      fill="none"
      aria-hidden="true"
    >
      <g data-draw-group>
        <path d="M92 138H428V404H92V138Z" data-draw />
        <path d="M92 258H264V404" data-draw />
        <path d="M354 138V270H428" data-draw />
        <path d="M264 288H354" data-draw />
        <path d="M150 138V193" data-draw />
        <path d="M228 138V193" data-draw />
        <path d="M308 138V193" data-draw />
        <path d="M92 340H264" data-draw />
        <path d="M354 344H428" data-draw />
        <path d="M290 404V344" data-draw />
        <path d="M120 404V377H176V404" data-draw />
        <path d="M382 300H404V370H382V300Z" data-draw />
        <path d="M136 184H238V238H136V184Z" data-draw />
        <path d="M136 286H174V326H136V286Z" data-draw />
        <path d="M294 180H336V232H294V180Z" data-draw />
        <path d="M60 110H460" data-draw />
        <path d="M92 96V122" data-draw />
        <path d="M428 96V122" data-draw />
        <path d="M92 478V404" data-draw />
        <path d="M428 478V404" data-draw />
        <path d="M70 404H456" data-draw />
        <path d="M390 258H410" data-draw />
        <path d="M390 268H410" data-draw />
        <path d="M400 248V280" data-draw />
      </g>
      <g className="blueprint-ticks" data-draw-group>
        <path d="M72 138H80M72 404H80M84 120V132M436 358H448" data-draw />
        <path d="M174 276L186 288M186 276L174 288" data-draw />
        <path d="M320 310L330 320M330 310L320 320" data-draw />
      </g>
      <g className="blueprint-labels">
        <text x="104" y="292">ESTANCIA</text>
        <text x="282" y="154">COCINA</text>
        <text x="366" y="388">BAÑO</text>
        <text x="122" y="224">DORM.</text>
      </g>
      <g className="blueprint-corners">
        <path d="M40 40H76M40 40V76" data-draw />
        <path d="M480 40H444M480 40V76" data-draw />
        <path d="M40 480H76M40 480V444" data-draw />
        <path d="M480 480H444M480 480V444" data-draw />
      </g>
    </svg>
  );
}

export function ServicesAct() {
  const sectionRef = useRef<HTMLElement>(null);
  const blueprintRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const section = sectionRef.current;
    if (!section) return;

    const context = gsap.context(() => {
      const paths = blueprintRef.current?.querySelectorAll<SVGPathElement>(
        "[data-draw]",
      );
      if (paths) {
        paths.forEach((path) => {
          const length = path.getTotalLength();
          gsap.set(path, {
            strokeDasharray: length,
            strokeDashoffset: length,
          });
        });
        gsap.to(paths, {
          strokeDashoffset: 0,
          ease: "none",
          stagger: 0.012,
          scrollTrigger: {
            trigger: blueprintRef.current,
            start: "top 88%",
            end: "bottom 56%",
            scrub: 0.8,
          },
        });
      }

      gsap.utils.toArray<HTMLElement>(".service-card").forEach((card, index) => {
        gsap.from(card, {
          y: 42,
          opacity: 0,
          duration: 0.85,
          delay: index * 0.05,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 88%",
            once: true,
          },
        });
      });
    }, section);

    return () => context.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="servicios"
      className="section-dark services-act"
      aria-labelledby="services-title"
    >
      <div className="container services-inner">
        <div className="services-head">
          <div className="services-head-title">
            <p className="eyebrow eyebrow-light">02 / Servicios</p>
            <h2 id="services-title" className="section-title">
              Un oficio para
              <br />{" "}
              cada detalle.
            </h2>
          </div>
          <div className="services-head-side">
            <p>
              Pintura, reparaciones, instalaciones y construcción. Si tiene
              que ver con tu casa o tu negocio, podemos ayudarte.
            </p>
            <Link href="/servicios" className="text-link text-link--light">
              Ver todos los servicios
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="services-body">
          <div className="services-cards">
            {services.map((service) => (
              <article
                key={service.slug}
                className="service-card"
                style={
                  {
                    "--accent": service.accent,
                  } as CSSProperties
                }
              >
                <div className="service-card-top">
                  <span className="service-card-index">{service.number}</span>
                  <span className="service-card-icon">
                    <ServiceIcon icon={service.icon} size={21} />
                  </span>
                </div>
                <h3 className="service-card-title">{service.name}</h3>
                <p className="service-card-text">{service.summary}</p>
                <Link
                  href={`/servicios/${service.slug}`}
                  className="service-card-link"
                  aria-label={`Ver ${service.name}`}
                >
                  <span>Ver servicio</span>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>

          <div className="services-blueprint-wrap" ref={blueprintRef}>
            <div className="services-blueprint-meta">
              <span>PLANO / 01</span>
              <span>ESCALA 1:50</span>
            </div>
            <Blueprint />
            <div className="services-blueprint-caption">
              <span className="crosshair" aria-hidden="true" />
              <p>
                ¿Y algo más?
                <br />
                Pregúntanos.
              </p>
            </div>
          </div>
        </div>

        <div className="services-foot">
          <p>
            Del detalle más pequeño a la reforma completa: un solo equipo,
            una sola conversación.
          </p>
          <Link href="/contacto" className="btn btn-light">
            Cuéntanos tu proyecto
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
