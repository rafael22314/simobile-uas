import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CartItem, Customer, Product, Transaction } from '../models/pos.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class TransactionService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // Mengambil riwayat transaksi dalam format Nested JSON dari REST API
  getTransactionsApi(): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${this.apiUrl}/transactions.php`);
  }

  // Menyimpan transaksi checkout beserta data pelanggan dan daftar item ke server
  checkoutApi(customer: Customer, items: CartItem[]): Observable<any> {
    let totalAmount = 0;
    let totalProfit = 0;

    for (let i = 0; i < items.length; i++) {
      totalAmount += items[i].subtotal;
      const profitPerItem =
        items[i].product.sellPrice - items[i].product.buyPrice;
      totalProfit += profitPerItem * items[i].qty;
    }

    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    const body = new URLSearchParams();
    body.set('customer_name', customer.name || 'Pelanggan Umum');
    body.set('customer_phone', customer.phone || '-');
    body.set('customer_address', customer.address || '-');
    body.set('total_amount', totalAmount.toString());
    body.set('total_profit', totalProfit.toString());
    body.set('items', JSON.stringify(items));

    return this.http.post(
      `${this.apiUrl}/new_transaction.php`,
      body.toString(),
      { headers },
    );
  }

  // Menghitung jumlah transaksi hari ini dari array transaksi
  getTodayTransactionsCount(transactions: Transaction[]): number {
    const today = new Date().toDateString();
    let count = 0;

    for (let i = 0; i < transactions.length; i++) {
      const t = transactions[i];
      if (new Date(t.date).toDateString() === today) {
        count++;
      }
    }

    return count;
  }

  // Menghitung total omset hari ini dari array transaksi
  getTodayTotalSales(transactions: Transaction[]): number {
    const today = new Date().toDateString();
    let total = 0;

    for (let i = 0; i < transactions.length; i++) {
      const t = transactions[i];
      if (new Date(t.date).toDateString() === today) {
        total += Number(t.totalAmount);
      }
    }

    return total;
  }

  // Mencari produk yang paling banyak terjual dari daftar produk
  getTopSellingProduct(products: Product[]): string {
    if (!products || products.length === 0) {
      return '-';
    }

    let top = products[0];

    for (let i = 1; i < products.length; i++) {
      if (Number(products[i].soldCount) > Number(top.soldCount)) {
        top = products[i];
      }
    }

    return top.name + ' (' + top.soldCount + ' terjual)';
  }
}
