# LedgerLink Invoice Generator

A Next.js invoice generator prototype that creates PDF invoices and shareable online invoice links.

## Development

```bash
npm run dev
```

Open `http://localhost:3000`.

## Current Scope

- Build an invoice with sender, client, line items, tax, notes, and terms.
- Download a generated PDF invoice.
- Copy or open a customer invoice URL at `/invoice`.
- Mark an invoice paid locally in the customer portal.

The current invoice link stores invoice data in the URL for a working prototype. Production payment processing needs a database-backed invoice record and a payment provider checkout URL.

## Checks

```bash
npm run lint
npm run build
```
