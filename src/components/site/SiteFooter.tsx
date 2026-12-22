import Link from "next/link";
import {
  ArrowUpRight,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { BrandLogo } from "@/components/site/BrandLogo";
import {
  contact,
  emailHref,
  navigation,
  phoneHref,
  site,
  whatsappHref,
} from "@/content/site";
import { services } from "@/content/services";
import { isQuoteDeliveryConfigured } from "@/lib/quote-delivery";

export function SiteFooter() {
  const quoteReady = isQuoteDeliveryConfigured();
  const tel = phoneHref();
  const wa = whatsappHref("Hola, me gustaría pedir una cotización.");
  const mail = emailHref();
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container footer-top">
        <div className="footer-brand">
          <BrandLogo tone="paper" variant="footer" />
          <p className="footer-tagline">{site.slogan}</p>
          <p className="footer-pitch">
            Pintura, reparaciones, instalaciones y construcción. Un solo
            equipo para cuidar tu hogar o tu negocio.
          </p>
        </div>

        <nav className="footer-column" aria-label="Navegación del pie">
          <p className="eyebrow">Navegación</p>
          <ul>
            {navigation.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
            <li>
              <Link href="/privacidad">Privacidad</Link>
            </li>
          </ul>
        </nav>

        <nav className="footer-column" aria-label="Servicios">
          <p className="eyebrow">Servicios</p>
          <ul>
            {services.map((service) => (
              <li key={service.slug}>
                <Link href={`/servicios/${service.slug}`}>{service.name}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="footer-column footer-contact">
          <p className="eyebrow">Contacto</p>
          <ul>
            {wa && (
              <li>
                <a href={wa} target="_blank" rel="noreferrer">
                  <MessageCircle size={16} aria-hidden="true" />
                  WhatsApp
                </a>
              </li>
            )}
            {tel && (
              <li>
                <a href={tel}>
                  <Phone size={16} aria-hidden="true" />
                  {contact.phone}
                </a>
              </li>
            )}
            {mail && (
              <li>
                <a href={mail}>
                  <Mail size={16} aria-hidden="true" />
                  {contact.email}
                </a>
              </li>
            )}
            {contact.address && (
              <li>
                <span>
                  <MapPin size={16} aria-hidden="true" />
                  {contact.address}
                </span>
              </li>
            )}
            {contact.serviceArea && (
              <li>
                <span>
                  <MapPin size={16} aria-hidden="true" />
                  {contact.serviceArea}
                </span>
              </li>
            )}
            {!wa && !tel && !mail && (
              <li>
                <span>
                  {quoteReady
                    ? "Escríbenos desde el formulario de contacto."
                    : "Canales de contacto en preparación."}
                </span>
              </li>
            )}
          </ul>
          <Link href="/contacto" className="footer-cta">
            Pedir cotización
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="footer-wordmark" aria-hidden="true">
        <span>CM</span>
        <span>MULTISERVICIOS</span>
      </div>

      <div className="container footer-bottom">
        <p>
          © {year} {site.name}. {site.slogan}.
        </p>
        <p className="footer-disclaimer">
          Imágenes de visualización creadas para esta web. Los proyectos
          reales se incorporan con autorización.
        </p>
      </div>
    </footer>
  );
}
