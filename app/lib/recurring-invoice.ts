import { normalizeInvoice, type Invoice } from "./invoice";

export type RecurringInterval = "weekly" | "monthly" | "yearly";

export type RecurringInvoice = {
  id: string;
  ownerId?: string;
  name: string;
  interval: RecurringInterval;
  nextSendAt: string;
  active: boolean;
  invoice: Invoice;
};

export function normalizeRecurringInvoice(value: unknown): RecurringInvoice | null {
  if (!isRecord(value)) {
    return null;
  }

  const interval = value.interval;
  const invoice = normalizeInvoice(value.invoice);

  if (!invoice) {
    return null;
  }

  return {
    id: readString(value.id, "new"),
    ownerId: readOptionalString(value.ownerId),
    name: readString(value.name, "Recurring invoice"),
    interval:
      interval === "weekly" || interval === "monthly" || interval === "yearly"
        ? interval
        : "monthly",
    nextSendAt: readString(value.nextSendAt, new Date().toISOString().slice(0, 10)),
    active: typeof value.active === "boolean" ? value.active : true,
    invoice,
  };
}

export function getNextSendDate(date: string, interval: RecurringInterval): string {
  const next = new Date(`${date}T00:00:00.000Z`);

  if (interval === "weekly") {
    next.setUTCDate(next.getUTCDate() + 7);
  } else if (interval === "yearly") {
    next.setUTCFullYear(next.getUTCFullYear() + 1);
  } else {
    next.setUTCMonth(next.getUTCMonth() + 1);
  }

  return next.toISOString().slice(0, 10);
}

export function createInvoiceFromRecurring(
  recurringInvoice: RecurringInvoice,
  issueDate = new Date().toISOString().slice(0, 10),
): Invoice {
  const sequence = `${issueDate.replace(/-/g, "")}-${Date.now().toString().slice(-5)}`;
  const baseNumber = recurringInvoice.invoice.number || "REC";

  return {
    ...recurringInvoice.invoice,
    id: "new",
    recurringInvoiceId: recurringInvoice.id,
    number: `${baseNumber}-${sequence}`,
    issueDate,
    status: "sent",
  };
}

function readString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function readOptionalString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
