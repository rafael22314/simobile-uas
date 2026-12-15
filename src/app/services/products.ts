import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http'
import { Observable } from 'rxjs';
import { Branch, Product } from '../models/pos.model';
import { environment } from '../../environments/environment.prod';


@Injectable({
  providedIn: 'root',
})
export class ProductsService {
  // URL base backend PHP dari environment
  private apiUrl = environment.apiUrl;

  // Gambar default jika produk belum punya foto
  public defaultImage =
    'https://images.unsplash.com/photo-1584824486509-112e4181ff6b?w=400';

  // Data cabang cadangan jika peta dibuka saat offline
  public defaultBranches: Branch[] = [
    {
      id: 1,
      name: 'Toko Makmur Jaya - Pusat Rungkut',
      address: 'Jl. Raya Kalirungkut No. 45, Surabaya (Dekat UBAYA)',
      openHours: '07:00 - 21:00 WIB',
      phone: '031-8431122',
      lat: -7.3205,
      lon: 112.7675,
    },
    {
      id: 2,
      name: 'Toko Makmur Jaya - Cabang Wonokromo',
      address: 'Jl. Diponegoro No. 120, Wonokromo, Surabaya',
      openHours: '08:00 - 21:00 WIB',
      phone: '031-5678899',
      lat: -7.2975,
      lon: 112.7368,
    },
    {
      id: 3,
      name: 'Toko Makmur Jaya - Cabang Gubeng',
      address: 'Jl. Airlangga No. 28, Gubeng, Surabaya',
      openHours: '07:30 - 20:30 WIB',
      phone: '031-5024455',
      lat: -7.2725,
      lon: 112.7556,
    },
  ];

  // Cache ringan di memory agar sinkronisasi antar halaman tetap lancar
  public products: Product[] = [];

  constructor(private http: HttpClient) { }

  // ammmbil daftar produk dari REST API
  getProductsApi(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.apiUrl}/products.php`);
  }

  // ambil detail 1 produk berdasarkan ID dari REST API
  getProductByIdApi(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/product_detail.php?id=${id}`);
  }

  // Tambah produk baru ke database via POST
  addProductApi(newProduct: any): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    const body = new URLSearchParams();
    body.set('name', newProduct.name);
    body.set('category', newProduct.category);
    body.set('buy_price', newProduct.buyPrice.toString());
    body.set('sell_price', newProduct.sellPrice.toString());
    body.set('stock', newProduct.stock.toString());
    body.set('image_url', newProduct.imageUrl || '');

    return this.http.post(`${this.apiUrl}/new_product.php`, body.toString(), {
      headers,
    });
  }

  // ubah data produk di database via POST
  updateProductApi(id: number, data: any): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    const body = new URLSearchParams();
    body.set('id', id.toString());
    body.set('name', data.name);
    body.set('category', data.category);
    body.set('buy_price', data.buyPrice.toString());
    body.set('sell_price', data.sellPrice.toString());
    body.set('stock', data.stock.toString());
    body.set('image_url', data.imageUrl || '');

    return this.http.post(`${this.apiUrl}/update_product.php`, body.toString(), {
      headers,
    });
  }

  // happus produk dari database via POST
  deleteProductApi(id: number): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    const body = new URLSearchParams();
    body.set('id', id.toString());

    return this.http.post(`${this.apiUrl}/delete_product.php`, body.toString(), {
      headers,
    });
  }

  // upload foto kamera (base64) ke server PHP (materi Week 10)
  uploadImage(name: string, base64: string): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    const body = new URLSearchParams();
    body.set('name', name);
    body.set('base64', base64);

    return this.http.post(`${this.apiUrl}/upload_image.php`, body.toString(), {
      headers,
    });
  }

  // memmmbentuk URL gambar hasil upload
  getImageUrl(filename: string): string {
    return `${this.apiUrl}/images/${filename}`;
  }

  // Ambil daftar lokasi cabang toko dari REST API
  getBranchesApi(): Observable<Branch[]> {
    return this.http.get<Branch[]>(`${this.apiUrl}/branches.php`);
  }   
}
