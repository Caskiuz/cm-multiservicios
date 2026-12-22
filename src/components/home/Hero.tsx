"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { shouldUseStaticFallback } from "@/lib/motion/environment";
import { services } from "@/content/services";

const HeroScene = dynamic(() => import("@/components/home/HeroScene"), {
  ssr: false,
});

function supportsWebGl() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

const tickerItems = [...services.map((service) => service.name), "Y mucho más"];

export function Hero() {
  const [mode, setMode] = useState<"checking" | "scene" | "static">("checking");
  const [sceneReady, setSceneReady] = useState(false);

  useEffect(() => {
    if (shouldUseStaticFallback() || !supportsWebGl()) {
      // Capability detection can only happen on the client.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMode("static");
      return;
    }
    // Load Three.js only when the device and context can show it.
    setMode("scene");
  }, []);

  const handleReady = useCallback(() => setSceneReady(true), []);
  const handleError = useCallback(() => {
    setSceneReady(false);
    setMode("static");
  }, []);

  return (
    <section
      id="hero"
      className="hero"
      data-motion={mode === "static" ? "static" : "motion"}
      aria-labelledby="hero-title"
    >
      <div className="hero-sticky">
        <div className="hero-grid container">
          <div className="hero-copy">
            <p className="eyebrow hero-eyebrow">
              <span className="eyebrow-dot" aria-hidden="true" />
              Pintura · Reparaciones · Instalaciones · Construcción
            </p>
            <h1
              id="hero-title"
              className="hero-title"
              aria-label="Todo lo que tu espacio necesita, en un solo lugar."
            >
              <span className="hero-title-line">
                <span>Todo lo que</span>
              </span>{" "}
              <span className="hero-title-line">
                <span>tu espacio</span>
              </span>{" "}
              <span className="hero-title-line">
                <span>necesita.</span>
              </span>{" "}
              <span className="hero-title-end">En un solo lugar.</span>
            </h1>
            <p className="hero-sub">
              Un equipo para cada oficio y una sola persona al frente de tu
              proyecto. Del primer arreglo al último acabado.
            </p>
            <div className="hero-actions">
              <Link href="/contacto" className="btn btn-primary">
                Pedir cotización
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
              <Link href="/servicios" className="btn btn-outline">
                Ver servicios
              </Link>
            </div>
            <div className="hero-note">
              <span className="hero-note-rule" aria-hidden="true" />
              <span>Hogares y negocios · Un solo equipo</span>
            </div>
          </div>

          <div className="hero-stage">
            <span className="hero-act-number" aria-hidden="true">
              01
            </span>
            <div className="hero-stage-hud hero-stage-hud--top" aria-hidden="true">
              <span>CM / MMXXVI</span>
              <span>01 / 08</span>
            </div>
            <div
              className={`hero-visual ${sceneReady ? "is-scene-ready" : ""}`}
            >
              <div className="hero-poster" aria-hidden="true">
                <Image
                  src="/brand/emblem.png"
                  alt=""
                  fill
                  sizes="(max-width: 860px) 62vw, 34vw"
                  quality={92}
                  priority
                  style={{ objectFit: "contain" }}
                />
              </div>
              {mode === "scene" && (
                <HeroScene onReady={handleReady} onError={handleError} />
              )}
            </div>
            <div
              className="hero-stage-hud hero-stage-hud--bottom"
              aria-hidden="true"
            >
              <span className="hero-stage-tag">Marca CM / Escena 3D</span>
              <span className="hero-stage-cross">+</span>
            </div>
          </div>
        </div>

        <div className="hero-bottom">
          <Link href="#servicios" className="scroll-cue" aria-label="Bajar a servicios">
            <span>Desliza para empezar</span>
            <ArrowDown size={16} aria-hidden="true" />
          </Link>
        </div>

        <div className="hero-ticker" aria-hidden="true">
          <div className="hero-ticker-track">
            {[0, 1].map((copy) => (
              <div className="hero-ticker-set" key={copy}>
                {tickerItems.map((item, index) => (
                  <span className="hero-ticker-item" key={`${copy}-${item}`}>
                    {item}
                    {index < tickerItems.length - 1 && (
                      <span className="hero-ticker-mark">✦</span>
                    )}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <p className="sr-only">
        Servicios de CM Multiservicios: {tickerItems.join(", ")}.
      </p>
    </section>
  );
}
