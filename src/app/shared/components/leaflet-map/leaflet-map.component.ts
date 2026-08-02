import {
  Component,
  Input,
  AfterViewInit,
  OnDestroy,
  OnChanges,
  SimpleChanges,
  ElementRef,
  ViewChild,
  PLATFORM_ID,
  inject
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-leaflet-map',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div #mapContainer class="map-container"></div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      height: 100%;
    }
    .map-container {
      width: 100%;
      height: 100%;
      border-radius: 8px;
      background: #111;
    }
  `]
})
export class LeafletMapComponent implements AfterViewInit, OnDestroy, OnChanges {
  @ViewChild('mapContainer') mapContainer!: ElementRef;
  @Input() latlng: [number, number] = [0, 0];
  @Input() countryName: string = '';

  private platformId = inject(PLATFORM_ID);
  private map: any = null;
  private L: any = null;
  private marker: any = null;

  async ngAfterViewInit(): Promise<void> {
    if (isPlatformBrowser(this.platformId)) {
      await this.initMap();
    }
  }

  async ngOnChanges(changes: SimpleChanges): Promise<void> {
    if ((changes['latlng'] || changes['countryName']) && this.map && this.L) {
      const [lat, lng] = this.latlng;
      this.map.setView([lat, lng], 5);
      
      if (this.marker) {
        this.map.removeLayer(this.marker);
        this.marker = null;
      }
      
      if (lat !== 0 || lng !== 0) {
        this.marker = this.L.marker([lat, lng])
          .addTo(this.map)
          .bindPopup(`<b>${this.countryName}</b>`)
          .openPopup();
      }
      
      setTimeout(() => {
        this.map.invalidateSize();
      }, 100);
    }
  }

  private async initMap(): Promise<void> {
    // Dynamic import to avoid SSR issues
    const L = await import('leaflet');
    this.L = L;

    // Fix Leaflet default icon paths (common Angular issue)
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    });

    const [lat, lng] = this.latlng;
    const zoom = lat === 0 && lng === 0 ? 2 : 5;

    this.map = L.map(this.mapContainer.nativeElement, {
      zoomControl: true,
      attributionControl: true,
    }).setView([lat, lng], zoom);

    // Dark terrain tile layer (Stadia / Stamen Toner)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 20
    }).addTo(this.map);

    // Pin en la capital/centro del país
    if (lat !== 0 || lng !== 0) {
      this.marker = L.marker([lat, lng])
        .addTo(this.map)
        .bindPopup(`<b>${this.countryName}</b>`)
        .openPopup();
    }

    setTimeout(() => {
      this.map.invalidateSize();
    }, 150);
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }
}
