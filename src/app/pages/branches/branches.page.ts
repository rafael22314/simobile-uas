import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import * as L from 'leaflet';
import { Branch } from '../../models/pos.model';
import { ProductsService } from '../../services/products';

@Component({
  selector: 'app-branches',
  templateUrl: './branches.page.html',
  styleUrls: ['./branches.page.scss'],
  standalone: false,
})
export class BranchesPage implements OnInit {
  branches: Branch[] = [];
  selectedBranch: Branch | null = null;

  lat: number = 0;
  lon: number = 0;
  hasUserLocation: boolean = false;

  map: any;
  markers: any[] = [];
  userMarker: any;

  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(
    private prodService: ProductsService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.getCoordinates();
  }

  ionViewDidEnter() {
    this.loadBranchesAndMap();
  }

  ionViewWillLeave() {
    if (this.map) {
      this.map.remove();
      this.map = null;
      this.markers = [];
      this.userMarker = null;
    }
  }

  // Ambil lokasi perangkat saat ini menggunakan Geolocation API (materi Week 14)
  getCoordinates() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.lat = position.coords.latitude;
          this.lon = position.coords.longitude;
          this.hasUserLocation = true;
          if (this.map) {
            this.addUserMarker();
          }
          this.cdr.detectChanges();
        },
        (error) => {
          console.log('Error mendapatkan lokasi:', error);
        },
      );
    }
  }

  // Ambil daftar cabang dari API lalu tampilkan ke peta Leaflet
  loadBranchesAndMap() {
    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.prodService.getBranchesApi().subscribe({
      next: (data) => {
        if (Array.isArray(data) && data.length > 0) {
          this.branches = data;
        } else {
          this.branches = this.prodService.defaultBranches;
        }
        this.isLoading = false;
        this.initializeMap();
        this.cdr.detectChanges();
      },
      error: () => {
        this.branches = this.prodService.defaultBranches;
        this.errorMessage =
          'Gagal memuat lokasi cabang dari server (Mode Offline). Menampilkan data cabang default.';
        this.isLoading = false;
        this.initializeMap();
        this.cdr.detectChanges();
      },
    });
  }

  // Inisialisasi peta Leaflet dan pasang marker untuk setiap cabang (materi Week 14)
  initializeMap() {
    if (this.map) {
      this.map.remove();
      this.map = null;
      this.markers = [];
      this.userMarker = null;
    }

    const centerLat =
      this.branches.length > 0 ? Number(this.branches[0].lat) : -7.3205;
    const centerLon =
      this.branches.length > 0 ? Number(this.branches[0].lon) : 112.7675;

    this.map = L.map('map').setView([centerLat, centerLon], 12);

    const googleStreets = L.tileLayer(
      'https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
      { maxZoom: 20, subdomains: ['mt0', 'mt1', 'mt2', 'mt3'] },
    );
    googleStreets.addTo(this.map);

    const branchIcon = L.icon({
      iconUrl: 'assets/icon/marker-toko.svg',
      iconSize: [36, 48],
      iconAnchor: [18, 48],
      popupAnchor: [0, -42],
    });

    for (let i = 0; i < this.branches.length; i++) {
      const b = this.branches[i];
      const popupHtml =
        `<b>${b.name}</b><br>` +
        `Alamat: ${b.address}<br>` +
        `Jam Buka: ${b.openHours}<br>` +
        `Telp: ${b.phone}`;

      const marker = L.marker([Number(b.lat), Number(b.lon)], {
        icon: branchIcon,
      })
        .addTo(this.map)
        .bindPopup(popupHtml);

      marker.on('click', () => {
        this.selectedBranch = b;
        this.cdr.detectChanges();
      });

      this.markers.push(marker);
    }

    if (this.hasUserLocation) {
      this.addUserMarker();
    }

    // Pastikan ukuran peta dirender sempurna di dalam container Ionic
    setTimeout(() => {
      if (this.map) {
        this.map.invalidateSize();
      }
    }, 300);
  }

  private addUserMarker() {
    if (!this.map || !this.hasUserLocation) return;

    const userIcon = L.icon({
      iconUrl: 'assets/icon/marker-user.svg',
      iconSize: [32, 42],
      iconAnchor: [16, 42],
      popupAnchor: [0, -36],
    });

    if (this.userMarker) {
      this.userMarker.setLatLng([this.lat, this.lon]);
    } else {
      this.userMarker = L.marker([this.lat, this.lon], { icon: userIcon })
        .addTo(this.map)
        .bindPopup('<b>Lokasi Anda Saat Ini</b>');
    }
  }

  // Fokuskan peta ke cabang yang dipilih di daftar bawah peta
  focusBranch(branch: Branch, index: number) {
    this.selectedBranch = branch;
    if (this.map) {
      this.map.flyTo([Number(branch.lat), Number(branch.lon)], 15);
      if (this.markers[index]) {
        this.markers[index].openPopup();
      }
    }
  }
}
