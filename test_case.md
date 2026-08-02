# TrailGauge Web - Comprehensive Test Cases, Architecture & Business Rules Context

## 1. Contexto del Proyecto
* **Nombre:** TrailGauge Web (Estación de control en tierra y planificación previa)
* **Institución:** CESUN Universidad | Ingeniería en Desarrollo de Software
* **Materia:** Desarrollo de software frontend III
* **Stack Tecnológico:** Angular 21, TypeScript, SCSS (Dark Mode Táctico/Off-Road), REST Countries API, Angular Signals, `localStorage`.

---

## 2. Reglas de Negocio (Business Rules - RN)

Las siguientes reglas dictan el comportamiento lógico y las restricciones operativas de la plataforma:

* **RN-01 (Unicidad en el Itinerario):** Un mismo país **no puede ser agregado más de una vez** a la lista de expedición activa. Si el país ya existe en el itinerario, el botón de la tarjeta debe alternar su estado a "Remove from Route" o inhabilitar la duplicación.
* **RN-02 (Persistencia Inmediata en Cliente):** Toda modificación al plan de expedición (agregar o remover un país) debe sincronizarse inmediatamente con el `localStorage` bajo la llave `trailgauge_expedition_list` sin depender de confirmaciones de servidor.
* **RN-03 (Cálculo Automático de Divisas Únicas):** La métrica *Currencies Needed* debe calcular el total de códigos de divisa **únicos** extraídos del objeto `currencies` de todos los países agregados a la ruta, evitando contabilizar monedas repetidas (ej. si dos países usan USD o EUR, se contabiliza como 1 sola divisa).
* **RN-04 (Cálculo de Pasos Fronterizos Teóricos):** La métrica *Land Borders to Cross* debe calcular dinámicamente la suma acumulada de la intersección/presencia de fronteras (`borders`) que existen entre los países seleccionados en el plan.
* **RN-05 (Aislamiento de Sesión y Autonomía):** La aplicación **no debe requerir autenticación** ni backend propio para almacenar el plan de viaje. La experiencia de usuario debe ser 100% funcional de manera local e independizada en el cliente web.
* **RN-06 (Navegación Fluida por Alfa Code):** Toda la navegación entre fichas detalladas de países y fronteras colindantes debe resolverse mediante el código estándar ISO de 3 letras (`cca3` / ej. MEX, ARG, GTM) para garantizar consistencia con las peticiones a la API.
* **RN-07 (Consumo Optimizado de API):** Para prevenir llamadas redundantes o cargas lentas, las consultas a REST Countries deben solicitar únicamente los campos requeridos (`fields=cca3,name,capital,region,subregion,population,flags,latlng,currencies,languages,borders,landlocked`).

---

## 3. Arquitectura de Archivos Generada

El proyecto debe respetar la siguiente estructura física ya inicializada en el sistema:

```text
src/app/
├── core/
│   ├── models/
│   │   └── country.model.ts               # Interfaces Country, Currency, Border
│   └── services/
│       ├── country.service.ts             # Cliente HTTP para REST Countries API
│       └── expedition.service.ts          # Estado reactivo con Signals & localStorage
├── features/
│   ├── dashboard/                         # Ruta /
│   │   ├── dashboard.page.html
│   │   ├── dashboard.page.scss
│   │   └── dashboard.page.ts
│   ├── country-detail/                    # Ruta /country/:code
│   │   ├── country-detail.page.html
│   │   ├── country-detail.page.scss
│   │   └── country-detail.page.ts
│   └── expedition/                        # Ruta /expedition
│       ├── expedition.page.html
│       ├── expedition.page.scss
│       └── expedition.page.ts
└── shared/
    └── components/
        ├── navbar/                        # Navegación superior
        ├── sidebar/                       # Menú lateral táctico
        ├── search-bar/                    # Buscador reactivo
        ├── filter-panel/                  # Filtros por región/población
        ├── country-card/                  # Tarjeta de país reutilizable
        ├── border-crossings/              # Lista navegable de fronteras
        └── logistics-summary/             # Métricas consolidadas (Signals)
```

---

## 4. Casos de Prueba Funcionales (Test Cases)

### Módulo 1: Dashboard de Exploración Global (/)

**TC-DASH-01: Carga inicial de catálogo de países**
* **Objetivo:** Verificar la obtención y renderizado de tarjetas de países.
* **Precondición:** Servidor activo e integración con `CountryService` habilitada.
* **Pasos:**
  1. Navegar a la ruta raíz `/`.
  2. Esperar la respuesta HTTP del endpoint `getAllCountries()` de REST Countries API.
* **Resultado Esperado:**
  * Se renderizan las tarjetas (`CountryCardComponent`) mostrando bandera, nombre oficial, capital, región y población.
  * La interfaz mantiene el tema visual oscuro táctico (Off-Road/Dark Mode).

