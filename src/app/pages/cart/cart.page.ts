import { ChangeDetectorRef, Component } from '@angular/core';
import { Router } from '@angular/router';
import { CartService } from '../../services/cart';
import { TransactionService } from '../../services/transaction';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.page.html',
  styleUrls: ['./cart.page.scss'],
  standalone: false,
})
export class CartPage {
  customerName: string = 'Pelanggan Umum';
  customerPhone: string = '-';
  customerAddress: string = '-';

  // Status proses checkout
  isLoading: boolean = false;
  errorMessage: string = '';
  isTrxSuccess: boolean = false;
  checkoutMsg: string = '';

  constructor(
    public cartService: CartService,
    private trxService: TransactionService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  // Mengirim data checkout ke REST API server
  confirmCheckout() {
    const items = this.cartService.getCart();
    if (items.length === 0) return;

    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    const total = this.cartService.getTotalPrice();
    const customer = {
      name: this.customerName.trim() || 'Pelanggan Umum',
      phone: this.customerPhone.trim() || '-',
      address: this.customerAddress.trim() || '-',
    };

    this.trxService.checkoutApi(customer, items).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        if (res && res.result === 'success') {
          this.checkoutMsg = `No. Nota: ${res.id}\nPelanggan: ${customer.name}\nTotal: Rp ${total.toLocaleString('id-ID')}\nStok barang otomatis diperbarui di server.`;
          this.isTrxSuccess = true;
        } else {
          this.errorMessage =
            res?.message || 'Gagal menyimpan transaksi ke server.';
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage =
          'Gagal terhubung ke server untuk checkout. Isi keranjang tetap aman tersimpan di perangkat (Local Storage).';
        this.cdr.detectChanges();
      },
    });
  }

  // Membersihkan keranjang dan pindah ke halaman riwayat transaksi
  finishCheckout() {
    this.isTrxSuccess = false;
    this.cartService.clearCart();
    this.router.navigate(['/transactions']);
  }
}
