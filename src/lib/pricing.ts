/** One place for money rules: the cart page shows them, the server charges by them. Prices are in rupees. */
export const FREE_SHIPPING_ABOVE = 500;
export const SHIPPING_FEE = 50;

export function priceCart(lines: { price: number; quantity: number }[]) {
  const paise = lines.reduce((sum, l) => sum + Math.round(l.price * 100) * l.quantity, 0);
  const subtotal = paise / 100;
  const shipping = subtotal > FREE_SHIPPING_ABOVE || subtotal === 0 ? 0 : SHIPPING_FEE;
  return { subtotal, shipping, total: subtotal + shipping };
}

export const rupees = (amount: number) => `₹${amount.toFixed(2)}`;
