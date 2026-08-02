# TrailGauge Web - Technical Architecture Document

## 1. Visión General del Sistema
**TrailGauge Web** es una plataforma interactiva de planificación logística terrestre y exploración geográfica diseñada para travesías Overland y expediciones $4\times4$. Actúa como la estación de control en tierra del ecosistema TrailGauge $4\times4$, permitiendo analizar las condiciones de los países, evaluar pasos fronterizos y gestionar itinerarios de ruta[cite: 6].

---

## 2. Stack Tecnológico y Frameworks

| Capa / Dominio | Tecnología Seleccionada | Justificación Técnica |
| :--- | :--- | :--- |
| **Framework Web** | Angular 21 | Soporte nativo para Signals, componentes Standalone y arquitectura modular. |
| **Lenguaje** | TypeScript 5.x | Tipado estático estricto para modelos de datos logísticos y contratos de la API. |
| **Estilos / UI** | SCSS | Diseño personalizado con estética táctica Dark Mode / Off-Road[cite: 4, 5, 6]. |
| **Manejo de Estado** | Angular Signals (`signal()`, `computed()`) | Estado reactivo de alto rendimiento para el itinerario y métricas consolidadas. |
| **Fuente de Datos** | REST Countries API (`https://restcountries.com/`) | API pública estandarizada para datos alfa (`cca3`), fronteras (`borders`), divisas y coordenadas[cite: 6]. |
| **Persistencia** | `localStorage` | Almacenamiento local persistente Client-Side sin necesidad de autenticación/backend. |

---

## 3. Arquitectura de Software y Estructura Modular

La aplicación sigue una arquitectura modular desacoplada en tres capas principales: **Core**, **Features** y **Shared**[cite: 4, 6].

```text
src/app/
├── core/                                  # Capa central singleton y contratos de datos
│   ├── models/
│   │   └── country.model.ts               # Interfaces TypeScript (Country, Currency)
│   └── services/
│       ├── country.service.ts             # Cliente HTTP especializado para REST Countries API
│       └── expedition.service.ts          # Gestión de estado global con Signals y localStorage
├── features/                              # Vistas principales (Páginas / Rutas)
│   ├── dashboard/                         # Ruta / (Búsqueda y Rejilla de Países)
│   ├── country-detail/                    # Ruta /country/:code (Ficha Logística Terrestre)
│   └── expedition/                        # Ruta /expedition (Planificador / Itinerario)
└── shared/                                # Componentes UI reutilizables
    └── components/
        ├── navbar/                        # Barra de navegación superior
        ├── sidebar/                       # Menú lateral técnico
        ├── search-bar/                    # Buscador en tiempo real
        ├── filter-panel/                  # Controles reactivos de filtrado
        ├── country-card/                  # Tarjeta reutilizable con acción de itinerario
        ├── border-crossings/              # Selector interactivo de países colindantes
        └── logistics-summary/             # Widget de métricas consolidadas del viaje
```

---

## 4. Diagrama de Flujo de Datos y Componentes

```text
               [ API REST Countries ] 
                         │ (HTTP GET)
                         ▼
                [ CountryService ]
                         │
        ┌────────────────┴────────────────┐
        ▼                                 ▼
[ Dashboard / Detail Views ]     [ ExpeditionService ]
  - SearchBarComponent             - signal(selectedCountries)
  - FilterPanelComponent           - computed(totalCountries)
  - BorderCrossingsComponent       - computed(uniqueCurrencies)
        │                                 │
        └────────────────┬────────────────┘
                         ▼
            [ LocalStorage Persistencia ]
```

---

## 5. Mapeo de Rutas y Componentes (AppRoutes)

* **`/` (Dashboard Page):** Catalogo global con filtros por continente, idioma o densidad de población y motor de búsqueda en tiempo real[cite: 4, 6].
* **`/country/:code` (Country Detail Page):** Ficha técnica detallada que recibe el código ISO alfa-3 del país (`cca3`), despliega mapas, divisas, zona horaria y accesos a fronteras colindantes (`borders`)[cite: 4, 6].
* **`/expedition` (Expedition Page):** Resumen de la ruta planificada con métricas consolidadas en tiempo real y secuencia del itinerario[cite: 4, 6].

---

## 6. Integración de API REST y Campos Seleccionados

Para optimizar las peticiones HTTP y prevenir sobrecarga de red, todas las consultas a REST Countries filtran únicamente los atributos necesarios:

* **Endpoint Base:** `https://restcountries.com/v5`[cite: 6]
* **Filtro de Consulta:** `?fields=cca3,name,capital,region,subregion,population,flags,latlng,currencies,languages,borders,landlocked`[cite: 5, 6]