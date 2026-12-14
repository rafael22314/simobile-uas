import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DexieService } from '../../services/dexie';

@Component({
  selector: 'app-offline',
  templateUrl: './offline.page.html',
  styleUrls: ['./offline.page.scss'],
  standalone: false,
})
export class OfflinePage implements OnInit {
  isOnline: boolean = navigator.onLine;
  cachedCount: number = 0;

  constructor(
    private dexieService: DexieService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  async ngOnInit() {
    await this.checkStatus();
  }

  async ionViewWillEnter() {
    await this.checkStatus();
  }

  async checkStatus() {
    this.isOnline = navigator.onLine;
    const cached = await this.dexieService.getAllProducts();
    this.cachedCount = cached.length;
    this.cdr.detectChanges();
  }

  retryConnection() {
    this.isOnline = navigator.onLine;
    this.cdr.detectChanges();
    if (this.isOnline) {
      this.router.navigate(['/tabs/products']);
    } else {
      alert('Masih offline. Anda dapat melihat data cache produk di tab Produk.');
    }
  }
}
