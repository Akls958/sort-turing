# Proyecto Discreta — Visualizador de Algoritmos de Ordenamiento

Trabajo académico que presenta un **visualizador interactivo y comparativo** de los algoritmos clásicos de ordenamiento, con animaciones en tiempo real, métricas, gráfica de rendimiento y un cefalón llamado **Turing** que explica cada algoritmo.

## Algoritmos incluidos

- Burbuja (Bubble Sort)
- Selección (Selection Sort)
- Inserción (Insertion Sort)
- Mezcla (Merge Sort)
- Rápido (Quick Sort)
- Montículo (Heap Sort)

## Cómo usar

No requiere instalación ni compilación. Es un proyecto estático.

```bash
# Opción 1: abrir directamente
xdg-open index.html

# Opción 2: servidor local (recomendado)
python3 -m http.server 8000
# luego visita http://localhost:8000
```

## Estructura

```
ProyectoDiscreta/
├── index.html
├── css/
│   ├── styles.css          # estilos base y componentes
│   ├── animations.css      # keyframes globales
│   ├── turing.css          # cefalón (animaciones SVG)
│   ├── visualizer.css      # panel del visualizador
│   └── responsive.css
├── js/
│   ├── algorithms/         # generadores de cada algoritmo
│   ├── visualizer.js       # render en canvas
│   ├── controls.js         # manejo de UI
│   ├── explainer.js        # Turing explica
│   ├── comparator.js       # comparativa con Chart.js
│   ├── particles.js        # fondo animado
│   └── main.js             # inicialización global
└── assets/
```

## Características

- Cefalón Turing animado (estilo Warframe) con estados idle/processing/done
- Visualización en tiempo real con códigos de color
- Métricas: comparaciones, intercambios, tiempo
- Controles: algoritmo, orden, cantidad, velocidad, pausa, reinicio
- Sección didáctica con pseudocódigo y complejidad
- Gráfica comparativa (Chart.js)
- Tabla teórica de complejidades
- Estadística experimental: media, mínimo, máximo y desviación estándar sobre 7 ejecuciones
- Pruebas de correctitud en ambos sentidos con casos vacíos, repetidos, ordenados, inversos y aleatorios
- Fondo con partículas animadas
- Cursor personalizado
- Totalmente responsive
