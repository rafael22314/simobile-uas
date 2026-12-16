import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Transaction } from '../../models/pos.model';
import { TransactionService } from '../../services/transaction';

@Component({
  selector: 'app-transactions',
  templateUrl: './transactions.page.html',
  styleUrls: ['./transactions.page.scss'],
  standalone: false,
})
export class TransactionsPage implements OnInit {
  transactions: Transaction[] = [];
  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(
    public trxService: TransactionService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {}

  ionViewWillEnter() {
    this.loadTransactions();
  }

  // Ambil riwayat transaksi (Nested JSON: transaksi -> customer + array items)
  loadTransactions() {
    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.trxService.getTransactionsApi().subscribe({
      next: (data) => {
        this.transactions = Array.isArray(data) ? data : [];
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.transactions = [];
        this.isLoading = false;
        this.errorMessage =
          'Gagal memuat riwayat transaksi dari server. Pastikan koneksi internet aktif.';
        this.cdr.detectChanges();
      },
    });
  }
}
