import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { ViewDidEnter, AnimationController } from '@ionic/angular';
import { Product, Transaction } from '../../models/pos.model';
import { ProductsService } from '../../services/products';
import { TransactionService } from '../../services/transaction';
import { DexieService } from '../../services/dexie';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: false,
})
export class DashboardPage implements OnInit, ViewDidEnter, OnDestroy {
  products: Product[] = [];
  transactions: Transaction[] = [];

  isLoading: boolean = false;
  errorMessage: string = '';

  private onlineListener = () => {
    this.loadDashboardData();
  };

  constructor(
    public prodService: ProductsService,
    public trxService: TransactionService,
    private dexieService: DexieService,
    private animationCtrl: AnimationController,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    window.addEventListener('online', this.onlineListener);
    this.playBannerAnimation();
  }

  ionViewWillEnter() {
    this.loadDashboardData();
  }

  ionViewDidEnter() {
    this.playBannerAnimation();
  }

  ngOnDestroy() {
    window.removeEventListener('online', this.onlineListener);
  }

  // Ambil data produk dan transaksi dari REST API (dengan fallback IndexedDB untuk produk)
  loadDashboardData() {
    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.prodService.getProductsApi().subscribe({
      next: async (data) => {
        this.products = Array.isArray(data) ? data : [];
        await this.dexieService.saveProducts(this.products);
        this.loadTransactions();
      },
      error: async () => {
        const cached = await this.dexieService.getAllProducts();
        this.products = cached || [];
        this.errorMessage =
          'Mode Offline: Ringkasan produk diambil dari cache IndexedDB, data transaksi menunggu koneksi internet.';
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  private loadTransactions() {
    this.trxService.getTransactionsApi().subscribe({
      next: (trxData) => {
        this.transactions = Array.isArray(trxData) ? trxData : [];
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage =
          'Gagal memuat data transaksi dari server. Periksa koneksi internet Anda.';
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  // Ambil total produk
  getTotalProducts(): number {
    return this.products.length;
  }

  // Ambil total transaksi hari ini
  getTodayTrxCount(): number {
    return this.trxService.getTodayTransactionsCount(this.transactions);
  }

  // Ambil total omset hari ini
  getTodaySales(): number {
    return this.trxService.getTodayTotalSales(this.transactions);
  }

  // Ambil produk paling laris
  getBestSeller(): string {
    return this.trxService.getTopSellingProduct(this.products);
  }

  // Animasi banner selamat datang
  playBannerAnimation() {
    const banner = document.querySelector('#welcome-banner') as HTMLElement;
    if (!banner) return;
    const anim = this.animationCtrl
      .create()
      .addElement(banner)
      .duration(700)
      .iterations(1)
      .fromTo('opacity', '0', '1')
      .fromTo('transform', 'translateY(-20px)', 'translateY(0px)');
    anim.play();
  }
}