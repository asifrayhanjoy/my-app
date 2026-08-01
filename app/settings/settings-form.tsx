"use client";

import { useState } from "react";
import type { BusinessProfile } from "../lib/user";

type SaveState = "idle" | "saving" | "saved" | "failed";

export function SettingsForm({ initialBusiness }: { initialBusiness: BusinessProfile }) {
  const [business, setBusiness] = useState(initialBusiness);
  const [saveState, setSaveState] = useState<SaveState>("idle");

  function updateBusiness(field: keyof BusinessProfile, value: string) {
    setSaveState("idle");
    setBusiness((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function uploadLogo(file: File | undefined) {
    if (!file) {
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateBusiness("logoUrl", reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function saveSettings() {
    setSaveState("saving");

    const response = await fetch("/api/settings", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(business),
    });

    setSaveState(response.ok ? "saved" : "failed");
  }

  return (
    <section className="rounded-xl border border-[#e6e7e3] bg-white shadow-[0_18px_45px_rgba(17,24,39,0.07)]">
      <div className="border-b border-[#eeeeea] px-6 py-5">
        <h2 className="text-[18px] font-semibold leading-none text-black">Business Details</h2>
        <p className="mt-2 text-[13px] text-[#7a7f87]">
          These details appear as the sender on new invoices.
        </p>
      </div>

      <div className="grid gap-5 px-6 py-6 md:grid-cols-2">
        <Field
          label="Business Name"
          value={business.name}
          onChange={(value) => updateBusiness("name", value)}
        />
        <Field
          label="Logo URL"
          value={business.logoUrl}
          onChange={(value) => updateBusiness("logoUrl", value)}
        />
        <label className="grid gap-2 md:col-span-2">
          <span className="text-[13px] font-semibold text-[#454a53]">Upload Logo</span>
          <input
            type="file"
            accept="image/*"
            onChange={(event) => uploadLogo(event.target.files?.[0])}
            className="rounded-md border border-[#dddeda] bg-white px-3 py-2 text-[14px] text-[#22252b] outline-none transition file:mr-4 file:rounded-md file:border-0 file:bg-[#111827] file:px-3 file:py-2 file:text-[13px] file:font-semibold file:text-white focus:border-[#111827] focus:ring-4 focus:ring-[#111827]/5"
          />
          {business.logoUrl ? (
            <img
              src={business.logoUrl}
              alt="Business logo preview"
              className="mt-2 max-h-16 max-w-[180px] rounded-md border border-[#e6e7e3] bg-white object-contain p-2"
            />
          ) : null}
        </label>
        <Field
          label="Email"
          type="email"
          value={business.email}
          onChange={(value) => updateBusiness("email", value)}
        />
        <Field
          label="Phone Number"
          value={business.phone}
          onChange={(value) => updateBusiness("phone", value)}
        />
        <label className="grid gap-2 md:col-span-2">
          <span className="text-[13px] font-semibold text-[#454a53]">Address</span>
          <textarea
            value={business.address}
            onChange={(event) => updateBusiness("address", event.target.value)}
            className="min-h-[122px] rounded-md border border-[#dddeda] bg-white px-3 py-2 text-[14px] leading-6 text-[#22252b] outline-none transition focus:border-[#111827] focus:ring-4 focus:ring-[#111827]/5"
          />
        </label>
      </div>

      <div className="flex flex-col gap-3 border-t border-[#eeeeea] bg-[#fbfbfa] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13px] text-[#7a7f87]">
          {saveState === "saved"
            ? "Settings saved."
            : saveState === "failed"
              ? "Settings could not be saved."
              : "Existing invoices keep the sender details they were created with."}
        </p>
        <button
          type="button"
          onClick={saveSettings}
          className="inline-flex h-10 items-center justify-center rounded-md bg-[#111827] px-5 text-[14px] font-semibold text-white shadow-sm transition hover:bg-[#1f2937]"
        >
          {saveState === "saving" ? "Saving..." : "Save Settings"}
        </button>
      </div>
    </section>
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
