import { createHash } from "node:crypto";
import { Resend } from "resend";
import { z } from "zod";
import { services } from "@/content/services";
import { isQuoteDeliveryConfigured } from "@/lib/quote-delivery";

export const runtime = "nodejs";

const serviceIds = [...services.map((service) => service.slug), "otro"] as const;

const quoteSchema = z.object({
  name: z.string().trim().min(2, "Escribe tu nombre.").max(80, "El nombre es demasiado largo."),
  phone: z.string().trim().max(30, "El teléfono es demasiado largo.").default(""),
  email: z.string().trim().max(160, "El correo es demasiado largo.").default(""),
  service: z.enum(serviceIds, "Elige un servicio."),
  location: z.string().trim().max(120, "La zona es demasiado larga.").default(""),
  message: z
    .string()
    .trim()
    .min(10, "Cuéntanos un poco más sobre el trabajo.")
    .max(2000, "El mensaje es demasiado largo."),
  consent: z.boolean(),
  website: z.string().max(200).default(""),
  startedAt: z.number().int().positive(),
});

const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 4;
const attempts = new Map<string, number[]>();

function isRateLimited(key: string) {
  const now = Date.now();
  const recent = (attempts.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= LIMIT) {
    attempts.set(key, recent);
    return true;
  }
  recent.push(now);
  attempts.set(key, recent);
  if (attempts.size > 1000) {
    for (const [entryKey, times] of attempts) {
      if (!times.some((time) => now - time < WINDOW_MS)) attempts.delete(entryKey);
    }
  }
  return false;
}

function reply(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function requestKey(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip =
    forwarded || request.headers.get("x-real-ip")?.trim() || "unknown-client";
  return createHash("sha256").update(ip).digest("hex").slice(0, 24);
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return reply({ ok: false, message: "Solicitud no válida." }, 400);
  }

  if (raw && typeof raw === "object" && "website" in raw) {
    const honeypot = (raw as { website?: unknown }).website;
    if (typeof honeypot === "string" && honeypot.trim() !== "") {
      return reply({ ok: true });
    }
  }

  if (isRateLimited(requestKey(request))) {
    return reply(
      {
        ok: false,
        message: "Has enviado varias solicitudes seguidas. Inténtalo de nuevo en unos minutos.",
      },
      429,
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.QUOTE_TO_EMAIL;
  const from = process.env.QUOTE_FROM_EMAIL;
  if (!isQuoteDeliveryConfigured() || !apiKey || !to || !from) {
    return reply(
      {
        ok: false,
        code: "not_configured",
        message:
          "El formulario todavía no está recibiendo solicitudes. Estamos terminando de configurarlo.",
      },
      503,
    );
  }

  const parsed = quoteSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path.join(".") || "form";
      if (!fieldErrors[field]) fieldErrors[field] = issue.message;
    }
    return reply(
      {
        ok: false,
        message: "Revisa los campos marcados.",
        fieldErrors,
      },
      400,
    );
  }

  const data = parsed.data;
  if (!data.phone && !data.email) {
    return reply(
      {
        ok: false,
        message: "Indica un teléfono o un correo para poder responderte.",
        fieldErrors: { contact: "Indica un teléfono o un correo." },
      },
      400,
    );
  }
  if (data.email && !EMAIL_PATTERN.test(data.email)) {
    return reply(
      {
        ok: false,
        message: "Revisa los campos marcados.",
        fieldErrors: { email: "Escribe un correo válido." },
      },
      400,
    );
  }
  if (!data.consent) {
    return reply(
      {
        ok: false,
        message: "Debes aceptar la política de privacidad.",
        fieldErrors: { consent: "Acepta la política de privacidad para continuar." },
      },
      400,
    );
  }
  if (Date.now() - data.startedAt < 1500) {
    return reply(
      {
        ok: false,
        message: "Espera un segundo y vuelve a intentarlo.",
      },
      400,
    );
  }

  const service = services.find((item) => item.slug === data.service);
  const serviceLabel = service?.name ?? "Otro / no lo sé";
  const body = [
    "Nueva solicitud de cotización desde la web",
    "",
    `Nombre: ${data.name}`,
    `Teléfono: ${data.phone || "No indicado"}`,
    `Correo: ${data.email || "No indicado"}`,
    `Servicio: ${serviceLabel}`,
    `Zona: ${data.location || "No indicada"}`,
    "",
    "Mensaje:",
    data.message,
  ].join("\n");

  try {
    const resend = new Resend(apiKey);
    const result = await resend.emails.send({
      from,
      to,
      subject: `Nueva solicitud de cotización: ${serviceLabel}`,
      text: body,
      replyTo: data.email || undefined,
    });
    if (result.error) {
      return reply(
        {
          ok: false,
          message: "No pudimos enviar la solicitud. Inténtalo de nuevo en unos minutos.",
        },
        502,
      );
    }
  } catch {
    return reply(
      {
        ok: false,
        message: "No pudimos enviar la solicitud. Inténtalo de nuevo en unos minutos.",
      },
      502,
    );
  }

  return reply({ ok: true });
}
