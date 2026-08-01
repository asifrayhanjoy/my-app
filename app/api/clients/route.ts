import { NextResponse } from "next/server";
import { createClient, listClients } from "../../lib/client-repository";
import { normalizeClient } from "../../lib/client";
import { MongoConfigError } from "../../lib/mongodb";
import { getCurrentUser } from "../../lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const clients = await listClients(user.id);
    return NextResponse.json({ clients });
  } catch (error) {
    return clientErrorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const client = normalizeClient(await request.json());

    if (!client) {
      return NextResponse.json({ error: "Invalid client payload." }, { status: 400 });
    }

    const created = await createClient(client, user.id);
    return NextResponse.json({ client: created }, { status: 201 });
  } catch (error) {
    return clientErrorResponse(error);
  }
}

function clientErrorResponse(error: unknown) {
  if (error instanceof MongoConfigError) {
    return NextResponse.json(
      { error: "MongoDB is not configured. Add MONGODB_URI." },
      { status: 503 },
    );
  }

  return NextResponse.json({ error: "Unable to process client request." }, { status: 500 });
}
