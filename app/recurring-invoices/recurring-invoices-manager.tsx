"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Client } from "../lib/client";
import {
  calculateInvoiceTotals,
  createLineItem,
  formatInvoiceDate,
  formatMoney,
  type Invoice,
} from "../lib/invoice";
import type { RecurringInterval, RecurringInvoice } from "../lib/recurring-invoice";

type ManagerProps = {
  clients: Client[];
  initialRecurringInvoices: RecurringInvoice[];
  initialInvoiceHistoryByRecurringId: Record<string, Invoice[]>;
};

type SaveState = "idle" | "saving" | "failed";
type EmailState = Record<string, "idle" | "sending" | "sent" | "failed">;

export function RecurringInvoicesManager({
  clients,
  initialRecurringInvoices,
  initialInvoiceHistoryByRecurringId,
}: ManagerProps) {
  const [recurringInvoices, setRecurringInvoices] = useState(initialRecurringInvoices);
  const [invoiceHistoryByRecurringId, setInvoiceHistoryByRecurringId] = useState(
    initialInvoiceHistoryByRecurringId,
  );
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [name, setName] = useState("Monthly service invoice");
  const [clientId, setClientId] = useState(clients[0]?.id ?? "");
  const [interval, setInterval] = useState<RecurringInterval>("monthly");
  const [nextSendAt, setNextSendAt] = useState(new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState("Monthly service");
  const [quantity, setQuantity] = useState(1);
  const [rate, setRate] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [sendImmediately, setSendImmediately] = useState(false);
  const [emailState, setEmailState] = useState<EmailState>({});

  const selectedClient = useMemo(
    () => clients.find((client) => client.id === clientId),
    [clientId, clients],
  );

  async function saveRecurringInvoice() {
    if (!selectedClient) {
      setSaveState("failed");
      return;
    }

    setSaveState("saving");

    const invoice: Invoice = {
      id: "new",
      clientId: selectedClient.id,
      number: `REC-${Date.now()}`,
      issueDate: nextSendAt,
      dueDate: nextSendAt,
      status: "sent",
      sender: {
        name: "",
        email: "",
        address: "",
        phone: "",
      },
      client: {
        name: selectedClient.name,
        email: selectedClient.email,
        address: selectedClient.address,
        phone: selectedClient.phone,
      },
      items: [
        {
          ...createLineItem(),
          description,
          quantity,
          rate,
        },
      ],
      taxRate: 0,
      notes: "",
      terms: "",
      paymentUrl: "",
    };

    const response = await fetch(
      editingId ? `/api/recurring-invoices/${editingId}` : "/api/recurring-invoices",
      {
      method: editingId ? "PATCH" : "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: editingId ?? "new",
        name,
        interval,
        nextSendAt,
        active: true,
        invoice,
      }),
      },
    );

    if (!response.ok) {
      setSaveState("failed");
      return;
    }

    const data = (await response.json()) as { recurringInvoice: RecurringInvoice };

    if (sendImmediately) {
      const emailResponse = await fetch(`/api/recurring-invoices/${data.recurringInvoice.id}/email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ kind: "invoice" }),
      });

      if (emailResponse.ok) {
        const emailData = (await emailResponse.json().catch(() => null)) as {
          invoice?: Invoice;
        } | null;

        if (emailData?.invoice) {
          addInvoiceToHistory(data.recurringInvoice.id, emailData.invoice);
        }
      }
    }

    setRecurringInvoices((current) =>
      editingId
        ? current.map((item) =>
            item.id === data.recurringInvoice.id ? data.recurringInvoice : item,
          )
        : [data.recurringInvoice, ...current],
    );
    clearForm();
    setSaveState("idle");
  }

  async function sendRecurringEmail(id: string, kind: "invoice" | "reminder") {
    setEmailState((current) => ({ ...current, [`${id}-${kind}`]: "sending" }));

    const response = await fetch(`/api/recurring-invoices/${id}/email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ kind }),
    });

    if (response.ok && kind === "invoice") {
      const data = (await response.json().catch(() => null)) as { invoice?: Invoice } | null;

      if (data?.invoice) {
        addInvoiceToHistory(id, data.invoice);
      }
    }

    setEmailState((current) => ({
      ...current,
      [`${id}-${kind}`]: response.ok ? "sent" : "failed",
    }));
  }

  async function sendInvoiceReminder(invoiceId: string) {
    setEmailState((current) => ({ ...current, [`${invoiceId}-history-reminder`]: "sending" }));

    const response = await fetch(`/api/invoices/${invoiceId}/email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ kind: "reminder" }),
    });

    setEmailState((current) => ({
      ...current,
      [`${invoiceId}-history-reminder`]: response.ok ? "sent" : "failed",
    }));
  }

  function addInvoiceToHistory(recurringInvoiceId: string, invoice: Invoice) {
    setInvoiceHistoryByRecurringId((current) => {
      const existing = current[recurringInvoiceId] ?? [];

      if (existing.some((item) => item.id === invoice.id)) {
        return current;
      }

      return {
        ...current,
        [recurringInvoiceId]: [invoice, ...existing],
      };
    });
  }

  function editRecurringInvoice(recurringInvoice: RecurringInvoice) {
    const firstItem = recurringInvoice.invoice.items[0];

    setEditingId(recurringInvoice.id);
    setName(recurringInvoice.name);
    setClientId(
      recurringInvoice.invoice.clientId ??
        clients.find((client) => client.email === recurringInvoice.invoice.client.email)?.id ??
        clients[0]?.id ??
        "",
    );
    setInterval(recurringInvoice.interval);
    setNextSendAt(recurringInvoice.nextSendAt);
    setDescription(firstItem?.description ?? "");
    setQuantity(firstItem?.quantity ?? 1);
    setRate(firstItem?.rate ?? 0);
    setSaveState("idle");
  }

  function clearForm() {
    setEditingId(null);
    setName("Monthly service invoice");
    setClientId(clients[0]?.id ?? "");
    setInterval("monthly");
    setNextSendAt(new Date().toISOString().slice(0, 10));
    setDescription("Monthly service");
    setQuantity(1);
    setRate(0);
    setSendImmediately(false);
  }

  async function deleteRecurringInvoice(id: string) {
    const previous = recurringInvoices;
    setRecurringInvoices((current) => current.filter((item) => item.id !== id));

    const response = await fetch(`/api/recurring-invoices/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      setRecurringInvoices(previous);
    }
  }

  return (
    <div className="mx-auto mt-8 grid max-w-[1120px] gap-6 lg:grid-cols-[420px_1fr]">
      <section className="rounded-xl border border-[#e6e7e3] bg-white shadow-[0_18px_45px_rgba(17,24,39,0.07)]">
        <div className="border-b border-[#eeeeea] px-6 py-5">
          <h2 className="text-[18px] font-semibold leading-none text-black">
            {editingId ? "Edit Recurring Invoice" : "New Recurring Invoice"}
          </h2>
          <p className="mt-2 text-[13px] text-[#7a7f87]">
            This creates the scheduled invoice template.
          </p>
        </div>

        <div className="grid gap-4 px-6 py-6">
          <Field label="Template Name" value={name} onChange={setName} />
          <label className="grid gap-2">
            <span className="text-[13px] font-semibold text-[#454a53]">Client</span>
            <select
              value={clientId}
              onChange={(event) => setClientId(event.target.value)}
              className="h-11 rounded-md border border-[#dddeda] bg-white px-3 text-[14px] text-[#22252b] outline-none transition focus:border-[#111827] focus:ring-4 focus:ring-[#111827]/5"
            >
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.name}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-2">
            <span className="text-[13px] font-semibold text-[#454a53]">Interval</span>
            <select
              value={interval}
              onChange={(event) => setInterval(event.target.value as RecurringInterval)}
              className="h-11 rounded-md border border-[#dddeda] bg-white px-3 text-[14px] text-[#22252b] outline-none transition focus:border-[#111827] focus:ring-4 focus:ring-[#111827]/5"
            >
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </label>
          <Field label="Next Send Date" type="date" value={nextSendAt} onChange={setNextSendAt} />
          <Field label="Description" value={description} onChange={setDescription} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Quantity"
              type="number"
              value={String(quantity)}
              onChange={(value) => setQuantity(readPositiveNumber(value))}
            />
            <Field
              label="Rate"
              type="number"
              value={String(rate)}
              onChange={(value) => setRate(readPositiveNumber(value))}
            />
          </div>
          <label className="flex items-center gap-3 rounded-md border border-[#e6e7e3] bg-[#fbfbfa] px-3 py-3 text-[14px] text-[#242832]">
            <input
              type="checkbox"
              checked={sendImmediately}
              onChange={(event) => setSendImmediately(event.target.checked)}
              className="size-4 accent-[#111827]"
            />
            Send this invoice by email immediately after saving
          </label>
        </div>

        <div className="flex items-center justify-between border-t border-[#eeeeea] bg-[#fbfbfa] px-6 py-5">
          <p className="text-[13px] text-[#7a7f87]">
            {saveState === "failed" ? "Recurring invoice could not be saved." : "Emails are sent by the cron route."}
          </p>
          <button
            type="button"
            onClick={saveRecurringInvoice}
            className="inline-flex h-10 items-center rounded-md bg-[#111827] px-5 text-[14px] font-semibold text-white shadow-sm transition hover:bg-[#1f2937]"
          >
            {saveState === "saving" ? "Saving..." : editingId ? "Update" : "Create"}
          </button>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-[#e6e7e3] bg-white shadow-[0_18px_45px_rgba(17,24,39,0.07)]">
        <div className="border-b border-[#eeeeea] px-6 py-5">
          <h2 className="text-[18px] font-semibold leading-none text-black">Scheduled Invoices</h2>
          <p className="mt-2 text-[13px] text-[#7a7f87]">
            {recurringInvoices.length} recurring invoice templates
          </p>
        </div>

        {recurringInvoices.length === 0 ? (
          <div className="px-6 py-10 text-[14px] text-[#727780]">
            No recurring invoices have been created yet.
          </div>
        ) : (
          <div className="divide-y divide-[#f0f0ec]">
            {recurringInvoices.map((recurringInvoice) => (
              <div key={recurringInvoice.id} className="px-6 py-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[15px] font-semibold text-black">{recurringInvoice.name}</p>
                    <p className="mt-1 text-[13px] text-[#727780]">
                      {recurringInvoice.invoice.client.name} · {recurringInvoice.interval} · next{" "}
                      {recurringInvoice.nextSendAt}
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => sendRecurringEmail(recurringInvoice.id, "invoice")}
                      className="h-8 rounded-md border border-[#e6e7e3] bg-white px-3 text-[12px] font-medium text-[#222222] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:bg-[#f7f7f5]"
                    >
                      {emailState[`${recurringInvoice.id}-invoice`] === "sending"
                        ? "Sending"
                        : emailState[`${recurringInvoice.id}-invoice`] === "sent"
                          ? "Sent"
                          : "Send"}
                    </button>
                    <button
                      type="button"
                      onClick={() => sendRecurringEmail(recurringInvoice.id, "reminder")}
                      className="h-8 rounded-md border border-[#e6e7e3] bg-white px-3 text-[12px] font-medium text-[#222222] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:bg-[#f7f7f5]"
                    >
                      {emailState[`${recurringInvoice.id}-reminder`] === "sending"
                        ? "Sending"
                        : emailState[`${recurringInvoice.id}-reminder`] === "sent"
                          ? "Reminder Sent"
                          : "Reminder"}
                    </button>
                    <button
                      type="button"
                      onClick={() => editRecurringInvoice(recurringInvoice)}
                      className="h-8 rounded-md border border-[#e6e7e3] bg-white px-3 text-[12px] font-medium text-[#222222] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:bg-[#f7f7f5]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteRecurringInvoice(recurringInvoice.id)}
                      className="h-8 rounded-md border border-[#f0d6da] bg-white px-3 text-[12px] font-medium text-[#b65a65] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:bg-[#fff7f8]"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <RecurringInvoiceHistory
                  invoices={invoiceHistoryByRecurringId[recurringInvoice.id] ?? []}
                  emailState={emailState}
                  onSendReminder={sendInvoiceReminder}
                />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="grid gap-2">
      <span className="text-[13px] font-semibold text-[#454a53]">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 rounded-md border border-[#dddeda] bg-white px-3 text-[14px] text-[#22252b] outline-none transition focus:border-[#111827] focus:ring-4 focus:ring-[#111827]/5"
      />
    </label>
  );
}

function RecurringInvoiceHistory({
  invoices,
  emailState,
  onSendReminder,
}: {
  invoices: Invoice[];
  emailState: EmailState;
  onSendReminder: (invoiceId: string) => void;
}) {
  if (invoices.length === 0) {
    return (
      <div className="mt-4 rounded-lg border border-dashed border-[#dfe2e6] bg-[#fbfbfa] px-4 py-4 text-[13px] text-[#727780]">
        No sent invoices for this recurring cycle yet.
      </div>
    );
  }

  return (
    <div className="mt-4 overflow-hidden rounded-lg border border-[#eef0ed] bg-[#fbfbfa]">
      <div className="flex items-center justify-between border-b border-[#eef0ed] px-4 py-3">
        <p className="text-[13px] font-semibold text-[#2d3138]">Sent invoices</p>
        <p className="text-[12px] text-[#858991]">{invoices.length} total</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#eef0ed] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#858991]">
              <th className="px-4 py-3 font-semibold">Invoice</th>
              <th className="px-4 py-3 font-semibold">Sent</th>
              <th className="px-4 py-3 font-semibold">Amount</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((invoice) => (
              <tr key={invoice.id} className="border-b border-[#eef0ed] last:border-b-0">
                <td className="px-4 py-3 text-[13px] font-semibold text-[#465b86]">
                  <Link href={`/invoices/${invoice.id}`} className="hover:text-black">
                    {invoice.number}
                  </Link>
                </td>
                <td className="px-4 py-3 text-[13px] text-[#6f737b]">
                  {formatInvoiceDate(invoice.issueDate)}
                </td>
                <td className="px-4 py-3 text-[13px] font-semibold text-black">
                  {formatMoney(calculateInvoiceTotals(invoice).total)}
                </td>
                <td className="px-4 py-3 text-[13px] text-[#6f737b]">{invoice.status}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Link
                      href={`/invoices/${invoice.id}`}
                      className="inline-flex h-8 items-center rounded-md border border-[#e6e7e3] bg-white px-3 text-[12px] font-medium text-[#222222] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:bg-[#f7f7f5]"
                    >
                      View
                    </Link>
                    <Link
                      href={`/create-invoice?id=${invoice.id}`}
                      className="inline-flex h-8 items-center rounded-md border border-[#e6e7e3] bg-white px-3 text-[12px] font-medium text-[#222222] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:bg-[#f7f7f5]"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => onSendReminder(invoice.id)}
                      className="h-8 rounded-md border border-[#e6e7e3] bg-white px-3 text-[12px] font-medium text-[#222222] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:bg-[#f7f7f5]"
                    >
                      {emailState[`${invoice.id}-history-reminder`] === "sending"
                        ? "Sending"
                        : emailState[`${invoice.id}-history-reminder`] === "sent"
                          ? "Sent"
                          : "Reminder"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function readPositiveNumber(value: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}
