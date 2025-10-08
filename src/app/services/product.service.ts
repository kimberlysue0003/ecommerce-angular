import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { ApiService } from './api.service';
import { Product, ProductFilter, ProductResponse } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  constructor(private api: ApiService) {}

  // Get all products with optional filters
  getProducts(filter?: ProductFilter): Observable<ProductResponse> {
    const params: any = {};

    if (filter?.search) params.search = filter.search;
    if (filter?.category) params.category = filter.category;
    if (filter?.brand) params.brand = filter.brand;
    if (filter?.minPrice !== undefined) params.minPrice = filter.minPrice;
    if (filter?.maxPrice !== undefined) params.maxPrice = filter.maxPrice;
    if (filter?.tags) params.tags = filter.tags;
    params.limit = filter?.sortBy ? 50 : 50; // Default limit

    return this.api.get<{ data: Product[] }>('/products', params).pipe(
      map(response => ({
        products: response.data || [],
        total: response.data?.length || 0,
        page: 1,
        pageSize: response.data?.length || 0
      })),
      catchError(error => {
        console.error('Error fetching products from API:', error);
        console.log('Using mock data as fallback...');
        return of(this.getMockProducts());
      })
    );
  }

  // Get single product by ID
  getProduct(id: string): Observable<Product> {
    return this.api.get<{ data: Product }>(`/products/${id}`).pipe(
      map(response => response.data),
      catchError(error => {
        console.error('Error fetching product:', error);
        const mockProducts = this.getMockProducts().products;
        const product = mockProducts.find(p => p.id === id);
        return of(product || mockProducts[0]);
      })
    );
  }

  // Get product by slug
  getProductBySlug(slug: string): Observable<Product | undefined> {
    return this.api.get<{ data: Product }>(`/products/slug/${slug}`).pipe(
      map(response => response.data),
      catchError(error => {
        console.error('Error fetching product by slug:', error);
        const mockProducts = this.getMockProducts().products;
        return of(mockProducts.find(p => p.slug === slug));
      })
    );
  }

  // Search products (including AI search)
  searchProducts(query: string): Observable<Product[]> {
    // Try AI search first
    return this.api.post<{ data: { results: Product[] } }>('/ai/search', { query }).pipe(
      map(response => response.data.results || []),
      catchError(error => {
        console.error('AI search failed, trying regular search:', error);
        // Fallback to regular search
        return this.api.get<{ data: Product[] }>('/products', { search: query }).pipe(
          map(response => response.data || []),
          catchError(err => {
            console.error('Regular search also failed:', err);
            const mockProducts = this.getMockProducts().products;
            return of(mockProducts.filter(p =>
              p.title.toLowerCase().includes(query.toLowerCase()) ||
              (p.name?.toLowerCase().includes(query.toLowerCase()) || false) ||
              (p.description?.toLowerCase().includes(query.toLowerCase()) || false)
            ));
          })
        );
      })
    );
  }

  // Get products by category
  getProductsByCategory(category: string): Observable<Product[]> {
    return this.api.get<{ data: Product[] }>('/products', { category }).pipe(
      map(response => response.data || []),
      catchError(error => {
        console.error('Error fetching products by category:', error);
        const mockProducts = this.getMockProducts().products;
        return of(mockProducts.filter(p => p.category && p.category === category));
      })
    );
  }

  // Get categories
  getCategories(): Observable<string[]> {
    return this.api.get<{ data: string[] }>('/categories').pipe(
      map(response => response.data || []),
      catchError(error => {
        console.error('Error fetching categories:', error);
        return of(['Electronics', 'Fashion', 'Sports', 'Food']);
      })
    );
  }

  // Get brands
  getBrands(): Observable<string[]> {
    return this.api.get<{ data: string[] }>('/brands').pipe(
      map(response => response.data || []),
      catchError(error => {
        console.error('Error fetching brands:', error);
        const mockProducts = this.getMockProducts().products;
        const brands = [...new Set(mockProducts.map(p => p.brand).filter((b): b is string => b !== undefined))];
        return of(brands);
      })
    );
  }

  // Get featured products
  getFeaturedProducts(): Observable<Product[]> {
    return this.api.get<{ data: Product[] }>('/products/featured').pipe(
      map(response => response.data || []),
      catchError(error => {
        console.error('Error fetching featured products:', error);
        return of(this.getMockProducts().products.slice(0, 4));
      })
    );
  }

  // Mock data for development/fallback
  private getMockProducts(): ProductResponse {
    return {
      products: [
        {
          id: '1',
          slug: 'premium-wireless-headphones',
          title: 'Premium Wireless Headphones',
          price: 29999, // in cents
          tags: ['wireless', 'noise-cancelling', 'premium'],
          stock: 150,
          rating: 4.5,
          name: 'Premium Wireless Headphones',
          description: 'High-quality wireless headphones with noise cancellation',
          originalPrice: 39999,
          category: 'Electronics',
          brand: 'AudioTech',
          reviewCount: 128,
          inStock: true,
          images: [
            'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',
            'https://images.unsplash.com/photo-1528148343865-51218c4a13e6?w=800'
          ],
          colors: ['Black', 'White', 'Blue'],
          features: [
            'Active Noise Cancellation',
            '30-hour battery life',
            'Premium sound quality',
            'Comfortable fit'
          ]
        },
        {
          id: '2',
          slug: 'smart-watch-pro',
          title: 'Smart Watch Pro',
          price: 39999, // in cents
          tags: ['smartwatch', 'fitness', 'health'],
          stock: 200,
          rating: 4.7,
          name: 'Smart Watch Pro',
          description: 'Advanced fitness tracking and health monitoring smartwatch',
          originalPrice: 49999,
          category: 'Electronics',
          brand: 'TechWear',
          reviewCount: 256,
          inStock: true,
          images: [
            'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',
            'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800'
          ],
          sizes: ['S', 'M', 'L'],
          colors: ['Black', 'Silver', 'Rose Gold']
        },
        {
          id: '3',
          slug: 'running-shoes-elite',
          title: 'Running Shoes Elite',
          price: 12999, // in cents
          tags: ['running', 'sports', 'fitness'],
          stock: 100,
          rating: 4.3,
          name: 'Running Shoes Elite',
          description: 'Professional running shoes for maximum performance',
          category: 'Sports',
          brand: 'SportMax',
          reviewCount: 89,
          inStock: true,
          images: [
            'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800',
            'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?w=800'
          ],
          sizes: ['7', '8', '9', '10', '11'],
          colors: ['Red', 'Blue', 'Black']
        },
        {
          id: '4',
          slug: 'designer-backpack',
          title: 'Designer Backpack',
          price: 8999, // in cents
          tags: ['fashion', 'backpack', 'travel'],
          stock: 75,
          rating: 4.6,
          name: 'Designer Backpack',
          description: 'Stylish and functional backpack for everyday use',
          category: 'Fashion',
          brand: 'UrbanStyle',
          reviewCount: 167,
          inStock: true,
          images: [
            'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800',
            'https://images.unsplash.com/photo-1581605405669-fcdf81165afa?w=800'
          ],
          colors: ['Black', 'Brown', 'Navy']
        }
      ],
      total: 4,
      page: 1,
      pageSize: 4
    };
  }
}
