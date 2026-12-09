import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CART_STORAGE_KEY, CartProvider } from "@/context/CartContext";
import type { CartItem } from "@/context/cart-reducer";
import { CartView } from "../CartView";

const savedItems: CartItem[] = [
  { id: "t1", slug: "test-tee", name: "Test Tee", price: 2500, hue: 10, category: "apparel", quantity: 2 },
];

function renderCart(items: CartItem[] = savedItems) {
  window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  return render(
    <CartProvider>
      <CartView />
    </CartProvider>,
  );
}

describe("CartView", () => {
  it("restores the cart from localStorage", async () => {
    renderCart();
    expect(await screen.findByRole("link", { name: "Test Tee" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Quantity of Test Tee" })).toHaveTextContent("2");
  });

  it("updates totals when the quantity changes", async () => {
    const user = userEvent.setup();
    renderCart();

    await user.click(await screen.findByRole("button", { name: "Increase quantity of Test Tee" }));

    // 3 × $25.00 = $75.00, plus $7.99 shipping because it's under $100.
    const summary = screen.getByRole("region", { name: "Order summary" });
    expect(within(summary).getByText("$75.00")).toBeInTheDocument();
    expect(within(summary).getByText("$82.99")).toBeInTheDocument();
  });

  it("shows the empty state after removing the last item", async () => {
    const user = userEvent.setup();
    renderCart();

    await user.click(await screen.findByRole("button", { name: "Remove Test Tee from cart" }));

    expect(screen.getByText("Your cart is empty.")).toBeInTheDocument();
    expect(window.localStorage.getItem(CART_STORAGE_KEY)).toBe("[]");
  });
});
