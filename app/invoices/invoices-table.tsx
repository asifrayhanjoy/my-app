"use client";

import Link from "next/link";
import { useState } from "react";
import {
  calculateInvoiceTotals,
  formatInvoiceDate,
  formatMoney,
  type Invoice,
} from "../lib/invoice";

type EmailState = Record<string, "idle" | "sending" | "sent" | "failed">;
type GeneratedLinkState = Record<string, string>;

export function InvoicesTable({ initialInvoices }: { initialInvoices: Invoice[] }) {
  const [invoices, setInvoices] = useState(initialInvoices);
  const [emailState, setEmailState] = useState<EmailState>({});
  const [generatedLinks, setGeneratedLinks] = useState<GeneratedLinkState>({});

  async function deleteInvoice(id: string) {
    const previousInvoices = invoices;
    setInvoices((current) => current.filter((invoice) => invoice.id !== id));

    const response = await fetch(`/api/invoices/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      setInvoices(previousInvoices);
    }
  }

  async function sendInvoiceEmail(id: string, kind: "invoice" | "reminder") {
    setEmailState((current) => ({ ...current, [`${id}-${kind}`]: "sending" }));

    const response = await fetch(`/api/invoices/${id}/email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ kind }),
    });

    setEmailState((current) => ({
      ...current,
      [`${id}-${kind}`]: response.ok ? "sent" : "failed",
    }));
  }

  async function generateInvoiceLink(id: string) {
    const link = `${window.location.origin}/invoice/${id}`;
    setGeneratedLinks((current) => ({ ...current, [id]: link }));

    await navigator.clipboard?.writeText(link).catch(() => undefined);
  }

  if (invoices.length === 0) {
    return (
      <div className="px-6 py-12 text-center">
        <p className="text-[16px] font-semibold text-black">No invoices yet</p>
        <p className="mt-2 text-[14px] text-[#727780]">
          Create your first invoice to start tracking payments.
        </p>
        <Link
          href="/create-invoice"
          className="mt-6 inline-flex h-10 items-center rounded-md bg-[#111827] px-5 text-[14px] font-semibold text-white shadow-sm transition hover:bg-[#1f2937]"
        >
          Create Invoice
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[920px] border-collapse text-left">
        <thead>
          <tr className="border-b border-[#eeeeea] bg-[#fbfbfa] text-[12px] font-semibold uppercase tracking-[0.08em] text-[#858991]">
            <th className="w-[14%] px-6 py-4 font-semibold">Invoice #</th>
            <th className="w-[26%] px-6 py-4 font-semibold">Client</th>
            <th className="w-[14%] px-6 py-4 font-semibold">Amount</th>
            <th className="w-[16%] px-6 py-4 font-semibold">Date</th>
            <th className="w-[14%] px-6 py-4 font-semibold">Status</th>
            <th className="w-[34%] px-6 py-4 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {invoices.map((invoice) => (
            <tr
              key={invoice.id}
              className="border-b border-[#f0f0ec] text-[14px] text-[#222222] transition hover:bg-[#fbfbfa] last:border-b-0"
            >
              <td className="px-6 py-5 font-semibold text-[#465b86]">
                <Link href={`/invoices/${invoice.id}`} className="hover:text-black">
                  {invoice.number}
                </Link>
                {generatedLinks[invoice.id] ? (
                  <a
                    href={generatedLinks[invoice.id]}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 block max-w-[240px] truncate text-[12px] font-medium text-[#167345] hover:text-[#0f5132]"
                  >
                    {generatedLinks[invoice.id]}
                  </a>
                ) : null}
              </td>
              <td className="px-6 py-5 text-[#2d3138]">{invoice.client.name}</td>
              <td className="px-6 py-5 font-semibold text-black">
                {formatMoney(calculateInvoiceTotals(invoice).total)}
              </td>
              <td className="px-6 py-5 text-[#6f737b]">
                {formatInvoiceDate(invoice.issueDate)}
              </td>
              <td className="px-6 py-5">
                <span
                  className={`inline-flex h-7 items-center rounded-md px-3 text-[12px] font-semibold ring-1 ring-inset ${getStatusClass(invoice.status)}`}
                >
                  {invoice.status}
                </span>
              </td>
              <td className="px-6 py-4">
                <div className="flex min-w-[560px] items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => sendInvoiceEmail(invoice.id, "invoice")}
                    className="h-8 rounded-md border border-[#e6e7e3] bg-white px-3 text-[12px] font-medium text-[#222222] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:bg-[#f7f7f5]"
                  >
                    {emailState[`${invoice.id}-invoice`] === "sending"
                      ? "Sending"
                      : emailState[`${invoice.id}-invoice`] === "sent"
                        ? "Sent"
                        : "Send"}
                  </button>
                  <button
                    type="button"
                    onClick={() => sendInvoiceEmail(invoice.id, "reminder")}
                    className="h-8 rounded-md border border-[#e6e7e3] bg-white px-3 text-[12px] font-medium text-[#222222] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:bg-[#f7f7f5]"
                  >
                    {emailState[`${invoice.id}-reminder`] === "sending"
                      ? "Sending"
                      : emailState[`${invoice.id}-reminder`] === "sent"
                        ? "Reminder Sent"
                        : "Reminder"}
                  </button>
                  <button
                    type="button"
                    onClick={() => generateInvoiceLink(invoice.id)}
                    className="h-8 whitespace-nowrap rounded-md border border-[#d5eadf] bg-[#f3fbf7] px-3 text-[12px] font-medium text-[#167345] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:bg-[#e8f8ef]"
                  >
                    {generatedLinks[invoice.id] ? "Link Generated" : "Generate Invoice Link"}
                  </button>
                  <Link
                    href={`/create-invoice?id=${invoice.id}`}
                    className="inline-flex h-8 items-center rounded-md border border-[#e6e7e3] bg-white px-3 text-[12px] font-medium text-[#222222] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:bg-[#f7f7f5]"
                  >
                    Edit
                  </Link>
                  {invoice.status !== "paid" ? (
                    <a
                      href={`/api/invoices/${invoice.id}/pay/stripe`}
                      className="inline-flex h-8 items-center rounded-md border border-[#d5eadf] bg-[#f3fbf7] px-3 text-[12px] font-medium text-[#167345] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:bg-[#e8f8ef]"
                    >
                      Pay Now
                    </a>
                  ) : null}
                  <a
                    href={`/api/invoices/${invoice.id}/pdf`}
                    className="inline-flex h-8 items-center rounded-md border border-[#e6e7e3] bg-white px-3 text-[12px] font-medium text-[#222222] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:bg-[#f7f7f5]"
                  >
                    PDF
                  </a>
                  <button
                    type="button"
                    className="h-8 rounded-md border border-[#f0d6da] bg-white px-3 text-[12px] font-medium text-[#b65a65] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:bg-[#fff7f8]"
                    onClick={() => deleteInvoice(invoice.id)}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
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
