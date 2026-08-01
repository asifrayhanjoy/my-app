"use client";

import { useMemo, useState } from "react";
import { InvoiceDocument } from "./components/InvoiceDocument";
import {
  calculateInvoiceTotals,
  createLineItem,
  defaultInvoice,
  encodeInvoiceForUrl,
  formatMoney,
  type Invoice,
  type InvoiceLineItem,
  type InvoiceParty,
} from "./lib/invoice";
import { buildInvoicePdf } from "./lib/pdf";

type PartyKey = "sender" | "client";
type PartyField = keyof InvoiceParty;
type TextField = "number" | "issueDate" | "dueDate" | "notes" | "terms" | "paymentUrl";
type ItemField = keyof Pick<InvoiceLineItem, "description" | "quantity" | "rate">;
type CopyState = "idle" | "copied" | "failed";
type SaveState = "idle" | "saving" | "saved" | "failed";

const inputClass =
  "h-10 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";
const textareaClass =
  "min-h-24 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm leading-6 text-zinc-950 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";
const buttonClass =
  "inline-flex h-10 items-center justify-center gap-2 rounded-md border border-zinc-300 bg-white px-3 text-sm font-semibold text-zinc-800 transition hover:border-zinc-400 hover:bg-zinc-50";
const primaryButtonClass =
  "inline-flex h-10 items-center justify-center gap-2 rounded-md bg-emerald-700 px-3 text-sm font-semibold text-white transition hover:bg-emerald-800";

