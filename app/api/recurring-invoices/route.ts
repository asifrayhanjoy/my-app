import { NextResponse } from "next/server";
import {
  createRecurringInvoice,
  listRecurringInvoices,
} from "../../lib/recurring-invoice-repository";
import { normalizeRecurringInvoice } from "../../lib/recurring-invoice";
import { MongoConfigError } from "../../lib/mongodb";
import { getCurrentUser } from "../../lib/auth";
import { businessProfileToInvoiceSender } from "../../lib/user";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const recurringInvoices = await listRecurringInvoices(user.id);
    return NextResponse.json({ recurringInvoices });
  } catch (error) {
    return recurringErrorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const body = await request.json();
    const recurringInvoice = normalizeRecurringInvoice({
      ...body,
      invoice: {
        ...body.invoice,
        sender: businessProfileToInvoiceSender(user),
      },
    });

    if (!recurringInvoice) {
      return NextResponse.json({ error: "Invalid recurring invoice payload." }, { status: 400 });
    }

    const created = await createRecurringInvoice(recurringInvoice, user.id);
    return NextResponse.json({ recurringInvoice: created }, { status: 201 });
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
