// V5 API raw response types
export interface CountryV5Raw {
  codes: { alpha_2: string; alpha_3: string; ccn3?: string; };
  names: {
    common: string;
    official: string;
    native?: Record<string, { common: string; official: string }>;
  };
  capitals?: Array<{ name: string; primary?: boolean; }>;
  region?: string;
  subregion?: string;
  population: number;
  flag: {
    url_png?: string;
    url_svg?: string;
    emoji?: string;
  };
  coordinates?: { lat: number; lng: number; };
  currencies?: Array<{ code: string; name: string; symbol: string; }>;
  languages?: Array<{ name: string; }>;
  borders?: string[];
  landlocked?: boolean;
  timezones?: string[];
}

export interface CountryV5Response {
  data: {
    objects: CountryV5Raw[];
    meta: { total: number; count: number; limit: number; offset: number; more: boolean; };
  };
}

// Normalized Country model used throughout the app
export interface Country {
  cca3: string;
  name: {
    common: string;
    official: string;
  };
  capital?: string[];
  region: string;
  subregion?: string;
  population: number;
  flags: {
    png: string;
    svg: string;
    alt?: string;
  };
  latlng: [number, number];
  currencies?: Record<string, Currency>;
  languages?: Record<string, string>;
  borders?: string[];
  landlocked: boolean;
  timezones?: string[];
}

export interface Currency {
  name: string;
  symbol: string;
}

// Maps a raw V5 country to the normalized Country model
export function mapV5Country(raw: CountryV5Raw): Country {
  const currenciesRecord: Record<string, Currency> = {};
  if (raw.currencies) {
    raw.currencies.forEach(c => {
      currenciesRecord[c.code] = { name: c.name, symbol: c.symbol };
    });
  }

  const languagesRecord: Record<string, string> = {};
  if (raw.languages) {
    raw.languages.forEach((l, i) => {
      languagesRecord[`lang_${i}`] = l.name;
    });
  }

  return {
    cca3: raw.codes?.alpha_3 ?? '',
    name: {
      common: raw.names?.common ?? '',
      official: raw.names?.official ?? '',
    },
    capital: raw.capitals?.map(c => c.name) ?? [],
    region: raw.region ?? '',
    subregion: raw.subregion,
    population: raw.population ?? 0,
    flags: {
      png: raw.flag?.url_png ?? '',
      svg: raw.flag?.url_svg ?? '',
    },
    latlng: raw.coordinates ? [raw.coordinates.lat, raw.coordinates.lng] : [0, 0],
    currencies: currenciesRecord,
    languages: languagesRecord,
    borders: raw.borders ?? [],
    landlocked: raw.landlocked ?? false,
    timezones: raw.timezones ?? [],
  };
}

