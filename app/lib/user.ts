import type { InvoiceParty } from "./invoice";

export type BusinessProfile = {
  name: string;
  logoUrl: string;
  email: string;
  phone: string;
  address: string;
};

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  business: BusinessProfile;
};

export const emptyBusinessProfile: BusinessProfile = {
  name: "",
  logoUrl: "",
  email: "",
  phone: "",
  address: "",
};

export function normalizeBusinessProfile(value: unknown): BusinessProfile {
  if (!isRecord(value)) {
    return emptyBusinessProfile;
  }

  return {
    name: readString(value.name, ""),
    logoUrl: readString(value.logoUrl, ""),
    email: readString(value.email, ""),
    phone: readString(value.phone, ""),
    address: readString(value.address, ""),
  };
}

export function createDefaultBusinessProfile(name: string, email: string): BusinessProfile {
  return {
    ...emptyBusinessProfile,
    name,
    email,
  };
}

export function businessProfileToInvoiceSender(user: AuthUser): InvoiceParty {
  return {
    name: user.business.name || user.name,
    logoUrl: user.business.logoUrl,
    email: user.business.email || user.email,
    phone: user.business.phone,
    address: user.business.address,
  };
}

function readString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
