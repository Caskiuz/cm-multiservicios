/**
 * Frame-ladder helpers adapted from motion-site-kit (MIT, Dimitris Kiriakakis).
 * The build-time budget lives in scripts/media/check_budget.py; these helpers
 * only keep the runtime honest about what a manifest may contain.
 */

export type FrameFormat = "avif" | "webp";

export type FrameManifest = {
  count: number;
  formats: FrameFormat[];
  widths: number[];
  aspect: number;
  pattern: string;
  padding: number;
  poster: {
    frame: number;
    files: Record<string, string>;
  };
  bytes: Record<string, Partial<Record<FrameFormat, number>>>;
};

export const MAX_FRAMES = 1000;

export function validateManifest(value: unknown): FrameManifest {
  if (!value || typeof value !== "object") throw new Error("Invalid frame manifest");
  const manifest = value as Partial<FrameManifest>;
  const ok =
    Number.isInteger(manifest.count) &&
    (manifest.count as number) >= 1 &&
    (manifest.count as number) <= MAX_FRAMES &&
    Array.isArray(manifest.widths) &&
    manifest.widths.length > 0 &&
    manifest.widths.every(
      (width, index, all) =>
        Number.isInteger(width) && width > 0 && (index === 0 || width > all[index - 1]),
    ) &&
    Array.isArray(manifest.formats) &&
    manifest.formats.length > 0 &&
    manifest.formats.every((format) => format === "avif" || format === "webp") &&
    Number.isInteger(manifest.padding) &&
    (manifest.padding as number) >= 1 &&
    (manifest.padding as number) <= 12;

  if (!ok) throw new Error("Invalid frame manifest");
  return manifest as FrameManifest;
}

export function pickWidth(
  widths: number[],
  viewportWidth: number,
  dpr = 1,
  maxDpr = 2,
) {
  const ratio = Math.min(Math.max(Number.isFinite(dpr) ? dpr : 1, 1), maxDpr);
  const target = viewportWidth * ratio;
  return widths.find((width) => width >= target) ?? widths[widths.length - 1];
}

export function frameUrl(
  manifest: FrameManifest,
  base: string,
  width: number,
  format: FrameFormat,
  index: number,
) {
  const padded = String(index).padStart(manifest.padding, "0");
  return `${base}/${width}/${format}/${padded}.${format}`;
}
