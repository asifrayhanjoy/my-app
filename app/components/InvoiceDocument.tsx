import {
  calculateInvoiceTotals,
  formatInvoiceDate,
  formatMoney,
  type Invoice,
  type InvoiceStatus,
} from "../lib/invoice";

type InvoiceDocumentProps = {
  invoice: Invoice;
  className?: string;
  status?: InvoiceStatus;
};

const statusStyles: Record<InvoiceStatus, string> = {
  draft: "bg-zinc-100 text-zinc-700 ring-zinc-200",
  sent: "bg-sky-50 text-sky-700 ring-sky-200",
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

export function InvoiceDocument({
  invoice,
  className = "",
  status = invoice.status,
}: InvoiceDocumentProps) {
  const totals = calculateInvoiceTotals(invoice);

  return (
    <article
      className={`invoice-document w-full max-w-[860px] bg-white text-zinc-950 shadow-sm ring-1 ring-zinc-200 ${className}`}
    >
      <header className="flex flex-col gap-8 border-b border-zinc-200 px-6 py-6 sm:flex-row sm:items-start sm:justify-between sm:px-10 sm:py-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
            Invoice
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-normal text-zinc-950">
            {invoice.number}
          </h1>
          <span
            className={`mt-4 inline-flex h-7 items-center rounded-full px-3 text-xs font-semibold uppercase ring-1 ${statusStyles[status]}`}
          >
            {status}
          </span>
        </div>
        <div className="text-left sm:text-right">
          {invoice.sender.logoUrl ? (
            <img
              src={invoice.sender.logoUrl}
              alt={`${invoice.sender.name || "Business"} logo`}
              className="mb-4 ml-auto max-h-14 max-w-[160px] object-contain"
            />
          ) : null}
          <p className="text-lg font-semibold text-zinc-950">{invoice.sender.name}</p>
          <address className="mt-3 whitespace-pre-line text-sm not-italic leading-6 text-zinc-600">
            {invoice.sender.address}
          </address>
          <p className="mt-3 text-sm text-zinc-600">{invoice.sender.email}</p>
          <p className="text-sm text-zinc-600">{invoice.sender.phone}</p>
        </div>
      </header>

      <section className="grid gap-6 border-b border-zinc-200 px-6 py-6 sm:grid-cols-[1.2fr_0.8fr] sm:px-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
            Bill to
          </p>
          <h2 className="mt-3 text-xl font-semibold text-zinc-950">{invoice.client.name}</h2>
          <address className="mt-3 whitespace-pre-line text-sm not-italic leading-6 text-zinc-600">
            {invoice.client.address}
          </address>
          <p className="mt-3 text-sm text-zinc-600">{invoice.client.email}</p>
          <p className="text-sm text-zinc-600">{invoice.client.phone}</p>
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 rounded-md bg-zinc-50 p-5 text-sm">
          <div>
            <dt className="font-medium text-zinc-500">Issued</dt>
            <dd className="mt-1 font-semibold text-zinc-950">
              {formatInvoiceDate(invoice.issueDate)}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-zinc-500">Due</dt>
            <dd className="mt-1 font-semibold text-zinc-950">
              {formatInvoiceDate(invoice.dueDate)}
            </dd>
          </div>
          <div className="col-span-2">
            <dt className="font-medium text-zinc-500">Balance</dt>
            <dd className="mt-1 text-2xl font-semibold text-zinc-950">
              {formatMoney(totals.total)}
            </dd>
          </div>
        </dl>
      </section>

      <section className="px-6 py-6 sm:px-10">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-xs uppercase tracking-[0.14em] text-zinc-500">
                <th scope="col" className="pb-3 font-semibold">
                  Description
                </th>
                <th scope="col" className="pb-3 text-right font-semibold">
                  Qty
                </th>
                <th scope="col" className="pb-3 text-right font-semibold">
                  Rate
                </th>
                <th scope="col" className="pb-3 text-right font-semibold">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item) => (
                <tr key={item.id} className="border-b border-zinc-100">
                  <td className="max-w-[320px] py-4 pr-5 font-medium text-zinc-900">
                    {item.description}
                  </td>
                  <td className="py-4 text-right text-zinc-600">{item.quantity}</td>
                  <td className="py-4 text-right text-zinc-600">
                    {formatMoney(item.rate)}
                  </td>
                  <td className="py-4 text-right font-semibold text-zinc-950">
                    {formatMoney(item.quantity * item.rate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="ml-auto mt-6 w-full max-w-sm space-y-3 text-sm">
          <div className="flex items-center justify-between text-zinc-600">
            <span>Subtotal</span>
            <span>{formatMoney(totals.subtotal)}</span>
          </div>
          <div className="flex items-center justify-between text-zinc-600">
            <span>Tax ({invoice.taxRate}%)</span>
            <span>{formatMoney(totals.tax)}</span>
          </div>
          <div className="flex items-center justify-between border-t border-zinc-200 pt-3 text-lg font-semibold text-zinc-950">
            <span>Total</span>
            <span>{formatMoney(totals.total)}</span>
          </div>
        </div>
      </section>

      <footer className="grid gap-6 border-t border-zinc-200 px-6 py-6 text-sm sm:grid-cols-2 sm:px-10">
        <div>
          <p className="font-semibold text-zinc-950">Notes</p>
          <p className="mt-2 whitespace-pre-line leading-6 text-zinc-600">{invoice.notes}</p>
        </div>
        <div>
          <p className="font-semibold text-zinc-950">Terms</p>
          <p className="mt-2 whitespace-pre-line leading-6 text-zinc-600">{invoice.terms}</p>
        </div>
      </footer>
    </article>
  );
}
