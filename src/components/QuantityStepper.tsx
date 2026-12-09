"use client";

import { MAX_QUANTITY } from "@/context/cart-reducer";

interface QuantityStepperProps {
  value: number;
  onChange: (quantity: number) => void;
  /** Used to build descriptive labels, e.g. "Increase quantity of Wool Beanie". */
  itemName: string;
}

export function QuantityStepper({ value, onChange, itemName }: QuantityStepperProps) {
  const buttonClass =
    "grid size-8 place-items-center rounded-md text-lg hover:bg-border/60 disabled:opacity-40";

  return (
    <div
      role="group"
      aria-label={`Quantity of ${itemName}`}
      className="inline-flex items-center gap-1 rounded-lg border border-border p-1"
    >
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        aria-label={`Decrease quantity of ${itemName}`}
        className={buttonClass}
      >
        −
      </button>
      <span aria-live="polite" className="w-8 text-center text-sm font-medium tabular-nums">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= MAX_QUANTITY}
        aria-label={`Increase quantity of ${itemName}`}
        className={buttonClass}
      >
        +
      </button>
    </div>
  );
}
