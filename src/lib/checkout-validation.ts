// Pure validation functions for the checkout form. Keeping them outside the
// component makes them trivial to unit test and reuse.

export interface ShippingDetails {
  email: string;
  fullName: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface PaymentDetails {
  cardName: string;
  cardNumber: string;
  expiry: string;
  cvc: string;
}

/** Maps each field name to an error message. A missing key means the field is valid. */
export type FieldErrors<T> = Partial<Record<keyof T, string>>;

export const COUNTRIES = [
  "Germany",
  "Netherlands",
  "Turkey",
  "United Kingdom",
  "United States",
] as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateShipping(values: ShippingDetails): FieldErrors<ShippingDetails> {
  const errors: FieldErrors<ShippingDetails> = {};

  if (!values.email.trim()) errors.email = "Email is required.";
  else if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = "Enter a valid email address.";

  if (values.fullName.trim().length < 2) errors.fullName = "Enter your full name.";
  if (values.address.trim().length < 5) errors.address = "Enter your street address.";
  if (!values.city.trim()) errors.city = "City is required.";

  if (!/^[A-Za-z0-9 -]{3,10}$/.test(values.postalCode.trim())) {
    errors.postalCode = "Enter a valid postal code.";
  }

  if (!COUNTRIES.includes(values.country as (typeof COUNTRIES)[number])) {
    errors.country = "Select a country.";
  }

  return errors;
}

/**
 * Luhn checksum, the standard check digit algorithm used by card numbers.
 * It catches most typos (a single wrong digit or swapped neighbours).
 */
export function passesLuhn(digits: string): boolean {
  let sum = 0;
  // Walk from the rightmost digit, doubling every second one.
  for (let i = 0; i < digits.length; i++) {
    let digit = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return sum % 10 === 0;
}

export function validatePayment(
  values: PaymentDetails,
  today: Date = new Date(),
): FieldErrors<PaymentDetails> {
  const errors: FieldErrors<PaymentDetails> = {};

  if (values.cardName.trim().length < 2) errors.cardName = "Enter the name on the card.";

  const digits = values.cardNumber.replace(/\s/g, "");
  if (!/^\d{13,19}$/.test(digits)) errors.cardNumber = "Card number must be 13–19 digits.";
  else if (!passesLuhn(digits)) errors.cardNumber = "This card number looks incorrect.";

  const match = /^(\d{2})\/(\d{2})$/.exec(values.expiry.trim());
  if (!match) {
    errors.expiry = "Use the format MM/YY.";
  } else {
    const month = Number(match[1]);
    const year = 2000 + Number(match[2]);
    if (month < 1 || month > 12) {
      errors.expiry = "Enter a valid month.";
    } else {
      // A card is valid through the last day of its expiry month.
      const firstDayAfterExpiry = new Date(year, month, 1);
      if (firstDayAfterExpiry <= today) errors.expiry = "This card has expired.";
    }
  }

  if (!/^\d{3,4}$/.test(values.cvc.trim())) errors.cvc = "CVC must be 3 or 4 digits.";

  return errors;
}

export function hasErrors<T>(errors: FieldErrors<T>): boolean {
  return Object.keys(errors).length > 0;
}
