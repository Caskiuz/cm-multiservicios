import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

type CtaBandProps = {
  title?: string;
  text?: string;
};

export function CtaBand({
  title = "¿TIENES UN PROYECTO EN MENTE?",
  text = "Cuéntanos qué necesitas y te orientamos sobre los siguientes pasos.",
}: CtaBandProps) {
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
          <Link href="/contacto" className="btn btn-ink">
            Pedir cotización
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
