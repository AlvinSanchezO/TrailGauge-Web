import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ExpeditionService } from '../../core/services/expedition.service';
import { LogisticsSummaryComponent } from '../../shared/components/logistics-summary/logistics-summary.component';

@Component({
  selector: 'app-expedition-page',
  standalone: true,
  imports: [CommonModule, RouterModule, LogisticsSummaryComponent],
  templateUrl: './expedition.page.html',
  styleUrls: ['./expedition.page.scss']
})
export class ExpeditionPageComponent {
  public expeditionService = inject(ExpeditionService);

  // Señal pública conectada directamente al "carrito" (Itinerario) del localStorage
  readonly routeCountries = this.expeditionService.selectedCountries;

  isFinalized = signal<boolean>(false);

  clearRoute(): void {
    const current = this.routeCountries();
    current.forEach(c => this.expeditionService.removeCountry(c.cca3));
  }

  removeCountry(cca3: string): void {
    this.expeditionService.removeCountry(cca3);
  }

  finalizePlan(): void {
    const list = this.routeCountries();
    if (list.length === 0) return;

    // Create the package content
    const pack = {
      mission: 'ALPHA EXPLORATION ROUTE',
      timestamp: new Date().toISOString(),
      summary: {
        totalCountries: list.length,
        bordersToCross: this.expeditionService.landBordersToCross(),
        currenciesNeeded: this.expeditionService.uniqueCurrencies()
      },
      waypoints: list.map((c, i) => ({
        index: i + 1,
        code: c.cca3,
        name: c.name.common,
        region: c.region,
        subregion: c.subregion,
        population: c.population,
        currencies: c.currencies,
        languages: c.languages,
        timezones: c.timezones
      }))
    };

    // Trigger download
    const blob = new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `trailgauge-logistics-pack-${list[0].cca3}-to-${list[list.length - 1].cca3}.json`;
    link.click();
    URL.revokeObjectURL(url);

    // Set UI flag to show the confirmation modal
    this.isFinalized.set(true);
  }

  closeModal(): void {
    this.isFinalized.set(false);
  }
}
