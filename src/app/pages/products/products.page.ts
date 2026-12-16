import {
  ChangeDetectorRef, Component, OnDestroy, OnInit,} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AnimationController } from '@ionic/angular';
import { Product } from '../../models/pos.model';
import { ProductsService } from '../../services/products';
import { CartService } from '../../services/cart';
import { DexieService } from '../../services/dexie';

@Component({
  selector: 'app-products',
  templateUrl: './products.page.html',
  styleUrls: ['./products.page.scss'],
  standalone: false,
})
export class ProductsPage implements OnInit, OnDestroy {
  // Kata kunci pencarian
  searchKeyword: string = '';

  // Semua produk hasil API atau cache IndexedDB
  allProducts: Product[] = [];

  // Daftar produk yang ditampilkan setelah difilter
  filteredProducts: Product[] = [];

  // Status loading, error, dan mode offline
  isLoading: boolean = false;
  errorMessage: string = '';
  isOfflineMode: boolean = false;
  syncMessage: string = '';

  // Listener saat internet kembali menyala untuk sinkronisasi otomatis
  private onlineListener = () => {
    this.loadProducts(true);
  };
  private queryParamsSub?: Subscription;

  constructor(
    public prodService: ProductsService,
    private dexieService: DexieService,
    private cartService: CartService,
    private route: ActivatedRoute,
    private router: Router,
    private animationCtrl: AnimationController,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    window.addEventListener('online', this.onlineListener);
    this.queryParamsSub = this.route.queryParams.subscribe((params) => {
      if (params['refresh']) {
        this.loadProducts(false);
      }
    });
  }

  ionViewWillEnter() {
    this.loadProducts(false);
  }

  ngOnDestroy() {
    window.removeEventListener('online', this.onlineListener);
    this.queryParamsSub?.unsubscribe();
  }

  // Mengambil data produk dari API, dengan fallback ke IndexedDB jika offline
  loadProducts(isAutoSync: boolean = false) {
    this.isLoading = true;
    this.errorMessage = '';
    this.syncMessage = '';
    this.cdr.detectChanges();

    this.prodService.getProductsApi().subscribe({
      next: async (data) => {
        // Normalisasi tipe angka agar sesuai interface Product
        const normalized: Product[] = [];
        if (Array.isArray(data)) {
          for (let i = 0; i < data.length; i++) {
            const item = data[i];
            normalized.push({
              id: Number(item.id),
              name: item.name,
              category: item.category,
              buyPrice: Number(item.buyPrice),
              sellPrice: Number(item.sellPrice),
              stock: Number(item.stock),
              imageUrl: item.imageUrl || '',
              soldCount: Number(item.soldCount || 0),
            });
          }
        }

        this.allProducts = normalized;
        this.prodService.products = normalized;
        this.isOfflineMode = false;

        // Simpan cache produk terbaru ke IndexedDB
        await this.dexieService.saveProducts(normalized);

        if (isAutoSync) {
          this.syncMessage =
            'Koneksi kembali normal. Data produk berhasil disinkronkan dengan server.';
        }

        this.onSearch();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: async () => {
        // Jika gagal terhubung ke server / offline, ambil data terakhir dari IndexedDB
        const cached = await this.dexieService.getAllProducts();

        if (cached && cached.length > 0) {
          this.allProducts = cached;
          this.prodService.products = cached;
          this.isOfflineMode = true;
          this.errorMessage =
            'Tidak dapat terhubung ke server (Mode Offline). Menampilkan daftar produk terakhir dari cache IndexedDB.';
          this.onSearch();
        } else {
          this.allProducts = [];
          this.filteredProducts = [];
          this.isOfflineMode = true;
          this.errorMessage =
            'Gagal mengambil data produk dari server dan belum ada cache lokal. Pastikan koneksi internet atau server API aktif.';
        }

        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  // Live search real-time per ketikan, hanya mencocokkan awalan nama produk (tanpa kategori)
  onSearch(event?: any) {
    if (event && event.target && event.target.value !== undefined) {
      this.searchKeyword = event.target.value;
    }

    const val = (this.searchKeyword || '').toLowerCase().trim();

    if (val === '') {
      this.filteredProducts = [...this.allProducts];
      this.cdr.detectChanges();
      return;
    }

    const hasil: Product[] = [];
    for (let i = 0; i < this.allProducts.length; i++) {
      const produk = this.allProducts[i];
      const namaLower = (produk.name || '').toLowerCase();
      const kataKata = namaLower.split(' ');

      let cocok = namaLower.startsWith(val);
      if (!cocok) {
        for (let j = 0; j < kataKata.length; j++) {
          if (kataKata[j].startsWith(val)) {
            cocok = true;
            break;
          }
        }
      }

      if (cocok) {
        hasil.push(produk);
      }
    }

    this.filteredProducts = hasil;
    this.cdr.detectChanges();
  }

  // Pindah ke halaman detail produk
  goToDetail(productId: number) {
    this.router.navigate(['/product-detail', productId]);
  }

  // Menambahkan produk ke keranjang
  addToCart(product: Product) {
    const added = this.cartService.addToCart(product);
    if (added) {
      const btn = document.querySelector(
        `#btn-add-${product.id}`,
      ) as HTMLElement;
      if (btn) {
        this.animationCtrl
          .create()
          .addElement(btn)
          .duration(300)
          .keyframes([
            { offset: 0, transform: 'scale(1)' },
            { offset: 0.5, transform: 'scale(1.3)' },
            { offset: 1, transform: 'scale(1)' },
          ])
          .play();
      }
    }
  }
}
