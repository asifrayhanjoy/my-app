import { calculateInvoiceTotals, type Invoice } from "./invoice";

export class PaymentConfigError extends Error {
  constructor() {
    super("Missing Stripe environment variables.");
  }
}

export async function createStripeCheckoutUrl(invoice: Invoice, origin: string): Promise<string> {
  const secretKey = process.env.STRIPE_SECRET_KEY;

  if (!secretKey) {
    throw new PaymentConfigError();
  }

  const total = Math.round(calculateInvoiceTotals(invoice).total * 100);
  const body = new URLSearchParams({
    mode: "payment",
    success_url: `${origin}/api/payments/stripe/success?invoiceId=${invoice.id}`,
    cancel_url: `${origin}/invoice/${invoice.id}`,
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": String(total),
    "line_items[0][price_data][product_data][name]": `Invoice ${invoice.number}`,
    "metadata[invoiceId]": invoice.id,
  });

  const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });

  if (!response.ok) {
    throw new Error("Unable to create Stripe checkout session.");
  }

  const session = (await response.json()) as { url?: string };

  if (!session.url) {
    throw new Error("Stripe did not return a checkout URL.");
  }

  return session.url;
}
