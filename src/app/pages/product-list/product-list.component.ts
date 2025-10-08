import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { Product, ProductFilter } from '../../models/product.model';
import { getProductImageUrl } from '../../utils/product-images';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.css']
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  categories: string[] = [];
  brands: string[] = [];
  loading = true;
  error: string | null = null;

  // Filter properties
  selectedCategory = '';
  selectedBrand = '';
  minPrice = 0;
  maxPrice = 1000;
  searchQuery = '';
  sortBy = 'name';
  showFilters = true;

  // Pagination
  currentPage = 1;
  pageSize = 12;
  totalProducts = 0;

  constructor(
    private productService: ProductService,
    private cartService: CartService
  ) {}

  ngOnInit(): void {
    this.loadProducts();
    this.loadFilters();
  }

  loadProducts(): void {
    this.loading = true;
    const filter: ProductFilter = {
      category: this.selectedCategory || undefined,
      brand: this.selectedBrand || undefined,
      minPrice: this.minPrice,
      maxPrice: this.maxPrice,
      search: this.searchQuery || undefined,
      sortBy: this.sortBy as ProductFilter['sortBy']
    };

    this.productService.getProducts(filter).subscribe({
      next: (response) => {
        this.products = response.products;
        this.filteredProducts = response.products;
        this.totalProducts = response.total;
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to load products';
        this.loading = false;
        console.error('Error loading products:', error);
      }
    });
  }

  loadFilters(): void {
    this.productService.getCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
      }
    });

    this.productService.getBrands().subscribe({
      next: (brands: string[]) => {
        this.brands = brands;
      }
    });
  }

  applyFilters(): void {
    this.currentPage = 1;
    this.loadProducts();
  }

  clearFilters(): void {
    this.selectedCategory = '';
    this.selectedBrand = '';
    this.minPrice = 0;
    this.maxPrice = 1000;
    this.searchQuery = '';
    this.sortBy = 'name';
    this.loadProducts();
  }

  onSearch(): void {
    this.currentPage = 1;
    this.loadProducts();
  }

  onSortChange(): void {
    this.loadProducts();
  }

  getProductImage(product: Product): string {
    return getProductImageUrl(product);
  }

  addToCart(product: Product): void {
    this.cartService.addToCart(product, 1);
    // You could show a notification here
    console.log(`Added ${product.title} to cart`);
  }

  isInCart(productId: string): boolean {
    return this.cartService.isInCart(productId);
  }

  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  // Pagination methods
  get paginatedProducts(): Product[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.filteredProducts.slice(startIndex, startIndex + this.pageSize);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredProducts.length / this.pageSize);
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  goToPage(page: number): void {
    this.currentPage = page;
  }

  getDiscountPercentage(product: Product): number {
    if (product.originalPrice && product.originalPrice > product.price) {
      return Math.round((1 - product.price / product.originalPrice) * 100);
    }
    return 0;
  }
}