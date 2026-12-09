const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

/** Formats a price stored in cents, e.g. 2400 -> "$24.00". */
export function formatPrice(cents: number): string {
  return currency.format(cents / 100);
}

export function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
