import {
  calculateInvoiceTotals,
  formatInvoiceDate,
  formatMoney,
  type Invoice,
} from "./invoice";

const pageWidth = 612;
const left = 50;
const right = pageWidth - 50;

export function buildInvoicePdf(invoice: Invoice): string {
  const totals = calculateInvoiceTotals(invoice);
  const commands: string[] = [
    "1 1 1 rg 0 0 612 792 re f",
    "0.08 0.11 0.10 rg",
  ];

  const text = (
    value: string,
    x: number,
    y: number,
    size = 10,
    font: "F1" | "F2" = "F1",
  ) => {
    commands.push(`BT /${font} ${size} Tf ${x} ${y} Td (${escapePdfText(value)}) Tj ET`);
  };

  const rightText = (
    value: string,
    x: number,
    y: number,
    size = 10,
    font: "F1" | "F2" = "F1",
  ) => {
    const width = value.length * size * 0.52;
    text(value, x - width, y, size, font);
  };

  const line = (x1: number, y1: number, x2: number, y2: number) => {
    commands.push(`0.76 0.80 0.78 RG ${x1} ${y1} m ${x2} ${y2} l S`);
  };

  const fillRect = (x: number, y: number, width: number, height: number) => {
    commands.push(`0.94 0.96 0.95 rg ${x} ${y} ${width} ${height} re f 0.08 0.11 0.10 rg`);
  };

  text("INVOICE", left, 736, 28, "F2");
  rightText(invoice.number, right, 746, 14, "F2");
  rightText(invoice.status.toUpperCase(), right, 726, 10, "F2");

  text(invoice.sender.name, left, 694, 13, "F2");
  drawMultilineText(commands, invoice.sender.address, left, 678, 11);
  text(invoice.sender.email, left, 630, 10);
  text(invoice.sender.phone, left, 614, 10);

  text("Bill to", 330, 694, 10, "F2");
  text(invoice.client.name, 330, 678, 13, "F2");
  drawMultilineText(commands, invoice.client.address, 330, 662, 11);
  text(invoice.client.email, 330, 614, 10);
  text(invoice.client.phone, 330, 598, 10);

  fillRect(left, 552, 512, 42);
  text("Issued", left + 16, 576, 9, "F2");
  text(formatInvoiceDate(invoice.issueDate), left + 16, 560, 10);
  text("Due", left + 180, 576, 9, "F2");
  text(formatInvoiceDate(invoice.dueDate), left + 180, 560, 10);
  text("Balance", left + 344, 576, 9, "F2");
  text(formatMoney(totals.total), left + 344, 560, 12, "F2");

  line(left, 520, right, 520);
  text("Description", left, 502, 9, "F2");
  rightText("Qty", 396, 502, 9, "F2");
  rightText("Rate", 478, 502, 9, "F2");
  rightText("Amount", right, 502, 9, "F2");
  line(left, 490, right, 490);

  let y = 468;
  for (const item of invoice.items) {
    if (y < 224) {
      text("Additional line items continue in the online invoice.", left, y, 9);
      y -= 22;
      break;
    }

    const amount = item.quantity * item.rate;
    const descriptionLines = wrapText(item.description, 45);
    text(descriptionLines[0] ?? "Service", left, y, 10, "F2");

    for (let index = 1; index < descriptionLines.length; index += 1) {
      y -= 14;
      text(descriptionLines[index], left, y, 9);
    }

    rightText(trimNumber(item.quantity), 396, y, 10);
    rightText(formatMoney(item.rate), 478, y, 10);
    rightText(formatMoney(amount), right, y, 10);
    y -= 28;
  }

  line(342, y + 10, right, y + 10);
  rightText("Subtotal", 440, y - 8, 10);
  rightText(formatMoney(totals.subtotal), right, y - 8, 10);
  rightText(`Tax ${trimNumber(invoice.taxRate)}%`, 440, y - 28, 10);
  rightText(formatMoney(totals.tax), right, y - 28, 10);
  rightText("Total", 440, y - 54, 12, "F2");
  rightText(formatMoney(totals.total), right, y - 54, 12, "F2");

  const notesY = Math.min(y - 102, 168);
  text("Notes", left, notesY, 10, "F2");
  drawWrappedText(commands, invoice.notes || "Thank you for your business.", left, notesY - 16, 70);
  text("Terms", left, notesY - 66, 10, "F2");
  drawWrappedText(commands, invoice.terms || "Payment due by the invoice due date.", left, notesY - 82, 70);

  const content = commands.join("\n");
  return createPdf(content);
}

function createPdf(content: string): string {
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    [
      "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792]",
      "/Resources << /Font << /F1 5 0 R /F2 6 0 R >> >>",
      "/Contents 4 0 R >>",
    ].join(" "),
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
  ];
  const offsets: number[] = [];
  let pdf = "%PDF-1.4\n";

  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  offsets.forEach((offset) => {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\n`;
  pdf += `startxref\n${xrefStart}\n%%EOF`;

  return pdf;
}

function drawMultilineText(
  commands: string[],
  value: string,
  x: number,
  y: number,
  size: number,
) {
  value.split("\n").forEach((line, index) => {
    commands.push(`BT /F1 ${size} Tf ${x} ${y - index * 14} Td (${escapePdfText(line)}) Tj ET`);
  });
}

function drawWrappedText(
  commands: string[],
  value: string,
  x: number,
  y: number,
  maxLength: number,
) {
  wrapText(value, maxLength)
    .slice(0, 3)
    .forEach((line, index) => {
      commands.push(`BT /F1 9 Tf ${x} ${y - index * 13} Td (${escapePdfText(line)}) Tj ET`);
    });
}

function wrapText(value: string, maxLength: number): string[] {
  const words = value.replace(/\s+/g, " ").trim().split(" ");
  const lines: string[] = [];
  let current = "";

  words.forEach((word) => {
    const next = current ? `${current} ${word}` : word;

    if (next.length > maxLength && current) {
      lines.push(current);
      current = word;
      return;
    }

    current = next;
  });

  if (current) {
    lines.push(current);
  }

  return lines.length > 0 ? lines : [""];
}

function trimNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/0+$/g, "").replace(/\.$/g, "");
}

function escapePdfText(value: string): string {
  return value
    .replace(/[^\x20-\x7e]/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}
