import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../services/cart.service';
import { CartItem, Cart } from '../../models/cart.model';
import { getProductImageUrl } from '../../utils/product-images';

@Component({
  selector: 'app-cart-drawer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cart-drawer.component.html',
  styleUrl: './cart-drawer.component.scss'
})
export class CartDrawerComponent implements OnInit {
  @Input() open = false;
  @Output() close = new EventEmitter<void>();

  cart: Cart = {
    items: [],
    totalItems: 0,
    totalAmount: 0,
    currency: 'USD'
  };

  constructor(private cartService: CartService) {}

  ngOnInit(): void {
    this.cartService.cart$.subscribe(cart => {
      this.cart = cart;
    });
  }

  onClose(): void {
    this.close.emit();
  }

  getProductImage(item: CartItem): string {
    return item.product.image || getProductImageUrl(item.product as any);
  }

  formatPrice(priceInCents: number): string {
    const dollars = priceInCents / 100;
    return `$${dollars.toFixed(2)}`;
  }

  incrementQuantity(item: CartItem): void {
    this.cartService.updateQuantity(item.id, item.quantity + 1);
  }

  decrementQuantity(item: CartItem): void {
    if (item.quantity > 1) {
      this.cartService.updateQuantity(item.id, item.quantity - 1);
    } else {
      this.removeItem(item.id);
    }
  }

  removeItem(itemId: string): void {
    this.cartService.removeFromCart(itemId);
  }

  onCheckout(): void {
    if (this.cart.items.length === 0) {
      alert('Your cart is empty');
      return;
    }
    alert('Checkout functionality coming soon!');
  }
}
