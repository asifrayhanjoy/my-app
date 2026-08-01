import Link from "next/link";
import { listClients } from "../lib/client-repository";
import { ClientsTable } from "./clients-table";
import type { Client } from "../lib/client";
import { requireCurrentUser } from "../lib/auth";

export default async function ClientsPage() {
  const user = await requireCurrentUser();
  let clients: Client[] = [];
  let setupMessage = "";

  try {
    clients = await listClients(user.id);
  } catch {
    setupMessage = "Connect MongoDB to load clients.";
  }

  return (
    <main className="min-h-screen bg-[#f6f7f8] px-6 py-10 text-[#111827]">
      <header className="mx-auto flex max-w-[1120px] flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/" className="text-sm font-medium text-[#6f737b] transition hover:text-black">
            Back to dashboard
          </Link>
          <h1 className="mt-6 text-[34px] font-bold leading-none text-black">Clients</h1>
          <p className="mt-3 max-w-xl text-[15px] leading-6 text-[#727780]">
            Manage client profiles and review each client&apos;s invoice history.
          </p>
        </div>
        <Link
          href="/clients/new"
          className="inline-flex h-10 items-center justify-center rounded-md bg-[#111827] px-5 text-[14px] font-semibold text-white shadow-sm transition hover:bg-[#1f2937]"
        >
          Add New Client
        </Link>
      </header>

      <section className="mx-auto mt-8 max-w-[1120px] overflow-hidden rounded-xl border border-[#e6e7e3] bg-white shadow-[0_18px_45px_rgba(17,24,39,0.07)]">
        <div className="border-b border-[#eeeeea] px-6 py-5">
          <h2 className="text-[18px] font-semibold leading-none text-black">All Clients</h2>
          <p className="mt-2 text-[13px] text-[#7a7f87]">
            {setupMessage || `${clients.length} clients in your workspace`}
          </p>
        </div>

        {setupMessage ? (
          <div className="px-6 py-10 text-[15px] leading-6 text-[#727780]">
            Add your MongoDB environment variables, then saved clients will appear here.
          </div>
        ) : (
          <ClientsTable initialClients={clients} />
        )}
      </section>
    </main>
  );
}
