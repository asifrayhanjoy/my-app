import { NextResponse } from "next/server";
import {
  deleteRecurringInvoice,
  getRecurringInvoiceById,
  updateRecurringInvoice,
} from "../../../lib/recurring-invoice-repository";
import { normalizeRecurringInvoice } from "../../../lib/recurring-invoice";
import { MongoConfigError } from "../../../lib/mongodb";
import { getCurrentUser } from "../../../lib/auth";
import { businessProfileToInvoiceSender } from "../../../lib/user";

export async function GET(
  _request: Request,
  context: RouteContext<"/api/recurring-invoices/[id]">,
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const { id } = await context.params;
    const recurringInvoice = await getRecurringInvoiceById(id, user.id);

    if (!recurringInvoice) {
      return NextResponse.json({ error: "Recurring invoice not found." }, { status: 404 });
    }

    return NextResponse.json({ recurringInvoice });
  } catch (error) {
    return recurringErrorResponse(error);
  }
}

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/recurring-invoices/[id]">,
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await request.json();
    const recurringInvoice = normalizeRecurringInvoice({
      ...body,
      id,
      invoice: {
        ...body.invoice,
        sender: businessProfileToInvoiceSender(user),
      },
    });

    if (!recurringInvoice) {
      return NextResponse.json({ error: "Invalid recurring invoice payload." }, { status: 400 });
    }

    const updated = await updateRecurringInvoice(id, recurringInvoice, user.id);
    return NextResponse.json({ recurringInvoice: updated });
  } catch (error) {
    return recurringErrorResponse(error);
  }
}

export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/recurring-invoices/[id]">,
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const { id } = await context.params;
    await deleteRecurringInvoice(id, user.id);
    return new Response(null, { status: 204 });
  } catch (error) {
    return recurringErrorResponse(error);
  }
}

function recurringErrorResponse(error: unknown) {
  if (error instanceof MongoConfigError) {
    return NextResponse.json(
      { error: "MongoDB is not configured. Add MONGODB_URI." },
      { status: 503 },
    );
  }

  return NextResponse.json(
    { error: "Unable to process recurring invoice request." },
    { status: 500 },
  );
}
