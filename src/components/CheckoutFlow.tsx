"use client";

import Link from "next/link";
import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from "react";
import { useCart } from "@/context/CartContext";
import {
  COUNTRIES,
  type FieldErrors,
  hasErrors,
  type PaymentDetails,
  type ShippingDetails,
  validatePayment,
  validateShipping,
} from "@/lib/checkout-validation";
import { formatPrice } from "@/lib/format";
import { getShippingCost } from "@/lib/pricing";
import { OrderSummary } from "./OrderSummary";
import { buttonStyles, inputStyles, labelStyles } from "./styles";
import { TextField } from "./TextField";

const STEPS = ["Shipping", "Payment", "Review"] as const;

const emptyShipping: ShippingDetails = {
  email: "",
  fullName: "",
  address: "",
  city: "",
  postalCode: "",
  country: "",
};

const emptyPayment: PaymentDetails = { cardName: "", cardNumber: "", expiry: "", cvc: "" };

/** "4242424242424242" -> "4242 4242 4242 4242" while the user types. */
function formatCardNumber(value: string) {
  return value
    .replace(/\D/g, "")
    .slice(0, 19)
    .replace(/(\d{4})(?=\d)/g, "$1 ");
}

/** Returns a copy of `errors` without `key`. */
function withoutKey<T>(errors: FieldErrors<T>, key: keyof T): FieldErrors<T> {
  const copy = { ...errors };
  delete copy[key];
  return copy;
}

/** Moves keyboard focus to the first field with an error, so the user lands on it. */
function focusFirstError(errors: Record<string, string | undefined>) {
  const firstField = Object.keys(errors)[0];
  if (firstField) document.getElementById(firstField)?.focus();
}

