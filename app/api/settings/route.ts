import { NextResponse } from "next/server";
import { getCurrentUser } from "../../lib/auth";
import { MongoConfigError } from "../../lib/mongodb";
import { normalizeBusinessProfile } from "../../lib/user";
import { updateUserBusinessProfile } from "../../lib/user-repository";

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  return NextResponse.json({ user, business: user.business });
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const business = normalizeBusinessProfile(await request.json());
    const updated = await updateUserBusinessProfile(user.id, business);

    return NextResponse.json({ user: updated, business: updated.business });
  } catch (error) {
    if (error instanceof MongoConfigError) {
      return NextResponse.json(
        { error: "MongoDB is not configured. Add MONGODB_URI and MONGODB_DB." },
        { status: 503 },
      );
    }

    return NextResponse.json({ error: "Unable to save settings." }, { status: 500 });
  }
}
