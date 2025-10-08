import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { CartItem, Cart } from '../models/cart.model';
import { Product } from '../models/product.model';
import { getProductImageUrl } from '../utils/product-images';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cartItemsSubject = new BehaviorSubject<CartItem[]>([]);
  private cartSubject = new BehaviorSubject<Cart>({
    items: [],
    totalItems: 0,
    totalAmount: 0,
    currency: 'USD'
  });

  public cartItems$ = this.cartItemsSubject.asObservable();
  public cart$ = this.cartSubject.asObservable();

  constructor() {
    // Load cart from localStorage
    this.loadCart();
  }

  // Add item to cart
  addToCart(product: Product, quantity: number = 1, size?: string, color?: string): void {
    const currentItems = this.cartItemsSubject.value;
    const existingItemIndex = currentItems.findIndex(
      item => item.product.id === product.id &&
              item.size === size &&
              item.color === color
    );

    if (existingItemIndex > -1) {
      // Update quantity if item already exists
      const updatedItems = [...currentItems];
      updatedItems[existingItemIndex].quantity += quantity;
      updatedItems[existingItemIndex].subtotal =
        updatedItems[existingItemIndex].quantity * updatedItems[existingItemIndex].product.price;
      this.cartItemsSubject.next(updatedItems);
    } else {
      // Add new item
      const newItem: CartItem = {
        id: this.generateItemId(),
        product: {
          id: product.id,
          name: product.title || product.name || 'Unknown Product',
          price: product.price,
          image: getProductImageUrl(product),
          slug: product.slug
        },
        quantity,
        size,
        color,
        subtotal: product.price * quantity
      };
      this.cartItemsSubject.next([...currentItems, newItem]);
    }

    this.updateCart();
    this.saveCart();
  }

  // Remove item from cart
  removeFromCart(itemId: string): void {
    const currentItems = this.cartItemsSubject.value;
    const updatedItems = currentItems.filter(item => item.id !== itemId);
    this.cartItemsSubject.next(updatedItems);
    this.updateCart();
    this.saveCart();
  }

  // Update item quantity
  updateQuantity(itemId: string, quantity: number): void {
    if (quantity <= 0) {
      this.removeFromCart(itemId);
      return;
    }

    const currentItems = this.cartItemsSubject.value;
    const updatedItems = currentItems.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          quantity,
          subtotal: item.product.price * quantity
        };
      }
      return item;
    });

    this.cartItemsSubject.next(updatedItems);
    this.updateCart();
    this.saveCart();
  }

  // Clear cart
  clearCart(): void {
    this.cartItemsSubject.next([]);
    this.updateCart();
    this.saveCart();
  }

  // Get cart item count
  getItemCount(): Observable<number> {
    return new BehaviorSubject(
      this.cartItemsSubject.value.reduce((count, item) => count + item.quantity, 0)
    ).asObservable();
  }

  // Get cart total
  getCartTotal(): number {
    return this.cartItemsSubject.value.reduce((total, item) => total + item.subtotal, 0);
  }

  // Check if product is in cart
  isInCart(productId: string): boolean {
    return this.cartItemsSubject.value.some(item => item.product.id === productId);
  }

  // Get cart item by product ID
  getCartItem(productId: string, size?: string, color?: string): CartItem | undefined {
    return this.cartItemsSubject.value.find(
      item => item.product.id === productId &&
              item.size === size &&
              item.color === color
    );
  }

  // Update cart totals
  private updateCart(): void {
    const items = this.cartItemsSubject.value;
    const totalItems = items.reduce((count, item) => count + item.quantity, 0);
    const totalAmount = items.reduce((total, item) => total + item.subtotal, 0);

    this.cartSubject.next({
      items,
      totalItems,
      totalAmount,
      currency: 'USD'
    });
  }

  // Save cart to localStorage
  private saveCart(): void {
    try {
      localStorage.setItem('cart', JSON.stringify(this.cartItemsSubject.value));
    } catch (error) {
      console.error('Error saving cart to localStorage:', error);
    }
  }

  // Load cart from localStorage
  private loadCart(): void {
    try {
      const savedCart = localStorage.getItem('cart');
      if (savedCart) {
        const items = JSON.parse(savedCart);
        this.cartItemsSubject.next(items);
        this.updateCart();
      }
    } catch (error) {
      console.error('Error loading cart from localStorage:', error);
    }
  }

  // Generate unique item ID
  private generateItemId(): string {
    return `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Apply discount code (for future implementation)
  applyDiscount(code: string): Observable<{ valid: boolean; discount: number }> {
    // This would typically make an API call to validate the discount code
    // For now, return a mock response
    return new BehaviorSubject({
      valid: code === 'SAVE10',
      discount: code === 'SAVE10' ? 10 : 0
    }).asObservable();
  }

  // Calculate shipping (for future implementation)
  calculateShipping(method: string): number {
    const shipping: { [key: string]: number } = {
      'standard': 5.99,
      'express': 12.99,
      'overnight': 24.99,
      'free': 0
    };
    return shipping[method] || 5.99;
  }

  // Calculate tax (for future implementation)
  calculateTax(subtotal: number, state?: string): number {
    // Simplified tax calculation
    const taxRate = 0.08; // 8% default tax rate
    return subtotal * taxRate;
  }

  // Get order summary
  getOrderSummary(shippingMethod: string = 'standard'): Observable<{
    subtotal: number;
    shipping: number;
    tax: number;
    total: number;
  }> {
    const subtotal = this.getCartTotal();
    const shipping = this.calculateShipping(shippingMethod);
    const tax = this.calculateTax(subtotal);
    const total = subtotal + shipping + tax;

    return new BehaviorSubject({
      subtotal,
      shipping,
      tax,
      total
    }).asObservable();
  }
}