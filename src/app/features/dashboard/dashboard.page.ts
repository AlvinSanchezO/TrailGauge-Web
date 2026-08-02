import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CountryService } from '../../core/services/country.service';
import { Country } from '../../core/models/country.model';
import { SearchBarComponent } from '../../shared/components/search-bar/search-bar.component';
import { FilterPanelComponent } from '../../shared/components/filter-panel/filter-panel.component';
import { CountryCardComponent } from '../../shared/components/country-card/country-card.component';
import { LogisticsSummaryComponent } from '../../shared/components/logistics-summary/logistics-summary.component';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    CommonModule, 
    SearchBarComponent, 
    FilterPanelComponent, 
    CountryCardComponent, 
    LogisticsSummaryComponent
  ],
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss']
})
export class DashboardPageComponent implements OnInit {
  private countryService = inject(CountryService);

  // Estado local
  allCountries = signal<Country[]>([]);
  isLoading = signal<boolean>(true);
  errorMsg = signal<string>('');

  // Filtros reactivos
  searchTerm = signal<string>('');
  selectedRegion = signal<string>('');
  selectedLanguage = signal<string>('');
  selectedDensity = signal<string>('');

  // Paginación
  readonly pageSize = 24;
  currentPage = signal<number>(1);

  // Lista filtrada completa
  filteredCountries = computed(() => {
    const term = this.searchTerm();
    const region = this.selectedRegion();
    let result = this.allCountries();

    if (region) {
      result = result.filter(c => c.region.toUpperCase() === region);
    }

    if (term) {
      result = result.filter(c => 
        c.name.common.toLowerCase().includes(term) || 
        c.name.official.toLowerCase().includes(term)
      );
    }

    const lang = this.selectedLanguage();
    if (lang) {
      result = result.filter(c =>
        c.languages && Object.values(c.languages).some(l => l.toLowerCase() === lang.toLowerCase())
      );
    }

    const density = this.selectedDensity();
    if (density) {
      result = result.filter(c => {
        const pop = c.population;
        if (density === 'LOW')  return pop < 1_000_000;
        if (density === 'MED')  return pop >= 1_000_000 && pop <= 50_000_000;
        if (density === 'HIGH') return pop > 50_000_000;
        return true;
      });
    }

    return result;
  });

  // Total de páginas
  totalPages = computed(() => Math.ceil(this.filteredCountries().length / this.pageSize));

  // Solo los países de la página actual
  pagedCountries = computed(() => {
    const page = this.currentPage();
    const start = (page - 1) * this.pageSize;
    return this.filteredCountries().slice(start, start + this.pageSize);
  });

  // Array de números de página para el template
  pageNumbers = computed(() => {
    const total = this.totalPages();
    const current = this.currentPage();
    const range: number[] = [];
    const delta = 2;

    for (let i = Math.max(1, current - delta); i <= Math.min(total, current + delta); i++) {
      range.push(i);
    }
    return range;
  });

  ngOnInit(): void {
    this.countryService.getAllCountries().subscribe({
      next: (data) => {
        const sorted = data.sort((a, b) => a.name.common.localeCompare(b.name.common));
        this.allCountries.set(sorted);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('TrailGauge API Error:', err);
        this.errorMsg.set('CONNECTION INTERRUPTED. UNABLE TO LOAD TACTICAL GRID.');
        this.isLoading.set(false);
      }
    });
  }

  onSearch(term: string): void {
    this.searchTerm.set(term);
    this.currentPage.set(1); // Reset a página 1 al buscar
  }

  onRegionFilter(region: string): void {
    this.selectedRegion.set(region);
    this.currentPage.set(1);
  }

  onLanguageFilter(lang: string): void {
    this.selectedLanguage.set(lang);
    this.currentPage.set(1);
  }

  onDensityFilter(density: string): void {
    this.selectedDensity.set(density);
    this.currentPage.set(1);
  }

  goToPage(page: number): void {
    const total = this.totalPages();
    if (page >= 1 && page <= total) {
      this.currentPage.set(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}

