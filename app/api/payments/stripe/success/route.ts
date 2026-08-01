import { NextResponse } from "next/server";
import { getInvoiceById, updateInvoice } from "../../../../lib/invoice-repository";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const invoiceId = url.searchParams.get("invoiceId");

  if (!invoiceId) {
    return NextResponse.redirect(new URL("/invoices", url.origin));
  }

  const invoice = await getInvoiceById(invoiceId).catch(() => null);

  if (!invoice) {
    return NextResponse.redirect(new URL("/invoices", url.origin));
  }

  await updateInvoice(invoiceId, {
    ...invoice,
    status: "paid",
  }).catch(() => undefined);

  return NextResponse.redirect(new URL("/dashboard", url.origin));
}
