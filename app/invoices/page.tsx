import Link from "next/link";
import { InvoicesTable } from "./invoices-table";
import { listInvoices } from "../lib/invoice-repository";
import { calculateInvoiceTotals, type Invoice } from "../lib/invoice";
import { requireCurrentUser } from "../lib/auth";

export default async function InvoicesPage() {
  const user = await requireCurrentUser();
  let invoices: Invoice[] = [];
  let setupMessage = "";

  try {
    invoices = await listInvoices(user.id);
  } catch {
    setupMessage = "Connect MongoDB to load saved invoices.";
  }

  const outstanding = invoices
    .filter((invoice) => invoice.status !== "paid")
    .reduce((sum, invoice) => sum + calculateInvoiceTotals(invoice).total, 0);

  return (
    <main className="min-h-screen bg-[#f6f7f8] px-6 py-10 text-[#111827]">
      <header className="mx-auto flex max-w-[1180px] flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/" className="text-sm font-medium text-[#6f737b] transition hover:text-black">
            Back to dashboard
          </Link>
          <h1 className="mt-6 text-[34px] font-bold leading-none text-black">Invoices</h1>
          <p className="mt-3 max-w-xl text-[15px] leading-6 text-[#727780]">
            Manage customer invoices, payment status, and invoice documents from one place.
          </p>
        </div>
        <Link
          href="/create-invoice"
          className="inline-flex h-10 items-center justify-center rounded-md bg-[#111827] px-5 text-[14px] font-semibold text-white shadow-sm transition hover:bg-[#1f2937]"
        >
          Create New Invoice
        </Link>
      </header>

      <section className="mx-auto mt-8 max-w-[1180px] overflow-hidden rounded-xl border border-[#e6e7e3] bg-white shadow-[0_18px_45px_rgba(17,24,39,0.07)]">
        <div className="flex flex-col gap-2 border-b border-[#eeeeea] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[18px] font-semibold leading-none text-black">All Invoices</h2>
            <p className="mt-2 text-[13px] text-[#7a7f87]">
              {setupMessage || `${invoices.length} invoices in your workspace`}
            </p>
          </div>
          <div className="rounded-md bg-[#f5f7f8] px-3 py-2 text-[13px] font-medium text-[#5f646d]">
            Outstanding: {formatCurrency(outstanding)}
          </div>
        </div>

        {setupMessage ? (
          <div className="px-6 py-10 text-[15px] leading-6 text-[#727780]">
            Add your MongoDB environment variables, then saved invoices will appear here.
          </div>
        ) : (
          <InvoicesTable initialInvoices={invoices} />
        )}
      </section>
    </main>
  );
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}
