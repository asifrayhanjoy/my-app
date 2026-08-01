import { ObjectId, type Collection, type Document } from "mongodb";
import { normalizeInvoice, type Invoice } from "./invoice";
import type { RecurringInvoice } from "./recurring-invoice";
import { getMongoDb } from "./mongodb";

type InvoiceDocument = Document & {
  _id: ObjectId;
  ownerId?: string;
  invoice: Invoice;
  createdAt: Date;
  updatedAt: Date;
};

export async function listInvoices(ownerId?: string): Promise<Invoice[]> {
  const invoices = await getInvoicesCollection();
  const documents = await invoices.find(ownerFilter(ownerId)).sort({ createdAt: -1 }).toArray();

  return documents.map(documentToInvoice);
}

export async function getInvoiceById(id: string, ownerId?: string): Promise<Invoice | null> {
  const objectId = toObjectId(id);

  if (!objectId) {
    return null;
  }

  const invoices = await getInvoicesCollection();
  const document = await invoices.findOne({ _id: objectId, ...ownerFilter(ownerId) });

  return document ? documentToInvoice(document) : null;
}

export async function listInvoicesForClient(
  clientId: string,
  email: string,
  ownerId?: string,
): Promise<Invoice[]> {
  const invoices = await getInvoicesCollection();
  const documents = await invoices
    .find({
      ...ownerFilter(ownerId),
      $or: [{ "invoice.clientId": clientId }, { "invoice.client.email": email }],
    })
    .sort({ createdAt: -1 })
    .toArray();

  return documents.map(documentToInvoice);
}

export async function listInvoicesForRecurringInvoice(
  recurringInvoice: RecurringInvoice,
  ownerId?: string,
): Promise<Invoice[]> {
  const invoices = await getInvoicesCollection();
  const legacyNumberQuery = createLegacyNumberQuery(recurringInvoice);
  const documents = await invoices
    .find({
      ...ownerFilter(ownerId),
      $or: [
        { "invoice.recurringInvoiceId": recurringInvoice.id },
        ...(legacyNumberQuery ? [legacyNumberQuery] : []),
      ],
    })
    .sort({ "invoice.issueDate": -1, createdAt: -1 })
    .toArray();

  return documents.map(documentToInvoice);
}

export async function createInvoice(invoice: Invoice, ownerId?: string): Promise<Invoice> {
  const invoices = await getInvoicesCollection();
  const now = new Date();
  const cleanInvoice = normalizeInvoice({
    ...invoice,
    id: new ObjectId().toHexString(),
  });

  if (!cleanInvoice) {
    throw new Error("Invalid invoice payload.");
  }

  const result = await invoices.insertOne({
    _id: new ObjectId(cleanInvoice.id),
    ...(ownerId ? { ownerId } : {}),
    invoice: cleanInvoice,
    createdAt: now,
    updatedAt: now,
  });

  return {
    ...cleanInvoice,
    id: result.insertedId.toHexString(),
  };
}

export async function updateInvoice(
  id: string,
  invoice: Invoice,
  ownerId?: string,
): Promise<Invoice> {
  const objectId = toObjectId(id);

  if (!objectId) {
    throw new Error("Invalid invoice id.");
  }

  const cleanInvoice = normalizeInvoice({
    ...invoice,
    id,
  });

  if (!cleanInvoice) {
    throw new Error("Invalid invoice payload.");
  }

  const invoices = await getInvoicesCollection();
  const result = await invoices.findOneAndUpdate(
    { _id: objectId, ...ownerFilter(ownerId) },
    {
      $set: {
        invoice: cleanInvoice,
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" },
  );

  if (!result) {
    throw new Error("Invoice not found.");
  }

  return documentToInvoice(result);
}

export async function deleteInvoice(id: string, ownerId?: string): Promise<void> {
  const objectId = toObjectId(id);

  if (!objectId) {
    return;
  }

  const invoices = await getInvoicesCollection();
  await invoices.deleteOne({ _id: objectId, ...ownerFilter(ownerId) });
}

async function getInvoicesCollection(): Promise<Collection<InvoiceDocument>> {
  const db = await getMongoDb();
  return db.collection<InvoiceDocument>("invoices");
}

function documentToInvoice(document: InvoiceDocument): Invoice {
  const invoice = normalizeInvoice({
    ...document.invoice,
    id: document._id.toHexString(),
  });

  if (!invoice) {
    throw new Error("Invoice data from MongoDB is invalid.");
  }

  return invoice;
}

function toObjectId(id: string): ObjectId | null {
  return ObjectId.isValid(id) ? new ObjectId(id) : null;
}

function ownerFilter(ownerId?: string) {
  return ownerId ? { ownerId } : {};
}

function createLegacyNumberQuery(recurringInvoice: RecurringInvoice) {
  const number = recurringInvoice.invoice.number.trim();
  const email = recurringInvoice.invoice.client.email.trim();

  if (!number || !email) {
    return null;
  }

  return {
    "invoice.recurringInvoiceId": { $exists: false },
    "invoice.client.email": email,
    "invoice.number": { $regex: `^${escapeRegExp(number)}(?:-|$)` },
  };
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
