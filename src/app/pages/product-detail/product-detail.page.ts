import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Product } from '../../models/pos.model';
import { ProductsService } from '../../services/products';
import { DexieService } from '../../services/dexie';

@Component({
  selector: 'app-product-detail',
  templateUrl: './product-detail.page.html',
  styleUrls: ['./product-detail.page.scss'],
  standalone: false,
})
export class ProductDetailPage implements OnInit {
  product: Product | null = null;
  productId: number = 0;

  // Variabel untuk menampung inputan edit Two-Way Data Binding
  editName: string = '';
  editCategory: string = 'Sembako';
  editBuyPrice: number = 0;
  editSellPrice: number = 0;
  editStock: number = 0;
  editImageUrl: string = '';

  categories: string[] = [
    'Sembako',
    'Makanan',
    'Minuman',
    'Bumbu',
    'Kebersihan',
  ];

  isLoading: boolean = false;
  isSaving: boolean = false;
  errorMessage: string = '';
  isOfflineMode: boolean = false;

  // Tombol yang ditampilkan pada pop-up konfirmasi hapus
  public alertButtons = [
    {
      text: 'Batal',
      role: 'cancel',
    },
    {
      text: 'Hapus',
      role: 'confirm',
      handler: () => {
        this.confirmDelete();
      },
    },
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    public prodService: ProductsService,
    private dexieService: DexieService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.route.params.subscribe((params) => {
      this.productId = Number(params['id']);
      this.loadProductDetail();
    });
  }

  // Ambil detail produk dari API (dengan fallback ke IndexedDB jika offline)
  loadProductDetail() {
    this.isLoading = true;
    this.errorMessage = '';
    this.isOfflineMode = false;
    this.cdr.detectChanges();

    this.prodService.getProductByIdApi(this.productId).subscribe({
      next: (data) => {
        this.setProductData(data);
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: async () => {
        const cached = await this.dexieService.getProductById(this.productId);
        if (cached) {
          this.setProductData(cached);
          this.isOfflineMode = true;
          this.errorMessage =
            'Mode Offline: Menampilkan detail produk dari cache IndexedDB. Edit & hapus memerlukan koneksi server.';
        } else {
          this.product = null;
          this.errorMessage =
            'Gagal memuat detail produk dari server. Periksa koneksi internet Anda.';
        }
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  private setProductData(data: Product) {
    this.product = {
      id: Number(data.id),
      name: data.name,
      category: data.category,
      buyPrice: Number(data.buyPrice),
      sellPrice: Number(data.sellPrice),
      stock: Number(data.stock),
      imageUrl: data.imageUrl || '',
      soldCount: Number(data.soldCount || 0),
    };

    this.editName = this.product.name;
    this.editCategory = this.product.category;
    this.editBuyPrice = this.product.buyPrice;
    this.editSellPrice = this.product.sellPrice;
    this.editStock = this.product.stock;
    this.editImageUrl = this.product.imageUrl || '';
  }

  // Simpan perubahan data produk ke server via API
  saveChanges() {
    if (!this.product) return;

    if (this.editName.trim() === '') {
      alert('Nama produk tidak boleh kosong!');
      return;
    }
    if (this.editBuyPrice <= 0 || this.editSellPrice <= 0) {
      alert('Harga beli dan harga jual harus lebih dari 0!');
      return;
    }
    if (this.editStock < 0) {
      alert('Stok tidak boleh kurang dari 0!');
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.prodService
      .updateProductApi(this.product.id, {
        name: this.editName,
        category: this.editCategory,
        buyPrice: this.editBuyPrice,
        sellPrice: this.editSellPrice,
        stock: this.editStock,
        imageUrl: this.editImageUrl,
      })
      .subscribe({
        next: (res: any) => {
          this.isSaving = false;
          if (res && res.result === 'success') {
            alert('Data produk berhasil diperbarui di server!');
            this.router.navigate(['/tabs/products'], {
              queryParams: { refresh: Date.now() },
            });
          } else {
            this.errorMessage = res?.message || 'Gagal memperbarui produk.';
          }
          this.cdr.detectChanges();
        },
        error: () => {
          this.isSaving = false;
          this.errorMessage =
            'Gagal terhubung ke server saat mengubah produk. Pastikan internet aktif.';
          this.cdr.detectChanges();
        },
      });
  }

  // Hapus produk dari server via API
  confirmDelete() {
    if (!this.product) return;

    this.isSaving = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.prodService.deleteProductApi(this.product.id).subscribe({
      next: (res: any) => {
        this.isSaving = false;
        if (res && res.result === 'success') {
          alert('Produk berhasil dihapus dari server!');
          this.router.navigate(['/tabs/products'], {
            queryParams: { refresh: Date.now() },
          });
        } else {
          this.errorMessage = res?.message || 'Gagal menghapus produk.';
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.isSaving = false;
        this.errorMessage =
          'Gagal terhubung ke server saat menghapus produk. Pastikan internet aktif.';
        this.cdr.detectChanges();
      },
    });
  }
}
