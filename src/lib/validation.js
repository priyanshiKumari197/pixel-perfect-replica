import { inr } from "./format";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateCustomer(values, customers) {
  const errors = {};
  const email = values.email.trim().toLowerCase();
  if (values.name.trim().length < 3) errors.name = "Enter the customer's full name.";
  if (!EMAIL.test(email)) errors.email = "Enter a valid email address.";
  else if (customers.some((row) => row.email === email))
    errors.email = "A customer already uses this email.";
  if (!/^\d{10}$/.test(values.phone.replace(/[\s-]/g, "")))
    errors.phone = "Enter a 10-digit phone number.";
  if (!values.accountType) errors.accountType = "Choose an account type.";
  return errors;
}

export function validateTransaction(values, account) {
  const errors = {};
  const amount = Number(values.amount);
  if (!account) errors.customerId = "Choose a customer.";
  else if (account.status === "Frozen")
    errors.customerId = "This account is frozen. Unfreeze it first.";
  if (!Number.isFinite(amount) || amount <= 0) errors.amount = "Enter an amount above zero.";
  else if (amount > 10000000) errors.amount = "The limit per transaction is ₹1,00,00,000.";
  else if (account && values.type !== "Deposit" && amount > account.balance)
    errors.amount = `Only ${inr(account.balance)} is available in this account.`;
  if (!values.method) errors.method = "Choose a payment method.";
  return errors;
}

export function validateProfile(values) {
  const errors = {};
  if (values.name.trim().length < 2) errors.name = "Enter your name.";
  if (!EMAIL.test(values.email.trim())) errors.email = "Enter a valid email address.";
  return errors;
}
