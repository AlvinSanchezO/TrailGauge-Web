# TrailGauge Web — Centro de Control de Expediciones Terrestres y 4x4

TrailGauge Web es una plataforma web moderna y de alta fidelidad para la planificación logística terrestre y la exploración geográfica. Diseñada para entusiastas del todoterreno y equipos de expediciones Overland, actúa como la estación principal de control en tierra para analizar estadísticas de países, evaluar la preparación del terreno, establecer itinerarios de cruce de fronteras y compilar dinámicamente paquetes de logística sin conexión.

---

## 🚀 Características Clave

*   **Integración con la API REST Countries V5**: Recuperación del catálogo completo mediante consultas paralelas paginadas (límite de 100 objetos por página) mapeadas dinámicamente a un modelo de datos desacoplado en el front-end.
*   **Mapa Interactivo Táctico**: Renderiza coordenadas geográficas en tiempo real utilizando **Leaflet.js** sobre un tema oscuro especializado de terreno (`CartoDB Dark Matter`), con marcadores interactivos y ventanas emergentes.
*   **Reporte Meteorológico en Vivo (Clima)**: Integrado con la **API de Open-Meteo** para obtener temperatura, velocidades del viento en tiempo real y descripciones meteorológicas WMO mapeadas a la temática táctica (ej: `CLEAR SKIES`, `PARTLY CLOUDY`, `ACTIVE RAINFALL`).
*   **Calculadores de Itinerario y Distancia**:
    *   **Siguiente Punto de Ruta (Next Waypoint)**: Identifica de forma dinámica el siguiente destino en el itinerario activo.
    *   **Estimador de Paradas de Combustible**: Calcula la distancia entre fronteras utilizando la **fórmula de Haversine** para estimar las paradas de reabastecimiento en función de un rango estándar de vehículo 4x4 (600 km).
*   **Filtros Dinámicos Avanzados**: Permite filtrar países en tiempo real por Continente (grupo de botones dinámicos), Idioma (dropdown multilingüe) o Densidad de Población (estados de selección LOW / MED / HIGH) con reinicio automático de página.
*   **Paginación del Lado del Cliente**: Cuadrícula limpia de 24 tarjetas con transición suave de scroll al inicio y una paginación táctica personalizada por sectores (`SECTOR 1 / 11`).
*   **Compilador de Paquete de Logística**: Compila el itinerario de la ruta activa en una estructura de datos JSON y activa la descarga automática del archivo de manera local.

---

## 🎨 Interfaz de Usuario y Lenguaje de Diseño

TrailGauge Web presenta un diseño premium con temática oscura táctica que emula el equipo profesional de exploración todoterreno.

*   **Fondos**: Fondo oscuro principal `#121212`, barras laterales `#1A1A1A` y tarjetas `#242424` con patrones de cuadrículas tácticas.
*   **Acentos**: Naranja del desierto (`#e87840`) para botones y estados activos, y Verde táctico (`#4ade80`) para rutas exitosas e índices.
*   **Tipografía**: **Inter** para la legibilidad de la interfaz y **Space Mono** / **Courier New** para lecturas técnicas, coordenadas y etiquetas.
*   **Iconos**: Iconos de Material Symbols Outlined para búsquedas, mapas, fronteras y navegación.

---

## 📂 Arquitectura del Código

El proyecto sigue una estructura modular desacoplada en tres capas principales:

```text
src/app/
├── core/                                  # Capa Central Singleton (Servicios y Modelos)
│   ├── models/
│   │   └── country.model.ts               # Interfaces de datos y normalización de la API V5 a la App
│   └── services/
│       ├── country.service.ts             # Cliente HTTP para API REST y servicio de clima
│       └── expedition.service.ts          # Gestión del estado del itinerario con Signals y LocalStorage
├── features/                              # Vistas Principales (Páginas Enrutadas)
│   ├── dashboard/                         # "/" - Catálogo principal y motor de búsqueda
│   ├── country-detail/                    # "/country/:code" - Ficha técnica de logística y mapa interactivo
│   └── expedition/                        # "/expedition" - Planificador de ruta y consola de compilación
└── shared/                                # Componentes Reutilizables de Interfaz
    └── components/
        ├── navbar/                        # Barra superior de navegación y marca
        ├── sidebar/                       # Menú lateral técnico y estado del equipo
        ├── search-bar/                    # Entrada de búsqueda con debounce reactivo
        ├── filter-panel/                  # Consola multidimensional de filtrado
        ├── country-card/                  # Tarjeta reutilizable de país con acción de ruta
        ├── border-crossings/              # Lista interactiva de países colindantes
        ├── logistics-summary/             # Encabezado consolidado con métricas de viaje
        └── leaflet-map/                   # Controlador del mapa Leaflet
```

---

## 🛠️ Configuración Local y Comandos

Este proyecto utiliza **pnpm** como su gestor de paquetes predeterminado.

### Prerrequisitos

Asegúrate de tener instalado Node.js (versión 20+ recomendada) y pnpm en tu sistema.

### Instrucciones de Configuración

1.  **Clona el repositorio** e ingresa al directorio.
2.  **Instala las dependencias**:
    ```bash
    pnpm install
    ```
3.  **Inicia el Servidor Local**:
    ```bash
    pnpm start
    ```
    Abre tu navegador en `http://localhost:4200/`. La aplicación soporta Hot Module Replacement (HMR) y se recompilará automáticamente al realizar cambios.

### Compilación para Producción

Compila y optimiza el proyecto para el despliegue final:
```bash
pnpm build
```
Los archivos compilados se generarán dentro del directorio `dist/`.

### Ejecución de Pruebas Unitarias

Corre el conjunto de pruebas usando el motor de Vitest:
```bash
pnpm test
```

---

## 📊 Ejemplo de Estructura del Logistics Pack

Al finalizar el plan de ruta, la aplicación genera un archivo JSON táctico con la siguiente estructura:

```json
{
  "mission": "ALPHA EXPLORATION ROUTE",
  "timestamp": "2026-07-31T05:37:00.000Z",
  "summary": {
    "totalCountries": 2,
    "bordersToCross": 1,
    "currenciesNeeded": 2
  },
  "waypoints": [
    {
      "index": 1,
      "code": "MEX",
      "name": "Mexico",
      "region": "Americas",
      "subregion": "North America",
      "population": 131150866,
      "currencies": {
        "MXN": { "name": "Mexican peso", "symbol": "$" }
      },
      "languages": { "lang_0": "Spanish" },
      "timezones": ["UTC-08:00", "UTC-07:00", "UTC-06:00"]
    }
  ]
}
```
