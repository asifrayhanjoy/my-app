import { NextResponse } from "next/server";
import {
  deleteClient,
  getClientById,
  updateClient,
} from "../../../lib/client-repository";
import { normalizeClient } from "../../../lib/client";
import { MongoConfigError } from "../../../lib/mongodb";
import { getCurrentUser } from "../../../lib/auth";

export async function GET(_request: Request, context: RouteContext<"/api/clients/[id]">) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const { id } = await context.params;
    const client = await getClientById(id, user.id);

    if (!client) {
      return NextResponse.json({ error: "Client not found." }, { status: 404 });
    }

    return NextResponse.json({ client });
  } catch (error) {
    return clientErrorResponse(error);
  }
}

export async function PATCH(request: Request, context: RouteContext<"/api/clients/[id]">) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const { id } = await context.params;
    const client = normalizeClient({
      ...(await request.json()),
      id,
    });

    if (!client) {
      return NextResponse.json({ error: "Invalid client payload." }, { status: 400 });
    }

    const updated = await updateClient(id, client, user.id);
    return NextResponse.json({ client: updated });
  } catch (error) {
    return clientErrorResponse(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext<"/api/clients/[id]">) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const { id } = await context.params;
    await deleteClient(id, user.id);
    return new Response(null, { status: 204 });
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
