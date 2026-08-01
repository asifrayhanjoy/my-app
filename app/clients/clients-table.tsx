"use client";

import Link from "next/link";
import { useState } from "react";
import type { Client } from "../lib/client";

export function ClientsTable({ initialClients }: { initialClients: Client[] }) {
  const [clients, setClients] = useState(initialClients);

  async function deleteClient(id: string) {
    const previousClients = clients;
    setClients((current) => current.filter((client) => client.id !== id));

    const response = await fetch(`/api/clients/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      setClients(previousClients);
    }
  }

  if (clients.length === 0) {
    return (
      <div className="px-6 py-12 text-center">
        <p className="text-[16px] font-semibold text-black">No clients yet</p>
        <p className="mt-2 text-[14px] text-[#727780]">
          Add your first client before creating invoices for them.
        </p>
        <Link
          href="/clients/new"
          className="mt-6 inline-flex h-10 items-center rounded-md bg-[#111827] px-5 text-[14px] font-semibold text-white shadow-sm transition hover:bg-[#1f2937]"
        >
          Add New Client
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[860px] border-collapse text-left">
        <thead>
          <tr className="border-b border-[#eeeeea] bg-[#fbfbfa] text-[12px] font-semibold uppercase tracking-[0.08em] text-[#858991]">
            <th className="px-6 py-4 font-semibold">Name / Business</th>
            <th className="px-6 py-4 font-semibold">Email</th>
            <th className="px-6 py-4 font-semibold">Phone</th>
            <th className="px-6 py-4 font-semibold">Address</th>
            <th className="px-6 py-4 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {clients.map((client) => (
            <tr
              key={client.id}
              className="border-b border-[#f0f0ec] text-[14px] text-[#2d3138] transition hover:bg-[#fbfbfa] last:border-b-0"
            >
              <td className="px-6 py-5 font-semibold text-black">
                <Link href={`/clients/${client.id}`} className="hover:text-[#465b86]">
                  {client.name}
                </Link>
              </td>
              <td className="px-6 py-5 text-[#6f737b]">{client.email}</td>
              <td className="px-6 py-5 text-[#6f737b]">{client.phone}</td>
              <td className="max-w-[280px] truncate px-6 py-5 text-[#6f737b]">
                {client.address}
              </td>
              <td className="px-6 py-4">
                <div className="flex justify-end gap-2">
                  <Link
                    href={`/clients/${client.id}`}
                    className="inline-flex h-8 items-center rounded-md border border-[#e6e7e3] bg-white px-3 text-[12px] font-medium text-[#222222] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:bg-[#f7f7f5]"
                  >
                    View
                  </Link>
                  <button
                    type="button"
                    className="h-8 rounded-md border border-[#f0d6da] bg-white px-3 text-[12px] font-medium text-[#b65a65] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:bg-[#fff7f8]"
                    onClick={() => deleteClient(client.id)}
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
