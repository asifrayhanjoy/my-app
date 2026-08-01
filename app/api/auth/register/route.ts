import { NextResponse } from "next/server";
import {
  DuplicateUserError,
  UserInputError,
  createUser,
} from "../../../lib/user-repository";
import {
  createSessionToken,
  getSessionCookieName,
  getSessionCookieOptions,
} from "../../../lib/auth";
import { MongoConfigError } from "../../../lib/mongodb";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const user = await createUser({
      name: readString(body.name),
      email: readString(body.email),
      password: readString(body.password),
    });
    const response = NextResponse.json({ user }, { status: 201 });

    response.cookies.set(
      getSessionCookieName(),
      createSessionToken(user.id),
      getSessionCookieOptions(),
    );

    return response;
  } catch (error) {
    if (error instanceof DuplicateUserError) {
      return NextResponse.json({ error: "A user with this email already exists." }, { status: 409 });
    }

    if (error instanceof UserInputError) {
      return NextResponse.json(
        { error: "Enter your name, a valid email, and a password with at least 8 characters." },
        { status: 400 },
      );
    }

    if (error instanceof MongoConfigError) {
      return NextResponse.json(
        { error: "MongoDB is not configured. Add MONGODB_URI and MONGODB_DB." },
        { status: 503 },
      );
    }

    return NextResponse.json({ error: "Unable to register user." }, { status: 500 });
  }
}

function readString(value: unknown): string {
  return typeof value === "string" ? value : "";
}
