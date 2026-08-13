"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { InvoiceDocument } from "../components/InvoiceDocument";
import { calculateInvoiceTotals, formatInvoiceDate, formatMoney, type Invoice } from "../lib/invoice";
import { buildInvoicePdf } from "../lib/pdf";

type InvoicePortalProps = {
  invoice: Invoice | null;
};

const actionButtonClass =
  "inline-flex h-10 items-center justify-center gap-2 rounded-md border border-zinc-300 bg-white px-3 text-sm font-semibold text-zinc-800 transition hover:border-zinc-400 hover:bg-zinc-50";
const payButtonClass =
  "inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800";

export function InvoicePortal({ invoice }: InvoicePortalProps) {
  const [paid, setPaid] = useState(invoice?.status === "paid");
  const [paymentState, setPaymentState] = useState<"idle" | "loading" | "failed">("idle");

  const payableInvoice = useMemo(() => {
    if (!invoice) {
      return null;
    }

    return {
      ...invoice,
      status: paid ? "paid" : "sent",
    } satisfies Invoice;
  }, [invoice, paid]);

  if (!payableInvoice) {
    return (
      <main className="min-h-screen bg-[#f5f7f4] px-4 py-10 text-zinc-950">
        <section className="mx-auto max-w-xl rounded-md border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="flex size-10 items-center justify-center rounded-md bg-rose-700 text-sm font-semibold text-white">
            !
          </div>
          <h1 className="mt-5 text-2xl font-semibold">Invoice link unavailable</h1>
          <p className="mt-3 text-sm leading-6 text-zinc-600">
            This invoice URL is missing data or contains data that could not be read.
          </p>
          <Link className={`${actionButtonClass} mt-6`} href="/">
            Back to generator
          </Link>
        </section>
      </main>
    );
  }

  const totals = calculateInvoiceTotals(payableInvoice);
  const safePaymentUrl = getSafePaymentUrl(payableInvoice.paymentUrl);
  const invoiceForActions = payableInvoice;

  function downloadPdf() {
    const pdf = buildInvoicePdf(invoiceForActions);
    const blob = new Blob([pdf], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${sanitizeFileName(invoiceForActions.number || "invoice")}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  async function markPaid() {
    setPaid(true);

    await fetch(`/api/invoices/${invoiceForActions.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status: "paid" }),
    }).catch(() => undefined);
  }

  async function startCheckout() {
    setPaymentState("loading");

    try {
      const response = await fetch(`/api/invoices/${invoiceForActions.id}/pay/stripe`, {
        method: "POST",
      });

      if (!response.ok) {
        setPaymentState("failed");
        return;
      }

      const data = (await response.json()) as { url: string };
      window.location.href = data.url;
    } catch {
      setPaymentState("failed");
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f7f4] text-zinc-950">
      <header className="no-print border-b border-zinc-200 bg-white">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <Link className="flex items-center gap-3" href="/">
            <div className="flex size-10 items-center justify-center rounded-md bg-emerald-700 text-sm font-semibold text-white">
              LL
            </div>
            <div>
              <p className="text-lg font-semibold text-zinc-950">LedgerLink</p>
              <p className="text-sm text-zinc-500">Online invoice</p>
            </div>
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={actionButtonClass} onClick={() => window.print()}>
              <span className="button-token" aria-hidden="true">
                PR
              </span>
              Print
            </button>
            <button type="button" className={actionButtonClass} onClick={downloadPdf}>
              <span className="button-token" aria-hidden="true">
                PDF
              </span>
              Download
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-[1280px] gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="print-shell">
          <InvoiceDocument invoice={payableInvoice} />
        </section>

        <aside className="no-print self-start rounded-md border border-zinc-200 bg-white p-5 shadow-sm lg:sticky lg:top-4">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500">
            Payment
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-zinc-950">{formatMoney(totals.total)}</h1>
          <dl className="mt-5 grid gap-3 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-zinc-500">Invoice</dt>
              <dd className="font-semibold text-zinc-950">{payableInvoice.number}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-zinc-500">Due</dt>
              <dd className="font-semibold text-zinc-950">
                {formatInvoiceDate(payableInvoice.dueDate)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-zinc-500">Status</dt>
              <dd className={paid ? "font-semibold text-emerald-700" : "font-semibold text-sky-700"}>
                {paid ? "Paid" : "Awaiting payment"}
              </dd>
            </div>
          </dl>

          <div className="mt-6 space-y-3">
            {!paid ? (
              <>
                <button
                  type="button"
                  className={payButtonClass}
                  onClick={startCheckout}
                >
                  <span className="button-token button-token-inverted" aria-hidden="true">
                    CC
                  </span>
                  Pay by Stripe
                </button>
              </>
            ) : null}
            {safePaymentUrl && !paid ? (
              <a className={payButtonClass} href={safePaymentUrl} target="_blank" rel="noreferrer">
                <span className="button-token button-token-inverted" aria-hidden="true">
                  $
                </span>
                Pay online
              </a>
            ) : null}
            <button
              type="button"
              className={paid ? actionButtonClass : payButtonClass}
              onClick={markPaid}
              disabled={paid}
            >
              <span className={paid ? "button-token" : "button-token button-token-inverted"} aria-hidden="true">
                {paid ? "OK" : "$"}
              </span>
              {paid ? "Payment recorded" : "Mark paid"}
            </button>
          </div>

          {paymentState === "failed" ? (
            <p className="mt-4 rounded-md bg-rose-50 p-3 text-sm leading-6 text-rose-700">
              Payment checkout is not configured yet.
            </p>
          ) : null}
          {paymentState === "loading" ? (
            <p className="mt-4 rounded-md bg-zinc-50 p-3 text-sm leading-6 text-zinc-600">
              Opening secure checkout...
            </p>
          ) : null}

          <p className="mt-5 rounded-md bg-zinc-50 p-3 text-sm leading-6 text-zinc-600">
            Payments marked here are local to this browser until a payment provider and database
            are connected.
          </p>
        </aside>
      </div>
    </main>
  );
}

function getSafePaymentUrl(value: string): string {
  if (!value.trim()) {
    return "";
  }

  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : "";
  } catch {
    return "";
  }
}

function sanitizeFileName(value: string): string {
  return value.trim().replace(/[^a-z0-9._-]+/gi, "-").replace(/^-+|-+$/g, "") || "invoice";
}
