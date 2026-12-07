# Roadmap de Desarrollo — RUTA

Este documento define las 7 fases secuenciales del proyecto (Fase 0 a Fase 6). **Está prohibido implementar varias fases simultáneamente o avanzar sin aprobación explícita del usuario.**

---

## FASE 0 — Agent Harness y Documentación *(Actual)*
- **Objetivo:** Establecer la base documental, reglas modulares, skills, análisis fiel de la referencia y mapa de arquitectura antes de escribir código de aplicación.
- **Alcance:** Solo documentación, análisis de `mib01_rules.pdf`, configuración de Antigravity (`.agents/`, `AGENTS.md`) y memoria inicial (`PROGRESS.md`, `BACKLOG.md`, `DECISION_LOG.md`). Sin instalar dependencias ni generar código Angular.
- **Tareas:** Inspección de workspace, copia y análisis de `mib01_rules.pdf`, creación de reglas/skills/docs, verificación de reconocimiento por Antigravity.
- **Archivos afectados:** `AGENTS.md`, `.agents/**`, `docs/*.md`, `references/*`, `tests/README.md`.
- **Criterios de aceptación:** Estructura completa creada; reglas de `mib01_rules.pdf` separadas de pendientes; restricciones Spark y seguridad documentadas; sin configuraciones inválidas.
- **Pruebas:** Verificación estructural de archivos, enlaces y formato YAML/Markdown.
- **Documentación actualizada:** Todos los archivos iniciales de `docs/` y `references/`.
- **Resultado de revisión:** Aprobada por el usuario al iniciar Fase 1.

---

## FASE 1 — Identidad Visual, UX/UI y Prototipo Frontend
- **Objetivo:** Inicializar el proyecto Angular moderno compatible con Node 22, configurar Tailwind CSS, SCSS, PrimeNG, Font Awesome, PWA base y construir un prototipo visual navegable con datos simulados (sin motor definitivo ni Firebase).
- **Alcance:**
  - Verificar matriz de compatibilidad (Angular estable más reciente, TypeScript, Tailwind CSS, PrimeNG, GSAP, Vitest, Angular PWA) y registrarla en `DECISION_LOG.md`.
  - Inicializar Git y proyecto Angular Standalone con Signals y Router.
  - Implementar sistema de diseño (`DESIGN_SYSTEM.md`), fuentes, tokens y primeras cartas SVG retro (sin emojis).
  - Construir vistas prototipo: Portada (`home`), Sala (`lobby`), Mesa (`table` landscape-first + responsive portrait) y Guía Rápida (`rules`).
- **Tareas:** Verificación de versiones, `ng new`, configuración de estilos/tokens, componentes compartidos de cartas/mesa, navegación y shell PWA.
- **Archivos afectados:** `package.json`, `angular.json`, `tsconfig.json`, `src/**`, `public/**`, `docs/DECISION_LOG.md`, `docs/PROGRESS.md`, `docs/BACKLOG.md`.
- **Criterios de aceptación:** `ng build` y pruebas base pasan sin errores; paleta y tipografías oficiales aplicadas; mesa legible en landscape (desktop/tablet/móvil) y utilizable en portrait; sin emojis como arte de cartas; sin Firebase ni motor definitivo aún.
- **Pruebas:** Compilación de producción (`ng build`), pruebas unitarias iniciales de componentes UI en Vitest, verificación visual en viewport landscape y portrait.
- **Documentación actualizada:** `ARCHITECTURE.md` (versiones reales), `DESIGN_SYSTEM.md`, `PROGRESS.md`, `BACKLOG.md`, `DECISION_LOG.md`.
- **Resultado de revisión:** Ejecutada y verificada (`ng test` 8/8, `ng build` 0 errores, auditoría Edge headless 0 errores de consola); pendiente de aprobación del usuario.

---