**TC-DASH-02: Búsqueda en tiempo real (RF-01)**
* **Objetivo:** Filtrar el catálogo mediante la barra de búsqueda (`SearchBarComponent`).
* **Pasos:**
  1. Ingresar el texto "Kenya" o "Mexico" en el campo de búsqueda.
* **Resultado Esperado:**
  * El catálogo filtra instantáneamente las tarjetas visibles mostrando solo las coincidencias sin recargar la página.

**TC-DASH-03: Filtrado por región y criterios (RF-02)**
* **Objetivo:** Aplicar filtros por continente o densidad poblacional (`FilterPanelComponent`).
* **Pasos:**
  1. Seleccionar el filtro de continente "AFRICA".
* **Resultado Esperado:**
  * La lista de tarjetas actualiza la grilla mostrando únicamente países pertenecientes a África (ej. Kenya, Tanzania, South Africa, Morocco).

**TC-DASH-04: Adición rápida e inhibición de duplicados (RF-04, RN-01)**
* **Objetivo:** Agregar un país al itinerario garantizando la regla de unicidad.
* **Pasos:**
  1. Dar clic en el botón "Add to Route" en una tarjeta de país.
* **Resultado Esperado:**
  * El estado global (`ExpeditionService`) se actualiza.
  * El botón cambia su estado visual o texto a modo remoción (Remove from Route).
  * Los datos persisten inmediatamente en el `localStorage` del navegador (RN-02).

### Módulo 2: Detalle de País y Logística Terrestre (/country/:code)

**TC-DET-01: Carga de Ficha Logística (RF-05, RF-06, RN-06)**
* **Objetivo:** Mostrar datos clave y coordenadas de un país específico mediante su código alfa.
* **Pasos:**
  1. Navegar a la ruta `/country/ARG`.
* **Resultado Esperado:**
  * Se carga la información técnica de Argentina: Monedas (ARS), Idiomas (Spanish), Zona Horaria (UTC-3) y Coordenadas (latlng).
  * Se muestra el mapa y widget con reporte meteorológico/terreno simulado.

**TC-DET-02: Navegación dinámica entre fronteras colindantes (RF-07, RF-08, RN-06)**
* **Objetivo:** Verificar que los botones de `BorderCrossingsComponent` permitan saltar entre países usando cca3.
* **Pasos:**
  1. En la vista de Argentina (`/country/ARG`), ubicar la sección BORDER CROSSINGS.
  2. Hacer clic sobre la tarjeta/botón de país colindante "Chile" o "Bolivia".
* **Resultado Esperado:**
  * La ruta cambia dinámicamente a `/country/CHL` o `/country/BOL`.
  * La vista recarga de forma transparente los datos logísticos de la nueva frontera.

### Módulo 3: Planificador de Expedición (/expedition)

**TC-EXP-01: Renderizado del itinerario activo (RF-09)**
* **Objetivo:** Visualizar el listado ordenado de países agregados al viaje.
* **Pasos:**
  1. Navegar a la ruta `/expedition` con al menos 2 países agregados previamente.
* **Resultado Esperado:**
  * Se despliega la lista secuencial de expedición (ej. 01 Kenya, 02 Tanzania, etc.).

**TC-EXP-02: Cálculo reactivo de métricas consolidadas con Signals (RF-10, RN-03, RN-04)**
* **Objetivo:** Validar las métricas de divisas únicas y fronteras mediante Angular Signals (`signal()`, `computed()`).
* **Pasos:**
  1. Observar los indicadores superiores (`LogisticsSummaryComponent`).
  2. Eliminar un país haciendo clic en "Remove from Route".
* **Resultado Esperado:**
  * Métricas recalculadas automáticamente:
    * **Countries to Visit:** Total de países seleccionados.
    * **Land Borders to Cross:** Total acumulado de límites terrestres colindantes entre la ruta.
    * **Currencies Needed:** Conteo consolidado de divisas únicas requeridas para la travesía (RN-03).

**TC-EXP-03: Persistencia en almacenamiento local (RF-11, RN-02)**
* **Objetivo:** Garantizar que los datos sobrevivan a recargas de página sin backend.
* **Pasos:**
  1. Agregar países al plan.
  2. Presionar F5 o recargar el navegador.
* **Resultado Esperado:**
  * La lista de expedición se mantiene intacta recuperando la información desde `localStorage`.

---

## 5. Requerimientos No Funcionales a Validar (RNF)

* **RNF-01 / RNF-03:** Uso estricto de Angular 21 y sintaxis de Signals (`signal()`, `computed()`) sin requerir NgRx ni manejo complejo de RxJS para el estado del itinerario.
* **RNF-05 / RNF-06:** Paleta de colores e interfaz oscura táctica (Dark Mode) responsiva, inspirada en tableros tácticos Overland/Off-Road ($4\times4$).
* **RNF-07:** Funcionamiento 100% Client-Side en la gestión del plan sin requerir tokens ni endpoints de autenticación (RN-05).