"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  createLineItem,
  type Invoice,
  type InvoiceLineItem,
  type InvoiceParty,
} from "../lib/invoice";

type SaveState = "idle" | "saving" | "saved" | "failed";

export function CreateInvoiceForm({
  initialInvoice = null,
  sender,
}: {
  initialInvoice?: Invoice | null;
  sender: InvoiceParty;
}) {
  const router = useRouter();
  const isEditing = Boolean(initialInvoice?.id);
  const [invoiceNumber, setInvoiceNumber] = useState(initialInvoice?.number ?? "INV-3021");
  const [issueDate, setIssueDate] = useState(initialInvoice?.issueDate ?? "2025-03-09");
  const [dueDate, setDueDate] = useState(initialInvoice?.dueDate ?? "2025-04-08");
  const [clientName, setClientName] = useState(initialInvoice?.client.name ?? "");
  const [clientEmail, setClientEmail] = useState(initialInvoice?.client.email ?? "");
  const [items, setItems] = useState<InvoiceLineItem[]>(
    initialInvoice?.items.length
      ? initialInvoice.items
      : [
          {
            ...createLineItem(),
            description: "",
            quantity: 1,
            rate: 0,
          },
        ],
  );
  const [saveState, setSaveState] = useState<SaveState>("idle");

  const total = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity * item.rate, 0),
    [items],
  );

  function updateItem(id: string, field: "description" | "quantity" | "rate", value: string) {
    setSaveState("idle");
    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              [field]: field === "description" ? value : readPositiveNumber(value),
            }
          : item,
      ),
    );
  }

  function addItem() {
    setSaveState("idle");
    setItems((current) => [
      ...current,
      {
        ...createLineItem(),
        description: "",
        quantity: 1,
        rate: 0,
      },
    ]);
  }

  function removeItem(id: string) {
    setSaveState("idle");
    setItems((current) => (current.length > 1 ? current.filter((item) => item.id !== id) : current));
  }

  async function saveInvoice() {
    setSaveState("saving");

    const invoice: Invoice = {
      id: initialInvoice?.id ?? "new",
      clientId: initialInvoice?.clientId,
      recurringInvoiceId: initialInvoice?.recurringInvoiceId,
      number: invoiceNumber,
      issueDate,
      dueDate,
      status: initialInvoice?.status ?? "draft",
      sender: initialInvoice?.sender ?? sender,
      client: {
        name: clientName,
        email: clientEmail,
        address: initialInvoice?.client.address ?? "",
        phone: initialInvoice?.client.phone ?? "",
      },
      items,
      taxRate: initialInvoice?.taxRate ?? 0,
      notes: initialInvoice?.notes ?? "",
      terms: initialInvoice?.terms ?? "",
      paymentUrl: initialInvoice?.paymentUrl ?? "",
    };

    try {
      const response = await fetch(
        isEditing ? `/api/invoices/${initialInvoice?.id}` : "/api/invoices",
        {
          method: isEditing ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(invoice),
        },
      );

      if (!response.ok) {
        setSaveState("failed");
        return;
      }

      const data = (await response.json()) as { invoice: Invoice };
      setSaveState("saved");
      router.push(`/invoices/${data.invoice.id}`);
    } catch {
      setSaveState("failed");
    }
  }

  return (
    <div className="mx-auto mt-6 max-w-[980px] space-y-4">
      <section className="overflow-hidden rounded-lg border border-[#e6e7e3] bg-white shadow-[0_12px_32px_rgba(17,24,39,0.06)]">
        <div className="border-b border-[#eeeeea] px-5 py-4">
          <h2 className="text-[16px] font-semibold leading-none text-black">Invoice Details</h2>
          <p className="mt-1.5 text-[12px] text-[#7a7f87]">
            Basic customer and billing information.
          </p>
        </div>

        <div className="grid gap-4 px-5 py-5 md:grid-cols-2">
          <label className="grid gap-2">
            <span className="text-[12px] font-semibold text-[#454a53]">Invoice Number</span>
            <input
              value={invoiceNumber}
              onChange={(event) => {
                setSaveState("idle");
                setInvoiceNumber(event.target.value);
              }}
              className="h-9 w-full rounded-md border border-[#dddeda] bg-white px-3 text-[13px] text-[#22252b] outline-none transition focus:border-[#111827] focus:ring-4 focus:ring-[#111827]/5"
            />
          </label>

          <label className="grid gap-2">
            <span className="text-[12px] font-semibold text-[#454a53]">Issue Date</span>
            <input
              type="date"
              value={issueDate}
              onChange={(event) => {
                setSaveState("idle");
                setIssueDate(event.target.value);
              }}
              className="h-9 w-full rounded-md border border-[#dddeda] bg-white px-3 text-[13px] text-[#22252b] outline-none transition focus:border-[#111827] focus:ring-4 focus:ring-[#111827]/5"
            />
          </label>

          <label className="grid gap-2">
            <span className="text-[12px] font-semibold text-[#454a53]">Client Name</span>
            <input
              value={clientName}
              onChange={(event) => {
                setSaveState("idle");
                setClientName(event.target.value);
              }}
              className="h-9 w-full rounded-md border border-[#dddeda] bg-white px-3 text-[13px] text-[#22252b] outline-none transition focus:border-[#111827] focus:ring-4 focus:ring-[#111827]/5"
            />
          </label>

          <label className="grid gap-2">
            <span className="text-[12px] font-semibold text-[#454a53]">Due Date</span>
            <input
              type="date"
              value={dueDate}
              onChange={(event) => {
                setSaveState("idle");
                setDueDate(event.target.value);
              }}
              className="h-9 w-full rounded-md border border-[#dddeda] bg-white px-3 text-[13px] text-[#22252b] outline-none transition focus:border-[#111827] focus:ring-4 focus:ring-[#111827]/5"
            />
          </label>

          <label className="grid gap-2 md:col-span-2">
            <span className="text-[12px] font-semibold text-[#454a53]">Client Email</span>
            <input
              type="email"
              value={clientEmail}
              onChange={(event) => {
                setSaveState("idle");
                setClientEmail(event.target.value);
              }}
              className="h-9 w-full rounded-md border border-[#dddeda] bg-white px-3 text-[13px] text-[#22252b] outline-none transition focus:border-[#111827] focus:ring-4 focus:ring-[#111827]/5"
            />
          </label>
        </div>
      </section>

      <section className="overflow-hidden rounded-lg border border-[#e6e7e3] bg-white shadow-[0_12px_32px_rgba(17,24,39,0.06)]">
        <div className="flex flex-col gap-3 border-b border-[#eeeeea] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[16px] font-semibold leading-none text-black">Line Items</h2>
            <p className="mt-1.5 text-[12px] text-[#7a7f87]">
              Add the products or services for this invoice.
            </p>
          </div>
          <button
            type="button"
            onClick={addItem}
            className="inline-flex h-9 items-center justify-center rounded-md border border-[#e2e3df] bg-white px-4 text-[13px] font-semibold text-[#242832] shadow-sm transition hover:bg-[#fafafa]"
          >
            Add Item
          </button>
        </div>

        <div className="overflow-x-auto">
          <div className="min-w-[720px]">
            <div className="grid grid-cols-[minmax(240px,1fr)_90px_110px_125px_36px] gap-2 border-b border-[#eeeeea] bg-[#fbfbfa] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#858991]">
              <span>Description</span>
              <span>Quantity</span>
              <span>Rate</span>
              <span>Amount</span>
              <span />
            </div>

          {items.map((item) => (
            <div
              key={item.id}
                className="grid grid-cols-[minmax(240px,1fr)_90px_110px_125px_36px] gap-2 border-b border-[#f0f0ec] px-5 py-3 last:border-b-0"
            >
              <input
                value={item.description}
                placeholder="Item description"
                onChange={(event) => updateItem(item.id, "description", event.target.value)}
                  className="h-9 rounded-md border border-[#dddeda] bg-white px-3 text-[13px] text-[#22252b] outline-none transition placeholder:text-[#9aa0a8] focus:border-[#111827] focus:ring-4 focus:ring-[#111827]/5"
              />
              <input
                type="number"
                min="0"
                value={item.quantity}
                onChange={(event) => updateItem(item.id, "quantity", event.target.value)}
                  className="h-9 rounded-md border border-[#dddeda] bg-white px-3 text-[13px] text-[#22252b] outline-none transition focus:border-[#111827] focus:ring-4 focus:ring-[#111827]/5"
              />
              <input
                type="number"
                min="0"
                value={item.rate}
                onChange={(event) => updateItem(item.id, "rate", event.target.value)}
                  className="h-9 rounded-md border border-[#dddeda] bg-white px-3 text-[13px] text-[#22252b] outline-none transition focus:border-[#111827] focus:ring-4 focus:ring-[#111827]/5"
              />
              <input
                readOnly
                  value={formatCurrency(item.quantity * item.rate)}
                  className="h-9 rounded-md border border-[#e4e5e1] bg-[#f5f7f8] px-3 text-[13px] font-semibold text-[#22252b] outline-none"
              />
              <button
                type="button"
                onClick={() => removeItem(item.id)}
                  className="flex h-9 items-center justify-center rounded-md text-[20px] font-light text-[#c7828c] transition hover:bg-[#fff7f8]"
                aria-label="Remove line item"
              >
                ×
              </button>
            </div>
          ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#eeeeea] bg-[#fbfbfa] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[12px] font-medium text-[#7a7f87]">Invoice total</p>
            <p className="mt-1 text-[23px] font-bold leading-none text-black">
              {formatCurrency(total)}
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:items-end">
            <button
              type="button"
              onClick={saveInvoice}
              className="inline-flex h-9 items-center justify-center rounded-md bg-[#111827] px-4 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#1f2937]"
            >
              {saveState === "saving"
                ? "Saving..."
                : isEditing
                  ? "Update Invoice"
                  : "Save Invoice"}
            </button>
            {saveState === "saved" ? (
              <p className="text-[12px] font-medium text-emerald-700">
                Invoice {isEditing ? "updated" : "saved"} successfully.
              </p>
            ) : null}
            {saveState === "failed" ? (
              <p className="text-[12px] font-medium text-rose-700">
                Invoice could not be saved. Check your MongoDB connection.
              </p>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}

function readPositiveNumber(value: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}
