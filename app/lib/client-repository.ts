import { ObjectId, type Collection, type Document } from "mongodb";
import { normalizeClient, type Client } from "./client";
import { getMongoDb } from "./mongodb";

type ClientDocument = Document & {
  _id: ObjectId;
  ownerId?: string;
  client: Client;
  createdAt: Date;
  updatedAt: Date;
};

export async function listClients(ownerId?: string): Promise<Client[]> {
  const clients = await getClientsCollection();
  const documents = await clients.find(ownerFilter(ownerId)).sort({ createdAt: -1 }).toArray();

  return documents.map(documentToClient);
}

export async function getClientById(id: string, ownerId?: string): Promise<Client | null> {
  const objectId = toObjectId(id);

  if (!objectId) {
    return null;
  }

  const clients = await getClientsCollection();
  const document = await clients.findOne({ _id: objectId, ...ownerFilter(ownerId) });

  return document ? documentToClient(document) : null;
}

export async function createClient(client: Client, ownerId?: string): Promise<Client> {
  const clients = await getClientsCollection();
  const id = new ObjectId();
  const now = new Date();
  const cleanClient = normalizeClient({
    ...client,
    id: id.toHexString(),
  });

  if (!cleanClient) {
    throw new Error("Invalid client payload.");
  }

  await clients.insertOne({
    _id: id,
    ...(ownerId ? { ownerId } : {}),
    client: cleanClient,
    createdAt: now,
    updatedAt: now,
  });

  return cleanClient;
}

export async function updateClient(id: string, client: Client, ownerId?: string): Promise<Client> {
  const objectId = toObjectId(id);

  if (!objectId) {
    throw new Error("Invalid client id.");
  }

  const cleanClient = normalizeClient({
    ...client,
    id,
  });

  if (!cleanClient) {
    throw new Error("Invalid client payload.");
  }

  const clients = await getClientsCollection();
  const result = await clients.findOneAndUpdate(
    { _id: objectId, ...ownerFilter(ownerId) },
    {
      $set: {
        client: cleanClient,
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" },
  );

  if (!result) {
    throw new Error("Client not found.");
  }

  return documentToClient(result);
}

export async function deleteClient(id: string, ownerId?: string): Promise<void> {
  const objectId = toObjectId(id);

  if (!objectId) {
    return;
  }

  const clients = await getClientsCollection();
  await clients.deleteOne({ _id: objectId, ...ownerFilter(ownerId) });
}

async function getClientsCollection(): Promise<Collection<ClientDocument>> {
  const db = await getMongoDb();
  return db.collection<ClientDocument>("clients");
}

function documentToClient(document: ClientDocument): Client {
  const client = normalizeClient({
    ...document.client,
    id: document._id.toHexString(),
  });

  if (!client) {
    throw new Error("Client data from MongoDB is invalid.");
  }

  return client;
}

function toObjectId(id: string): ObjectId | null {
  return ObjectId.isValid(id) ? new ObjectId(id) : null;
}

function ownerFilter(ownerId?: string) {
  return ownerId ? { ownerId } : {};
}
