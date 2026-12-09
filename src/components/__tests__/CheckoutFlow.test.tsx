import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CART_STORAGE_KEY, CartProvider } from "@/context/CartContext";
import { CheckoutFlow } from "../CheckoutFlow";

function renderCheckout() {
  window.localStorage.setItem(
    CART_STORAGE_KEY,
    JSON.stringify([
      { id: "t1", slug: "test-tee", name: "Test Tee", price: 2500, hue: 10, category: "apparel", quantity: 1 },
    ]),
  );
  return render(
    <CartProvider>
      <CheckoutFlow />
    </CartProvider>,
  );
}

describe("CheckoutFlow", () => {
  it("shows accessible errors and focuses the first invalid field", async () => {
    const user = userEvent.setup();
    renderCheckout();

    await user.click(await screen.findByRole("button", { name: "Continue to payment" }));

    const email = screen.getByLabelText("Email");
    expect(email).toHaveAttribute("aria-invalid", "true");
    expect(email).toHaveAccessibleDescription("Email is required.");
    expect(email).toHaveFocus();
  });

  it("walks through all steps and places the order", async () => {
    const user = userEvent.setup();
    renderCheckout();

    // Step 1: shipping
    await user.type(await screen.findByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Full name"), "Ada Lovelace");
    await user.type(screen.getByLabelText("Street address"), "12 Example Street");
    await user.type(screen.getByLabelText("City"), "London");
    await user.type(screen.getByLabelText("Postal code"), "N1 9GU");
    await user.selectOptions(screen.getByLabelText("Country"), "United Kingdom");
    await user.click(screen.getByRole("button", { name: "Continue to payment" }));

    // Step 2: payment. The card number is formatted while typing.
    expect(screen.getByRole("heading", { name: "Payment details" })).toHaveFocus();
    await user.type(screen.getByLabelText("Name on card"), "Ada Lovelace");
    await user.type(screen.getByLabelText("Card number"), "4242424242424242");
    expect(screen.getByLabelText("Card number")).toHaveValue("4242 4242 4242 4242");
    await user.type(screen.getByLabelText("Expiry date"), "12/99");
    await user.type(screen.getByLabelText("CVC"), "123");
    await user.click(screen.getByRole("button", { name: "Review order" }));

    // Step 3: review
    expect(screen.getByText("Card ending in 4242")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Place order" }));

    expect(screen.getByRole("heading", { name: "Thank you for your order!" })).toHaveFocus();
    expect(window.localStorage.getItem(CART_STORAGE_KEY)).toBe("[]");
  });
});
