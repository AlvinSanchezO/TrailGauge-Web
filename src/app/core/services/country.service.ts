import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, switchMap, map, of } from 'rxjs';
import { Country, CountryV5Raw, CountryV5Response, mapV5Country } from '../models/country.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CountryService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'https://api.restcountries.com/countries/v5';
  private readonly fields = 'cca3,names,capitals,region,subregion,population,flag,coordinates,currencies,languages,borders,landlocked,timezones,codes';

  private get authParam(): string {
    return `api-key=${environment.restCountriesApiKey}`;
  }

  getAllCountries(): Observable<Country[]> {
    const pageSize = 100; // Free plan is capped at 100 objects per request
    const firstPageUrl = `${this.baseUrl}?fields=${this.fields}&limit=${pageSize}&${this.authParam}`;

    return this.http.get<CountryV5Response>(firstPageUrl).pipe(
      switchMap(firstPage => {
        const allRaw: CountryV5Raw[] = [...firstPage.data.objects];
        const total = firstPage.data.meta.total;

        if (!firstPage.data.meta.more) {
          // All data in first page
          return new Observable<Country[]>(observer => {
            observer.next(allRaw.map(mapV5Country));
            observer.complete();
          });
        }

        // Fetch remaining pages in parallel
        const remainingPages: Observable<CountryV5Response>[] = [];
        for (let offset = pageSize; offset < total; offset += pageSize) {
          const url = `${this.baseUrl}?fields=${this.fields}&limit=${pageSize}&offset=${offset}&${this.authParam}`;
          remainingPages.push(this.http.get<CountryV5Response>(url));
        }

        return forkJoin(remainingPages).pipe(
          map(pages => {
            const combined = [...allRaw, ...pages.flatMap(p => p.data.objects)];
            return combined.map(mapV5Country);
          })
        );
      })
    );
  }

  getCountryByCode(code: string): Observable<Country> {
    const url = `${this.baseUrl}/codes.alpha_3/${code}?${this.authParam}`;
    return this.http.get<CountryV5Response>(url).pipe(
      map(res => mapV5Country(res.data.objects[0]))
    );
  }

  getWeather(lat: number, lng: number): Observable<any> {
    return this.http.get<any>(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current_weather=true`);
  }
}
