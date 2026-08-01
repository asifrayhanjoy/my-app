import Link from "next/link";
import { requireCurrentUser } from "../lib/auth";
import { SettingsForm } from "./settings-form";

export default async function SettingsPage() {
  const user = await requireCurrentUser();

  return (
    <main className="min-h-screen bg-[#f6f7f8] px-6 py-10 text-[#111827]">
      <section className="mx-auto max-w-[860px]">
        <Link href="/" className="text-sm font-medium text-[#6f737b] transition hover:text-black">
          Back to dashboard
        </Link>
        <h1 className="mt-6 text-[34px] font-bold leading-none text-black">Settings</h1>
        <p className="mt-3 max-w-xl text-[15px] leading-6 text-[#727780]">
          Manage the business details shown on invoices sent from your workspace.
        </p>

        <div className="mt-8">
          <SettingsForm initialBusiness={user.business} />
        </div>
      </section>
    </main>
  );
}
