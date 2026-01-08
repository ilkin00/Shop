export type OrderStatus = 
  | 'pending'
  | 'processing'
  | 'completed'
  | 'cancelled'
  | 'refunded';

export type PaymentMethod = 
  | 'stripe'
  | 'paypal'
  | 'payoneer'
  | 'bank_transfer';

export interface Order {
  id: string;
  order_number: string;
  user: string;
  billing_address: string;
  shipping_address: string;
  subtotal: number;
  tax_amount: number;
  shipping_cost: number;
  discount_amount: number;
  total: number;
  payment_method: PaymentMethod;
  payment_status: boolean;
  payment_id?: string;
  status: OrderStatus;
  digital_delivery_sent: boolean;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order: string;
  product?: string;
  variation?: string;
  product_name: string;
  unit_price: number;
  quantity: number;
  total_price: number;
  download_key?: string;
  downloads_remaining?: number;
  download_expiry?: string;
}