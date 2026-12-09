import type { Product } from "@/lib/types";

export const MAX_QUANTITY = 10;

/**
 * We store a small snapshot of the product (name, price) next to the quantity
 * so the cart can render without looking anything up, and so a persisted cart
 * still makes sense even if the catalog changes later.
 */
export interface CartItem {
  id: string;
  slug: string;
  name: string;
  price: number; // cents
  hue: number;
  category: Product["category"];
  quantity: number;
}

export interface CartState {
  items: CartItem[];
}

export type CartAction =
  | { type: "ADD_ITEM"; product: Product; quantity?: number }
  | { type: "REMOVE_ITEM"; id: string }
  | { type: "UPDATE_QUANTITY"; id: string; quantity: number }
  | { type: "CLEAR" }
  | { type: "HYDRATE"; items: CartItem[] };

export const initialCartState: CartState = { items: [] };

const clampQuantity = (quantity: number) => Math.min(Math.max(quantity, 0), MAX_QUANTITY);

/**
 * A pure function: (state, action) -> new state. It never mutates `state`,
 * which is what lets React detect changes and makes it easy to unit test.
 */
export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD_ITEM": {
      const { product, quantity = 1 } = action;
      const existing = state.items.find((item) => item.id === product.id);

      if (existing) {
        return {
          items: state.items.map((item) =>
            item.id === product.id
              ? { ...item, quantity: clampQuantity(item.quantity + quantity) }
              : item,
          ),
        };
      }

      const newItem: CartItem = {
        id: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        hue: product.hue,
        category: product.category,
        quantity: clampQuantity(quantity),
      };
      return { items: [...state.items, newItem] };
    }

    case "REMOVE_ITEM":
      return { items: state.items.filter((item) => item.id !== action.id) };

    case "UPDATE_QUANTITY": {
      const quantity = clampQuantity(Math.floor(action.quantity));
      // Setting the quantity to zero is the same as removing the item.
      if (quantity === 0) {
        return { items: state.items.filter((item) => item.id !== action.id) };
      }
      return {
        items: state.items.map((item) =>
          item.id === action.id ? { ...item, quantity } : item,
        ),
      };
    }

    case "CLEAR":
      return initialCartState;

    case "HYDRATE":
      return { items: action.items };

    default:
      return state;
  }
}

// Derived values are computed from state rather than stored in it,
// so they can never get out of sync.
export const selectItemCount = (state: CartState) =>
  state.items.reduce((total, item) => total + item.quantity, 0);

export const selectSubtotal = (state: CartState) =>
  state.items.reduce((total, item) => total + item.price * item.quantity, 0);
