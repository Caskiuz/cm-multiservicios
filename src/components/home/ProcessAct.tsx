import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { processSteps, reasons } from "@/content/site";

export function ProcessAct() {
  return (
    <section id="proceso" className="process-act" aria-labelledby="process-title">
      <div className="container">
        <div className="process-head">
          <Reveal>
            <p className="eyebrow">06 / Así trabajamos</p>
            <h2 id="process-title" className="section-title">
              Un proyecto claro,
              <br />{" "}
              paso a paso.
            </h2>
          </Reveal>
          <Reveal className="process-head-side" delay={80}>
            <p>
              Creemos que un buen trabajo empieza por saber qué se va a hacer,
              cuándo y con qué. Por eso cuidamos tanto la parte de hablar como
              la de ejecutar.
            </p>
          </Reveal>
        </div>

        <div className="reasons-grid">
          {reasons.map((reason, index) => (
            <Reveal
              as="article"
              key={reason.number}
              className="reason"
              delay={index * 60}
            >
              <span className="reason-number">{reason.number}</span>
              <div>
                <h3>{reason.title}</h3>
                <p>{reason.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      <div className="process-band">
        <div className="container process-band-inner">
          <div className="process-band-head">
            <Reveal>
              <p className="eyebrow eyebrow-light">El proceso</p>
              <h3 className="process-band-title">
                De la primera charla
                <br />
                a la última revisión.
              </h3>
            </Reveal>
            <Reveal className="process-band-side" delay={80}>
              <p>
                No damos nada por terminado hasta que lo revisamos contigo.
                Así de simple.
              </p>
            </Reveal>
          </div>

          <ol className="process-steps">
            {processSteps.map((step, index) => (
              <Reveal
                as="li"
                key={step.number}
                className="process-step"
                delay={index * 70}
              >
                <span className="process-step-number">{step.number}</span>
                <h4>{step.title}</h4>
                <p>{step.text}</p>
              </Reveal>
            ))}
          </ol>

          <Reveal className="process-promise">
            <div className="process-promise-number" aria-hidden="true">
              00
            </div>
            <div className="process-promise-copy">
              <p className="eyebrow eyebrow-light">Sobre la cotización</p>
              <p className="process-promise-title">
                Cero sorpresas. Cuentas claras desde el primer día.
              </p>
              <p className="process-promise-text">
                Te explicamos qué incluye el trabajo y por qué. Si algo cambia
                por el camino, lo hablamos antes de hacerlo.
              </p>
            </div>
            <Link href="/contacto" className="btn btn-light">
              Pedir cotización
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
