import api from './index';
import { Product } from './products';

export interface CartItem {
  id: string;
  product: Product;
  variation?: {
    id: string;
    name: string;
    value: string;
    price_adjustment: string;
    sku: string;
    stock: number;
    is_active: boolean;
  };
  quantity: number;
  unit_price: string;
  total_price: string;
}

export interface Cart {
  id: string;
  items: CartItem[];
  total_price: string;
  item_count: number;
  created_at: string;
  updated_at: string;
}

export interface AddToCartData {
  product_id: string;
  variation_id?: string;
  quantity: number;
}

export interface UpdateCartItemData {
  item_id: string;
  quantity: number;
}

export const cartAPI = {
  getCart: () => api.get<Cart>('/cart/'),
  
  addToCart: (data: AddToCartData) => 
    api.post<CartItem>('/cart/add_item/', data),
  
  updateCartItem: (data: UpdateCartItemData) => 
    api.post<CartItem>('/cart/update_item/', data),
  
  removeCartItem: (item_id: string) => 
    api.post('/cart/remove_item/', { item_id }),
  
  clearCart: () => 
    api.post('/cart/clear/'),
};