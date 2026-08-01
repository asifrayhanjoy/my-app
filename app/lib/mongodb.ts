import { MongoClient, type Db } from "mongodb";

export class MongoConfigError extends Error {
  constructor() {
    super("Missing MongoDB environment variables.");
  }
}

const globalForMongo = globalThis as typeof globalThis & {
  mongoClientPromise?: Promise<MongoClient>;
};

export async function getMongoDb(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB ?? "MONGODB_DB";

  if (!uri) {
    throw new MongoConfigError();
  }

  if (!globalForMongo.mongoClientPromise) {
    globalForMongo.mongoClientPromise = new MongoClient(uri).connect();
  }

  const client = await globalForMongo.mongoClientPromise;
  return client.db(dbName);
}
