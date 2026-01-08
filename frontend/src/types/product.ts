export type ProductType = 'physical' | 'digital';

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  short_description: string;
  base_price: number;
  discount_price?: number;
  tax_rate: number;
  category: string;
  product_type: ProductType;
  stock_quantity: number;
  low_stock_threshold: number;
  is_active: boolean;
  is_featured: boolean;
  digital_file?: string;
  download_limit: number;
  download_expiry_days: number;
  meta_title: string;
  meta_description: string;
  meta_keywords: string;
  view_count: number;
  purchase_count: number;
  added_to_cart_count: number;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  parent?: string;
  description: string;
  image?: string;
  is_active: boolean;
  order: number;
}