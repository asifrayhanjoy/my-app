import { NextResponse } from "next/server";
import { assertEmailConfigured, sendInvoiceEmail } from "../../../lib/email";
import { createInvoice } from "../../../lib/invoice-repository";
import { createInvoiceFromRecurring } from "../../../lib/recurring-invoice";
import {
  advanceRecurringInvoice,
  listDueRecurringInvoices,
} from "../../../lib/recurring-invoice-repository";

export async function POST(request: Request) {
  return sendRecurringInvoices(request);
}

export async function GET(request: Request) {
  return sendRecurringInvoices(request);
}

async function sendRecurringInvoices(request: Request) {
  const secret = process.env.CRON_SECRET;

  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const dueRecurringInvoices = await listDueRecurringInvoices();
  const origin = new URL(request.url).origin;
  const results: Array<{ recurringInvoiceId: string; invoiceId?: string; status: string }> = [];

  for (const recurringInvoice of dueRecurringInvoices) {
    try {
      assertEmailConfigured();
      const invoice = await createInvoice(
        createInvoiceFromRecurring(recurringInvoice),
        recurringInvoice.ownerId,
      );
      await sendInvoiceEmail(invoice, `${origin}/invoice/${invoice.id}`);
      await advanceRecurringInvoice(recurringInvoice.id, recurringInvoice.ownerId);
      results.push({
        recurringInvoiceId: recurringInvoice.id,
        invoiceId: invoice.id,
        status: "sent",
      });
    } catch {
      results.push({
        recurringInvoiceId: recurringInvoice.id,
        status: "failed",
      });
    }
  }

  return NextResponse.json({ results });
}
