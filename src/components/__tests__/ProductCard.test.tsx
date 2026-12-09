import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CART_STORAGE_KEY, CartProvider } from "@/context/CartContext";
import { tee } from "@/test/fixtures";
import { ProductCard } from "../ProductCard";

function renderCard() {
  return render(
    <CartProvider>
      <ProductCard product={tee} />
    </CartProvider>,
  );
}

describe("ProductCard", () => {
  it("shows the product name, formatted price and a link to its page", () => {
    renderCard();
    expect(screen.getByRole("heading", { name: "Test Tee" })).toBeInTheDocument();
    expect(screen.getByText("$25.00")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Test Tee" })).toHaveAttribute(
      "href",
      "/products/test-tee",
    );
  });

  it("adds the product to the cart, announces it and persists it", async () => {
    const user = userEvent.setup();
    renderCard();

    await user.click(screen.getByRole("button", { name: "Add Test Tee to cart" }));

    expect(screen.getByRole("status")).toHaveTextContent("Test Tee added to cart");
    const saved = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) ?? "[]");
    expect(saved).toEqual([expect.objectContaining({ id: tee.id, quantity: 1 })]);
  });
});
