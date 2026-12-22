export type MotionFallbackReason =
  | "reduced-motion"
  | "save-data"
  | "slow-connection"
  | "short-landscape"
  | "no-imagebitmap";

type NetworkInformationLike = {
  saveData?: boolean;
  effectiveType?: string;
};

export function shouldUseStaticFallback(): MotionFallbackReason | null {
  if (typeof window === "undefined") return null;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return "reduced-motion";
  }
  const connection = (
    navigator as Navigator & { connection?: NetworkInformationLike }
  ).connection;
  if (connection?.saveData) return "save-data";
  if (connection?.effectiveType && ["slow-2g", "2g"].includes(connection.effectiveType)) {
    return "slow-connection";
  }
  // The pinned scenes need a full column of vertical room. On short landscape
  // viewports (phones, split screens) the stacked reading layout is more usable.
  if (window.innerWidth > window.innerHeight && window.innerHeight < 560) {
    return "short-landscape";
  }
  if (typeof createImageBitmap !== "function") return "no-imagebitmap";
  return null;
}

const AVIF_PROBE =
  "data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAIwAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAQAAAAEAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAAK21kYXQSAAoIGAAGiAhoNCAyFRTHh4ZlAgggnlAAAABIWtlc1jAXYA==";

export async function supportsAvif() {
  try {
    const response = await fetch(AVIF_PROBE);
    const blob = await response.blob();
    const bitmap = await createImageBitmap(blob);
    bitmap.close();
    return true;
  } catch {
    return false;
  }
}
