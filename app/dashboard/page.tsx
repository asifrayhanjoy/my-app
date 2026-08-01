import Link from "next/link";
import { requireCurrentUser } from "../lib/auth";
import { listClients } from "../lib/client-repository";
import {
  calculateInvoiceTotals,
  formatMoney,
  type Invoice,
} from "../lib/invoice";
import { listInvoices } from "../lib/invoice-repository";
import { listRecurringInvoices } from "../lib/recurring-invoice-repository";
import type { Client } from "../lib/client";
import type { RecurringInvoice } from "../lib/recurring-invoice";

export default async function DashboardPage() {
  const user = await requireCurrentUser();
  const invoices: Invoice[] = await listInvoices(user.id).catch(() => []);
  const clients: Client[] = await listClients(user.id).catch(() => []);
  const recurringInvoices: RecurringInvoice[] = await listRecurringInvoices(user.id).catch(() => []);
  const paidInvoices = invoices.filter((invoice) => invoice.status === "paid");
  const outstanding = invoices
    .filter((invoice) => invoice.status !== "paid")
    .reduce((sum, invoice) => sum + calculateInvoiceTotals(invoice).total, 0);
  const totalRevenue = paidInvoices.reduce(
    (sum, invoice) => sum + calculateInvoiceTotals(invoice).total,
    0,
  );
  const recentInvoices = invoices.slice(0, 5);

  return (
    <main className="min-h-screen bg-[#f6f7f8] px-6 py-8 text-[#111827]">
      <header className="mx-auto flex max-w-[1180px] flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[13px] font-semibold text-[#6f737b]">Dashboard</p>
          <h1 className="mt-2 text-[32px] font-bold leading-none text-black">
            Welcome back, {user.name}
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-6 text-[#727780]">
            Manage invoices, clients, payments, and your business profile from one workspace.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/settings"
            className="inline-flex h-10 items-center rounded-md border border-[#e2e3df] bg-white px-4 text-[14px] font-semibold text-[#242832] shadow-sm transition hover:bg-[#fafafa]"
          >
            Business Settings
          </Link>
          <Link
            href="/create-invoice"
            className="inline-flex h-10 items-center rounded-md bg-[#111827] px-5 text-[14px] font-semibold text-white shadow-sm transition hover:bg-[#1f2937]"
          >
            Create Invoice
          </Link>
        </div>
      </header>

      <section className="mx-auto mt-8 grid max-w-[1180px] gap-4 md:grid-cols-4">
        <StatCard label="Total Invoices" value={String(invoices.length)} />
        <StatCard label="Paid" value={String(paidInvoices.length)} />
        <StatCard label="Outstanding" value={formatMoney(outstanding)} />
        <StatCard label="Revenue" value={formatMoney(totalRevenue)} />
      </section>

      <section className="mx-auto mt-6 grid max-w-[1180px] gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="overflow-hidden rounded-xl border border-[#e6e7e3] bg-white shadow-[0_18px_45px_rgba(17,24,39,0.07)]">
          <div className="flex items-center justify-between border-b border-[#eeeeea] px-6 py-5">
            <div>
              <h2 className="text-[18px] font-semibold leading-none text-black">Recent Invoices</h2>
              <p className="mt-2 text-[13px] text-[#7a7f87]">
                Latest invoice activity in your workspace.
              </p>
            </div>
            <Link href="/invoices" className="text-[13px] font-semibold text-[#465b86]">
              View all
            </Link>
          </div>

          {recentInvoices.length === 0 ? (
            <div className="px-6 py-10 text-[14px] text-[#727780]">
              No invoices yet. Create your first invoice to start tracking payments.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#eeeeea] bg-[#fbfbfa] text-[12px] font-semibold uppercase tracking-[0.08em] text-[#858991]">
                    <th className="px-6 py-4">Invoice</th>
                    <th className="px-6 py-4">Client</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentInvoices.map((invoice) => (
                    <tr key={invoice.id} className="border-b border-[#f0f0ec] last:border-b-0">
                      <td className="px-6 py-4 text-[14px] font-semibold text-[#465b86]">
                        <Link href={`/invoices/${invoice.id}`}>{invoice.number}</Link>
                      </td>
                      <td className="px-6 py-4 text-[14px] text-[#2d3138]">
                        {invoice.client.name || "Unnamed client"}
                      </td>
                      <td className="px-6 py-4 text-[14px] font-semibold text-black">
                        {formatMoney(calculateInvoiceTotals(invoice).total)}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex h-7 items-center rounded-md px-3 text-[12px] font-semibold ring-1 ring-inset ${getStatusClass(invoice.status)}`}>
                          {invoice.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <aside className="space-y-6">
          <section className="rounded-xl border border-[#e6e7e3] bg-white p-6 shadow-[0_18px_45px_rgba(17,24,39,0.07)]">
            <h2 className="text-[18px] font-semibold leading-none text-black">Quick Actions</h2>
            <div className="mt-5 grid gap-3">
              <ActionLink href="/create-invoice" label="Create Invoice" />
              <ActionLink href="/clients/new" label="Add Client" />
              <ActionLink href="/recurring-invoices" label="Recurring Invoices" />
              <ActionLink href="/settings" label="Update Business Profile" />
            </div>
          </section>

          <section className="rounded-xl border border-[#e6e7e3] bg-white p-6 shadow-[0_18px_45px_rgba(17,24,39,0.07)]">
            <h2 className="text-[18px] font-semibold leading-none text-black">Workspace</h2>
            <dl className="mt-5 space-y-4 text-[14px]">
              <div className="flex justify-between gap-6">
                <dt className="text-[#727780]">Clients</dt>
                <dd className="font-semibold text-black">{clients.length}</dd>
              </div>
              <div className="flex justify-between gap-6">
                <dt className="text-[#727780]">Recurring Templates</dt>
                <dd className="font-semibold text-black">{recurringInvoices.length}</dd>
              </div>
              <div className="flex justify-between gap-6">
                <dt className="text-[#727780]">Business Email</dt>
                <dd className="max-w-[180px] truncate font-semibold text-black">
                  {user.business.email || user.email}
                </dd>
              </div>
            </dl>
          </section>
        </aside>
      </section>
    </main>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <article className="rounded-xl border border-[#e6e7e3] bg-white px-5 py-5 shadow-[0_12px_32px_rgba(17,24,39,0.06)]">
      <p className="text-[13px] font-semibold text-[#727780]">{label}</p>
      <p className="mt-3 text-[26px] font-bold leading-none text-black">{value}</p>
    </article>
  );
}

function ActionLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex h-10 items-center justify-center rounded-md border border-[#eeeeee] bg-white text-[14px] font-semibold text-[#222222] shadow-[0_1px_3px_rgba(0,0,0,0.05)] transition hover:bg-[#fafafa]"
    >
      {label}
    </Link>
  );
}

function getStatusClass(status: Invoice["status"]): string {
  if (status === "paid") {
    return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  }

  if (status === "draft") {
    return "bg-zinc-50 text-zinc-700 ring-zinc-200";
  }

  return "bg-amber-50 text-amber-700 ring-amber-200";
}
