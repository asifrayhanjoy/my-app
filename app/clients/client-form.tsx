"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { emptyClient, type Client } from "../lib/client";

type ClientFormProps = {
  initialClient?: Client;
};

type SaveState = "idle" | "saving" | "failed";

export function ClientForm({ initialClient }: ClientFormProps) {
  const router = useRouter();
  const [client, setClient] = useState(initialClient ?? emptyClient);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const isEditing = Boolean(initialClient?.id && initialClient.id !== "new");

  function updateClient(field: keyof Client, value: string) {
    setSaveState("idle");
    setClient((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function saveClient() {
    setSaveState("saving");

    try {
      const response = await fetch(isEditing ? `/api/clients/${client.id}` : "/api/clients", {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(client),
      });

      if (!response.ok) {
        setSaveState("failed");
        return;
      }

      const data = (await response.json()) as { client: Client };
      router.push(`/clients/${data.client.id}`);
    } catch {
      setSaveState("failed");
    }
  }

  return (
    <section className="rounded-xl border border-[#e6e7e3] bg-white shadow-[0_18px_45px_rgba(17,24,39,0.07)]">
      <div className="border-b border-[#eeeeea] px-6 py-5">
        <h2 className="text-[18px] font-semibold leading-none text-black">Client Details</h2>
        <p className="mt-2 text-[13px] text-[#7a7f87]">
          Store contact information for invoices and recurring billing.
        </p>
      </div>

      <div className="grid gap-5 px-6 py-6 md:grid-cols-2">
        <Field
          label="Name / Business Name"
          value={client.name}
          onChange={(value) => updateClient("name", value)}
        />
        <Field
          label="Email"
          type="email"
          value={client.email}
          onChange={(value) => updateClient("email", value)}
        />
        <Field
          label="Phone Number"
          value={client.phone}
          onChange={(value) => updateClient("phone", value)}
        />
        <label className="grid gap-2 md:row-span-2">
          <span className="text-[13px] font-semibold text-[#454a53]">Address</span>
          <textarea
            value={client.address}
            onChange={(event) => updateClient("address", event.target.value)}
            className="min-h-[122px] rounded-md border border-[#dddeda] bg-white px-3 py-2 text-[14px] leading-6 text-[#22252b] outline-none transition focus:border-[#111827] focus:ring-4 focus:ring-[#111827]/5"
          />
        </label>
      </div>

      <div className="flex flex-col gap-3 border-t border-[#eeeeea] bg-[#fbfbfa] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        {saveState === "failed" ? (
          <p className="text-[13px] font-medium text-rose-700">
            Client could not be saved. Check your MongoDB connection.
          </p>
        ) : (
          <p className="text-[13px] text-[#7a7f87]">Saved clients can be used for invoices.</p>
        )}
        <button
          type="button"
          onClick={saveClient}
          className="inline-flex h-10 items-center justify-center rounded-md bg-[#111827] px-5 text-[14px] font-semibold text-white shadow-sm transition hover:bg-[#1f2937]"
        >
          {saveState === "saving" ? "Saving..." : isEditing ? "Save Changes" : "Add Client"}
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
