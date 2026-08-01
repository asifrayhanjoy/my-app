import { NextResponse } from "next/server";
import { getInvoiceById } from "../../../../lib/invoice-repository";
import { buildInvoicePdf } from "../../../../lib/pdf";
import { MongoConfigError } from "../../../../lib/mongodb";

export async function GET(_request: Request, context: RouteContext<"/api/invoices/[id]/pdf">) {
  try {
    const { id } = await context.params;
    const invoice = await getInvoiceById(id);

    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
    }

    return new Response(buildInvoicePdf(invoice), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${safeFileName(invoice.number)}.pdf"`,
      },
    });
  } catch (error) {
    if (error instanceof MongoConfigError) {
      return NextResponse.json(
        { error: "MongoDB is not configured. Add MONGODB_URI and MONGODB_DB." },
        { status: 503 },
      );
    }

    return NextResponse.json({ error: "Unable to generate invoice PDF." }, { status: 500 });
  }
}

function safeFileName(value: string): string {
  return value.trim().replace(/[^a-z0-9._-]+/gi, "-").replace(/^-+|-+$/g, "") || "invoice";
}
