import { NextResponse } from "next/server";
import {
  createSessionToken,
  getSessionCookieName,
  getSessionCookieOptions,
} from "../../../lib/auth";
import { MongoConfigError } from "../../../lib/mongodb";
import { verifyUserCredentials } from "../../../lib/user-repository";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const user = await verifyUserCredentials(readString(body.email), readString(body.password));

    if (!user) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const response = NextResponse.json({ user });

    response.cookies.set(
      getSessionCookieName(),
      createSessionToken(user.id),
      getSessionCookieOptions(),
    );

    return response;
  } catch (error) {
    if (error instanceof MongoConfigError) {
      return NextResponse.json(
        { error: "MongoDB is not configured. Add MONGODB_URI and MONGODB_DB." },
        { status: 503 },
      );
    }

    return NextResponse.json({ error: "Unable to log in." }, { status: 500 });
  }
}

function readString(value: unknown): string {
  return typeof value === "string" ? value : "";
}
