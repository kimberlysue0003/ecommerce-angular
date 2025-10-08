// Product data model - matches backend API
export interface Product {
  id: string;
  slug: string;
  title: string;
  price: number; // in cents from backend
  tags: string[];
  stock: number;
  rating: number;

  // Optional fields for compatibility
  name?: string; // alias for title
  description?: string;
  originalPrice?: number;
  category?: string;
  brand?: string;
  reviewCount?: number;
  inStock?: boolean;
  images?: string[];
  sizes?: string[];
  colors?: string[];
  features?: string[];
  specifications?: Record<string, string>;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductFilter {
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  tags?: string[];
  inStock?: boolean;
  sortBy?: 'price' | 'rating' | 'newest' | 'name';
  sortOrder?: 'asc' | 'desc';
}

export interface ProductResponse {
  products: Product[];
  total: number;
  page: number;
  pageSize: number;
}