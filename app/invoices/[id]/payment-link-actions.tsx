"use client";

import Link from "next/link";
import { useState } from "react";

type SendState = "idle" | "sending" | "sent" | "failed" | "copied";

export function PaymentLinkActions({ invoiceId }: { invoiceId: string }) {
  const [sendState, setSendState] = useState<SendState>("idle");
  const paymentPath = `/invoice/${invoiceId}`;

  async function sendPaymentLink() {
    setSendState("sending");

    const response = await fetch(`/api/invoices/${invoiceId}/email`, {
      method: "POST",
    });

    setSendState(response.ok ? "sent" : "failed");
  }

  async function copyPaymentLink() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${paymentPath}`);
      setSendState("copied");
    } catch {
      setSendState("failed");
    } finally {
      window.setTimeout(() => setSendState("idle"), 1800);
    }
  }

  return (
    <div className="mt-6 space-y-3">
      <button
        type="button"
        onClick={sendPaymentLink}
        className="h-10 w-full rounded-md bg-[#111827] text-[14px] font-semibold text-white shadow-sm transition hover:bg-[#1f2937]"
      >
        {sendState === "sending"
          ? "Sending..."
          : sendState === "sent"
            ? "Payment Link Sent"
            : sendState === "failed"
              ? "Send Failed"
              : sendState === "copied"
                ? "Payment Link Copied"
                : "Send Payment Link"}
      </button>
      <button
        type="button"
        onClick={copyPaymentLink}
        className="h-10 w-full rounded-md border border-[#e2e3df] bg-white text-[14px] font-semibold text-[#242832] shadow-sm transition hover:bg-[#fafafa]"
      >
        {sendState === "copied"
          ? "Copied"
          : sendState === "failed"
            ? "Copy Failed"
            : "Copy Payment Link"}
      </button>
      <Link
        href={paymentPath}
        target="_blank"
        className="inline-flex h-10 w-full items-center justify-center rounded-md border border-[#e2e3df] bg-white text-[14px] font-semibold text-[#242832] shadow-sm transition hover:bg-[#fafafa]"
      >
        Open Payment Page
      </Link>
    </div>
  );
}
