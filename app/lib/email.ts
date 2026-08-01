import { calculateInvoiceTotals, formatMoney, type Invoice } from "./invoice";

export class EmailConfigError extends Error {
  constructor(public missing: string[]) {
    super(`Missing email environment variables: ${missing.join(", ")}.`);
  }
}

export type InvoiceEmailKind = "invoice" | "reminder";

export function assertEmailConfigured(): void {
  const missing = getMissingEmailConfig(process.env.RESEND_API_KEY, process.env.INVOICE_EMAIL_FROM);

  if (missing.length > 0) {
    throw new EmailConfigError(missing);
  }
}

export async function sendInvoiceEmail(
  invoice: Invoice,
  paymentUrl: string,
  kind: InvoiceEmailKind = "invoice",
): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.INVOICE_EMAIL_FROM;
  const replyTo = process.env.INVOICE_EMAIL_REPLY_TO;

  const missing = getMissingEmailConfig(apiKey, from);

  if (missing.length > 0) {
    throw new EmailConfigError(missing);
  }

  const total = calculateInvoiceTotals(invoice).total;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: invoice.client.email,
      reply_to: replyTo || undefined,
      subject:
        kind === "reminder"
          ? `Reminder: Invoice ${invoice.number} is ready for payment`
          : `Invoice ${invoice.number} from ${invoice.sender.name || "Invoice Generator"}`,
      html: renderInvoiceEmail(invoice, paymentUrl, total, kind),
    }),
  });

  if (!response.ok) {
    throw new Error("Unable to send invoice email.");
  }
}

export async function sendTestEmail(to: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.INVOICE_EMAIL_FROM;
  const replyTo = process.env.INVOICE_EMAIL_REPLY_TO;

  const missing = getMissingEmailConfig(apiKey, from);

  if (missing.length > 0) {
    throw new EmailConfigError(missing);
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to,
      reply_to: replyTo || undefined,
      subject: "Invoice email test",
      html: `
        <div style="background:#f6f7f8;padding:28px;font-family:Arial,sans-serif;color:#111827;line-height:1.6">
          <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e6e7e3;border-radius:12px;padding:28px">
            <h1 style="font-size:24px;margin:0 0 16px;color:#111827">Email test successful</h1>
            <p style="margin:0 0 14px">Your invoice email configuration is working.</p>
            <p style="margin:0;color:#6b7280;font-size:13px">This message was sent from the admin email test tool.</p>
          </div>
        </div>
      `,
    }),
  });

  if (!response.ok) {
    throw new Error("Unable to send test email.");
  }
}

function getMissingEmailConfig(apiKey: string | undefined, from: string | undefined): string[] {
  return [
    apiKey ? "" : "RESEND_API_KEY",
    from ? "" : "INVOICE_EMAIL_FROM",
  ].filter(Boolean);
}

function renderInvoiceEmail(
  invoice: Invoice,
  paymentUrl: string,
  total: number,
  kind: InvoiceEmailKind,
): string {
  const heading = kind === "reminder" ? "Payment reminder" : "Payment request";
  const intro =
    kind === "reminder"
      ? "This is a friendly reminder that your invoice is ready for payment."
      : "Your invoice is ready for payment.";

  return `
        <div style="background:#f6f7f8;padding:28px;font-family:Arial,sans-serif;color:#111827;line-height:1.6">
          <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e6e7e3;border-radius:12px;padding:28px">
            <p style="margin:0 0 8px;color:#6b7280;font-size:13px">Invoice ${invoice.number}</p>
            <h1 style="font-size:24px;margin:0 0 16px;color:#111827">${heading}</h1>
            <p style="margin:0 0 14px">Hello ${invoice.client.name || "there"},</p>
            <p style="margin:0 0 20px">${intro} The invoice total is <strong>${formatMoney(total)}</strong>.</p>
            <p style="margin:0 0 24px">
              <a href="${paymentUrl}" style="display:inline-block;background:#111827;color:white;padding:12px 18px;border-radius:6px;text-decoration:none;font-weight:700">View and pay invoice</a>
            </p>
            <p style="margin:0;color:#6b7280;font-size:13px">Thank you.</p>
          </div>
        </div>
      `;
}
