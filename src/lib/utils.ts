import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { CurrencyCode } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const CURRENCY_CONFIG: Record<CurrencyCode, { rate: number; locale: string }> = {
  IDR: { rate: 1,         locale: "id-ID" },
  USD: { rate: 0.000064,  locale: "en-US" },
  EUR: { rate: 0.000059,  locale: "de-DE" },
  SGD: { rate: 0.000086,  locale: "en-SG" },
};

export function formatPrice(priceIDR: number, currency: CurrencyCode = "IDR"): string {
  const { rate, locale } = CURRENCY_CONFIG[currency];
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: currency === "IDR" ? 0 : 2,
    maximumFractionDigits: currency === "IDR" ? 0 : 2,
  }).format(priceIDR * rate);
}

export function discountPercent(original: number, sale: number): number {
  return Math.round(((original - sale) / original) * 100);
}

export const FREE_SHIPPING_THRESHOLD = 1_000_000;

export function calcShipping(subtotalIDR: number): number {
  if (subtotalIDR >= FREE_SHIPPING_THRESHOLD) return 0;
  if (subtotalIDR >= 500_000) return 15_000;
  return 25_000;
}

export function slugify(text: string): string {
  return text.toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]/g, "").replace(/--+/g, "-");
}

export function truncate(str: string, length: number): string {
  return str.length > length ? str.slice(0, length) + "…" : str;
}

export function debounce<T extends (...args: unknown[]) => void>(fn: T, delay: number) {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export function getProductImageUrl(url?: string): string {
  return url || "https://images.unsplash.com/photo-1541643600914-78b084683702?w=600&q=80";
}
