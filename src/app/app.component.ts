import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { defineCustomElements } from '@ionic/pwa-elements/loader';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
}
)

export class AppComponent implements OnInit, OnDestroy {
  showSplash: boolean = true;
  isOnline: boolean = navigator.onLine;

  private onlineHandler = () => {
    this.isOnline = true;
    this.cdr.detectChanges();
  };

  private offlineHandler = () => {
    this.isOnline = false;
    this.cdr.detectChanges();
  };

  constructor(private cdr: ChangeDetectorRef) {
    // Mengaktifkan komponen web Capacitor Camera (materi Week 10)
    defineCustomElements(window);

    // Membaca preferensi tema gelap/terang dari Local Storage (Soal UAS #4)
    const savedDarkMode = localStorage.getItem('simobile_dark_mode');
    if (savedDarkMode === 'true') {
      document.body.classList.add('dark');
    }
  }

  ngOnInit() {
    window.addEventListener('online', this.onlineHandler);
    window.addEventListener('offline', this.offlineHandler);

    // Menutup splash screen setelah 1.2 detik
    setTimeout(() => {
      this.showSplash = false;
      this.cdr.detectChanges();
    }, 1200);
  }

  ngOnDestroy() {
    window.removeEventListener('online', this.onlineHandler);
    window.removeEventListener('offline', this.offlineHandler);
  }
}
