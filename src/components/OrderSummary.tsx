import type { ReactNode } from "react";
import { formatPrice } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD, getShippingCost } from "@/lib/pricing";

interface OrderSummaryProps {
  subtotal: number;
  children?: ReactNode;
}

export function OrderSummary({ subtotal, children }: OrderSummaryProps) {
  const shipping = getShippingCost(subtotal);
  const remainingForFreeShipping = FREE_SHIPPING_THRESHOLD - subtotal;

  return (
    <section
      aria-labelledby="summary-heading"
      className="h-fit rounded-xl border border-border bg-surface p-6"
    >
      <h2 id="summary-heading" className="text-lg font-semibold">
        Order summary
      </h2>
      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted">Subtotal</dt>
          <dd>{formatPrice(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">Shipping</dt>
          <dd>{shipping === 0 ? "Free" : formatPrice(shipping)}</dd>
        </div>
        <div className="flex justify-between border-t border-border pt-2 text-base font-semibold">
          <dt>Total</dt>
          <dd>{formatPrice(subtotal + shipping)}</dd>
        </div>
      </dl>
      {shipping > 0 && (
        <p className="mt-3 text-xs text-muted">
          Add {formatPrice(remainingForFreeShipping)} more for free shipping.
        </p>
      )}
      {children && <div className="mt-6">{children}</div>}
    </section>
  );
}
