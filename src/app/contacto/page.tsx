import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDown,
  Clock,
  Info,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { QuoteForm } from "@/components/forms/QuoteForm";
import { JsonLd } from "@/components/site/JsonLd";
import { PageHero } from "@/components/site/PageHero";
import {
  contact,
  emailHref,
  hasConfiguredContact,
  phoneHref,
  whatsappHref,
} from "@/content/site";
import { isQuoteDeliveryConfigured } from "@/lib/quote-delivery";
import {
  breadcrumbJsonLd,
  organizationJsonLd,
  pageMetadata,
} from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contacto",
  description:
    "Pide una cotización para pintura, reparaciones, instalaciones o construcción. Cuéntanos qué necesitas y te orientamos.",
  path: "/contacto",
});

export default function ContactPage() {
  const quoteReady = isQuoteDeliveryConfigured();
  const wa = whatsappHref("Hola, me gustaría pedir una cotización para mi proyecto.");
  const tel = phoneHref();
  const mail = emailHref();
  const channelNames = [
    wa ? "WhatsApp" : null,
    tel ? "teléfono" : null,
    mail ? "correo" : null,
  ].filter((name): name is string => Boolean(name));
  const channelList =
    channelNames.length > 1
      ? `${channelNames.slice(0, -1).join(", ")} o ${channelNames[channelNames.length - 1]}`
      : channelNames[0];
  const lead = !quoteReady
    ? hasConfiguredContact && channelList
      ? `El formulario está en modo demostración, pero puedes contactarnos por ${channelList}.`
      : "Esta es una versión de demostración del sitio. El formulario y los canales de contacto están en preparación."
    : hasConfiguredContact && channelList
      ? `Rellena el formulario con lo que necesitas. Si lo prefieres, también puedes escribirnos directamente por ${channelList}.`
      : "Rellena el formulario con lo que necesitas y te responderemos por el medio que nos indiques.";

  return (
    <>
      <PageHero
        eyebrow="Contacto"
        title={
          <>
            Cuéntanos qué
            <br />{" "}
            tienes en mente.
          </>
        }
        lead={lead}
        marker="/ CONTACTO"
      >
        <div className="page-hero-actions">
          <Link href="#formulario-cotizacion" className="btn btn-primary">
            Ir al formulario
            <ArrowDown size={17} aria-hidden="true" />
          </Link>
          {tel && (
            <a href={tel} className="btn btn-outline">
              <Phone size={17} aria-hidden="true" />
              Llamar al {contact.phone}
            </a>
          )}
        </div>
      </PageHero>

      <section className="contact-main" aria-labelledby="contact-main-title">
        <div className="container contact-grid">
          <aside className="contact-side">
            <p className="eyebrow">
              {hasConfiguredContact ? "Canales directos" : "Escríbenos"}
            </p>
            <h2 id="contact-main-title" className="contact-side-title">
              Elige cómo prefieres hablar.
            </h2>
            <p className="contact-side-lead">
              Cuéntanos el tipo de trabajo, la zona y lo que tienes en mente.
              Con eso podemos orientarte desde el primer mensaje.
            </p>
            {!quoteReady && (
              <p className="contact-demo-note">
                <Info size={16} aria-hidden="true" />
                <span>
                  El formulario todavía no envía solicitudes. Estamos
                  configurando el correo de recepción.
                  {tel && (
                    <>
                      {" "}
                      También puedes llamarnos al{" "}
                      <a href={tel}>{contact.phone}</a>.
                    </>
                  )}
                </span>
              </p>
            )}

            <ul className="contact-channels">
              <li>
                <a href="#formulario-cotizacion">
                  <span className="contact-channel-icon">
                    <MessageCircle size={19} aria-hidden="true" />
                  </span>
                  <span>
                    <strong>Formulario</strong>
                    <small>Cuéntanos qué necesitas</small>
                  </span>
                </a>
              </li>
              {wa && (
                <li>
                  <a href={wa} target="_blank" rel="noreferrer">
                    <span className="contact-channel-icon">
                      <MessageCircle size={19} aria-hidden="true" />
                    </span>
                    <span>
                      <strong>WhatsApp</strong>
                      <small>Abrir una conversación</small>
                    </span>
                  </a>
                </li>
              )}
              {tel && (
                <li>
                  <a href={tel}>
                    <span className="contact-channel-icon">
                      <Phone size={19} aria-hidden="true" />
                    </span>
                    <span>
                      <strong>Teléfono</strong>
                      <small>{contact.phone}</small>
                    </span>
                  </a>
                </li>
              )}
              {mail && (
                <li>
                  <a href={mail}>
                    <span className="contact-channel-icon">
                      <Mail size={19} aria-hidden="true" />
                    </span>
                    <span>
                      <strong>Correo</strong>
                      <small>{contact.email}</small>
                    </span>
                  </a>
                </li>
              )}
              {contact.address && (
                <li>
                  <span className="contact-channel-static">
                    <span className="contact-channel-icon">
                      <MapPin size={19} aria-hidden="true" />
                    </span>
                    <span>
                      <strong>Dirección</strong>
                      <small>{contact.address}</small>
                    </span>
                  </span>
                </li>
              )}
            </ul>

            {(contact.serviceArea || contact.hours) && (
              <div className="contact-meta">
                {contact.serviceArea && (
                  <p>
                    <MapPin size={16} aria-hidden="true" />
                    <span>{contact.serviceArea}</span>
                  </p>
                )}
                {contact.hours && (
                  <p>
                    <Clock size={16} aria-hidden="true" />
                    <span>{contact.hours}</span>
                  </p>
                )}
              </div>
            )}

            <p className="contact-privacy">
              Tus datos se usan solo para responder a esta solicitud. Lee
              nuestra <Link href="/privacidad">política de privacidad</Link>.
            </p>
            <noscript>
              <p className="contact-noscript">
                El formulario necesita JavaScript. Puedes escribirnos a través
                de los canales de contacto indicados en esta página.
              </p>
            </noscript>
          </aside>

          <div className="contact-form-wrap">
            <QuoteForm />
          </div>
        </div>
      </section>

      <JsonLd
        data={[
          organizationJsonLd(),
          breadcrumbJsonLd([
            { name: "Inicio", path: "/" },
            { name: "Contacto", path: "/contacto" },
          ]),
        ]}
      />
    </>
  );
}
