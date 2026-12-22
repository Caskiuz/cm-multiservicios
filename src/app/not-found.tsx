import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";

export default function NotFound() {
  return (
    <>
      <PageHero
        eyebrow="Error 404"
        title={
          <>
            Esta página
            <br />{" "}
            está en obras.
          </>
        }
        lead="Puede que el enlace haya cambiado o que la página ya no exista. Te ayudamos a volver al sitio."
        marker="/ 404"
      >
        <div className="not-found-actions">
          <Link href="/" className="btn btn-primary">
            Volver al inicio
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <Link href="/servicios" className="btn btn-outline">
            Ver servicios
          </Link>
        </div>
      </PageHero>
      <div className="not-found-mark" aria-hidden="true">
        404
      </div>
    </>
  );
}
