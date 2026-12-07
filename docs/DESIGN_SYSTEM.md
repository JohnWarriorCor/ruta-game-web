# Sistema de Diseño Retro — RUTA

## 1. Dirección Artística
**RUTA** toma inspiración de los **carteles de viaje e ilustraciones editoriales de los años 50**, combinada con la estética de carreteras clásicas y juegos de mesa físicos de cartón impreso. Los bocetos iniciales presentes en `img/` (`portada.png`, `Ruta25K.png`, `Distancia 50_ Ruta Colombiana en Rojo.png`) establecen la referencia estética de *¡Colombia sobre ruedas!*: vehículos clásicos de época, vías montañosas con doble línea amarilla, casonas tradicionales, señales viales vintage y tipografía condensada de alto impacto.

---

## 2. Paleta Oficial y Tokens Cromáticos

| Token | Nombre | Hexadecimal | Uso principal |
| :--- | :--- | :---: | :--- |
| `--ruta-green` | **Verde carretera** | `#253D36` | Tapete de mesa, cabeceras, cartas de Distancia/Remedio, texto destacado sobre crema. |
| `--ruta-cream` | **Crema vintage** | `#E9D8B5` | Fondo de tarjetas, papel de cartas, paneles editoriales, superficies claras cálidas. |
| `--ruta-red` | **Rojo señal** | `#BD4938` | Cartas de Ataque (*Hazard*), alertas de bloqueo, sellos, acentos de peligro. |
| `--ruta-yellow` | **Amarillo ruta** | `#D9A441` | Marcos de cartas, señales de ruta, hitos de kilómetros, botón de acción principal, focos de turno activo. |
| `--ruta-blue` | **Azul viaje** | `#344E69` | Cartas de Protección (*Safety*), insignias de inmunidad, fondos de cielo/cabecera secundaria. |
| `--ruta-ink` | **Marrón tinta** | `#423B32` | Texto principal sobre fondos crema, bordes entintados, sombras cálidas y contornos retro. |

### Reglas de contraste y accesibilidad
- Texto largo sobre `--ruta-cream` (`#E9D8B5`) debe usar `--ruta-ink` (`#423B32`) o `--ruta-green` (`#253D36`).
- Texto sobre `--ruta-green`, `--ruta-red` o `--ruta-blue` debe usar `--ruta-cream` o blanco cálido (`#FAF4E6`).
- Ningún estado de juego (detenido, límite 50, protegido, Coup Fourré) debe depender únicamente del color: siempre acompañarlo de **ícono/ilustración + etiqueta corta**.

---

## 3. Tipografía

| Rol | Familia | Uso |
| :--- | :--- | :--- |
| **Display / Títulos** | `Bree Serif` | Logo RUTA, encabezados de pantallas, títulos de modales y victoria. |
| **Cartas / Datos** | `Roboto Condensed` | Valores de kilómetros (`25`, `50`, `75`, `100`, `200`), códigos de esquina, contadores, etiquetas de carta. |
| **Interfaz / Lectura** | `Nunito Sans` | Formularios, menús, reglas, chat/historial de jugadas, botones secundarios y tooltips. |

---

## 4. Anatomía y Estética de las Cartas
- **Proporción fija:** `5 : 7` (ej. `100px × 140px` base escalable con CSS `aspect-ratio: 5 / 7`).
- **Marco clásico:** Borde exterior crema vintage con filete interno coloreado por familia de carta (`#253D36`, `#BD4938`, `#D9A441`, `#344E69`) y esquinas redondeadas suaves (`10px`–`12px` proporcional).
- **Textura y profundidad:** Grano sutil de papel impreso (CSS SVG noise o patrón ligero), sombra de elevación cálida (`rgba(66, 59, 50, 0.28)`) y estado elevado al seleccionar.
- **Ilustraciones:** SVG originales o assets gráficos estáticos inspirados en los años 50 y carreteras clásicas. **Prohibido usar emojis como ilustraciones definitivas de cartas.**
- **Coup Fourré visual:** Las cartas de Protección jugadas como Coup Fourré se renderizan rotadas **90° (horizontales)** en la `Safety Area`, exactamente como indica la referencia (pág. 3 y pág. 7).

---

## 5. Layout Landscape-First y Adaptación Responsiva

### Prioridad 1: Landscape (Escritorio, Tablet horizontal, Móvil horizontal)
```text
+-------------------------------------------------------------------+
| BARRA SUPERIOR: Código sala | Turno actual | Mazo/Descarte | Reglas|
+-------------------------------------------------------------------+
| ZONAS DE RIVALES (1 a 5 tarjetas compactas con km, pilas, safeties)|
+-------------------------------------------------------------------+
| MESA CENTRAL: Pila Robo | Descarte | Indicador de jugada/acción   |
+-------------------------------------------------------------------+
| TU ZONA DE CONDUCCIÓN (Drive, Límite 50, Protecciones, Distancias) |
+-------------------------------------------------------------------+
| TU MANO (6–7 cartas en abanico/fila interactiva + botón acción)    |
+-------------------------------------------------------------------+
```

### Prioridad 2: Portrait (Móviles verticales)
- Cabecera compacta con código, turno y acceso rápido a reglamento/sonido.
- Carrusel o cuadrícula superior compacta de rivales (mostrando km, estado de marcha, límite y protecciones en chips).
- Centro con robo/descarte y tu Zona de Conducción resumida en 4 ranuras claras.
- Mano inferior deslizable o en doble fila ligera sin solapar botones de acción.

---

## 6. Coreografía de Animaciones y Sonido (Fase 5)
- **CSS Transitions:** Hover de cartas, foco de botón, apertura ligera de paneles, cambios de opacidad y estado activo.
- **GSAP:** Reparto inicial de cartas, robo hacia la mano, lanzamiento de Distancia/Ataque/Remedio hacia su pila, giro horizontal de **Coup Fourré** y celebración de llegada a 1.000 km.
- **Accesibilidad:** Respetar `@media (prefers-reduced-motion: reduce)` reduciendo animaciones GSAP a transiciones instantáneas o suaves.