export function InvoiceGenerator({ initialInvoice }: { initialInvoice?: Invoice } = {}) {
  const [invoice, setInvoice] = useState<Invoice>(() =>
    cloneInvoice(initialInvoice ?? defaultInvoice),
  );
  const [savedInvoiceId, setSavedInvoiceId] = useState<string | null>(
    initialInvoice?.id ?? null,
  );
  const [saveState, setSaveState] = useState<SaveState>(initialInvoice ? "saved" : "idle");
  const [copyState, setCopyState] = useState<CopyState>("idle");

  const generatedInvoice = useMemo<Invoice>(
    () => ({
      ...invoice,
      status: invoice.status === "paid" ? "paid" : "sent",
    }),
    [invoice],
  );
  const totals = useMemo(() => calculateInvoiceTotals(generatedInvoice), [generatedInvoice]);
  const encodedPreviewHref = useMemo(
    () => `/invoice?data=${encodeInvoiceForUrl(generatedInvoice)}`,
    [generatedInvoice],
  );
  const portalHref = savedInvoiceId ? `/invoice/${savedInvoiceId}` : "";

  function updateParty(party: PartyKey, field: PartyField, value: string) {
    setSaveState("idle");
    setInvoice((current) => ({
      ...current,
      [party]: {
        ...current[party],
        [field]: value,
      },
    }));
  }

  function updateTextField(field: TextField, value: string) {
    setSaveState("idle");
    setInvoice((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function updateTaxRate(value: string) {
    setSaveState("idle");
    setInvoice((current) => ({
      ...current,
      taxRate: readPositiveNumber(value),
    }));
  }

  function updateItem(id: string, field: ItemField, value: string) {
    setSaveState("idle");
    setInvoice((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.id === id
          ? {
              ...item,
              [field]: field === "description" ? value : readPositiveNumber(value),
            }
          : item,
      ),
    }));
  }

  function addLineItem() {
    setSaveState("idle");
    setInvoice((current) => ({
      ...current,
      items: [...current.items, createLineItem()],
    }));
  }

  function removeLineItem(id: string) {
    setSaveState("idle");
    setInvoice((current) => ({
      ...current,
      items: current.items.length > 1 ? current.items.filter((item) => item.id !== id) : current.items,
    }));
  }

  async function saveInvoice(): Promise<Invoice | null> {
    setSaveState("saving");

    try {
      const response = await fetch(
        savedInvoiceId ? `/api/invoices/${savedInvoiceId}` : "/api/invoices",
        {
          method: savedInvoiceId ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(generatedInvoice),
        },
      );

      if (!response.ok) {
        throw new Error("Unable to save invoice.");
      }

      const data = (await response.json()) as { invoice: Invoice };
      setInvoice(cloneInvoice(data.invoice));
      setSavedInvoiceId(data.invoice.id);
      setSaveState("saved");
      return data.invoice;
    } catch {
      setSaveState("failed");
      return null;
    }
  }

  function downloadPdf() {
    const pdf = buildInvoicePdf(generatedInvoice);
    const blob = new Blob([pdf], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${sanitizeFileName(generatedInvoice.number || "invoice")}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function printInvoice() {
    window.print();
  }

  async function copyPortalLink() {
    if (!navigator.clipboard) {
      setCopyState("failed");
      return;
    }

    try {
      const saved =
        savedInvoiceId && saveState === "saved" ? generatedInvoice : await saveInvoice();
      const href = saved?.id ? `/invoice/${saved.id}` : portalHref || encodedPreviewHref;
      await navigator.clipboard.writeText(`${window.location.origin}${href}`);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    } finally {
      window.setTimeout(() => setCopyState("idle"), 1800);
    }
  }

  async function openPortal() {
    const saved =
      savedInvoiceId && saveState === "saved" ? generatedInvoice : await saveInvoice();
    const href = saved?.id ? `/invoice/${saved.id}` : portalHref || encodedPreviewHref;
    window.open(href, "_blank", "noreferrer");
  }

  return (
    <main className="min-h-screen bg-[#f5f7f4] text-zinc-950">
      <header className="no-print border-b border-zinc-200 bg-white">
        <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-md bg-emerald-700 text-sm font-semibold text-white">
              LL
            </div>
            <div>
              <p className="text-lg font-semibold text-zinc-950">LedgerLink</p>
              <p className="text-sm text-zinc-500">Invoice generator and payment portal</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={buttonClass} onClick={saveInvoice}>
              <span className="button-token" aria-hidden="true">
                DB
              </span>
              {saveState === "saving" ? "Saving" : savedInvoiceId ? "Save changes" : "Save invoice"}
            </button>
            <button type="button" className={buttonClass} onClick={printInvoice}>
              <span className="button-token" aria-hidden="true">
                PR
              </span>
              Print
            </button>
            <button type="button" className={primaryButtonClass} onClick={downloadPdf}>
              <span className="button-token" aria-hidden="true">
                PDF
              </span>
              Download PDF
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-[1500px] gap-6 px-4 py-6 lg:grid-cols-[minmax(0,620px)_minmax(480px,1fr)]">
        <div className="no-print space-y-4">
          <section className="rounded-md border border-zinc-200 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h1 className="text-xl font-semibold text-zinc-950">Invoice setup</h1>
                <p className="mt-1 text-sm leading-6 text-zinc-500">
                  Build the invoice, download the PDF, and share the online payment link.
                </p>
              </div>
              <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-right">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-emerald-700">
                  Total
                </p>
                <p className="text-lg font-semibold text-emerald-950">{formatMoney(totals.total)}</p>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <label className="grid gap-1 text-sm font-medium text-zinc-700">
                <span>Invoice number</span>
                <input
                  className={inputClass}
                  value={invoice.number}
                  onChange={(event) => updateTextField("number", event.target.value)}
                />
              </label>
              <label className="grid gap-1 text-sm font-medium text-zinc-700">
                <span>Issue date</span>
                <input
                  type="date"
                  className={inputClass}
                  value={invoice.issueDate}
                  onChange={(event) => updateTextField("issueDate", event.target.value)}
                />
              </label>
              <label className="grid gap-1 text-sm font-medium text-zinc-700">
                <span>Due date</span>
                <input
                  type="date"
                  className={inputClass}
                  value={invoice.dueDate}
                  onChange={(event) => updateTextField("dueDate", event.target.value)}
                />
              </label>
            </div>
          </section>

          <section className="rounded-md border border-zinc-200 bg-white p-4 shadow-sm">
            <h2 className="text-base font-semibold text-zinc-950">Parties</h2>
            <div className="mt-4 grid gap-5 xl:grid-cols-2">
              <PartyFields
                title="From"
                party={invoice.sender}
                onChange={(field, value) => updateParty("sender", field, value)}
              />
              <PartyFields
                title="Bill to"
                party={invoice.client}
                onChange={(field, value) => updateParty("client", field, value)}
              />
            </div>
          </section>

          <section className="rounded-md border border-zinc-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-zinc-950">Line items</h2>
              <button type="button" className={buttonClass} onClick={addLineItem}>
                <span className="button-token" aria-hidden="true">
                  +
                </span>
                Add item
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {invoice.items.map((item) => (
                <div
                  key={item.id}
                  className="grid gap-3 border-t border-zinc-100 pt-3 md:grid-cols-[minmax(0,1fr)_90px_120px_42px]"
                >
                  <label className="grid gap-1 text-sm font-medium text-zinc-700">
                    <span>Description</span>
                    <input
                      className={inputClass}
                      value={item.description}
                      onChange={(event) => updateItem(item.id, "description", event.target.value)}
                    />
                  </label>
                  <label className="grid gap-1 text-sm font-medium text-zinc-700">
                    <span>Qty</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className={inputClass}
                      value={item.quantity}
                      onChange={(event) => updateItem(item.id, "quantity", event.target.value)}
                    />
                  </label>
                  <label className="grid gap-1 text-sm font-medium text-zinc-700">
                    <span>Rate</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className={inputClass}
                      value={item.rate}
                      onChange={(event) => updateItem(item.id, "rate", event.target.value)}
                    />
                  </label>
                  <button
                    type="button"
                    className="mt-6 flex size-10 items-center justify-center rounded-md border border-zinc-300 text-sm font-semibold text-zinc-500 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-40"
                    onClick={() => removeLineItem(item.id)}
                    disabled={invoice.items.length === 1}
                    aria-label={`Remove ${item.description}`}
                  >
                    x
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-5 grid gap-3 border-t border-zinc-100 pt-4 sm:grid-cols-3">
              <label className="grid gap-1 text-sm font-medium text-zinc-700">
                <span>Tax rate</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className={inputClass}
                  value={invoice.taxRate}
                  onChange={(event) => updateTaxRate(event.target.value)}
                />
              </label>
              <SummaryValue label="Subtotal" value={formatMoney(totals.subtotal)} />
              <SummaryValue label="Tax" value={formatMoney(totals.tax)} />
            </div>
          </section>

          <section className="rounded-md border border-zinc-200 bg-white p-4 shadow-sm">
            <h2 className="text-base font-semibold text-zinc-950">Terms and payment</h2>
            <div className="mt-4 grid gap-3">
              <label className="grid gap-1 text-sm font-medium text-zinc-700">
                <span>Payment link</span>
                <input
                  type="url"
                  className={inputClass}
                  placeholder="https://checkout.example.com/pay/inv-1007"
                  value={invoice.paymentUrl}
                  onChange={(event) => updateTextField("paymentUrl", event.target.value)}
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1 text-sm font-medium text-zinc-700">
                  <span>Notes</span>
                  <textarea
                    className={textareaClass}
                    value={invoice.notes}
                    onChange={(event) => updateTextField("notes", event.target.value)}
                  />
                </label>
                <label className="grid gap-1 text-sm font-medium text-zinc-700">
                  <span>Terms</span>
                  <textarea
                    className={textareaClass}
                    value={invoice.terms}
                    onChange={(event) => updateTextField("terms", event.target.value)}
                  />
                </label>
              </div>
            </div>
          </section>

          <section className="rounded-md border border-zinc-200 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-zinc-950">Online invoice</h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Share this URL with the customer after the invoice is ready.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={buttonClass} onClick={openPortal}>
                  <span className="button-token" aria-hidden="true">
                    GO
                  </span>
                  Open
                </button>
                <button type="button" className={primaryButtonClass} onClick={copyPortalLink}>
                  <span className="button-token" aria-hidden="true">
                    @
                  </span>
                  {copyState === "copied" ? "Copied" : copyState === "failed" ? "Copy failed" : "Copy link"}
                </button>
              </div>
            </div>
            <input
              className={`${inputClass} mt-4 font-mono text-xs`}
              readOnly
              value={portalHref || "Save invoice to generate a database-backed link."}
            />
            {saveState === "failed" ? (
              <p className="mt-2 text-sm font-medium text-rose-700">
                Add MongoDB environment variables before saving invoices.
              </p>
            ) : null}
            {saveState === "saved" ? (
              <p className="mt-2 text-sm font-medium text-emerald-700">
                Invoice saved. The online link now loads from MongoDB.
              </p>
            ) : null}
          </section>
        </div>

        <section className="print-shell self-start lg:sticky lg:top-4">
          <div className="no-print mb-3 flex flex-col gap-3 rounded-md border border-zinc-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-zinc-500">
                Live preview
              </p>
              <p className="text-sm text-zinc-600">PDF and online view use this invoice data.</p>
            </div>
            <p className="rounded-md bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900 ring-1 ring-amber-200">
              {formatMoney(totals.total)} due
            </p>
          </div>
          <InvoiceDocument invoice={generatedInvoice} />
        </section>
      </div>
    </main>
  );
}

function PartyFields({
  title,
  party,
  onChange,
}: {
  title: string;
  party: InvoiceParty;
  onChange: (field: PartyField, value: string) => void;
}) {
  return (
    <fieldset className="grid gap-3">
      <legend className="text-sm font-semibold text-zinc-700">{title}</legend>
      <label className="grid gap-1 text-sm font-medium text-zinc-700">
        <span>Name</span>
        <input className={inputClass} value={party.name} onChange={(event) => onChange("name", event.target.value)} />
      </label>
      <label className="grid gap-1 text-sm font-medium text-zinc-700">
        <span>Email</span>
        <input
          type="email"
          className={inputClass}
          value={party.email}
          onChange={(event) => onChange("email", event.target.value)}
        />
      </label>
      <label className="grid gap-1 text-sm font-medium text-zinc-700">
        <span>Phone</span>
        <input className={inputClass} value={party.phone} onChange={(event) => onChange("phone", event.target.value)} />
      </label>
      <label className="grid gap-1 text-sm font-medium text-zinc-700">
        <span>Address</span>
        <textarea
          className="min-h-20 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm leading-6 text-zinc-950 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
          value={party.address}
          onChange={(event) => onChange("address", event.target.value)}
        />
      </label>
    </fieldset>
  );
}

function SummaryValue({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2">
      <p className="text-xs font-medium uppercase tracking-[0.14em] text-zinc-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-zinc-950">{value}</p>
    </div>
  );
}

function cloneInvoice(invoice: Invoice): Invoice {
  return {
    ...invoice,
    sender: { ...invoice.sender },
    client: { ...invoice.client },
    items: invoice.items.map((item) => ({ ...item })),
  };
}

function readPositiveNumber(value: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

function sanitizeFileName(value: string): string {
  return value.trim().replace(/[^a-z0-9._-]+/gi, "-").replace(/^-+|-+$/g, "") || "invoice";
}
