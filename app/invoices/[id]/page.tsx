import Link from "next/link";
import {
  calculateInvoiceTotals,
  formatInvoiceDate,
  formatMoney,
  type Invoice,
} from "../../lib/invoice";
import { getInvoiceById } from "../../lib/invoice-repository";
import { PaymentLinkActions } from "./payment-link-actions";
import { requireCurrentUser } from "../../lib/auth";

type InvoiceDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function InvoiceDetailsPage({ params }: InvoiceDetailsPageProps) {
  const user = await requireCurrentUser();
  const { id } = await params;
  const invoice = await getInvoiceById(id, user.id).catch(() => null);

  if (!invoice) {
    return (
      <main className="min-h-screen bg-white px-4 py-12 text-[#111827]">
        <section className="mx-auto max-w-[760px] rounded-xl border border-[#e5e7eb] bg-white p-8 shadow-[0_10px_30px_rgba(17,24,39,0.08)]">
          <h1 className="text-[30px] font-bold leading-none text-black">Invoice not found</h1>
          <p className="mt-4 text-[15px] leading-6 text-[#737780]">
            This invoice could not be loaded from the database.
          </p>
          <Link
            href="/invoices"
            className="mt-6 inline-flex h-10 items-center rounded-md bg-[#111827] px-5 text-[14px] font-semibold text-white"
          >
            Back to Invoices
          </Link>
        </section>
      </main>
    );
  }

  const totals = calculateInvoiceTotals(invoice);

  return (
    <main className="min-h-screen bg-[#f6f7f8] px-4 py-8 text-[#111827]">
      <div className="fixed right-6 top-6 z-10 flex h-12 min-w-[280px] items-center gap-3 rounded-lg border border-[#e7ece8] bg-white px-4 shadow-[0_14px_36px_rgba(17,24,39,0.14)]">
        <span className="flex size-5 items-center justify-center rounded-full bg-[#111827] text-[11px] font-bold text-white">
          ✓
        </span>
        <p className="text-[14px] font-semibold text-[#222222]">Invoice created successfully!</p>
      </div>

      <header className="mx-auto flex max-w-[1120px] flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[12px] font-medium text-[#6f737b]">Invoice details</p>
          <h1 className="mt-2 text-[32px] font-bold leading-none text-black">
            Invoice {invoice.number}
          </h1>
          <p className="mt-3 text-[14px] leading-6 text-[#727780]">
            Review invoice details, payment summary, and billed line items.
          </p>
        </div>
        <Link
          href="/invoices"
          className="inline-flex h-9 items-center rounded-md border border-[#e2e3df] bg-white px-4 text-[13px] font-semibold text-[#242832] shadow-sm transition hover:bg-[#fafafa]"
        >
          Back to Invoices
        </Link>
      </header>

      <section className="mx-auto mt-8 grid max-w-[1120px] gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <InvoiceDetailsCard invoice={invoice} />
        <PaymentSummaryCard invoiceId={invoice.id} totals={totals} />
      </section>

      <section className="mx-auto mt-5 max-w-[1120px] overflow-hidden rounded-xl border border-[#e6e7e3] bg-white shadow-[0_18px_45px_rgba(17,24,39,0.07)]">
        <div className="border-b border-[#eeeeea] px-6 py-5">
          <h2 className="text-[18px] font-semibold leading-none text-black">Line Items</h2>
          <p className="mt-2 text-[13px] text-[#7a7f87]">
            Products and services included in this invoice.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#eeeeea] bg-[#fbfbfa] text-[12px] font-semibold uppercase tracking-[0.08em] text-[#858991]">
                <th className="px-6 py-4 font-semibold">Description</th>
                <th className="px-6 py-4 text-right font-semibold">Quantity</th>
                <th className="px-6 py-4 text-right font-semibold">Rate</th>
                <th className="px-6 py-4 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-[#f0f0ec] text-[14px] text-[#2d3138] last:border-b-0"
                >
                  <td className="px-6 py-4 font-medium">{item.description}</td>
                  <td className="px-6 py-4 text-right text-[#6f737b]">{item.quantity}</td>
                  <td className="px-6 py-4 text-right text-[#6f737b]">
                    {formatMoney(item.rate)}
                  </td>
                  <td className="px-6 py-4 text-right font-semibold text-black">
                    {formatMoney(item.quantity * item.rate)}
                  </td>
                </tr>
              ))}
              <tr className="bg-[#fbfbfa] text-[15px] font-bold text-black">
                <td className="px-6 py-4">Total</td>
                <td />
                <td />
                <td className="px-6 py-4 text-right">{formatMoney(totals.total)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

function InvoiceDetailsCard({ invoice }: { invoice: Invoice }) {
  return (
    <section className="rounded-xl border border-[#e6e7e3] bg-white px-6 py-6 shadow-[0_18px_45px_rgba(17,24,39,0.07)]">
      <h2 className="text-[18px] font-semibold leading-none text-black">Invoice Details</h2>

      <div className="mt-7 grid gap-8 sm:grid-cols-2">
        <div>
          <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[#858991]">
            Status
          </p>
          <span className="mt-3 inline-flex h-7 items-center rounded-md bg-amber-50 px-3 text-[12px] font-semibold text-amber-700 ring-1 ring-amber-200">
            {capitalize(invoice.status)}
          </span>

          <p className="mt-7 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#858991]">
            Issue Date
          </p>
          <p className="mt-2 text-[18px] font-semibold leading-none text-[#222222]">
            {formatInvoiceDate(invoice.issueDate)}
          </p>

          <p className="mt-7 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#858991]">
            Due Date
          </p>
          <p className="mt-2 text-[18px] font-semibold leading-none text-[#222222]">
            {formatInvoiceDate(invoice.dueDate)}
          </p>
        </div>

        <div>
          <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[#858991]">
            Bill To
          </p>
          <p className="mt-3 text-[20px] font-semibold leading-none text-[#222222]">
            {invoice.client.name}
          </p>
          <p className="mt-2 text-[15px] leading-none text-[#777777]">
            {invoice.client.email}
          </p>
        </div>
      </div>
    </section>
  );
}

function PaymentSummaryCard({
  invoiceId,
  totals,
}: {
  invoiceId: string;
  totals: ReturnType<typeof calculateInvoiceTotals>;
}) {
  return (
    <section className="rounded-xl border border-[#e6e7e3] bg-white px-6 py-6 shadow-[0_18px_45px_rgba(17,24,39,0.07)]">
      <h2 className="text-[18px] font-semibold leading-none text-black">Payment Summary</h2>

      <div className="mt-7 space-y-5 text-[15px]">
        <div className="flex justify-between gap-8">
          <span className="text-[#777777]">Subtotal</span>
          <span className="font-semibold text-[#222222]">{formatMoney(totals.subtotal)}</span>
        </div>
        <div className="flex justify-between gap-8">
          <span className="text-[#777777]">Tax</span>
          <span className="font-semibold text-[#222222]">{formatMoney(totals.tax)}</span>
        </div>
        <div className="border-t border-[#eeeeee] pt-5">
          <div className="flex justify-between gap-8 text-[18px] font-bold">
            <span>Total</span>
            <span>{formatMoney(totals.total)}</span>
          </div>
        </div>
      </div>

      <PaymentLinkActions invoiceId={invoiceId} />
    </section>
  );
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
