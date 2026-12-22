"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SequenceAct as SequenceActData } from "@/content/sequences";
import { shouldUseStaticFallback, supportsAvif } from "@/lib/motion/environment";
import {
  frameUrl,
  pickWidth,
  validateManifest,
  type FrameFormat,
} from "@/lib/motion/ladder";
import { preloadBlobs } from "@/lib/motion/preload";
import { createFrameCache } from "@/lib/motion/frame-cache";

gsap.registerPlugin(ScrollTrigger);

type CacheHandle = {
  get: (index: number) => ImageBitmap | undefined;
  request: (index: number) => void;
  dispose: () => void;
};

export function SequenceAct({ act }: { act: SequenceActData }) {
  const rootRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeStage, setActiveStage] = useState(0);
  const headingId = `${act.id}-title`;

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const updateState = (value: "loading" | "motion" | "static") => {
      root.dataset.motion = value;
      root.setAttribute("aria-busy", value === "loading" ? "true" : "false");
    };

    if (shouldUseStaticFallback()) {
      updateState("static");
      requestAnimationFrame(() => ScrollTrigger.refresh());
      return;
    }

    const context = canvas.getContext("2d", { alpha: false });
    if (!context) {
      updateState("static");
      requestAnimationFrame(() => ScrollTrigger.refresh());
      return;
    }
    updateState("loading");

    let stopped = false;
    let started = false;
    let abortController: AbortController | null = null;
    let cache: CacheHandle | null = null;
    let tween: gsap.core.Tween | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let loadObserver: IntersectionObserver | null = null;
    let currentFrame = 0;
    let lastDrawn = -1;
    let frameCount = 0;

    const drawFrame = (index: number, force = false) => {
      if (!cache || index === lastDrawn && !force) {
        if (cache) cache.request(index);
        return;
      }
      cache.request(index);
      const bitmap = cache.get(index);
      if (!bitmap) return;
      lastDrawn = index;
      const scale = Math.max(
        canvas.width / bitmap.width,
        canvas.height / bitmap.height,
      );
      const width = bitmap.width * scale;
      const height = bitmap.height * scale;
      context.drawImage(
        bitmap,
        (canvas.width - width) / 2,
        (canvas.height - height) / 2,
        width,
        height,
      );
    };

    const drawCurrent = () => drawFrame(currentFrame, true);

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(rect.width * dpr));
      const height = Math.max(1, Math.round(rect.height * dpr));
      if (width === canvas.width && height === canvas.height) return;
      canvas.width = width;
      canvas.height = height;
      if (lastDrawn >= 0) drawFrame(lastDrawn, true);
    };

    const selectStage = (progress: number) => {
      let next = 0;
      act.stages.forEach((stage, index) => {
        if (progress >= stage.at) next = index;
      });
      setActiveStage((previous) => (previous === next ? previous : next));
    };

    const destroy = () => {
      if (stopped) return;
      stopped = true;
      abortController?.abort();
      loadObserver?.disconnect();
      resizeObserver?.disconnect();
      tween?.scrollTrigger?.kill();
      tween?.kill();
      cache?.dispose();
      cache = null;
    };

    const fallback = () => {
      if (stopped) return;
      destroy();
      updateState("static");
      requestAnimationFrame(() => ScrollTrigger.refresh());
    };

    const start = async () => {
      if (started || stopped) return;
      started = true;
      abortController = new AbortController();
      const signal = abortController.signal;

      try {
        const manifestResponse = await fetch(`${act.basePath}/manifest.json`, {
          signal,
        });
        if (!manifestResponse.ok) throw new Error("Manifest unavailable");
        const manifest = validateManifest(await manifestResponse.json());
        const width = pickWidth(
          manifest.widths,
          window.innerWidth,
          window.devicePixelRatio,
          2,
        );
        let format: FrameFormat = manifest.formats[manifest.formats.length - 1];
        if (manifest.formats.includes("avif") && (await supportsAvif())) {
          format = "avif";
        }
        const urls = Array.from({ length: manifest.count }, (_, index) =>
          frameUrl(manifest, act.basePath, width, format, index),
        );
        const blobs = await preloadBlobs(urls, 6, signal);
        if (stopped) return;

        frameCount = manifest.count;
        resizeObserver = new ResizeObserver(resizeCanvas);
        resizeObserver.observe(canvas);
        resizeCanvas();

        cache = await createFrameCache(blobs, {
          maxBytes: 82 * 1024 * 1024,
          onFrame: (index) => {
            if (index === currentFrame) drawCurrent();
          },
          onError: () => {
            if (!stopped) fallback();
          },
        });
        if (stopped) {
          cache.dispose();
          return;
        }

        drawFrame(0, true);

        const playhead = { frame: 0 };
        tween = gsap.to(playhead, {
          frame: manifest.count - 1,
          ease: "none",
          onUpdate: () => {
            const frame = Math.round(playhead.frame);
            currentFrame = frame;
            drawFrame(frame);
            const progress = frame / Math.max(1, frameCount - 1);
            root.style.setProperty("--sequence-progress", progress.toFixed(4));
            selectStage(progress);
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
        updateState("motion");
      } catch (error) {
        if (stopped || (error instanceof DOMException && error.name === "AbortError")) {
          return;
        }
        fallback();
      }
    };

    loadObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          loadObserver?.disconnect();
          void start();
        }
      },
      { rootMargin: "100% 0px 100% 0px" },
    );
    loadObserver.observe(root);

    return () => destroy();
  }, [act]);

  const stage = act.stages[activeStage] ?? act.stages[0];

  return (
    <section
      ref={rootRef}
      id={`act-${act.id}`}
      className="sequence-act"
      data-motion="loading"
      data-stage={activeStage}
      aria-labelledby={headingId}
      aria-busy="false"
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
            <canvas
              ref={canvasRef}
              className="sequence-canvas"
              role="img"
              aria-label={act.wideAlt}
            />
            <div
              key={activeStage}
              className="sequence-depth-frame"
              aria-hidden="true"
            />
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
                  ACT {act.actNumber} / 08
                </span>
              </div>
            </div>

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
                  Desliza para recorrer la transformación
                </span>
                <span className="sequence-note">
                  Visualización del proceso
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
