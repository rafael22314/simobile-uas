import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { ProductsService } from '../../services/products';

@Component({
  selector: 'app-product-form',
  templateUrl: './product-form.page.html',
  styleUrls: ['./product-form.page.scss'],
  standalone: false,
})
export class ProductFormPage implements OnInit {
  // Form tambah produk
  productForm: FormGroup;

  // Pilihan sumber gambar: URL atau Camera (materi Week 10)
  imageType: string = 'URL';
  base64: string = '';

  // Status loading dan pesan error
  isSaving: boolean = false;
  errorMessage: string = '';
  cameraError: string = '';
  isSuccessAlertOpen: boolean = false;

  // Daftar kategori produk
  categories: string[] = [
    'Sembako',
    'Makanan',
    'Minuman',
    'Bumbu',
    'Kebersihan',
  ];

  constructor(
    private fb: FormBuilder,
    private prodService: ProductsService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {
    this.productForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      category: ['Sembako', Validators.required],
      buyPrice: [0, [Validators.required, Validators.min(100)]],
      sellPrice: [0, [Validators.required, Validators.min(100)]],
      stock: [1, [Validators.required, Validators.min(0)]],
      imageUrl: [''],
    });
  }

  ngOnInit() {}

  // Memicu pembaruan UI saat pilihan sumber foto (URL/Camera) diubah
  onImageTypeChange() {
    this.cdr.detectChanges();
  }

  // Mengambil foto produk menggunakan Capacitor Camera API (materi Week 10)
  async captureImage() {
    this.cameraError = '';
    try {
      const image = await Camera.getPhoto({
        quality: 50,
        resultType: CameraResultType.Base64,
        source: CameraSource.Camera,
      });

      if (image && image.base64String) {
        const format = image.format || 'png';
        this.base64 = `data:image/${format};base64,` + image.base64String;
      }
      this.cdr.detectChanges();
    } catch (error: any) {
      const msg = (error?.message || String(error || '')).toLowerCase();

      if (
        msg.includes('denied') ||
        msg.includes('permission') ||
        msg.includes('notallowed')
      ) {
        this.cameraError =
          'Izin akses kamera ditolak. Silakan aktifkan izin kamera di pengaturan browser/perangkat, atau pilih opsi URL untuk memasukkan link foto.';
        alert(this.cameraError);
      } else if (msg.includes('cancel')) {
        this.cameraError = 'Pengambilan foto dibatalkan oleh pengguna.';
      } else {
        this.cameraError =
          'Kamera tidak tersedia atau gagal diakses (' +
          (error?.message || 'Error tidak diketahui') +
          '). Anda dapat beralih ke opsi URL.';
      }
      this.cdr.detectChanges();
    }
  }

  // Menyimpan produk baru ke server via API
  saveProduct() {
    this.errorMessage = '';

    if (this.productForm.invalid) {
      alert('Mohon isi semua data dengan benar!');
      return;
    }

    if (this.imageType === 'Camera' && this.base64 === '') {
      alert('Silakan ambil foto dari kamera terlebih dahulu, atau pilih opsi Link URL.');
      return;
    }

    const formData = { ...this.productForm.value };
    this.isSaving = true;
    this.cdr.detectChanges();

    // Jika memilih foto dari kamera, upload gambar terlebih dahulu
    if (this.imageType === 'Camera' && this.base64 !== '') {
      this.prodService.uploadImage(formData.name, this.base64).subscribe({
        next: (res: any) => {
          if (res && res.result === 'success') {
            formData.imageUrl = this.prodService.getImageUrl(res.filename);
            this.submitProductToApi(formData);
          } else {
            this.isSaving = false;
            this.errorMessage =
              res?.error || 'Gagal mengupload foto kamera ke server.';
            this.cdr.detectChanges();
          }
        },
        error: () => {
          this.isSaving = false;
          this.errorMessage =
            'Gagal mengupload foto ke server. Periksa koneksi internet atau permission folder images/ di backend.';
          this.cdr.detectChanges();
        },
      });
    } else {
      this.submitProductToApi(formData);
    }
  }

  private submitProductToApi(formData: any) {
    this.prodService.addProductApi(formData).subscribe({
      next: (res: any) => {
        this.isSaving = false;
        if (res && res.result === 'success') {
          this.isSuccessAlertOpen = true;
        } else {
          this.errorMessage =
            res?.message || 'Gagal menyimpan data produk ke server.';
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.isSaving = false;
        this.errorMessage =
          'Tidak dapat terhubung ke server API. Pastikan koneksi internet aktif.';
        this.cdr.detectChanges();
      },
    });
  }

  // Kembali ke halaman produk setelah popup ditutup
  handleAlertDismiss() {
    this.isSuccessAlertOpen = false;
    this.router.navigate(['/tabs/products'], {
      queryParams: { refresh: Date.now() },
    });
  }
}
