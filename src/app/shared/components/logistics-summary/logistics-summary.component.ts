import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ExpeditionService } from '../../../core/services/expedition.service';

@Component({
  selector: 'app-logistics-summary',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './logistics-summary.component.html',
  styleUrls: ['./logistics-summary.component.scss']
})
export class LogisticsSummaryComponent {
  private expeditionService = inject(ExpeditionService);

  // Exponemos las señales de manera directa y optimizada a la plantilla HTML
  readonly totalCountries = this.expeditionService.totalCountries;
  readonly uniqueCurrencies = this.expeditionService.uniqueCurrencies;
  readonly landBordersToCross = this.expeditionService.landBordersToCross;
}
