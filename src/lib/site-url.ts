export function absoluteUrl(path: string) {
  return new URL(path, process.env.NEXT_PUBLIC_SITE_URL ?? "https://cm-multiservicios.vercel.app").toString();
}
