import { NextResponse } from "next/server";
import {
  deleteInvoice,
  getInvoiceById,
  updateInvoice,
} from "../../../lib/invoice-repository";
import { normalizeInvoice } from "../../../lib/invoice";
import { MongoConfigError } from "../../../lib/mongodb";
import { getCurrentUser } from "../../../lib/auth";
import { businessProfileToInvoiceSender } from "../../../lib/user";

export async function GET(_request: Request, context: RouteContext<"/api/invoices/[id]">) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const { id } = await context.params;
    const invoice = await getInvoiceById(id, user.id);

    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
    }

    return NextResponse.json({ invoice });
  } catch (error) {
    return invoiceErrorResponse(error);
  }
}

export async function PATCH(request: Request, context: RouteContext<"/api/invoices/[id]">) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const { id } = await context.params;
    const existing = await getInvoiceById(id, user.id);

    if (!existing) {
      return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
    }

    const body = await request.json();
    const invoice = normalizeInvoice({
      ...existing,
      ...body,
      id,
      sender: body.sender ?? existing.sender ?? businessProfileToInvoiceSender(user),
      client: body.client ?? existing.client,
      items: body.items ?? existing.items,
    });

    if (!invoice) {
      return NextResponse.json({ error: "Invalid invoice payload." }, { status: 400 });
    }

    const updated = await updateInvoice(id, invoice, user.id);
    return NextResponse.json({ invoice: updated });
  } catch (error) {
    return invoiceErrorResponse(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext<"/api/invoices/[id]">) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const { id } = await context.params;
    await deleteInvoice(id, user.id);
    return new Response(null, { status: 204 });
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
