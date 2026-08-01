import { NextResponse } from "next/server";
import { getInvoiceById } from "../../../../../lib/invoice-repository";
import { createStripeCheckoutUrl, PaymentConfigError } from "../../../../../lib/payments";

export async function POST(request: Request, context: RouteContext<"/api/invoices/[id]/pay/stripe">) {
  try {
    const { id } = await context.params;
    const invoice = await getInvoiceById(id);

    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
    }

    const origin = new URL(request.url).origin;
    const url = await createStripeCheckoutUrl(invoice, origin);
    return NextResponse.json({ url });
  } catch (error) {
    if (error instanceof PaymentConfigError) {
      return NextResponse.json(
        { error: "Stripe is not configured. Add STRIPE_SECRET_KEY." },
        { status: 503 },
      );
    }

    return NextResponse.json({ error: "Unable to create Stripe checkout." }, { status: 500 });
  }
}
