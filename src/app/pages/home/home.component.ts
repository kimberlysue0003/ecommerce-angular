import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductCardComponent } from '../../components/product-card/product-card.component';
import { FiltersComponent } from '../../components/filters/filters.component';
import { AiSearchBarComponent } from '../../components/ai-search-bar/ai-search-bar.component';
import { ActiveChipsComponent } from '../../components/active-chips/active-chips.component';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    ProductCardComponent,
    FiltersComponent,
    AiSearchBarComponent,
    ActiveChipsComponent
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  products: Product[] = [];
  loading = true;
  searchQuery = '';
  priceMin: number | undefined;
  priceMax: number | undefined;

  constructor(private productService: ProductService) {}

  ngOnInit() {
    this.loadProducts();
  }

  loadProducts() {
    this.loading = true;

    // Use AI search if there's a query, otherwise get all products with filters
    if (this.searchQuery.trim()) {
      this.productService.searchProducts(this.searchQuery).subscribe({
        next: (products: Product[]) => {
          this.products = products;
          this.loading = false;
        },
        error: (error: any) => {
          console.error('Failed to fetch products:', error);
          this.products = [];
          this.loading = false;
        }
      });
    } else {
      this.productService.getProducts({
        minPrice: this.priceMin,
        maxPrice: this.priceMax,
        sortBy: 'name'
      }).subscribe({
        next: (response) => {
          this.products = response.products;
          this.loading = false;
        },
        error: (error: any) => {
          console.error('Failed to fetch products:', error);
          this.products = [];
          this.loading = false;
        }
      });
    }
  }

  onSearch(query: string) {
    this.searchQuery = query;
    this.loadProducts();
  }

  onApplyFilters(filters: { min?: number; max?: number }) {
    this.priceMin = filters.min;
    this.priceMax = filters.max;
    this.loadProducts();
  }

  clearQuery() {
    this.searchQuery = '';
    this.loadProducts();
  }

  clearPrice() {
    this.priceMin = undefined;
    this.priceMax = undefined;
    this.loadProducts();
  }
}
