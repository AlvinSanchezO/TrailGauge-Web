import { Component, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-filter-panel',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './filter-panel.component.html',
  styleUrls: ['./filter-panel.component.scss']
})
export class FilterPanelComponent {
  regions = ['ALL', 'AFRICA', 'AMERICAS', 'ASIA', 'EUROPE', 'OCEANIA', 'ANTARCTIC'];
  selectedRegion = 'ALL';
  selectedLanguage = '';
  selectedDensity = '';

  regionChange = output<string>();
  languageChange = output<string>();
  densityChange = output<string>();

  selectRegion(region: string): void {
    this.selectedRegion = region;
    this.regionChange.emit(region !== 'ALL' ? region : '');
  }

  selectLanguage(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.selectedLanguage = value;
    this.languageChange.emit(value);
  }

  selectDensity(density: string): void {
    // Toggle: click de nuevo para limpiar
    this.selectedDensity = this.selectedDensity === density ? '' : density;
    this.densityChange.emit(this.selectedDensity);
  }
}
