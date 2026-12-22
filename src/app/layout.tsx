import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SmoothScroll } from "@/components/site/SmoothScroll";
import { hasConfiguredContact, site, SITE_URL } from "@/content/site";
import { isQuoteDeliveryConfigured } from "@/lib/quote-delivery";

const quoteDeliveryReady = isQuoteDeliveryConfigured();
const hasPublicContact = hasConfiguredContact;

const archivoBlack = localFont({
  src: "./fonts/archivo-black-latin-400-normal.woff2",
  variable: "--font-archivo-black",
  weight: "400",
  style: "normal",
  display: "swap",
});

const archivo = localFont({
  src: "./fonts/archivo-latin-wght-normal.woff2",
  variable: "--font-archivo",
  weight: "100 900",
  style: "normal",
  display: "swap",
});

const plexMono = localFont({
  src: [
    {
      path: "./fonts/ibm-plex-mono-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/ibm-plex-mono-latin-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
  ],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "CM Multiservicios | Pintura, reparaciones, instalaciones y construcción",
    template: "%s | CM Multiservicios",
  },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    type: "website",
    locale: site.locale,
    siteName: site.name,
    title: "CM Multiservicios | Soluciones en un solo lugar",
    description: site.description,
    url: SITE_URL,
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "CM Multiservicios — Soluciones en un solo lugar",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CM Multiservicios | Soluciones en un solo lugar",
    description: site.description,
    images: ["/og.jpg"],
  },
  robots: {
    index: quoteDeliveryReady || hasPublicContact,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#F3EEE3",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${archivoBlack.variable} ${archivo.variable} ${plexMono.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js');",
          }}
        />
      </head>
      <body>
        <a href="#contenido" className="skip-link">
          Saltar al contenido
        </a>
        <SiteHeader />
        <main id="contenido">{children}</main>
        <SiteFooter />
        <SmoothScroll />
      </body>
    </html>
  );
}
