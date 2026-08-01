export type Client = {
  id: string;
  name: string;
  address: string;
  email: string;
  phone: string;
};

export const emptyClient: Client = {
  id: "new",
  name: "",
  address: "",
  email: "",
  phone: "",
};

export function normalizeClient(value: unknown): Client | null {
  if (!isRecord(value)) {
    return null;
  }

  return {
    id: readString(value.id, "new"),
    name: readString(value.name, ""),
    address: readString(value.address, ""),
    email: readString(value.email, ""),
    phone: readString(value.phone, ""),
  };
}

function readString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
