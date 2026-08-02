import { Component, Input, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Country } from '../../../core/models/country.model';
import { ExpeditionService } from '../../../core/services/expedition.service';

@Component({
  selector: 'app-country-card',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './country-card.component.html',
  styleUrls: ['./country-card.component.scss']
})
export class CountryCardComponent {
  @Input({ required: true }) country!: Country;

  private expeditionService = inject(ExpeditionService);

  // Señal computada para reaccionar inmediatamente si el país está en la ruta
  isAdded = computed(() => this.expeditionService.isCountrySelected(this.country.cca3));

  toggleRoute(event: Event): void {
    // Detiene la propagación para evitar navegar al detalle cuando solo queremos agregar/quitar
    event.stopPropagation(); 
    this.expeditionService.toggleCountry(this.country);
  }
}
