"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { shouldUseStaticFallback } from "@/lib/motion/environment";
import { supportsWebGl } from "@/lib/motion/webgl";

const HookScene = dynamic(() => import("@/components/home/HookScene"), {
  ssr: false,
});

type Mode = "checking" | "loading" | "ready" | "fallback";

function HookFallback() {
  return (
    <svg
      className="hook-fallback"
      viewBox="0 0 520 640"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="hook-steel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#17252c" />
          <stop offset="0.45" stopColor="#637a84" />
          <stop offset="1" stopColor="#0b1418" />
        </linearGradient>
        <linearGradient id="hook-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d191f" />
          <stop offset="0.5" stopColor="#334750" />
          <stop offset="1" stopColor="#0b151a" />
        </linearGradient>
        <linearGradient id="hook-chain" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0d181d" />
          <stop offset="0.55" stopColor="#60757f" />
          <stop offset="1" stopColor="#101a20" />
        </linearGradient>
        <filter id="hook-shadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="18" stdDeviation="14" floodColor="#4d2100" floodOpacity="0.32" />
        </filter>
      </defs>

      <g filter="url(#hook-shadow)">
        <rect x="-20" y="42" width="560" height="26" fill="url(#hook-beam)" />
        <rect x="-20" y="76" width="560" height="10" fill="#081116" />
        <rect x="-20" y="86" width="560" height="7" fill="#6b8088" opacity="0.24" />
        {[70, 180, 290, 400, 510].map((x) => (
          <circle key={x} cx={x} cy="86" r="4" fill="#b8c7cd" opacity="0.55" />
        ))}

        <rect x="242" y="91" width="62" height="26" rx="5" fill="#1a2a31" />
        <rect x="250" y="97" width="46" height="9" rx="3" fill="#f47b1b" />

        {Array.from({ length: 10 }, (_, index) => (
          <rect
            key={index}
            x="262"
            y={112 + index * 20}
            width="20"
            height="37"
            rx="10"
            fill="none"
            stroke="url(#hook-chain)"
            strokeWidth="7"
            transform={`rotate(${index % 2 === 0 ? -8 : 8} 272 ${130 + index * 20})`}
          />
        ))}

        <rect x="236" y="310" width="72" height="60" rx="8" fill="url(#hook-steel)" />
        <rect x="232" y="318" width="80" height="12" rx="4" fill="#f47b1b" />
        <circle cx="272" cy="348" r="18" fill="#0a1318" stroke="#73868f" strokeWidth="5" />
        <circle cx="272" cy="348" r="6" fill="#8a9da5" />
        {[245, 257, 287, 299].map((x) => (
          <circle key={x} cx={x} cy="322" r="2.2" fill="#ffe1bb" opacity="0.85" />
        ))}

        <path
          d="M272 365 L272 455 C272 519 340 544 390 509 C425 484 425 438 397 411 C379 394 350 394 333 414"
          fill="none"
          stroke="url(#hook-steel)"
          strokeWidth="36"
          strokeLinecap="round"
        />
        <path
          d="M272 365 L272 455 C272 519 340 544 390 509 C425 484 425 438 397 411"
          fill="none"
          stroke="#b9c8cd"
          strokeWidth="7"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M334 414 C313 406 296 397 280 380"
          fill="none"
          stroke="#f47b1b"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <circle cx="272" cy="365" r="29" fill="none" stroke="url(#hook-chain)" strokeWidth="13" />
      </g>
    </svg>
  );
}

export function HangingHook() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("checking");
  const [nearViewport, setNearViewport] = useState(false);

  useEffect(() => {
    if (shouldUseStaticFallback() || !supportsWebGl()) {
      // Capability detection can only happen on the client.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMode("fallback");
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
      { rootMargin: "30% 0px" },
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, [mode, nearViewport]);

  const handleReady = useCallback(() => {
    setMode("ready");
  }, []);
  const handleError = useCallback(() => {
    setMode("fallback");
  }, []);

  return (
    <div
      ref={rootRef}
      className={`hanging-tool hook-art${mode === "ready" ? " is-ready" : ""}`}
      aria-hidden="true"
    >
      <HookFallback />
      {(mode === "loading" || mode === "ready") && nearViewport && (
        <HookScene onReady={handleReady} onError={handleError} />
      )}
    </div>
  );
}
