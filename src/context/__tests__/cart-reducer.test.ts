import { tee, lamp } from "@/test/fixtures";
import {
  cartReducer,
  initialCartState,
  MAX_QUANTITY,
  selectItemCount,
  selectSubtotal,
  type CartState,
} from "../cart-reducer";

const withTee = (quantity = 1): CartState =>
  cartReducer(initialCartState, { type: "ADD_ITEM", product: tee, quantity });

describe("cartReducer", () => {
  it("adds a new product as a line item", () => {
    const state = withTee();
    expect(state.items).toHaveLength(1);
    expect(state.items[0]).toMatchObject({ id: tee.id, name: tee.name, price: 2500, quantity: 1 });
  });

  it("increments the quantity when the same product is added again", () => {
    const state = cartReducer(withTee(2), { type: "ADD_ITEM", product: tee, quantity: 3 });
    expect(state.items).toHaveLength(1);
    expect(state.items[0].quantity).toBe(5);
  });

  it("never exceeds the maximum quantity", () => {
    const state = cartReducer(withTee(MAX_QUANTITY), { type: "ADD_ITEM", product: tee });
    expect(state.items[0].quantity).toBe(MAX_QUANTITY);
  });

  it("does not mutate the previous state", () => {
    const before = withTee();
    const snapshot = JSON.parse(JSON.stringify(before));
    cartReducer(before, { type: "ADD_ITEM", product: tee });
    cartReducer(before, { type: "UPDATE_QUANTITY", id: tee.id, quantity: 4 });
    expect(before).toEqual(snapshot);
  });

  it("removes an item", () => {
    const state = cartReducer(withTee(), { type: "REMOVE_ITEM", id: tee.id });
    expect(state.items).toEqual([]);
  });

  it("updates the quantity of an item", () => {
    const state = cartReducer(withTee(), { type: "UPDATE_QUANTITY", id: tee.id, quantity: 7 });
    expect(state.items[0].quantity).toBe(7);
  });

  it("removes the item when its quantity is set to zero", () => {
    const state = cartReducer(withTee(3), { type: "UPDATE_QUANTITY", id: tee.id, quantity: 0 });
    expect(state.items).toEqual([]);
  });

  it("clears the cart", () => {
    expect(cartReducer(withTee(), { type: "CLEAR" })).toEqual(initialCartState);
  });

  it("replaces items on HYDRATE", () => {
    const saved = withTee(2).items;
    expect(cartReducer(initialCartState, { type: "HYDRATE", items: saved }).items).toEqual(saved);
  });
});

describe("cart selectors", () => {
  it("computes the item count and subtotal", () => {
    let state = withTee(2); // 2 × $25.00
    state = cartReducer(state, { type: "ADD_ITEM", product: lamp }); // 1 × $80.00
    expect(selectItemCount(state)).toBe(3);
    expect(selectSubtotal(state)).toBe(13000);
  });

  it("returns zero for an empty cart", () => {
    expect(selectItemCount(initialCartState)).toBe(0);
    expect(selectSubtotal(initialCartState)).toBe(0);
  });
});
