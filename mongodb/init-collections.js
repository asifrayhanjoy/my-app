const requiredCollections = [
  "clients",
  "invoices",
  "line_items",
  "payment_links",
  "recurring_invoices",
  "recurring_line_items",
];

const existingCollections = db.getCollectionNames();

for (const collectionName of requiredCollections) {
  if (!existingCollections.includes(collectionName)) {
    db.createCollection(collectionName);
  }
}

db.clients.createIndex({ "client.email": 1 });
db.clients.createIndex({ createdAt: -1 });

db.invoices.createIndex({ "invoice.clientId": 1 });
db.invoices.createIndex({ "invoice.client.email": 1 });
db.invoices.createIndex({ "invoice.status": 1 });
db.invoices.createIndex({ createdAt: -1 });

db.line_items.createIndex({ invoiceId: 1 });

db.payment_links.createIndex({ invoiceId: 1 });
db.payment_links.createIndex({ status: 1 });

db.recurring_invoices.createIndex({ "recurringInvoice.active": 1 });
db.recurring_invoices.createIndex({ "recurringInvoice.nextSendAt": 1 });
db.recurring_invoices.createIndex({ createdAt: -1 });

db.recurring_line_items.createIndex({ recurringInvoiceId: 1 });
