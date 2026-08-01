import Link from "next/link";
import { EmailTestForm } from "./email-test-form";
import { requireCurrentUser } from "../../lib/auth";

export default async function EmailTestPage() {
  await requireCurrentUser();

  return (
    <main className="min-h-screen bg-[#f6f7f8] px-6 py-10 text-[#111827]">
      <section className="mx-auto max-w-[720px]">
        <Link href="/" className="text-sm font-medium text-[#6f737b] transition hover:text-black">
          Back to dashboard
        </Link>
        <h1 className="mt-6 text-[34px] font-bold leading-none text-black">Email Test</h1>
        <p className="mt-3 max-w-xl text-[15px] leading-6 text-[#727780]">
          Send a test email to an admin inbox to verify your Resend configuration without
          emailing clients.
        </p>

        <EmailTestForm />
      </section>
    </main>
  );
}
