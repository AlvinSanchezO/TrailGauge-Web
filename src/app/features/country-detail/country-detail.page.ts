import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { CountryService } from '../../core/services/country.service';
import { ExpeditionService } from '../../core/services/expedition.service';
import { Country } from '../../core/models/country.model';
import { BorderCrossingsComponent } from '../../shared/components/border-crossings/border-crossings.component';
import { LeafletMapComponent } from '../../shared/components/leaflet-map/leaflet-map.component';
import { switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-country-detail-page',
  standalone: true,
  imports: [CommonModule, RouterModule, BorderCrossingsComponent, LeafletMapComponent],
  templateUrl: './country-detail.page.html',
  styleUrls: ['./country-detail.page.scss']
})
export class CountryDetailPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private location = inject(Location);
  private countryService = inject(CountryService);
  private expeditionService = inject(ExpeditionService);

  country = signal<Country | null>(null);
  weather = signal<{ temp: number; wind: number; desc: string; } | null>(null);
  isLoading = signal<boolean>(true);
  errorMsg = signal<string>('');

  nextWaypoint = computed(() => {
    const route = this.expeditionService.selectedCountries();
    const current = this.country();
    if (!current) return 'UNASSIGNED';

    const index = route.findIndex(c => c.cca3 === current.cca3);
    if (index !== -1 && index < route.length - 1) {
      return route[index + 1].name.common.toUpperCase();
    }
    return index !== -1 ? 'END OF ROUTE' : 'UNASSIGNED';
  });

  fuelStops = computed(() => {
    const route = this.expeditionService.selectedCountries();
    const current = this.country();
    if (!current) return 'CALCULATING...';

    const index = route.findIndex(c => c.cca3 === current.cca3);
    if (index !== -1 && index < route.length - 1) {
      const next = route[index + 1];
      if (current.latlng && next.latlng) {
        const distance = this.calculateDistance(
          current.latlng[0], current.latlng[1],
          next.latlng[0], next.latlng[1]
        );
        const stops = Math.max(1, Math.ceil(distance / 600));
        return `${stops} STOPS (~${Math.round(distance)} KM)`;
      }
    }
    return 'N/A';
  });

  isCountryInRoute = computed(() => {
    const current = this.country();
    return current ? this.expeditionService.isCountrySelected(current.cca3) : false;
  });

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }
  ngOnInit(): void {
    // Escuchar cambios en la URL dinámicamente para soportar la navegación entre fronteras (TC-DET-02)
    // El switchMap cancela peticiones previas si se navega rápidamente
    this.route.paramMap.pipe(
      switchMap(params => {
        this.isLoading.set(true);
        const code = params.get('code') || '';
        return this.countryService.getCountryByCode(code);
      })
    ).subscribe({
      next: (data) => {
        this.country.set(data);
        this.isLoading.set(false);
        
        if (data.latlng && (data.latlng[0] !== 0 || data.latlng[1] !== 0)) {
          this.countryService.getWeather(data.latlng[0], data.latlng[1]).subscribe({
            next: (weatherRes) => {
              const current = weatherRes?.current_weather;
              if (current) {
                this.weather.set({
                  temp: current.temperature,
                  wind: current.windspeed,
                  desc: this.getWeatherDescription(current.weathercode)
                });
              }
            },
            error: (err) => {
              console.error('Failed to load weather:', err);
              this.weather.set(null);
            }
          });
        } else {
          this.weather.set(null);
        }
      },
      error: (err) => {
        console.error('TrailGauge Detail API Error:', err);
        this.errorMsg.set('TARGET LOST. UNABLE TO RETRIEVE LOGISTICS DATA.');
        this.isLoading.set(false);
      }
    });
  }

  goBack(): void {
    this.location.back();
  }

  getCurrencyNames(currencies?: Record<string, any>): string {
    if (!currencies) return 'N/A';
    return Object.values(currencies).map(c => `${c.name} (${c.symbol})`).join(', ');
  }

  getLanguageNames(languages?: Record<string, string>): string {
    if (!languages) return 'N/A';
    return Object.values(languages).join(', ');
  }

  getWeatherDescription(code: number): string {
    if (code === 0) return 'CLEAR SKIES';
    if (code >= 1 && code <= 3) return 'PARTLY CLOUDY / OVERCAST';
    if (code === 45 || code === 48) return 'FOGGY CONDITIONS';
    if (code >= 51 && code <= 55) return 'LIGHT DRIZZLE';
    if (code >= 61 && code <= 65) return 'ACTIVE RAINFALL';
    if (code >= 71 && code <= 75) return 'SNOWFALL IN PROGRESS';
    if (code >= 80 && code <= 82) return 'HEAVY RAIN SHOWERS';
    if (code === 95) return 'THUNDERSTORM DETECTED';
    return 'STABLE WEATHER';
  }
}
