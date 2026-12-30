export const CATEGORIES = ['Vegetables', 'Fruits', 'Flowers', 'Grains', 'Herbs', 'Tools', 'Fertilizers', 'Pest Control', 'Pulses', 'Oilseeds', 'Spices'] as const;
export type Category = (typeof CATEGORIES)[number];

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  image: string;
  featured?: boolean;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Customer {
  name: string;
  phone: string;
  address: string;
  pincode: string;
}

export interface OrderDetails extends Customer {
  items: CartItem[];
  total: number;
  orderId: string;
  date: string;
}

/** What a buyer can move through; "Pending" is an order whose payment has not been confirmed. */
export const ORDER_STATUSES = ['Pending', 'Paid', 'Packed', 'Shipped', 'Delivered', 'Cancelled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface OrderLine {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  orderId: string;
  paymentId?: string;
  customer: Customer;
  items: OrderLine[];
  subtotal: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
}
