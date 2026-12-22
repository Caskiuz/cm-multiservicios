import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { HangingHook } from "@/components/home/HangingHook";
import { whatsappDisplay, whatsappHref } from "@/content/site";

export function OrangeCta() {
  const directWhatsapp = whatsappHref(
    "Hola, me gustaría pedir una cotización para mi proyecto.",
  );
  const display = whatsappDisplay();

  return (
    <section className="orange-cta" aria-labelledby="orange-cta-title">
      <div className="container orange-cta-inner">
        <div className="orange-cta-copy">
          <p className="eyebrow eyebrow-on-color">08 / Empecemos</p>
          <h2 id="orange-cta-title" className="orange-cta-title">
            ¿Tienes un proyecto en mente?
          </h2>
          <p className="orange-cta-lead">
            Cuéntanos qué necesitas. Te responderemos con los siguientes pasos
            y una cotización clara.
          </p>
          <div className="orange-cta-actions">
            <Link href="/contacto" className="btn btn-ink">
              Solicitar cotización
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
            {directWhatsapp && (
              <a
                href={directWhatsapp}
                target="_blank"
                rel="noreferrer"
                className="btn btn-ghost-ink"
              >
                <MessageCircle size={17} aria-hidden="true" />
                WhatsApp{display ? ` ${display}` : ""}
              </a>
            )}
          </div>
          <div className="orange-cta-meta">
            <span>Hogares</span>
            <span>Negocios</span>
            <span>Un solo equipo</span>
          </div>
        </div>

        <HangingHook />
      </div>

      <div className="orange-marquee" aria-hidden="true">
        <div className="orange-marquee-track">
          {[0, 1].map((copy) => (
            <div className="orange-marquee-set" key={copy}>
              {["Soluciones en un solo lugar", "CM Multiservicios", "Hecho con oficio"].map(
                (text) => (
                  <span key={`${copy}-${text}`}>
                    {text}
                    <span className="orange-marquee-mark">✦</span>
                  </span>
                ),
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
