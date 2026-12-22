import "server-only";

export function isQuoteDeliveryConfigured() {
  return Boolean(
    process.env.RESEND_API_KEY &&
      process.env.QUOTE_TO_EMAIL &&
      process.env.QUOTE_FROM_EMAIL,
  );
}