## FASE 2 — Catálogo de Cartas y Motor de Reglas
- **Objetivo:** Resolver formalmente todas las reglas pendientes (`REG-01` a `REG-10`), cerrar el catálogo definitivo de cartas e implementar el motor puro de juego en TypeScript con cobertura exhaustiva.
- **Prerequisito bloqueante:** Aprobación explícita del usuario para cada punto `[PENDIENTE DE CONFIRMAR]` en `docs/GAME_RULEBOOK.md` y `docs/GAME_CARD_CATALOG.md`.
- **Alcance:** Implementación de `src/app/engine/` (modelos, catálogo, validador de jugadas, máquina de estados de turnos, ataques/remedios, protecciones, Coup Fourré, rebaraje, puntuación y soporte individual 2–6 jugadores). Conexión opcional a modo práctica/local de verificación si el usuario lo aprueba.
- **Tareas:** Cierre documental de reglas, implementación modular del motor puro, pruebas unitarias exhaustivas para 2–6 jugadores y casos borde.
- **Archivos afectados:** `src/app/engine/**`, `tests/engine/**`, `docs/GAME_RULEBOOK.md`, `docs/GAME_CARD_CATALOG.md`, `docs/DECISION_LOG.md`, `docs/PROGRESS.md`, `docs/BACKLOG.md`.
- **Criterios de aceptación:** 0 reglas críticas pendientes; motor 100 % desacoplado de Angular/Firebase; 100 % de pruebas unitarias pasando (incluyendo Coup Fourré, límite 50, máximo dos `200`, rebaraje y 2–6 jugadores individuales).
- **Pruebas:** Suite Vitest completa del motor de reglas (`tests/engine/**`).
- **Documentación actualizada:** `GAME_RULEBOOK.md`, `GAME_CARD_CATALOG.md`, `DECISION_LOG.md`, `PROGRESS.md`, `BACKLOG.md`.
- **Resultado de revisión:** Pendiente de fases anteriores.

---

## FASE 3 — Integración Firebase Spark
- **Objetivo:** Integrar Firebase Authentication, Cloud Firestore y Firebase Realtime Database dentro del plan gratuito Spark, junto con sus Security Rules y servicio de sesión/salas.
- **Alcance:** Configuración SDK Firebase / `@angular/fire`, flujos de autenticación, perfil en Firestore, creación y búsqueda de salas privadas por código de invitación, gestión de presencia en RTDB, archivos `firestore.rules`, `database.rules.json` y `firebase.json` (solo Hosting, Firestore y RTDB).
- **Tareas:** Definir proveedor de Auth, implementar repositorios en `core/`, escribir y probar Security Rules (emuladores si disponibles o pruebas unitarias de reglas), validar cumplimiento Spark.
- **Archivos afectados:** `firebase.json`, `firestore.rules`, `database.rules.json`, `src/environments/**`, `src/app/core/**`, `src/app/features/home/**`, `src/app/features/profile/**`, `docs/DATABASE_SCHEMA.md`, `docs/PROGRESS.md`, `docs/BACKLOG.md`, `docs/DECISION_LOG.md`.
- **Criterios de aceptación:** Cero uso de Cloud Functions o Storage; reglas de seguridad desplegables/validables; creación/unión a sala privada y persistencia de perfil operativas; limitaciones de cliente documentadas.
- **Pruebas:** Pruebas de repositorios/guards y validación de Security Rules.
- **Documentación actualizada:** `DATABASE_SCHEMA.md`, `ARCHITECTURE.md`, `PROGRESS.md`, `BACKLOG.md`, `DECISION_LOG.md`.
- **Resultado de revisión:** Pendiente de fases anteriores.

---

