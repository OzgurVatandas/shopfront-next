import {
  passesLuhn,
  validatePayment,
  validateShipping,
  type PaymentDetails,
  type ShippingDetails,
} from "../checkout-validation";

const validShipping: ShippingDetails = {
  email: "ada@example.com",
  fullName: "Ada Lovelace",
  address: "12 Example Street",
  city: "London",
  postalCode: "N1 9GU",
  country: "United Kingdom",
};

const validPayment: PaymentDetails = {
  cardName: "Ada Lovelace",
  cardNumber: "4242 4242 4242 4242",
  expiry: "12/30",
  cvc: "123",
};

const today = new Date(2026, 5, 15); // 15 June 2026

describe("validateShipping", () => {
  it("accepts valid details", () => {
    expect(validateShipping(validShipping)).toEqual({});
  });

  it("reports every invalid field", () => {
    const errors = validateShipping({ ...validShipping, email: "nope", city: " ", country: "" });
    expect(Object.keys(errors).sort()).toEqual(["city", "country", "email"]);
  });
});

describe("validatePayment", () => {
  it("accepts valid details", () => {
    expect(validatePayment(validPayment, today)).toEqual({});
  });

  it("rejects a card number that fails the Luhn check", () => {
    const errors = validatePayment({ ...validPayment, cardNumber: "4242 4242 4242 4241" }, today);
    expect(errors.cardNumber).toMatch(/incorrect/);
  });

  it("treats a card as valid until the end of its expiry month", () => {
    expect(validatePayment({ ...validPayment, expiry: "06/26" }, today).expiry).toBeUndefined();
    expect(validatePayment({ ...validPayment, expiry: "05/26" }, today).expiry).toMatch(/expired/);
  });

  it("rejects malformed expiry dates and CVCs", () => {
    const errors = validatePayment({ ...validPayment, expiry: "13/30", cvc: "12" }, today);
    expect(errors.expiry).toBeDefined();
    expect(errors.cvc).toBeDefined();
  });
});

describe("passesLuhn", () => {
  it.each([
    ["4242424242424242", true],
    ["5555555555554444", true],
    ["1234567812345678", false],
  ])("%s -> %s", (digits, expected) => {
    expect(passesLuhn(digits)).toBe(expected);
  });
});
