import { Injectable } from '@angular/core';
import Dexie from 'dexie';
import { Product } from '../models/pos.model';

@Injectable({
  providedIn: 'root',
})
export class DexieService extends Dexie {
  // Tabel penyimpanan produk di IndexedDB
  productsStore: Dexie.Table<Product, number>;
  private lastSyncKey = 'simobile_last_sync';

  constructor() {
    super('SimobileDB');
    this.version(1).stores({
      productsStore: 'id, name, category',
    });
    this.productsStore = this.table('productsStore');
  }

  // Simpan daftar produk terbaru dari server ke IndexedDB
  async saveProducts(products: Product[]): Promise<void> {
    await this.productsStore.clear();
    for (let i = 0; i < products.length; i++) {
      await this.productsStore.put(products[i]);
    }
    const now = new Date().toLocaleString('id-ID');
    localStorage.setItem(this.lastSyncKey, now);
  }

  // Ambil semua data produk dari cache IndexedDB
  async getAllProducts(): Promise<Product[]> {
    return this.productsStore.toArray();
  }

  // Ambil 1 produk berdasarkan ID dari IndexedDB (fallback saat offline)
  async getProductById(id: number): Promise<Product | undefined> {
    return this.productsStore.get(id);
  }

  // Ambil waktu sinkronisasi terakhir
  getLastSyncTime(): string {
    return localStorage.getItem(this.lastSyncKey) || 'Belum pernah sinkron';
  }
}