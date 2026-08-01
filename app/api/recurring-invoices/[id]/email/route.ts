import { NextResponse } from "next/server";
import { assertEmailConfigured, sendInvoiceEmail, EmailConfigError } from "../../../../lib/email";
import { createInvoice } from "../../../../lib/invoice-repository";
import { createInvoiceFromRecurring } from "../../../../lib/recurring-invoice";
import { getRecurringInvoiceById } from "../../../../lib/recurring-invoice-repository";
import { getCurrentUser } from "../../../../lib/auth";

export async function POST(
  request: Request,
  context: RouteContext<"/api/recurring-invoices/[id]/email">,
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));
    const kind = body.kind === "reminder" ? "reminder" : "invoice";
    const recurringInvoice = await getRecurringInvoiceById(id, user.id);

    if (!recurringInvoice) {
      return NextResponse.json({ error: "Recurring invoice not found." }, { status: 404 });
    }

    const origin = new URL(request.url).origin;

    if (kind === "invoice") {
      assertEmailConfigured();
      const invoice = await createInvoice(createInvoiceFromRecurring(recurringInvoice), user.id);
      await sendInvoiceEmail(invoice, `${origin}/invoice/${invoice.id}`, kind);
      return NextResponse.json({ sent: true, invoice });
    }

    await sendInvoiceEmail(recurringInvoice.invoice, `${origin}/recurring-invoices`, kind);
    return NextResponse.json({ sent: true });
  } catch (error) {
    if (error instanceof EmailConfigError) {
      return NextResponse.json(
        { error: `Email is not configured. Missing: ${error.missing.join(", ")}.` },
        { status: 503 },
      );
    }

    return NextResponse.json({ error: "Unable to send recurring invoice email." }, { status: 500 });
  }
}
