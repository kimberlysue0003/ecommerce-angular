import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { Product } from '../../models/product.model';
import { getProductImageUrl } from '../../utils/product-images';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.css']
})
export class ProductDetailComponent implements OnInit {
  product: Product | null = null;
  relatedProducts: Product[] = [];
  loading = true;
  error: string | null = null;

  // User selections
  selectedQuantity = 1;
  selectedColor = '';
  selectedSize = '';
  selectedImage = 0;

  // UI state
  activeTab: 'description' | 'features' | 'reviews' = 'description';
  imageZoomed = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private cartService: CartService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const slug = params['slug'];
      if (slug) {
        this.loadProduct(slug);
      }
    });
  }

  loadProduct(slug: string): void {
    this.loading = true;
    this.productService.getProductBySlug(slug).subscribe({
      next: (product: Product | undefined) => {
        if (product) {
          this.product = product;
          // Set default selections
          if (product.colors && product.colors.length > 0) {
            this.selectedColor = product.colors[0];
          }
          if (product.sizes && product.sizes.length > 0) {
            this.selectedSize = product.sizes[0];
          }
          this.loadRelatedProducts();
        } else {
          this.error = 'Product not found';
        }
        this.loading = false;
      },
      error: (error: any) => {
        this.error = 'Failed to load product';
        this.loading = false;
        console.error('Error loading product:', error);
      }
    });
  }

  loadRelatedProducts(): void {
    if (this.product && this.product.category) {
      this.productService.getProductsByCategory(this.product.category).subscribe({
        next: (products: Product[]) => {
          // Filter out current product and limit to 4
          this.relatedProducts = products
            .filter((p: Product) => p.id !== this.product?.id)
            .slice(0, 4);
        }
      });
    }
  }

  addToCart(): void {
    if (this.product) {
      // Validate selections for products with options
      if (this.product.sizes && !this.selectedSize) {
        alert('Please select a size');
        return;
      }
      if (this.product.colors && !this.selectedColor) {
        alert('Please select a color');
        return;
      }

      this.cartService.addToCart(
        this.product,
        this.selectedQuantity,
        this.selectedSize,
        this.selectedColor
      );

      // Show success message or redirect
      console.log(`Added ${this.selectedQuantity} ${this.product.title || this.product.name} to cart`);
    }
  }

  buyNow(): void {
    this.addToCart();
    this.router.navigate(['/cart']);
  }

  isInCart(): boolean {
    if (!this.product) return false;
    return this.cartService.isInCart(this.product.id);
  }

  getProductImage(): string {
    return this.product ? getProductImageUrl(this.product) : '';
  }

  getRelatedProductImage(product: Product): string {
    return getProductImageUrl(product);
  }

  selectImage(index: number): void {
    this.selectedImage = index;
  }

  nextImage(): void {
    const images = this.product?.images;
    if (images && images.length > 0) {
      this.selectedImage = (this.selectedImage + 1) % images.length;
    }
  }

  previousImage(): void {
    const images = this.product?.images;
    if (images && images.length > 0) {
      this.selectedImage = this.selectedImage === 0
        ? images.length - 1
        : this.selectedImage - 1;
    }
  }

  toggleImageZoom(): void {
    this.imageZoomed = !this.imageZoomed;
  }

  incrementQuantity(): void {
    if (this.product && this.product.inStock) {
      this.selectedQuantity++;
    }
  }

  decrementQuantity(): void {
    if (this.selectedQuantity > 1) {
      this.selectedQuantity--;
    }
  }

  getDiscountPercentage(): number {
    if (this.product && this.product.originalPrice && this.product.originalPrice > this.product.price) {
      return Math.round((1 - this.product.price / this.product.originalPrice) * 100);
    }
    return 0;
  }

  shareProduct(): void {
    if (navigator.share && this.product) {
      navigator.share({
        title: this.product.title || this.product.name || 'Product',
        text: this.product.description || '',
        url: window.location.href
      }).catch(error => console.log('Error sharing:', error));
    } else {
      // Fallback: Copy URL to clipboard
      navigator.clipboard.writeText(window.location.href)
        .then(() => alert('Link copied to clipboard!'))
        .catch(error => console.error('Error copying link:', error));
    }
  }
}