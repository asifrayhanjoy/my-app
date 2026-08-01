import { ObjectId, type Collection, type Document } from "mongodb";
import {
  getNextSendDate,
  normalizeRecurringInvoice,
  type RecurringInvoice,
} from "./recurring-invoice";
import { getMongoDb } from "./mongodb";

type RecurringInvoiceDocument = Document & {
  _id: ObjectId;
  ownerId?: string;
  recurringInvoice: RecurringInvoice;
  createdAt: Date;
  updatedAt: Date;
};

export async function listRecurringInvoices(ownerId?: string): Promise<RecurringInvoice[]> {
  const collection = await getRecurringCollection();
  const documents = await collection.find(ownerFilter(ownerId)).sort({ createdAt: -1 }).toArray();

  return documents.map(documentToRecurringInvoice);
}

export async function listDueRecurringInvoices(
  date = new Date(),
  ownerId?: string,
): Promise<RecurringInvoice[]> {
  const collection = await getRecurringCollection();
  const today = date.toISOString().slice(0, 10);
  const documents = await collection
    .find({
      ...ownerFilter(ownerId),
      "recurringInvoice.active": true,
      "recurringInvoice.nextSendAt": { $lte: today },
    })
    .sort({ "recurringInvoice.nextSendAt": 1 })
    .toArray();

  return documents.map(documentToRecurringInvoice);
}

export async function createRecurringInvoice(
  recurringInvoice: RecurringInvoice,
  ownerId?: string,
): Promise<RecurringInvoice> {
  const collection = await getRecurringCollection();
  const id = new ObjectId();
  const now = new Date();
  const cleanRecurringInvoice = normalizeRecurringInvoice({
    ...recurringInvoice,
    id: id.toHexString(),
    ownerId,
  });

  if (!cleanRecurringInvoice) {
    throw new Error("Invalid recurring invoice payload.");
  }

  await collection.insertOne({
    _id: id,
    ...(ownerId ? { ownerId } : {}),
    recurringInvoice: cleanRecurringInvoice,
    createdAt: now,
    updatedAt: now,
  });

  return cleanRecurringInvoice;
}

export async function updateRecurringInvoice(
  id: string,
  recurringInvoice: RecurringInvoice,
  ownerId?: string,
): Promise<RecurringInvoice> {
  const objectId = toObjectId(id);

  if (!objectId) {
    throw new Error("Invalid recurring invoice id.");
  }

  const cleanRecurringInvoice = normalizeRecurringInvoice({
    ...recurringInvoice,
    id,
    ownerId: ownerId ?? recurringInvoice.ownerId,
  });

  if (!cleanRecurringInvoice) {
    throw new Error("Invalid recurring invoice payload.");
  }

  const collection = await getRecurringCollection();
  const result = await collection.findOneAndUpdate(
    { _id: objectId, ...ownerFilter(ownerId) },
    {
      $set: {
        recurringInvoice: cleanRecurringInvoice,
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" },
  );

  if (!result) {
    throw new Error("Recurring invoice not found.");
  }

  return documentToRecurringInvoice(result);
}

export async function advanceRecurringInvoice(id: string, ownerId?: string): Promise<void> {
  const recurringInvoice = await getRecurringInvoiceById(id, ownerId);

  if (!recurringInvoice) {
    return;
  }

  await updateRecurringInvoice(
    id,
    {
      ...recurringInvoice,
      nextSendAt: getNextSendDate(recurringInvoice.nextSendAt, recurringInvoice.interval),
    },
    ownerId,
  );
}

export async function getRecurringInvoiceById(
  id: string,
  ownerId?: string,
): Promise<RecurringInvoice | null> {
  const objectId = toObjectId(id);

  if (!objectId) {
    return null;
  }

  const collection = await getRecurringCollection();
  const document = await collection.findOne({ _id: objectId, ...ownerFilter(ownerId) });

  return document ? documentToRecurringInvoice(document) : null;
}

export async function deleteRecurringInvoice(id: string, ownerId?: string): Promise<void> {
  const objectId = toObjectId(id);

  if (!objectId) {
    return;
  }

  const collection = await getRecurringCollection();
  await collection.deleteOne({ _id: objectId, ...ownerFilter(ownerId) });
}

async function getRecurringCollection(): Promise<Collection<RecurringInvoiceDocument>> {
  const db = await getMongoDb();
  return db.collection<RecurringInvoiceDocument>("recurring_invoices");
}

function documentToRecurringInvoice(document: RecurringInvoiceDocument): RecurringInvoice {
  const recurringInvoice = normalizeRecurringInvoice({
    ...document.recurringInvoice,
    id: document._id.toHexString(),
    ownerId: document.ownerId,
  });

  if (!recurringInvoice) {
    throw new Error("Recurring invoice data from MongoDB is invalid.");
  }

  return recurringInvoice;
}

function toObjectId(id: string): ObjectId | null {
  return ObjectId.isValid(id) ? new ObjectId(id) : null;
}

function ownerFilter(ownerId?: string) {
  return ownerId ? { ownerId } : {};
}
