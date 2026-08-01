"use client";

import { useState } from "react";

type SendState = "idle" | "sending" | "sent" | "failed";

export function EmailTestForm() {
  const [to, setTo] = useState("");
  const [sendState, setSendState] = useState<SendState>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function sendTestEmail() {
    setSendState("sending");
    setErrorMessage("");

    const response = await fetch("/api/admin/email-test", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ to }),
    });

    if (response.ok) {
      setSendState("sent");
      return;
    }

    const data = (await response.json().catch(() => null)) as { error?: string } | null;
    setErrorMessage(data?.error ?? "Test email failed. Check your email environment variables.");
    setSendState("failed");
  }

  return (
    <section className="mt-8 rounded-xl border border-[#e6e7e3] bg-white shadow-[0_18px_45px_rgba(17,24,39,0.07)]">
      <div className="border-b border-[#eeeeea] px-6 py-5">
        <h2 className="text-[18px] font-semibold leading-none text-black">Send Test Email</h2>
        <p className="mt-2 text-[13px] text-[#7a7f87]">
          Use your own email address for testing.
        </p>
      </div>

      <div className="grid gap-4 px-6 py-6">
        <label className="grid gap-2">
          <span className="text-[13px] font-semibold text-[#454a53]">Test Recipient</span>
          <input
            type="email"
            value={to}
            onChange={(event) => setTo(event.target.value)}
            className="h-11 rounded-md border border-[#dddeda] bg-white px-3 text-[14px] text-[#22252b] outline-none transition focus:border-[#111827] focus:ring-4 focus:ring-[#111827]/5"
            placeholder="admin@example.com"
          />
        </label>
      </div>

      <div className="flex items-center justify-between border-t border-[#eeeeea] bg-[#fbfbfa] px-6 py-5">
        <p className="text-[13px] text-[#7a7f87]">
          {sendState === "sent"
            ? "Test email sent."
            : sendState === "failed"
              ? errorMessage
              : "This will not email any clients."}
        </p>
        <button
          type="button"
          onClick={sendTestEmail}
          className="inline-flex h-10 items-center rounded-md bg-[#111827] px-5 text-[14px] font-semibold text-white shadow-sm transition hover:bg-[#1f2937]"
        >
          {sendState === "sending" ? "Sending..." : "Send Test"}
        </button>
      </div>
    </section>
  );
}
