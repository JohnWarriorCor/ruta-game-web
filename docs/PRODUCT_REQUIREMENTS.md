# Requisitos del Producto (PRD) — RUTA

## 1. Objetivos de Producto
1. Permitir partidas multijugador en línea de **2 a 6 jugadores** en modalidad **individual** (sin equipos).
2. Completar un recorrido objetivo de **1.000 kilómetros** aplicando reglas fieles y formalmente aprobadas.
3. Ofrecer una experiencia visual retro años 50 coherente, táctil y legible en **landscape** primero, adaptable a **portrait**.
4. Operar íntegramente bajo **Firebase Spark** (plan gratuito).

## 2. Requisitos Funcionales (RF)

| ID | Requisito | Prioridad | Fase |
| :--- | :--- | :--- | :--- |
| **RF-01** | Registro e inicio de sesión de jugadores mediante Firebase Authentication (métodos a confirmar en Fase 3: p. ej. Google / Email / Anónimo con alias). | Alta | Fase 3 |
| **RF-02** | Creación de sala privada con código de invitación compartible y configuración básica de partida (2 a 6 jugadores). | Alta | Fase 3–4 |
| **RF-03** | Unión a sala privada por código, lista de jugadores en espera, indicador de presencia y control de inicio por anfitrión. | Alta | Fase 3–4 |
| **RF-04** | Motor determinista de reglas para 2–6 jugadores individuales: reparto, robo (mazo o descarte según regla aprobada), jugadas en Driving Zone, ataques, remedios, protecciones, Coup Fourré, rebaraje y puntuación. | Crítica | Fase 2 |
| **RF-05** | Mesa de juego interactiva en landscape con zona propia, zonas resumidas de hasta 5 rivales, mazo, descarte, mano del jugador e historial breve de jugadas. | Crítica | Fase 1 / 4 |
| **RF-06** | Sincronización en tiempo real de estado de partida, turnos, desconexiones/reconexión y fin de partida en RTDB. | Crítica | Fase 4 |
| **RF-07** | Pantalla de reglamento rápido consultable durante o fuera de la partida (equivalente digital de la *Quick Reference card*). | Media | Fase 1 |
| **RF-08** | Perfil de usuario e historial básico de partidas jugadas en Cloud Firestore. | Media | Fase 3–4 |
| **RF-09** | Animaciones de reparto, robo, colocación de cartas, ataques/Coup Fourré y meta (GSAP + CSS) y retroalimentación sonora opcional con botón de silencio. | Media | Fase 5 |
| **RF-10** | Instalabilidad como PWA (manifiesto, íconos, Service Worker de Angular) y despliegue en Firebase Hosting. | Alta | Fase 1 / 6 |

## 3. Requisitos No Funcionales (RNF)

| ID | Categoría | Requisito |
| :--- | :--- | :--- |
| **RNF-01** | **Plan Spark** | Cero dependencia de Cloud Functions, Firebase Storage o servicios Blaze/GCP de pago. |
| **RNF-02** | **Seguridad realista** | Security Rules en Firestore y RTDB para autenticación, pertenencia a sala y validación de esquemas, documentando explícitamente las limitaciones de ejecutar lógica de juego en cliente no confiable. |
| **RNF-03** | **Responsividad** | Diseño landscape-first (1280×720, 1920×1080, tablets horizontales, móviles horizontales) con adaptación utilizable en portrait móvil (≥360 px). |
| **RNF-04** | **Rendimiento** | Carga inicial ligera, assets SVG/estáticos optimizados, animaciones fluidas a 60 fps cuando el hardware lo permita y respeto por `prefers-reduced-motion`. |
| **RNF-05** | **Mantenibilidad** | Motor puro en TypeScript desacoplado de Angular/Firebase; cobertura exhaustiva de pruebas con Vitest (o runner oficial compatible). |
| **RNF-06** | **Accesibilidad** | Contraste suficiente sobre crema vintage/verde carretera, indicadores no solo por color (etiquetas, símbolos e íconos) y navegación clara. |

## 4. Supuestos y Decisiones Abiertas
- Los métodos exactos de Firebase Authentication (invitado/anónimo vs. cuenta Google/correo) se cerrarán antes de Fase 3.
- Las reglas críticas pendientes en `docs/GAME_RULEBOOK.md` deberán aprobarse antes de iniciar Fase 2.
