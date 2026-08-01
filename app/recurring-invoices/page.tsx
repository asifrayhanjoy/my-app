import Link from "next/link";
import { listClients } from "../lib/client-repository";
import { listInvoicesForRecurringInvoice } from "../lib/invoice-repository";
import { listRecurringInvoices } from "../lib/recurring-invoice-repository";
import { RecurringInvoicesManager } from "./recurring-invoices-manager";
import type { Client } from "../lib/client";
import type { Invoice } from "../lib/invoice";
import type { RecurringInvoice } from "../lib/recurring-invoice";
import { requireCurrentUser } from "../lib/auth";

export default async function RecurringInvoicesPage() {
  const user = await requireCurrentUser();
  const clients: Client[] = await listClients(user.id).catch(() => []);
  const recurringInvoices: RecurringInvoice[] = await listRecurringInvoices(user.id).catch(() => []);
  const invoiceHistoryEntries = await Promise.all(
    recurringInvoices.map(async (recurringInvoice): Promise<[string, Invoice[]]> => [
      recurringInvoice.id,
      await listInvoicesForRecurringInvoice(recurringInvoice, user.id).catch(() => []),
    ]),
  );
  const invoiceHistoryByRecurringId = Object.fromEntries(invoiceHistoryEntries);

  return (
    <main className="min-h-screen bg-[#f6f7f8] px-6 py-10 text-[#111827]">
      <header className="mx-auto flex max-w-[1120px] flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/" className="text-sm font-medium text-[#6f737b] transition hover:text-black">
            Back to dashboard
          </Link>
          <h1 className="mt-6 text-[34px] font-bold leading-none text-black">
            Recurring Invoices
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-6 text-[#727780]">
            Create invoice templates that can be sent automatically on a weekly,
            monthly, or yearly schedule.
          </p>
        </div>
      </header>

      <RecurringInvoicesManager
        clients={clients}
        initialRecurringInvoices={recurringInvoices}
        initialInvoiceHistoryByRecurringId={invoiceHistoryByRecurringId}
      />
    </main>
  );
}
