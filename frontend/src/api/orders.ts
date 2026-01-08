import api from './index';

export interface OrderItem {
  id: string;
  product_name: string;
  unit_price: string;
  quantity: number;
  total_price: string;
  download_key?: string;
  downloads_remaining?: number;
  download_expiry?: string;
}

export interface Address {
  id: string;
  first_name: string;
  last_name: string;
  company: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  phone: string;
  is_default: boolean;
}

export interface Order {
  id: string;
  order_number: string;
  status: 'pending' | 'processing' | 'completed' | 'cancelled' | 'refunded';
  payment_method: 'stripe' | 'paypal' | 'payoneer' | 'bank_transfer';
  payment_status: boolean;
  subtotal: string;
  tax_amount: string;
  shipping_cost: string;
  discount_amount: string;
  total: string;
  items: OrderItem[];
  billing_address: Address;
  shipping_address: Address;
  notes: string;
  digital_delivery_sent: boolean;
  created_at: string;
}

export interface CreateOrderData {
  billing_address_id: string;
  shipping_address_id?: string;
  payment_method: Order['payment_method'];
  notes?: string;
}

export interface WishlistItem {
  id: string;
  product: any;
  added_at: string;
}

export const orderAPI = {
  // Siparişler
  getAllOrders: () => api.get<Order[]>('/orders/'),
  
  getOrder: (id: string) => api.get<Order>(`/orders/${id}/`),
  
  createOrder: (data: CreateOrderData) => 
    api.post<Order>('/orders/', data),
  
  // Adresler
  getAllAddresses: () => api.get<Address[]>('/addresses/'),
  
  getAddress: (id: string) => api.get<Address>(`/addresses/${id}/`),
  
  createAddress: (data: Omit<Address, 'id' | 'created_at'>) => 
    api.post<Address>('/addresses/', data),
  
  updateAddress: (id: string, data: Partial<Address>) => 
    api.put<Address>(`/addresses/${id}/`, data),
  
  deleteAddress: (id: string) => api.delete(`/addresses/${id}/`),
  
  // Wishlist
  getWishlist: () => api.get<WishlistItem[]>('/wishlist/'),
  
  addToWishlist: (product_id: string) => 
    api.post<WishlistItem>('/wishlist/', { product_id }),
  
  removeFromWishlist: (id: string) => 
    api.delete(`/wishlist/${id}/`),
  
  // Ödeme webhook (simülasyon)
  processPayment: (order_id: string, payment_data: any) => 
    api.post(`/orders/${order_id}/payment_webhook/`, payment_data),
};