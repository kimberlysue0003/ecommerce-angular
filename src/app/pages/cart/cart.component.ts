import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { CartItem, Cart } from '../../models/cart.model';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css']
})
export class CartComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  cart: Cart = {
    items: [],
    totalItems: 0,
    totalAmount: 0,
    currency: 'USD'
  };

  // Order summary
  orderSummary = {
    subtotal: 0,
    shipping: 5.99,
    tax: 0,
    total: 0
  };

  // UI state
  promoCode = '';
  promoDiscount = 0;
  promoError = '';
  shippingMethod = 'standard';

  constructor(
    private cartService: CartService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCart();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadCart(): void {
    this.cartService.cart$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (cart) => {
          this.cart = cart;
          this.updateOrderSummary();
        }
      });
  }

  updateQuantity(item: CartItem, quantity: number): void {
    if (quantity < 1) {
      this.removeItem(item.id);
      return;
    }
    this.cartService.updateQuantity(item.id, quantity);
  }

  incrementQuantity(item: CartItem): void {
    this.updateQuantity(item, item.quantity + 1);
  }

  decrementQuantity(item: CartItem): void {
    this.updateQuantity(item, item.quantity - 1);
  }

  removeItem(itemId: string): void {
    if (confirm('Are you sure you want to remove this item from your cart?')) {
      this.cartService.removeFromCart(itemId);
    }
  }

  clearCart(): void {
    if (confirm('Are you sure you want to clear your entire cart?')) {
      this.cartService.clearCart();
    }
  }

  applyPromoCode(): void {
    this.promoError = '';
    this.cartService.applyDiscount(this.promoCode)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.valid) {
            this.promoDiscount = response.discount;
            this.updateOrderSummary();
          } else {
            this.promoError = 'Invalid promo code';
            this.promoDiscount = 0;
          }
        }
      });
  }

  removePromoCode(): void {
    this.promoCode = '';
    this.promoDiscount = 0;
    this.promoError = '';
    this.updateOrderSummary();
  }

  updateShippingMethod(method: string): void {
    this.shippingMethod = method;
    this.updateOrderSummary();
  }

  updateOrderSummary(): void {
    const subtotal = this.cartService.getCartTotal();
    const shipping = this.cartService.calculateShipping(this.shippingMethod);
    const tax = this.cartService.calculateTax(subtotal);
    const discountAmount = (subtotal * this.promoDiscount) / 100;

    this.orderSummary.subtotal = subtotal;
    this.orderSummary.shipping = shipping;
    this.orderSummary.tax = tax;
    this.orderSummary.total = subtotal + shipping + tax - discountAmount;
  }

  proceedToCheckout(): void {
    if (this.cart.items.length === 0) {
      alert('Your cart is empty');
      return;
    }
    // Navigate to checkout page (to be implemented)
    this.router.navigate(['/checkout']);
  }

  continueShopping(): void {
    this.router.navigate(['/products']);
  }

  getShippingMethods() {
    return [
      {
        id: 'standard',
        name: 'Standard Shipping',
        description: '5-7 business days',
        price: 5.99
      },
      {
        id: 'express',
        name: 'Express Shipping',
        description: '2-3 business days',
        price: 12.99
      },
      {
        id: 'overnight',
        name: 'Overnight Shipping',
        description: '1 business day',
        price: 24.99
      },
      {
        id: 'free',
        name: 'Free Shipping',
        description: '7-10 business days',
        price: 0
      }
    ];
  }

  getEstimatedDelivery(): string {
    const today = new Date();
    let days = 7;

    switch (this.shippingMethod) {
      case 'overnight':
        days = 1;
        break;
      case 'express':
        days = 3;
        break;
      case 'standard':
        days = 7;
        break;
      case 'free':
        days = 10;
        break;
    }

    const deliveryDate = new Date(today);
    deliveryDate.setDate(today.getDate() + days);

    return deliveryDate.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
}
