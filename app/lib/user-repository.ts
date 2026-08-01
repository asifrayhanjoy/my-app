import { pbkdf2, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { ObjectId, type Collection, type Document } from "mongodb";
import { getMongoDb } from "./mongodb";
import {
  createDefaultBusinessProfile,
  normalizeBusinessProfile,
  type AuthUser,
  type BusinessProfile,
} from "./user";

const pbkdf2Async = promisify(pbkdf2);
const passwordIterations = 120000;
const passwordKeyLength = 64;
const passwordDigest = "sha512";

type UserDocument = Document & {
  _id: ObjectId;
  email: string;
  user: AuthUser;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
};

export class UserInputError extends Error {}
export class DuplicateUserError extends Error {}

export async function createUser({
  name,
  email,
  password,
}: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthUser> {
  const cleanName = name.trim();
  const cleanEmail = normalizeEmail(email);

  if (!cleanName || !cleanEmail || password.length < 8) {
    throw new UserInputError("Name, a valid email, and an 8 character password are required.");
  }

  const users = await getUsersCollection();
  const existing = await users.findOne({ email: cleanEmail });

  if (existing) {
    throw new DuplicateUserError("A user with this email already exists.");
  }

  const id = new ObjectId();
  const now = new Date();
  const user: AuthUser = {
    id: id.toHexString(),
    name: cleanName,
    email: cleanEmail,
    business: createDefaultBusinessProfile(cleanName, cleanEmail),
  };

  await users.insertOne({
    _id: id,
    email: cleanEmail,
    user,
    passwordHash: await hashPassword(password),
    createdAt: now,
    updatedAt: now,
  });

  return user;
}

export async function verifyUserCredentials(
  email: string,
  password: string,
): Promise<AuthUser | null> {
  const cleanEmail = normalizeEmail(email);

  if (!cleanEmail || !password) {
    return null;
  }

  const users = await getUsersCollection();
  const document = await users.findOne({ email: cleanEmail });

  if (!document || !(await verifyPassword(password, document.passwordHash))) {
    return null;
  }

  return documentToUser(document);
}

export async function getUserById(id: string): Promise<AuthUser | null> {
  const objectId = toObjectId(id);

  if (!objectId) {
    return null;
  }

  const users = await getUsersCollection();
  const document = await users.findOne({ _id: objectId });

  return document ? documentToUser(document) : null;
}

export async function updateUserBusinessProfile(
  id: string,
  business: BusinessProfile,
): Promise<AuthUser> {
  const objectId = toObjectId(id);

  if (!objectId) {
    throw new UserInputError("Invalid user id.");
  }

  const cleanBusiness = normalizeBusinessProfile(business);
  const users = await getUsersCollection();
  const result = await users.findOneAndUpdate(
    { _id: objectId },
    {
      $set: {
        "user.business": cleanBusiness,
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" },
  );

  if (!result) {
    throw new UserInputError("User not found.");
  }

  return documentToUser(result);
}

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("base64url");
  const key = (await pbkdf2Async(
    password,
    salt,
    passwordIterations,
    passwordKeyLength,
    passwordDigest,
  )) as Buffer;

  return `pbkdf2$${passwordIterations}$${salt}$${key.toString("base64url")}`;
}

async function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
  const [scheme, iterations, salt, storedKey] = passwordHash.split("$");

  if (scheme !== "pbkdf2" || !iterations || !salt || !storedKey) {
    return false;
  }

  const key = (await pbkdf2Async(
    password,
    salt,
    Number(iterations),
    passwordKeyLength,
    passwordDigest,
  )) as Buffer;
  const stored = Buffer.from(storedKey, "base64url");

  return stored.length === key.length && timingSafeEqual(stored, key);
}

async function getUsersCollection(): Promise<Collection<UserDocument>> {
  const db = await getMongoDb();
  return db.collection<UserDocument>("users");
}

function documentToUser(document: UserDocument): AuthUser {
  return {
    id: document._id.toHexString(),
    name: document.user.name,
    email: document.email,
    business: normalizeBusinessProfile(document.user.business),
  };
}

function normalizeEmail(value: string): string {
  const email = value.trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : "";
}

function toObjectId(id: string): ObjectId | null {
  return ObjectId.isValid(id) ? new ObjectId(id) : null;
}
