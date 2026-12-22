"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SequenceAct as SequenceActData } from "@/content/sequences";
import { shouldUseStaticFallback } from "@/lib/motion/environment";
import { supportsWebGl } from "@/lib/motion/webgl";

gsap.registerPlugin(ScrollTrigger);

const ObraScene = dynamic(() => import("@/components/home/ObraScene"), {
  ssr: false,
});

type Mode = "checking" | "loading" | "motion" | "static";

export function ObraAct({ act }: { act: SequenceActData }) {
  const rootRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const [mode, setMode] = useState<Mode>("checking");
  const [nearViewport, setNearViewport] = useState(false);
  const [activeStage, setActiveStage] = useState(0);
  const headingId = "obra-title";
  const interactive = mode === "loading" || mode === "motion";
  const motionState =
    mode === "static" ? "static" : mode === "motion" ? "motion" : "loading";

  useEffect(() => {
    if (shouldUseStaticFallback() || !supportsWebGl()) {
      // Capability detection can only happen on the client.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMode("static");
      return;
    }
    setMode("loading");
  }, []);

  useEffect(() => {
    if (mode !== "loading" || nearViewport) return;
    const root = rootRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, [mode, nearViewport]);

  useEffect(() => {
    if (!interactive) return;
    const root = rootRef.current;
    if (!root) return;
    const playhead = { progress: 0 };
    let currentStage = 0;
    const tween = gsap.to(playhead, {
      progress: 1,
      ease: "none",
      onUpdate: () => {
        progressRef.current = playhead.progress;
        root.style.setProperty("--sequence-progress", playhead.progress.toFixed(4));
        let nextStage = 0;
        act.stages.forEach((stage, index) => {
          if (playhead.progress >= stage.at) nextStage = index;
        });
        if (nextStage !== currentStage) {
          currentStage = nextStage;
          setActiveStage(nextStage);
        }
      },
      scrollTrigger: {
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.45,
        invalidateOnRefresh: true,
      },
    });
    ScrollTrigger.update();
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      root.style.removeProperty("--sequence-progress");
      progressRef.current = 0;
    };
  }, [act.stages, interactive]);

  const handleSceneReady = useCallback(() => {
    setMode("motion");
  }, []);

  const handleSceneError = useCallback(() => {
    setMode("static");
  }, []);

  const stage = act.stages[activeStage] ?? act.stages[0];

  return (
    <section
      ref={rootRef}
      id="act-obra"
      className="sequence-act obra-act"
      data-motion={motionState}
      aria-labelledby={headingId}
      aria-busy={mode === "loading" && nearViewport}
      style={{ "--sequence-progress": 0 } as CSSProperties}
    >
      <div className="sequence-track">
        <div className="sequence-sticky">
          <div className="sequence-bg">
            <Image
              src={act.posterImage}
              alt=""
              fill
              sizes="100vw"
              quality={84}
              loading="lazy"
              className="sequence-poster sequence-poster--result"
            />
            <Image
              src={act.startImage}
              alt=""
              fill
              sizes="100vw"
              quality={84}
              loading="lazy"
              className="sequence-poster sequence-poster--start"
            />
            {interactive && nearViewport && (
              <ObraScene
                progress={progressRef}
                onReady={handleSceneReady}
                onError={handleSceneError}
              />
            )}
          </div>

          <div className="sequence-overlay">
            <div className="sequence-top">
              <div className="sequence-title-wrap">
                <p className="eyebrow eyebrow-light">
                  {act.actNumber} / {act.kicker}
                </p>
                <h2 id={headingId} className="sequence-title">
                  {act.title}
                </h2>
              </div>
              <div className="sequence-top-side">
                <p className="sequence-intro">{act.intro}</p>
                <span className="sequence-act-marker" aria-hidden="true">
                  ACT {act.actNumber} / 08 ·{" "}
                  {mode === "static" ? "VISUALIZACIÓN" : "ESCENA 3D"}
                </span>
              </div>
            </div>

            <p className="sr-only">
              {act.wideAlt}. Escena 3D de una grúa y una vivienda en construcción.
              La vista es estática si el dispositivo no admite WebGL o prefiere
              movimiento reducido.
            </p>

            <div className="sequence-bottom">
              <div className="sequence-stage-card" aria-hidden="true">
                <div className="sequence-stage-meta">
                  <span>
                    Fase {String(activeStage + 1).padStart(2, "0")} /{" "}
                    {String(act.stages.length).padStart(2, "0")}
                  </span>
                  <span>{stage.label}</span>
                </div>
                <h3>{stage.title}</h3>
                <p>{stage.text}</p>
                <div className="sequence-progress">
                  <span />
                </div>
              </div>
              <div className="sequence-bottom-side">
                <span className="sequence-hint" aria-hidden="true">
                  Desliza para recorrer la obra
                </span>
                <span className="sequence-note">
                  Escena 3D / Tiempo real
                </span>
              </div>
            </div>

            <ol className="sequence-stage-list">
              {act.stages.map((item, index) => (
                <li key={item.label}>
                  <span className="sequence-list-index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <span className="sequence-list-label">{item.label}</span>
                    <strong>{item.title}</strong>
                    <p>{item.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
