import { NextResponse } from "next/server";
import { getInvoiceById, updateInvoice } from "../../../../lib/invoice-repository";

export async function POST(request: Request) {
  const event = await request.json().catch(() => null);

  if (!event || event.type !== "checkout.session.completed") {
    return NextResponse.json({ received: true });
  }

  const invoiceId = event.data?.object?.metadata?.invoiceId;

  if (typeof invoiceId !== "string") {
    return NextResponse.json({ received: true });
  }

  const invoice = await getInvoiceById(invoiceId).catch(() => null);

  if (invoice) {
    await updateInvoice(invoiceId, {
      ...invoice,
      status: "paid",
    }).catch(() => undefined);
  }

  return NextResponse.json({ received: true });
}
