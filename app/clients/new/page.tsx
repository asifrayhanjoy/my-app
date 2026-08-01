import Link from "next/link";
import { ClientForm } from "../client-form";
import { requireCurrentUser } from "../../lib/auth";

export default async function NewClientPage() {
  await requireCurrentUser();

  return (
    <main className="min-h-screen bg-[#f6f7f8] px-6 py-10 text-[#111827]">
      <header className="mx-auto flex max-w-[860px] flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/clients" className="text-sm font-medium text-[#6f737b] transition hover:text-black">
            Back to clients
          </Link>
          <h1 className="mt-6 text-[34px] font-bold leading-none text-black">Add New Client</h1>
          <p className="mt-3 max-w-xl text-[15px] leading-6 text-[#727780]">
            Add contact details for a customer or business.
          </p>
        </div>
      </header>

      <div className="mx-auto mt-8 max-w-[860px]">
        <ClientForm />
      </div>
    </main>
  );
}
