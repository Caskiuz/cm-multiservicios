"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Reveal } from "@/components/site/Reveal";
import { fleet } from "@/content/site";

gsap.registerPlugin(ScrollTrigger);

export function FleetAct() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const section = sectionRef.current;
    if (!section) return;

    const context = gsap.context(() => {
      gsap.from(".fleet-van--primary", {
        x: 100,
        y: 28,
        opacity: 0,
        duration: 1.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: section,
          start: "top 68%",
          once: true,
        },
      });
      gsap.from(".fleet-van--secondary", {
        x: -80,
        y: 20,
        opacity: 0,
        duration: 1.05,
        delay: 0.15,
        ease: "power3.out",
        scrollTrigger: {
          trigger: section,
          start: "top 68%",
          once: true,
        },
      });
    }, section);

    return () => context.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="empresa"
      className="fleet-act"
      aria-labelledby="fleet-title"
    >
      <div className="container">
        <div className="fleet-head">
          <Reveal>
            <p className="eyebrow">04 / Empresa</p>
            <h2 id="fleet-title" className="section-title">
              Más que un oficio.
              <br />{" "}
              Un equipo completo.
            </h2>
          </Reveal>
          <Reveal className="fleet-head-side" delay={100}>
            <p>
              En CM Multiservicios reunimos pintura, reparaciones,
              instalaciones y construcción en un mismo equipo. Tú nos cuentas
              qué necesitas; nosotros ordenamos el trabajo, coordinamos los
              oficios y respondemos por el resultado.
            </p>
            <p>
              Puedes escribirnos por WhatsApp para un arreglo puntual o para
              una reforma completa. La diferencia es que no tendrás que
              coordinar a cinco personas distintas.
            </p>
            <Link href="/empresa" className="text-link">
              Conoce la empresa
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </Reveal>
        </div>

        <div className="fleet-stage">
          <div className="fleet-stage-grid" aria-hidden="true" />
          <div className="fleet-stage-top" aria-hidden="true">
            <span>UNIDADES DE SERVICIO</span>
            <span>CM / 04</span>
          </div>

          <div className="fleet-van fleet-van--primary">
            <Image
              src={fleet[0].image}
              alt={fleet[0].alt}
              fill
              sizes="(max-width: 800px) 90vw, 56vw"
              quality={90}
              style={{ objectFit: "contain" }}
            />
          </div>
          <div className="fleet-van fleet-van--secondary">
            <Image
              src={fleet[1].image}
              alt={fleet[1].alt}
              fill
              sizes="(max-width: 800px) 70vw, 34vw"
              quality={90}
              style={{ objectFit: "contain" }}
            />
          </div>

          <div className="fleet-stage-copy">
            <p className="fleet-stage-kicker">Así llegamos.</p>
            <p className="fleet-stage-text">
              Vehículos de servicio, herramientas y materiales. Queremos que
              sepas quién está trabajando en tu espacio.
            </p>
          </div>

          <ul className="fleet-points">
            <li>Un equipo, varios oficios</li>
            <li>Una persona de contacto</li>
            <li>Hogares y negocios</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