## FASE 4 — Multijugador y Sincronización
- **Objetivo:** Conectar la mesa Angular (`features/table`), el motor puro (`engine/`) y Firebase RTDB para ejecutar partidas completas en tiempo real entre 2 y 6 jugadores individuales.
- **Alcance:** Lobby en vivo con código de invitación, inicio de partida por anfitrión, reparto seguro por `uid`, protocolo de solicitud/resolución de turnos, ventana determinista de **Coup Fourré**, manejo de desconexiones/reconexión, fin de partida y guardado en `matchHistory` de Firestore.
- **Tareas:** Protocolo de acciones RTDB, sincronización host-authoritative con validación cruzada en clientes, reconexión y resolución de abandonos, pruebas de integración multi-cliente.
- **Archivos afectados:** `src/app/core/game-session/**`, `src/app/core/realtime/**`, `src/app/features/lobby/**`, `src/app/features/table/**`, `tests/integration/**`, `docs/**`.
- **Criterios de aceptación:** Partida completa jugable de principio a fin entre 2 y 6 navegadores reales/simulados sin desincronización, Coup Fourré funcional en red e historial guardado en Firestore.
- **Pruebas:** Pruebas de integración del protocolo de sincronización + pruebas manuales multi-sesión documentadas.
- **Documentación actualizada:** `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `PROGRESS.md`, `BACKLOG.md`, `DECISION_LOG.md`.
- **Resultado de revisión:** Pendiente de fases anteriores.

---

## FASE 5 — Animaciones, Sonidos y Experiencia
- **Objetivo:** Elevar la sensación táctil de juego de mesa mediante animaciones coreografiadas con GSAP, arte SVG definitivo de las 19 cartas y efectos de sonido retro opcionales.
- **Alcance:** Ilustraciones SVG definitivas para todas las cartas de Distancia, Ataque, Remedio y Protección; animaciones GSAP de reparto, robo, jugada, impacto de ataque, giro horizontal de Coup Fourré y podio final; gestor de audio estático con control de volumen/silencio; refinamiento UX en móvil y tablet.
- **Tareas:** Arte SVG de cartas, coreografías GSAP con respeto a `prefers-reduced-motion`, assets de audio estáticos y controles de accesibilidad.
- **Archivos afectados:** `public/assets/**`, `src/app/shared/components/card/**`, `src/app/core/audio/**`, `src/app/features/table/**`, `docs/DESIGN_SYSTEM.md`, `docs/**`.
- **Criterios de aceptación:** Las 19 tipologías de carta cuentan con arte SVG coherente (0 emojis); animaciones fluidas sin bloquear interacción; audio silenciable y persistido en preferencia local; `ng build` y pruebas pasando.
- **Pruebas:** Pruebas de regresiones visuales/UI, build de producción y verificación de presupuesto de assets.
- **Documentación actualizada:** `DESIGN_SYSTEM.md`, `PROGRESS.md`, `BACKLOG.md`, `DECISION_LOG.md`.
- **Resultado de revisión:** Pendiente de fases anteriores.

---

## FASE 6 — Testing, Optimización y Publicación
- **Objetivo:** Auditar calidad, rendimiento, accesibilidad, PWA instalable, reglas de seguridad y preparar/ejecutar el despliegue en Firebase Hosting (Spark).
- **Alcance:** Suite completa de pruebas (unitarias, integración y flujos E2E críticos), auditoría Lighthouse/PWA/Bundle size, revisión final de Security Rules y despliegue controlado en Firebase Hosting.
- **Tareas:** Ejecución del checklist `.agents/skills/release-check/SKILL.md`, optimización de chunks/SVG, verificación PWA offline shell y despliegue tras autorización del usuario.
- **Archivos afectados:** `tests/**`, `angular.json`, `ngsw-config.json`, `firebase.json`, `docs/**`.
- **Criterios de aceptación:** 100 % de pruebas aprobadas; PWA instalable verificada; auditoría de seguridad Spark sin hallazgos críticos; despliegue limpio en Firebase Hosting (con aprobación previa).
- **Pruebas:** Suite completa Vitest, `ng build --configuration production`, auditoría PWA/a11y y smoke test en Hosting.
- **Documentación actualizada:** `PROGRESS.md`, `BACKLOG.md`, `DECISION_LOG.md`.
- **Resultado de revisión:** Pendiente de fases anteriores.
