import { Injectable } from '@angular/core';
import { CartItem, Product } from '../models/pos.model';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  // Key penyimpanan keranjang di Local Storage (materi Week 10)
  private storageKey = 'simobile_cart';

  // Menyimpan daftar barang dalam keranjang
  private cart: CartItem[] = [];

  constructor() {
    this.loadCart();
  }

  // Muat keranjang dari Local Storage saat aplikasi dibuka
  private loadCart() {
    const stored = localStorage.getItem(this.storageKey);
    if (stored) {
      try {
        this.cart = JSON.parse(stored);
      } catch {
        this.cart = [];
      }
    }
  }

  // Simpan keranjang ke Local Storage agar tidak hilang saat aplikasi ditutup
  private saveCart() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.cart));
  }

  // Mengambil isi keranjang
  getCart(): CartItem[] {
    return this.cart;
  }

  // Menambahkan barang ke keranjang
  addToCart(product: Product): boolean {
    if (product.stock <= 0) {
      return false;
    }

    let found = false;

    for (let i = 0; i < this.cart.length; i++) {
      if (this.cart[i].product.id === product.id) {
        found = true;

        if (this.cart[i].qty < product.stock) {
          this.cart[i].qty++;
          this.cart[i].subtotal =
            this.cart[i].qty * this.cart[i].product.sellPrice;
          this.saveCart();
          return true;
        }

        return false;
      }
    }

    if (!found) {
      this.cart.push({
        product: product,
        qty: 1,
        subtotal: product.sellPrice,
      });
      this.saveCart();
      return true;
    }

    return false;
  }

  // Mengurangi jumlah barang di keranjang
  decreaseQty(productId: number) {
    const tempCart: CartItem[] = [];

    for (let i = 0; i < this.cart.length; i++) {
      if (this.cart[i].product.id === productId) {
        if (this.cart[i].qty > 1) {
          this.cart[i].qty--;
          this.cart[i].subtotal =
            this.cart[i].qty * this.cart[i].product.sellPrice;
          tempCart.push(this.cart[i]);
        }
      } else {
        tempCart.push(this.cart[i]);
      }
    }

    this.cart = tempCart;
    this.saveCart();
  }

  // Menghapus barang dari keranjang
  removeFromCart(productId: number) {
    const tempCart: CartItem[] = [];

    for (let i = 0; i < this.cart.length; i++) {
      if (this.cart[i].product.id !== productId) {
        tempCart.push(this.cart[i]);
      }
    }

    this.cart = tempCart;
    this.saveCart();
  }

  // Menghitung total harga belanja
  getTotalPrice(): number {
    let total = 0;

    for (let i = 0; i < this.cart.length; i++) {
      total += this.cart[i].subtotal;
    }

    return total;
  }

  // Menghitung total jumlah barang
  getTotalItemsCount(): number {
    let total = 0;

    for (let i = 0; i < this.cart.length; i++) {
      total += this.cart[i].qty;
    }

    return total;
  }

  // Mengosongkan keranjang
  clearCart() {
    this.cart = [];
    this.saveCart();
  }
}
