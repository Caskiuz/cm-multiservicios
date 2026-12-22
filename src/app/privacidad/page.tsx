import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/site/JsonLd";
import { PageHero } from "@/components/site/PageHero";
import { contact } from "@/content/site";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Privacidad",
  description:
    "Información sobre el tratamiento de los datos personales que se envían a través de la web de CM Multiservicios.",
  path: "/privacidad",
});

export default function PrivacyPage() {
  const contactReference = contact.email ? (
    <>
      escribiendo a{" "}
      <a href={`mailto:${contact.email}`}>{contact.email}</a>
    </>
  ) : (
    <>a través del formulario de contacto de esta web</>
  );

  return (
    <>
      <PageHero
        eyebrow="Información legal"
        title="Privacidad."
        lead="Cómo tratamos los datos que nos envías a través de esta web y cómo puedes ejercer tus derechos."
        marker="/ PRIVACIDAD"
      />

      <section className="legal" aria-label="Política de privacidad">
        <div className="container legal-inner">
          <p className="legal-updated">Última actualización: diciembre de 2026.</p>

          <div className="legal-block">
            <h2>Responsable</h2>
            <p>
              El responsable del tratamiento es CM Multiservicios. Para
              cualquier consulta relacionada con esta política puedes
              contactarnos {contactReference}.
            </p>
          </div>

          <div className="legal-block">
            <h2>Datos que tratamos</h2>
            <p>
              Tratamos los datos que nos facilitas voluntariamente en el
              formulario de contacto: nombre, teléfono y/o correo electrónico,
              servicio de interés, zona o ciudad y el contenido de tu mensaje.
            </p>
            <p>
              No solicitamos datos especialmente sensibles ni información
              innecesaria para responder a tu solicitud.
            </p>
          </div>

          <div className="legal-block">
            <h2>Para qué los usamos</h2>
            <p>
              Utilizamos tus datos para responder a tu solicitud, preparar una
              cotización si así nos lo pides y mantener la comunicación
              necesaria para valorar o realizar el trabajo.
            </p>
            <p>
              La base para tratar tus datos es el consentimiento que prestas al
              marcar la casilla del formulario y enviarlo.
            </p>
          </div>

          <div className="legal-block">
            <h2>Conservación</h2>
            <p>
              Conservaremos la información durante el tiempo necesario para
              atender tu solicitud y, en su caso, durante los plazos que
              resulten aplicables por obligaciones legales.
            </p>
          </div>

          <div className="legal-block">
            <h2>Destinatarios y proveedores</h2>
            <p>
              Para prestar el servicio utilizamos proveedores tecnológicos:
              Resend para el envío de correo electrónico y Vercel para el
              alojamiento de la web. Estos proveedores pueden tratar los datos
              solo conforme a nuestras instrucciones y para las finalidades
              descritas.
            </p>
            <p>
              No cedemos tus datos a terceros con fines comerciales. Tampoco
              elaboramos perfiles ni tomamos decisiones automatizadas con ellos.
            </p>
          </div>

          <div className="legal-block">
            <h2>Cookies y medición</h2>
            <p>
              Esta web no utiliza cookies publicitarias ni herramientas de
              analítica propias o de terceros. No necesitas aceptar cookies
              para navegar.
            </p>
          </div>

          <div className="legal-block">
            <h2>Tus derechos</h2>
            <p>
              Puedes solicitar el acceso, la rectificación o la supresión de tus
              datos, así como oponerte a su tratamiento, limitarlo o pedir su
              portabilidad. Para ejercerlos, {contactReference}, indicando en
              el mensaje que se trata de una solicitud de privacidad.
            </p>
            <p>
              También puedes presentar una reclamación ante la autoridad de
              protección de datos que resulte competente.
            </p>
          </div>

          <div className="legal-block">
            <h2>Seguridad</h2>
            <p>
              Aplicamos medidas técnicas y organizativas razonables para
              proteger la información frente a accesos no autorizados, pérdida
              o alteración. Ningún sistema es completamente infalible, por lo
              que te recomendamos no incluir datos sensibles en tus mensajes.
            </p>
          </div>

          <div className="legal-block">
            <h2>Cambios en esta política</h2>
            <p>
              Podemos actualizar esta información para reflejar cambios en la
              web o en la forma de tratar los datos. Publicaremos la versión
              vigente en esta misma página.
            </p>
          </div>

          <div className="legal-back">
            <Link href="/contacto" className="text-link">
              Volver a contacto
            </Link>
          </div>
        </div>
      </section>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Inicio", path: "/" },
          { name: "Privacidad", path: "/privacidad" },
        ])}
      />
    </>
  );
}
