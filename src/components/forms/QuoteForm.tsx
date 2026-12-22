"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CircleAlert,
  CircleCheck,
  LoaderCircle,
  MessageCircle,
  Phone,
} from "lucide-react";
import { services } from "@/content/services";
import { contact, phoneHref, whatsappHref } from "@/content/site";

type Status = "idle" | "sending" | "success" | "error";
type FieldErrors = Record<string, string>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function QuoteForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitMessage, setSubmitMessage] = useState("");
  const [notConfigured, setNotConfigured] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const serviceRef = useRef<HTMLSelectElement>(null);
  const startedAt = useRef<number>(0);

  useEffect(() => {
    startedAt.current = Date.now();
    const requested = new URLSearchParams(window.location.search).get("servicio");
    if (
      requested &&
      services.some((item) => item.slug === requested) &&
      serviceRef.current
    ) {
      serviceRef.current.value = requested;
    }
  }, []);

  const directWhatsapp = whatsappHref(
    "Hola, me gustaría pedir una cotización para mi proyecto.",
  );
  const directPhone = phoneHref();

  const resetForm = () => {
    formRef.current?.reset();
    setFieldErrors({});
    setSubmitMessage("");
    setNotConfigured(false);
    setStatus("idle");
    startedAt.current = Date.now();
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const location = String(data.get("location") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const selectedService = String(data.get("service") ?? "");
    const consent = data.get("consent") === "on";

    const errors: FieldErrors = {};
    if (name.length < 2) errors.name = "Escribe tu nombre.";
    if (!phone && !email) errors.contact = "Indica un teléfono o un correo.";
    if (email && !EMAIL_PATTERN.test(email)) errors.email = "Escribe un correo válido.";
    if (!selectedService) errors.service = "Elige un servicio.";
    if (message.length < 10) errors.message = "Cuéntanos un poco más sobre el trabajo.";
    if (!consent) errors.consent = "Acepta la política de privacidad para continuar.";

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitMessage("Revisa los campos marcados.");
      setNotConfigured(false);
      setStatus("error");
      return;
    }

    setStatus("sending");
    setFieldErrors({});
    setSubmitMessage("");
    setNotConfigured(false);

    try {
      const response = await fetch("/api/cotizacion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          service: selectedService,
          location,
          message,
          consent,
          website: String(data.get("website") ?? ""),
          startedAt: startedAt.current || Date.now(),
        }),
      });
      const result = (await response.json().catch(() => null)) as
        | {
            ok?: boolean;
            message?: string;
            code?: string;
            fieldErrors?: FieldErrors;
          }
        | null;

      if (!response.ok || !result?.ok) {
        setFieldErrors(result?.fieldErrors ?? {});
        setSubmitMessage(
          result?.message ??
            "No pudimos enviar la solicitud. Inténtalo de nuevo en unos minutos.",
        );
        setNotConfigured(result?.code === "not_configured");
        setStatus("error");
        return;
      }
      setStatus("success");
    } catch {
      setSubmitMessage(
        "No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.",
      );
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="quote-success" role="status">
        <span className="quote-success-icon" aria-hidden="true">
          <CircleCheck size={28} />
        </span>
        <p className="eyebrow">Solicitud recibida</p>
        <h3>Gracias. Ya tenemos tu mensaje.</h3>
        <p>
          Te responderemos por el medio que nos has indicado. Si quieres
          añadir algo, puedes escribirnos de nuevo.
        </p>
        <button type="button" className="btn btn-outline" onClick={resetForm}>
          Enviar otra solicitud
        </button>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      className="quote-form"
      onSubmit={handleSubmit}
      noValidate
      id="formulario-cotizacion"
    >
      <div className="form-head">
        <p className="eyebrow">Cotización</p>
        <h2 id="quote-form-title">Cuéntanos qué necesitas.</h2>
        <p>Los campos con * son obligatorios.</p>
      </div>

      <div className="form-grid">
        <div className="field field--full">
          <label htmlFor="quote-name">Nombre *</label>
          <input
            id="quote-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={80}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? "quote-name-error" : undefined}
          />
          {fieldErrors.name && (
            <p id="quote-name-error" className="field-error">
              {fieldErrors.name}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="quote-phone">Teléfono</label>
          <input
            id="quote-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={30}
            placeholder="Opcional"
            aria-invalid={Boolean(fieldErrors.phone)}
            aria-describedby={
              fieldErrors.phone || fieldErrors.contact ? "quote-contact-error" : undefined
            }
          />
        </div>

        <div className="field">
          <label htmlFor="quote-email">Correo</label>
          <input
            id="quote-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={160}
            placeholder="Opcional"
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={
              fieldErrors.email
                ? "quote-email-error"
                : fieldErrors.contact
                  ? "quote-contact-error"
                  : undefined
            }
          />
          {fieldErrors.email && (
            <p id="quote-email-error" className="field-error">
              {fieldErrors.email}
            </p>
          )}
        </div>
        {fieldErrors.contact && (
          <p id="quote-contact-error" className="field-error field--full">
            {fieldErrors.contact}
          </p>
        )}
        <p className="field-hint field--full">
          Indica al menos un teléfono o un correo para que podamos responderte.
        </p>

        <div className="field">
          <label htmlFor="quote-service">Servicio *</label>
          <select
            id="quote-service"
            name="service"
            ref={serviceRef}
            defaultValue=""
            required
            aria-invalid={Boolean(fieldErrors.service)}
            aria-describedby={fieldErrors.service ? "quote-service-error" : undefined}
          >
            <option value="" disabled>
              Elige un servicio
            </option>
            {services.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name}
              </option>
            ))}
            <option value="otro">Otro / no lo sé</option>
          </select>
          {fieldErrors.service && (
            <p id="quote-service-error" className="field-error">
              {fieldErrors.service}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="quote-location">Zona o ciudad</label>
          <input
            id="quote-location"
            name="location"
            type="text"
            autoComplete="address-level2"
            maxLength={120}
            placeholder="Opcional"
          />
        </div>

        <div className="field field--full">
          <label htmlFor="quote-message">Cuéntanos brevemente qué necesitas *</label>
          <textarea
            id="quote-message"
            name="message"
            rows={5}
            required
            maxLength={2000}
            aria-invalid={Boolean(fieldErrors.message)}
            aria-describedby={fieldErrors.message ? "quote-message-error" : undefined}
          />
          {fieldErrors.message && (
            <p id="quote-message-error" className="field-error">
              {fieldErrors.message}
            </p>
          )}
        </div>

        <div className="form-honeypot" aria-hidden="true">
          <label htmlFor="quote-website">No rellenar</label>
          <input
            id="quote-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <div className="field field--full form-consent">
          <label className="checkbox-label" htmlFor="quote-consent">
            <input
              id="quote-consent"
              name="consent"
              type="checkbox"
              required
              aria-invalid={Boolean(fieldErrors.consent)}
              aria-describedby={fieldErrors.consent ? "quote-consent-error" : undefined}
            />
            <span>
              Acepto que CM Multiservicios use estos datos para responder a mi
              solicitud. Más información en la{" "}
              <Link href="/privacidad">política de privacidad</Link>.
            </span>
          </label>
          {fieldErrors.consent && (
            <p id="quote-consent-error" className="field-error">
              {fieldErrors.consent}
            </p>
          )}
        </div>
      </div>

      <div className="form-footer">
        <button className="btn btn-primary" type="submit" disabled={status === "sending"}>
          {status === "sending" ? (
            <>
              <LoaderCircle
                size={17}
                className="spin"
                aria-hidden="true"
              />
              Enviando…
            </>
          ) : (
            <>
              Enviar solicitud
              <ArrowUpRight size={17} aria-hidden="true" />
            </>
          )}
        </button>
        <p className="form-privacy-note">
          Usamos tus datos solo para responder a esta solicitud.
        </p>
      </div>

      <div aria-live="polite" className="form-status">
        {status === "error" && (
          <div className="form-error" role="alert">
            <CircleAlert size={18} aria-hidden="true" />
            <div>
              <p>{submitMessage}</p>
              {notConfigured && (directWhatsapp || directPhone) && (
                <p className="form-fallback">
                  También puedes escribirnos directamente:{" "}
                  {directWhatsapp && (
                    <a href={directWhatsapp} target="_blank" rel="noreferrer">
                      <MessageCircle size={15} aria-hidden="true" />
                      WhatsApp
                    </a>
                  )}
                  {directPhone && (
                    <a href={directPhone}>
                      <Phone size={15} aria-hidden="true" />
                      {contact.phone}
                    </a>
                  )}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </form>
  );
}
