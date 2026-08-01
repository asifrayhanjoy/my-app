import Link from "next/link";
import { CreateInvoiceForm } from "./create-invoice-form";
import { getInvoiceById } from "../lib/invoice-repository";
import type { Invoice } from "../lib/invoice";
import { requireCurrentUser } from "../lib/auth";
import { businessProfileToInvoiceSender } from "../lib/user";

type CreateInvoicePageProps = {
  searchParams?: Promise<{
    id?: string | string[];
  }>;
};

export default async function CreateInvoicePage({ searchParams }: CreateInvoicePageProps) {
  const user = await requireCurrentUser();
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const invoiceId = Array.isArray(resolvedSearchParams.id)
    ? resolvedSearchParams.id[0]
    : resolvedSearchParams.id;
  const initialInvoice: Invoice | null = invoiceId
    ? await getInvoiceById(invoiceId, user.id).catch(() => null)
    : null;
  const sender = businessProfileToInvoiceSender(user);

  return (
    <main className="min-h-screen bg-[#f6f7f8] px-4 py-6 text-[#111827]">
      <header className="mx-auto flex max-w-[980px] flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[12px] font-medium text-[#6f737b]">Invoice workspace</p>
          <h1 className="mt-2 text-[28px] font-bold leading-none text-black">
            {initialInvoice ? `Edit Invoice ${initialInvoice.number}` : "Create New Invoice"}
          </h1>
          <p className="mt-2 max-w-xl text-[13px] leading-5 text-[#727780]">
            {initialInvoice
              ? "Update invoice details and line items, then save the changes to your database."
              : "Add the invoice details and line items, then save the invoice to your database."}
          </p>
        </div>
        <Link
          href="/invoices"
          className="inline-flex h-9 items-center justify-center rounded-md border border-[#e2e3df] bg-white px-4 text-[13px] font-semibold text-[#242832] shadow-sm transition hover:bg-[#fafafa]"
        >
          Back to Invoices
        </Link>
      </header>

      <CreateInvoiceForm initialInvoice={initialInvoice} sender={sender} />
    </main>
  );
}
