import Link from "next/link";
import { ClientForm } from "../client-form";
import { getClientById } from "../../lib/client-repository";
import { listInvoicesForClient } from "../../lib/invoice-repository";
import { calculateInvoiceTotals, formatInvoiceDate, formatMoney } from "../../lib/invoice";
import { requireCurrentUser } from "../../lib/auth";

type ClientPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ClientPage({ params }: ClientPageProps) {
  const user = await requireCurrentUser();
  const { id } = await params;
  const client = await getClientById(id, user.id).catch(() => null);

  if (!client) {
    return (
      <main className="min-h-screen bg-[#f6f7f8] px-6 py-10 text-[#111827]">
        <section className="mx-auto max-w-[760px] rounded-xl border border-[#e6e7e3] bg-white p-8 shadow-[0_18px_45px_rgba(17,24,39,0.07)]">
          <h1 className="text-[30px] font-bold text-black">Client not found</h1>
          <p className="mt-3 text-[15px] text-[#727780]">
            This client could not be loaded from the database.
          </p>
          <Link
            href="/clients"
            className="mt-6 inline-flex h-10 items-center rounded-md bg-[#111827] px-5 text-[14px] font-semibold text-white"
          >
            Back to Clients
          </Link>
        </section>
      </main>
    );
  }

  const invoices = await listInvoicesForClient(client.id, client.email, user.id).catch(() => []);

  return (
    <main className="min-h-screen bg-[#f6f7f8] px-6 py-10 text-[#111827]">
      <header className="mx-auto flex max-w-[1120px] flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/clients" className="text-sm font-medium text-[#6f737b] transition hover:text-black">
            Back to clients
          </Link>
          <h1 className="mt-6 text-[34px] font-bold leading-none text-black">{client.name}</h1>
          <p className="mt-3 max-w-xl text-[15px] leading-6 text-[#727780]">
            Edit client information and review past invoices.
          </p>
        </div>
        <Link
          href="/create-invoice"
          className="inline-flex h-10 items-center justify-center rounded-md bg-[#111827] px-5 text-[14px] font-semibold text-white shadow-sm transition hover:bg-[#1f2937]"
        >
          Create Invoice
        </Link>
      </header>

      <div className="mx-auto mt-8 grid max-w-[1120px] gap-6 lg:grid-cols-[420px_1fr]">
        <ClientForm initialClient={client} />

        <section className="overflow-hidden rounded-xl border border-[#e6e7e3] bg-white shadow-[0_18px_45px_rgba(17,24,39,0.07)]">
          <div className="border-b border-[#eeeeea] px-6 py-5">
            <h2 className="text-[18px] font-semibold leading-none text-black">Past Invoices</h2>
            <p className="mt-2 text-[13px] text-[#7a7f87]">
              {invoices.length} invoices connected to this client
            </p>
          </div>

          {invoices.length === 0 ? (
            <div className="px-6 py-10 text-[14px] text-[#727780]">
              No invoices have been saved for this client yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#eeeeea] bg-[#fbfbfa] text-[12px] font-semibold uppercase tracking-[0.08em] text-[#858991]">
                    <th className="px-6 py-4">Invoice</th>
                    <th className="px-6 py-4">Issued</th>
                    <th className="px-6 py-4 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((invoice) => (
                    <tr key={invoice.id} className="border-b border-[#f0f0ec] last:border-b-0">
                      <td className="px-6 py-4 text-[14px] font-semibold text-[#465b86]">
                        <Link href={`/invoices/${invoice.id}`}>{invoice.number}</Link>
                      </td>
                      <td className="px-6 py-4 text-[14px] text-[#6f737b]">
                        {formatInvoiceDate(invoice.issueDate)}
                      </td>
                      <td className="px-6 py-4 text-right text-[14px] font-semibold text-black">
                        {formatMoney(calculateInvoiceTotals(invoice).total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
