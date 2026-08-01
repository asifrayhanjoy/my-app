import { NextResponse } from "next/server";
import { sendInvoiceEmail, EmailConfigError } from "../../../../lib/email";
import { getInvoiceById } from "../../../../lib/invoice-repository";
import { getCurrentUser } from "../../../../lib/auth";

export async function POST(request: Request, context: RouteContext<"/api/invoices/[id]/email">) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));
    const kind = body.kind === "reminder" ? "reminder" : "invoice";
    const invoice = await getInvoiceById(id, user.id);

    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
    }

    await sendInvoiceEmail(invoice, `${new URL(request.url).origin}/invoice/${invoice.id}`, kind);
    return NextResponse.json({ sent: true });
  } catch (error) {
    if (error instanceof EmailConfigError) {
      return NextResponse.json(
        { error: `Email is not configured. Missing: ${error.missing.join(", ")}.` },
        { status: 503 },
      );
    }

    return NextResponse.json({ error: "Unable to send payment link." }, { status: 500 });
  }
}
