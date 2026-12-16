import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
  standalone: false,
})
export class SettingsPage implements OnInit {
  // Menyimpan status dark mode
  isDarkMode = false;
  isOnline = navigator.onLine;

  ngOnInit() {
    // Cek preferensi dari Local Storage atau class body
    const saved = localStorage.getItem('simobile_dark_mode');
    if (saved !== null) {
      this.isDarkMode = saved === 'true';
    } else {
      this.isDarkMode = document.body.classList.contains('dark');
    }
    this.isOnline = navigator.onLine;
  }

  ionViewWillEnter() {
    this.isOnline = navigator.onLine;
  }

  // Mengubah tema light mode / dark mode dan simpan ke Local Storage
  toggleTheme() {
    document.body.classList.toggle('dark', this.isDarkMode);
    localStorage.setItem('simobile_dark_mode', String(this.isDarkMode));
  }
}