export function CheckoutFlow() {
  const { items, subtotal, isHydrated, clearCart } = useCart();
  const [step, setStep] = useState(0);
  const [shipping, setShipping] = useState(emptyShipping);
  const [payment, setPayment] = useState(emptyPayment);
  const [shippingErrors, setShippingErrors] = useState<FieldErrors<ShippingDetails>>({});
  const [paymentErrors, setPaymentErrors] = useState<FieldErrors<PaymentDetails>>({});
  const [placedOrder, setPlacedOrder] = useState<{ number: string; total: number } | null>(null);

  // When the step changes, move focus to the new step's heading. Without this,
  // keyboard and screen reader users would be left on a button that no longer exists.
  const headingRef = useRef<HTMLHeadingElement>(null);
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step, placedOrder]);

  function handleShippingChange(event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const field = event.target.name as keyof ShippingDetails;
    setShipping((prev) => ({ ...prev, [field]: event.target.value }));
    // Clear a field's error as soon as the user starts fixing it.
    setShippingErrors((prev) => withoutKey(prev, field));
  }

  function handlePaymentChange(event: ChangeEvent<HTMLInputElement>) {
    const field = event.target.name as keyof PaymentDetails;
    const value = field === "cardNumber" ? formatCardNumber(event.target.value) : event.target.value;
    setPayment((prev) => ({ ...prev, [field]: value }));
    setPaymentErrors((prev) => withoutKey(prev, field));
  }

  function submitShipping(event: FormEvent) {
    event.preventDefault();
    const errors = validateShipping(shipping);
    setShippingErrors(errors);
    if (hasErrors(errors)) focusFirstError(errors);
    else setStep(1);
  }

  function submitPayment(event: FormEvent) {
    event.preventDefault();
    const errors = validatePayment(payment);
    setPaymentErrors(errors);
    if (hasErrors(errors)) focusFirstError(errors);
    else setStep(2);
  }

  function placeOrder() {
    // No real payment happens: we just generate an order number and empty the cart.
    const number = `SF-${Math.floor(100000 + Math.random() * 900000)}`;
    setPlacedOrder({ number, total: subtotal + getShippingCost(subtotal) });
    clearCart();
  }

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-border bg-surface p-8 text-center">
        <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-bold">
          Thank you for your order!
        </h2>
        <p className="mt-3 text-muted">
          Order <strong className="text-foreground">{placedOrder.number}</strong> for{" "}
          {formatPrice(placedOrder.total)} is confirmed. A (pretend) confirmation has been sent to{" "}
          {shipping.email}.
        </p>
        <Link href="/" className={`${buttonStyles.primary} mt-6`}>
          Continue shopping
        </Link>
      </div>
    );
  }

  if (!isHydrated) return <p className="text-muted">Loading your cart…</p>;

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border p-10 text-center">
        <p className="font-medium">Your cart is empty, so there is nothing to check out yet.</p>
        <Link href="/" className={`${buttonStyles.primary} mt-4`}>
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div>
        {/* Progress indicator. aria-current tells assistive tech which step is active. */}
        <ol className="mb-8 flex gap-2 text-sm" aria-label="Checkout progress">
          {STEPS.map((label, index) => (
            <li
              key={label}
              aria-current={index === step ? "step" : undefined}
              className={`flex-1 border-t-4 pt-2 ${
                index <= step ? "border-accent font-semibold" : "border-border text-muted"
              }`}
            >
              <span className="sr-only">Step {index + 1}: </span>
              {label}
              {index < step && <span className="sr-only"> (completed)</span>}
            </li>
          ))}
        </ol>

        <h2 ref={headingRef} tabIndex={-1} className="mb-6 text-xl font-semibold">
          {STEPS[step] === "Review" ? "Review your order" : `${STEPS[step]} details`}
        </h2>

        {step === 0 && (
          // noValidate: we show our own consistent, accessible messages instead
          // of the browser's built-in validation bubbles.
          <form noValidate onSubmit={submitShipping} className="grid gap-4 sm:grid-cols-2">
            <TextField
              id="email"
              label="Email"
              type="email"
              autoComplete="email"
              value={shipping.email}
              onChange={handleShippingChange}
              error={shippingErrors.email}
              className="sm:col-span-2"
            />
            <TextField
              id="fullName"
              label="Full name"
              autoComplete="name"
              value={shipping.fullName}
              onChange={handleShippingChange}
              error={shippingErrors.fullName}
              className="sm:col-span-2"
            />
            <TextField
              id="address"
              label="Street address"
              autoComplete="street-address"
              value={shipping.address}
              onChange={handleShippingChange}
              error={shippingErrors.address}
              className="sm:col-span-2"
            />
            <TextField
              id="city"
              label="City"
              autoComplete="address-level2"
              value={shipping.city}
              onChange={handleShippingChange}
              error={shippingErrors.city}
            />
            <TextField
              id="postalCode"
              label="Postal code"
              autoComplete="postal-code"
              value={shipping.postalCode}
              onChange={handleShippingChange}
              error={shippingErrors.postalCode}
            />
            <div className="sm:col-span-2">
              <label htmlFor="country" className={labelStyles}>
                Country
              </label>
              <select
                id="country"
                name="country"
                autoComplete="country-name"
                value={shipping.country}
                onChange={handleShippingChange}
                aria-invalid={shippingErrors.country ? true : undefined}
                aria-describedby={shippingErrors.country ? "country-error" : undefined}
                className={inputStyles}
              >
                <option value="">Select a country</option>
                {COUNTRIES.map((country) => (
                  <option key={country}>{country}</option>
                ))}
              </select>
              {shippingErrors.country && (
                <p id="country-error" className="mt-1 text-sm text-danger">
                  {shippingErrors.country}
                </p>
              )}
            </div>
            <div className="sm:col-span-2">
              <button type="submit" className={buttonStyles.primary}>
                Continue to payment
              </button>
            </div>
          </form>
        )}

        {step === 1 && (
          <form noValidate onSubmit={submitPayment} className="grid gap-4 sm:grid-cols-2">
            <p className="rounded-lg bg-accent/10 p-3 text-sm sm:col-span-2">
              This is a demo, so please don&apos;t enter real card details. Try{" "}
              <code className="font-mono">4242 4242 4242 4242</code> with any future expiry date.
            </p>
            <TextField
              id="cardName"
              label="Name on card"
              autoComplete="cc-name"
              value={payment.cardName}
              onChange={handlePaymentChange}
              error={paymentErrors.cardName}
              className="sm:col-span-2"
            />
            <TextField
              id="cardNumber"
              label="Card number"
              inputMode="numeric"
              autoComplete="cc-number"
              placeholder="1234 5678 9012 3456"
              value={payment.cardNumber}
              onChange={handlePaymentChange}
              error={paymentErrors.cardNumber}
              className="sm:col-span-2"
            />
            <TextField
              id="expiry"
              label="Expiry date"
              hint="MM/YY"
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder="MM/YY"
              maxLength={5}
              value={payment.expiry}
              onChange={handlePaymentChange}
              error={paymentErrors.expiry}
            />
            <TextField
              id="cvc"
              label="CVC"
              inputMode="numeric"
              autoComplete="cc-csc"
              maxLength={4}
              value={payment.cvc}
              onChange={handlePaymentChange}
              error={paymentErrors.cvc}
            />
            <div className="flex gap-3 sm:col-span-2">
              <button type="button" onClick={() => setStep(0)} className={buttonStyles.secondary}>
                Back
              </button>
              <button type="submit" className={buttonStyles.primary}>
                Review order
              </button>
            </div>
          </form>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <section aria-labelledby="ship-to-heading" className="rounded-xl border border-border p-4">
              <div className="flex items-center justify-between">
                <h3 id="ship-to-heading" className="font-semibold">
                  Ship to
                </h3>
                <button type="button" onClick={() => setStep(0)} className="text-sm text-accent underline">
                  Edit<span className="sr-only"> shipping details</span>
                </button>
              </div>
              <p className="mt-2 text-sm text-muted">
                {shipping.fullName}
                <br />
                {shipping.address}, {shipping.postalCode} {shipping.city}, {shipping.country}
                <br />
                {shipping.email}
              </p>
            </section>

            <section aria-labelledby="pay-with-heading" className="rounded-xl border border-border p-4">
              <div className="flex items-center justify-between">
                <h3 id="pay-with-heading" className="font-semibold">
                  Payment
                </h3>
                <button type="button" onClick={() => setStep(1)} className="text-sm text-accent underline">
                  Edit<span className="sr-only"> payment details</span>
                </button>
              </div>
              <p className="mt-2 text-sm text-muted">
                Card ending in {payment.cardNumber.replace(/\s/g, "").slice(-4)}
              </p>
            </section>

            <section aria-labelledby="items-heading" className="rounded-xl border border-border p-4">
              <h3 id="items-heading" className="font-semibold">
                Items
              </h3>
              <ul className="mt-2 space-y-1 text-sm">
                {items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-4">
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span>{formatPrice(item.price * item.quantity)}</span>
                  </li>
                ))}
              </ul>
            </section>

            <div className="flex gap-3">
              <button type="button" onClick={() => setStep(1)} className={buttonStyles.secondary}>
                Back
              </button>
              <button type="button" onClick={placeOrder} className={buttonStyles.primary}>
                Place order
              </button>
            </div>
          </div>
        )}
      </div>

      <OrderSummary subtotal={subtotal} />
    </div>
  );
}
