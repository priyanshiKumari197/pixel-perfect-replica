function escapeCell(value) {
  let text = String(value ?? "");
  // A leading formula character would run as a formula in a spreadsheet.
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function toCsv(rows, columns) {
  const lines = [columns.map((column) => escapeCell(column.label)).join(",")];
  for (const row of rows)
    lines.push(columns.map((column) => escapeCell(row[column.key])).join(","));
  return lines.join("\r\n");
}

export function downloadCsv(filename, rows, columns) {
  const blob = new Blob(["\ufeff", toCsv(rows, columns)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const column = (key, label) => ({ key, label });
export const CSV_COLUMNS = {
  transactions: [
    column("id", "Transaction ID"),
    column("customerName", "Customer"),
    column("type", "Type"),
    column("date", "Date"),
    column("amount", "Amount (INR)"),
    column("method", "Payment method"),
    column("status", "Status"),
  ],
  payments: [
    column("paymentId", "Payment ID"),
    column("customerName", "Customer"),
    column("paymentType", "Payment type"),
    column("amount", "Amount (INR)"),
    column("date", "Date"),
    column("status", "Status"),
  ],
  loans: [
    column("id", "Loan ID"),
    column("customerName", "Customer"),
    column("type", "Loan type"),
    column("amount", "Amount (INR)"),
    column("date", "Application date"),
    column("status", "Status"),
    column("note", "Decision note"),
  ],
  customers: [
    column("id", "Customer ID"),
    column("name", "Name"),
    column("email", "Email"),
    column("phone", "Phone"),
    column("accountType", "Account type"),
    column("registered", "Registered"),
    column("status", "Status"),
  ],
  finance: [
    column("month", "Month"),
    column("income", "Income (INR)"),
    column("expenses", "Expenses (INR)"),
  ],
};
