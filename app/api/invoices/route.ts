import { NextResponse } from "next/server";
import { createInvoice, listInvoices } from "../../lib/invoice-repository";
import { normalizeInvoice } from "../../lib/invoice";
import { MongoConfigError } from "../../lib/mongodb";
import { getCurrentUser } from "../../lib/auth";
import { businessProfileToInvoiceSender } from "../../lib/user";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const invoices = await listInvoices(user.id);
    return NextResponse.json({ invoices });
  } catch (error) {
    return invoiceErrorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const invoice = normalizeInvoice({
      ...(await request.json()),
      sender: businessProfileToInvoiceSender(user),
    });

    if (!invoice) {
      return NextResponse.json({ error: "Invalid invoice payload." }, { status: 400 });
    }

    const created = await createInvoice(invoice, user.id);
    return NextResponse.json({ invoice: created }, { status: 201 });
  } catch (error) {
    return invoiceErrorResponse(error);
  }
}

function invoiceErrorResponse(error: unknown) {
  if (error instanceof MongoConfigError) {
    return NextResponse.json(
      { error: "MongoDB is not configured. Add MONGODB_URI and MONGODB_DB." },
      { status: 503 },
    );
  }

  return NextResponse.json({ error: "Unable to process invoice request." }, { status: 500 });
}
