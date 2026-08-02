import { computed, Injectable, signal } from '@angular/core';
import { Country } from '../models/country.model';

const STORAGE_KEY = 'trailgauge_expedition_list';

@Injectable({
  providedIn: 'root'
})
export class ExpeditionService {
  // Estado base reactivo
  private readonly _selectedCountries = signal<Country[]>(this.loadFromStorage());

  // Señales expuestas (Read-only) para evitar mutaciones externas
  readonly selectedCountries = this._selectedCountries.asReadonly();
  
  // Métricas Computadas
  readonly totalCountries = computed(() => this._selectedCountries().length);

  // RN-03: Cálculo Automático de Divisas Únicas
  readonly uniqueCurrencies = computed(() => {
    const currenciesSet = new Set<string>();
    this._selectedCountries().forEach(country => {
      if (country.currencies) {
        Object.keys(country.currencies).forEach(code => currenciesSet.add(code));
      }
    });
    return currenciesSet.size;
  });

  // RN-04: Cálculo de Pasos Fronterizos Teóricos
  // Acumula 1 si el país actual comparte frontera (borders) con el país consecutivo de la ruta
  readonly landBordersToCross = computed(() => {
    const route = this._selectedCountries();
    let bordersCrossed = 0;
    for (let i = 0; i < route.length - 1; i++) {
      const current = route[i];
      const next = route[i + 1];
      if (current.borders && current.borders.includes(next.cca3)) {
        bordersCrossed++;
      }
    }
    return bordersCrossed;
  });

  // RN-01: Agregar país con Unicidad en el Itinerario
  addCountry(country: Country): void {
    const current = this._selectedCountries();
    if (!current.some(c => c.cca3 === country.cca3)) {
      const updated = [...current, country];
      this._selectedCountries.set(updated);
      this.saveToStorage(updated); // RN-02
    }
  }

  // Remover país del itinerario
  removeCountry(cca3: string): void {
    const updated = this._selectedCountries().filter(c => c.cca3 !== cca3);
    this._selectedCountries.set(updated);
    this.saveToStorage(updated); // RN-02
  }
  
  // Acción rápida para el CountryCard (toggle)
  toggleCountry(country: Country): void {
    if (this.isCountrySelected(country.cca3)) {
      this.removeCountry(country.cca3);
    } else {
      this.addCountry(country);
    }
  }

  // Verificador rápido (muy útil para UI de los botones)
  isCountrySelected(cca3: string): boolean {
    return this._selectedCountries().some(c => c.cca3 === cca3);
  }

  // RN-02, RN-05: Persistencia inmediata en cliente (Sin backend)
  private saveToStorage(countries: Country[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(countries));
    } catch (e) {
      console.error('TrailGauge: Error al guardar en localStorage', e);
    }
  }

  private loadFromStorage(): Country[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error('TrailGauge: Error al leer desde localStorage', e);
      return [];
    }
  }
}
