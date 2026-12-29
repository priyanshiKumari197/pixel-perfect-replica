import { MONTHS } from "@/data/constants";

const whole = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export const number = (value) => whole.format(value);
export const inr = (value) => `₹${whole.format(value)}`;

export function inrCompact(value) {
  const units = [
    [10000000, "Cr"],
    [100000, "L"],
    [1000, "K"],
  ];
  for (const [size, suffix] of units) {
    if (Math.abs(value) >= size) return `₹${Number((value / size).toFixed(2))}${suffix}`;
  }
  return `₹${value}`;
}

export const percent = (value) => `${value > 0 ? "+" : ""}${value.toFixed(1)}%`;

export function formatDate(value) {
  const [year, month, day] = value.slice(0, 10).split("-");
  return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`;
}

export function formatDateTime(value) {
  const time = value.slice(11, 16);
  return time ? `${formatDate(value)}, ${time}` : formatDate(value);
}

export const monthLabel = (value) => MONTHS[Number(value.slice(5, 7)) - 1];

export const initials = (name) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
