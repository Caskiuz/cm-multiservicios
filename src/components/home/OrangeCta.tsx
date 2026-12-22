import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { whatsappHref } from "@/content/site";

function HangingRoller() {
  return (
    <div className="hanging-tool" aria-hidden="true">
      <div className="hanging-chain">
        {Array.from({ length: 11 }, (_, index) => (
          <span key={index} className="chain-link" />
        ))}
      </div>
      <div className="hanging-roller">
        <Image
          src="/media/tool-hanging.webp"
          alt=""
          fill
          sizes="(max-width: 850px) 48vw, 30vw"
          quality={92}
          style={{ objectFit: "contain" }}
        />
      </div>
    </div>
  );
}

export function OrangeCta() {
  const directWhatsapp = whatsappHref(
    "Hola, me gustaría pedir una cotización para mi proyecto.",
  );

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
                Escribir por WhatsApp
              </a>
            )}
          </div>
          <div className="orange-cta-meta">
            <span>Hogares</span>
            <span>Negocios</span>
            <span>Un solo equipo</span>
          </div>
        </div>

        <HangingRoller />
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
