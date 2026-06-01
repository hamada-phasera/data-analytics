import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat("ja-JP", options).format(value);
}

export function formatCurrency(value: number): string {
  return formatNumber(value, { style: "currency", currency: "JPY" });
}

export function formatPercent(value: number): string {
  return formatNumber(value / 100, { style: "percent", minimumFractionDigits: 1 });
}

export function generateId(): string {
  return crypto.randomUUID();
}
