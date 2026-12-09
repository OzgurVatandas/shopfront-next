"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from "react";
import type { Product } from "@/lib/types";
import {
  cartReducer,
  initialCartState,
  selectItemCount,
  selectSubtotal,
  type CartItem,
} from "./cart-reducer";

export const CART_STORAGE_KEY = "shopfront-cart";

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  /** False until the saved cart has been read from localStorage. */
  isHydrated: boolean;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

/** Reads the saved cart, ignoring anything malformed (e.g. edited by hand). */
function loadCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        typeof item?.id === "string" &&
        typeof item?.price === "number" &&
        Number.isInteger(item?.quantity) &&
        item.quantity > 0,
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, initialCartState);
  const [isHydrated, setIsHydrated] = useState(false);

  // Load the saved cart after mounting. Pages are pre-rendered at build time
  // where localStorage doesn't exist, so reading it during the first render
  // would make server and client HTML differ (a hydration mismatch).
  useEffect(() => {
    dispatch({ type: "HYDRATE", items: loadCart() });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing with an external store (localStorage) on mount
    setIsHydrated(true);

    // Keep multiple open tabs in sync: the "storage" event fires in *other* tabs.
    const onStorage = (event: StorageEvent) => {
      if (event.key === CART_STORAGE_KEY) dispatch({ type: "HYDRATE", items: loadCart() });
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Persist on every change, but only after hydrating. Otherwise the initial
  // empty state would overwrite the saved cart before we had a chance to read it.
  useEffect(() => {
    if (!isHydrated) return;
    // Writing an unchanged value doesn't fire "storage" events, so tabs can't ping-pong.
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.items));
  }, [state.items, isHydrated]);

  const addItem = useCallback(
    (product: Product, quantity = 1) => dispatch({ type: "ADD_ITEM", product, quantity }),
    [],
  );
  const removeItem = useCallback((id: string) => dispatch({ type: "REMOVE_ITEM", id }), []);
  const updateQuantity = useCallback(
    (id: string, quantity: number) => dispatch({ type: "UPDATE_QUANTITY", id, quantity }),
    [],
  );
  const clearCart = useCallback(() => dispatch({ type: "CLEAR" }), []);

  const value = useMemo(
    () => ({
      items: state.items,
      itemCount: selectItemCount(state),
      subtotal: selectSubtotal(state),
      isHydrated,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
    }),
    [state, isHydrated, addItem, removeItem, updateQuantity, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside <CartProvider>");
  return context;
}
