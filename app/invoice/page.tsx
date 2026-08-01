import { decodeInvoiceFromUrl } from "../lib/invoice";
import { InvoicePortal } from "./invoice-portal";

type InvoicePageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function InvoicePage({ searchParams }: InvoicePageProps) {
  const params = await searchParams;
  const encoded = Array.isArray(params.data) ? params.data[0] : params.data;
  const invoice = decodeInvoiceFromUrl(encoded);

  return <InvoicePortal invoice={invoice} />;
}
