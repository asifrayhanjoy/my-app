import { NextResponse } from "next/server";
import { EmailConfigError, sendTestEmail } from "../../../lib/email";
import { getCurrentUser } from "../../../lib/auth";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const body = await request.json();

    if (typeof body.to !== "string" || !body.to.includes("@")) {
      return NextResponse.json({ error: "A valid test email address is required." }, { status: 400 });
    }

    await sendTestEmail(body.to);
    return NextResponse.json({ sent: true });
  } catch (error) {
    if (error instanceof EmailConfigError) {
      return NextResponse.json(
        { error: `Email is not configured. Missing: ${error.missing.join(", ")}.` },
        { status: 503 },
      );
    }

    return NextResponse.json({ error: "Unable to send test email." }, { status: 500 });
  }
}
