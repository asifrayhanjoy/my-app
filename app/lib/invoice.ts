export type InvoiceStatus = "draft" | "sent" | "paid";

export type InvoiceParty = {
  name: string;
  logoUrl?: string;
  email: string;
  address: string;
  phone: string;
};

export type InvoiceLineItem = {
  id: string;
  description: string;
  quantity: number;
  rate: number;
};

export type Invoice = {
  id: string;
  clientId?: string;
  recurringInvoiceId?: string;
  number: string;
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
  sender: InvoiceParty;
  client: InvoiceParty;
  items: InvoiceLineItem[];
  taxRate: number;
  notes: string;
  terms: string;
  paymentUrl: string;
};

export type InvoiceTotals = {
  subtotal: number;
  tax: number;
  total: number;
};

export const defaultInvoice: Invoice = {
  id: "invoice-demo-1007",
  number: "INV-1007",
  issueDate: "2026-07-31",
  dueDate: "2026-08-14",
  status: "draft",
  sender: {
    name: "Northstar Studio",
    email: "billing@northstar.example",
    address: "28 Market Street\nAustin, TX 78701",
    phone: "(512) 555-0148",
  },
  client: {
    name: "Brightline Coffee Co.",
    email: "accounts@brightline.example",
    address: "405 Pearl Avenue\nDenver, CO 80203",
    phone: "(303) 555-0199",
  },
  items: [
    {
      id: "line-1",
      description: "Brand system strategy sprint",
      quantity: 1,
      rate: 2200,
    },
    {
      id: "line-2",
      description: "Invoice portal implementation",
      quantity: 1,
      rate: 950,
    },
    {
      id: "line-3",
      description: "Launch support",
      quantity: 6,
      rate: 85,
    },
  ],
  taxRate: 8.25,
  notes: "Thanks for choosing Northstar Studio.",
  terms: "Payment due within 14 days. Late payments may incur a 1.5% monthly fee.",
  paymentUrl: "",
};

export function createLineItem(): InvoiceLineItem {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `line-${Date.now()}`;

  return {
    id,
    description: "New service",
    quantity: 1,
    rate: 0,
  };
}

export function calculateInvoiceTotals(invoice: Invoice): InvoiceTotals {
  const subtotal = invoice.items.reduce((sum, item) => {
    const quantity = Number.isFinite(item.quantity) ? item.quantity : 0;
    const rate = Number.isFinite(item.rate) ? item.rate : 0;
    return sum + quantity * rate;
  }, 0);
  const tax = subtotal * (invoice.taxRate / 100);

  return {
    subtotal,
    tax,
    total: subtotal + tax,
  };
}

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function formatInvoiceDate(value: string): string {
  const parts = value.split("-").map(Number);

  if (parts.length !== 3 || parts.some((part) => !Number.isFinite(part))) {
    return value;
  }

  const [year, month, day] = parts;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function encodeInvoiceForUrl(invoice: Invoice): string {
  const bytes = new TextEncoder().encode(JSON.stringify(invoice));
  let binary = "";

  for (let index = 0; index < bytes.length; index += 1) {
    binary += String.fromCharCode(bytes[index]);
  }

  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function decodeInvoiceFromUrl(value: string | undefined): Invoice | null {
  if (!value) {
    return null;
  }

  try {
    const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(
      normalized.length + ((4 - (normalized.length % 4)) % 4),
      "=",
    );
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);

    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index);
    }

    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    return normalizeInvoice(parsed);
  } catch {
    return null;
  }
}

export function normalizeInvoice(value: unknown): Invoice | null {
  if (!isRecord(value)) {
    return null;
  }

  const sender = normalizeParty(value.sender);
  const client = normalizeParty(value.client);
  const items = Array.isArray(value.items)
    ? value.items.map(normalizeLineItem).filter((item): item is InvoiceLineItem => item !== null)
    : [];

  if (!sender || !client || items.length === 0) {
    return null;
  }

  return {
    id: readString(value.id, defaultInvoice.id),
    clientId: readOptionalString(value.clientId),
    recurringInvoiceId: readOptionalString(value.recurringInvoiceId),
    number: readString(value.number, defaultInvoice.number),
    issueDate: readString(value.issueDate, defaultInvoice.issueDate),
    dueDate: readString(value.dueDate, defaultInvoice.dueDate),
    status: normalizeStatus(value.status),
    sender,
    client,
    items,
    taxRate: readNumber(value.taxRate, defaultInvoice.taxRate),
    notes: readString(value.notes, ""),
    terms: readString(value.terms, ""),
    paymentUrl: readString(value.paymentUrl, ""),
  };
}

function normalizeParty(value: unknown): InvoiceParty | null {
  if (!isRecord(value)) {
    return null;
  }

  return {
    name: readString(value.name, ""),
    logoUrl: readOptionalString(value.logoUrl),
    email: readString(value.email, ""),
    address: readString(value.address, ""),
    phone: readString(value.phone, ""),
  };
}

function normalizeLineItem(value: unknown): InvoiceLineItem | null {
  if (!isRecord(value)) {
    return null;
  }

  return {
    id: readString(value.id, `line-${Math.random().toString(36).slice(2)}`),
    description: readString(value.description, "Service"),
    quantity: readNumber(value.quantity, 0),
    rate: readNumber(value.rate, 0),
  };
}

function normalizeStatus(value: unknown): InvoiceStatus {
  if (value === "draft" || value === "sent" || value === "paid") {
    return value;
  }

  return "sent";
}

function readString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function readOptionalString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function readNumber(value: unknown, fallback: number): number {
  const numberValue = typeof value === "number" ? value : Number(value);
  return Number.isFinite(numberValue) ? numberValue : fallback;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
