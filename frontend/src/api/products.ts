import api from './index';

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  short_description: string;
  base_price: string;
  discount_price?: string;
  final_price: string;
  category_name: string;
  primary_image?: string;
  is_featured: boolean;
  in_stock: boolean;
  product_type: 'physical' | 'digital';
  view_count: number;
  purchase_count: number;
  stock_quantity: number;
  tax_rate: string;
  download_limit: number;
  download_expiry_days: number;
  created_at: string;
  images: ProductImage[];
  videos: ProductVideo[];
  variations: Variation[];
  attributes: ProductAttribute[];
}

export interface ProductImage {
  id: string;
  image: string;
  alt_text: string;
  is_primary: boolean;
  order: number;
}

export interface ProductVideo {
  id: string;
  video_url: string;
  thumbnail?: string;
  title: string;
  order: number;
}

export interface Variation {
  id: string;
  name: string;
  value: string;
  price_adjustment: string;
  sku: string;
  stock: number;
  is_active: boolean;
}

export interface ProductAttribute {
  id: string;
  attribute_name: string;
  value: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image?: string;
  parent?: string;
  children: Category[];
  product_count: number;
  is_active: boolean;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export const productAPI = {
  // Ürünler
  getAllProducts: (params?: any) => 
    api.get<PaginatedResponse<Product>>('/products/', { params }),
  
  getProduct: (id: string) => 
    api.get<Product>(`/products/${id}/`),
  
  getProductBySlug: (slug: string) => 
    api.get<Product>(`/products/${slug}/`),
  
  getFeaturedProducts: () => 
    api.get<Product[]>('/products/?is_featured=true'),
  
  // Kategoriler
  getAllCategories: () => 
    api.get<Category[]>('/categories/'),
  
  getCategory: (slug: string) => 
    api.get<Category>(`/categories/${slug}/`),
  
  getCategoryProducts: (slug: string, params?: any) => 
    api.get<PaginatedResponse<Product>>(`/categories/${slug}/products/`, { params }),
  
  // Arama
  searchProducts: (query: string, params?: any) => 
    api.get<PaginatedResponse<Product>>('/search/', { params: { q: query, ...params } }),
};