/** Orders at or above this subtotal (in cents) ship for free. */
export const FREE_SHIPPING_THRESHOLD = 10000;
export const FLAT_SHIPPING_RATE = 799;

export function getShippingCost(subtotal: number): number {
  if (subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD) return 0;
  return FLAT_SHIPPING_RATE;
}
