# Mundial 2026 Experience

Aplicación interactiva para explorar el Mundial 2026 (USA · México · Canadá).

## Estructura del proyecto

```
fixture-mundial/
├── index.html              # Punto de entrada HTML
├── README.md
├── src/
│   ├── data/
│   │   ├── equipos.js      # Datos de selecciones, grupos, jugadores y leyendas
│   │   └── partidos.js     # Calendario, estadios, bracket eliminatorio
│   ├── logic/
│   │   ├── posiciones.js   # Cálculo de tablas de posiciones y desempates
│   │   ├── playoffs.js     # Lógica de clasificación y armado de llaves
│   │   └── estadisticas.js # Gestión de goleadores y asistidores
│   ├── ui/
│   │   ├── grupos.js       # Renderizado de la fase de grupos
│   │   ├── bracket.js      # Renderizado del bracket eliminatorio
│   │   └── fixture.js      # Interfaz de carga de resultados
│   └── main.js             # Punto de entrada y ensamblado general
└── styles/
    └── main.css            # Estilos base y animaciones
```

## Tecnologías

- React 18+ (vía CDN)
- CSS-in-JS con diseño atómico
- CSS Animations
- Google Fonts (Sora, Inter, JetBrains Mono)

## Funcionalidades

- **Hub de experiencia** - Panel principal con cuenta regresiva y accesos rápidos
- **Centro del Torneo** - Países anfitriones, formato, estadios
- **Centro de Partidos** - Calendario completo
- **Fase de Grupos** - Tablas de posiciones
- **Eliminatorias** - Bracket interactivo
- **Selecciones** - Explorador con filtro por confederación
- **Jugadores** - Hub con filtro por posición
- **Leyendas de Argentina** - Galería interactiva
- **Predicciones** - Pronósticos guardados en localStorage
- **Asistente IA** - Chat con Claude
