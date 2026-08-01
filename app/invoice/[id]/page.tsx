import { getInvoiceById } from "../../lib/invoice-repository";
import { InvoicePortal } from "../invoice-portal";

type InvoiceByIdPageProps = {
  params: Promise<{ id: string }>;
};

export default async function InvoiceByIdPage({ params }: InvoiceByIdPageProps) {
  const { id } = await params;
  const invoice = await getInvoiceById(id).catch(() => null);

  return <InvoicePortal invoice={invoice} />;
}
