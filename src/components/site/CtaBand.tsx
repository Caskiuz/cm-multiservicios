import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { whatsappDisplay, whatsappHref } from "@/content/site";

type CtaBandProps = {
  title?: string;
  text?: string;
};

export function CtaBand({
  title = "¿TIENES UN PROYECTO EN MENTE?",
  text = "Cuéntanos qué necesitas y te orientamos sobre los siguientes pasos.",
}: CtaBandProps) {
  const wa = whatsappHref(
    "Hola, me gustaría pedir una cotización para mi proyecto.",
  );
  const display = whatsappDisplay();

  return (
    <section className="cta-band" aria-labelledby="cta-band-title">
      <div className="container cta-band-inner">
        <div>
          <p className="eyebrow eyebrow-on-color">Empecemos</p>
          <h2 id="cta-band-title" className="cta-band-title">
            {title}
          </h2>
        </div>
        <div className="cta-band-side">
          <p>{text}</p>
          <div className="cta-band-actions">
            <Link href="/contacto" className="btn btn-ink">
              Pedir cotización
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
            {wa && (
              <a
                href={wa}
                target="_blank"
                rel="noreferrer"
                className="btn btn-ghost-ink"
              >
                <MessageCircle size={17} aria-hidden="true" />
                WhatsApp{display ? ` ${display}` : ""}
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
