# Registro de Decisiones Arquitectónicas y de Producto (`DECISION_LOG`)

> Regla: Nunca borrar decisiones históricas. Toda actualización o cambio se registra con un nuevo identificador `DEC-XXX`.

---

## DEC-001 — Stack Frontend Angular Moderno
- **Fecha:** 2026-12-06
- **Contexto:** Definición inicial de la plataforma web para el juego de cartas RUTA.
- **Decisión:** Utilizar Angular (versión estable compatible más reciente a validar en Fase 1), TypeScript, Standalone Components, Angular Signals, Angular Router, SCSS, Tailwind CSS, PrimeNG (cuando aporte valor real), GSAP para animaciones complejas, CSS para transiciones simples, Font Awesome para iconografía, Angular Service Worker para PWA y Vitest (o runner oficial compatible).
- **Justificación:** Arquitectura modular tipada, reactividad predecible con Signals, soporte nativo de PWA y mantenimiento estructurado a largo plazo.
- **Alternativas descartadas:** React, Vue, Svelte, Phaser y PixiJS en v1.
- **Impacto:** Toda la interfaz de Fase 1 en adelante seguirá Angular Standalone + Signals sin motores de canvas 2D pesados en v1.

## DEC-002 — Plan Gratuito Firebase Spark Obligatorio
- **Fecha:** 2026-12-06
- **Contexto:** Necesidad de backend para autenticación, salas privadas, sincronización en tiempo real, perfiles y hosting sin costos operativos ni activar facturación Blaze.
- **Decisión:** Operar exclusivamente con Firebase Authentication, Cloud Firestore, Firebase Realtime Database y Firebase Hosting bajo el plan Spark. Quedan prohibidos Cloud Functions, Firebase Storage y servicios de pago de GCP. Todos los SVG, fondos, texturas y sonidos se distribuirán como assets estáticos de Angular.
- **Justificación:** Restricción absoluta del proyecto para mantener costo cero y despliegue directo en Spark.
- **Alternativas descartadas:** Cloud Functions autoritativas en Blaze, Firebase Storage, servidores Node/WebSocket externos.
- **Impacto:** El motor de juego corre en el navegador (cliente) y los assets estáticos viven en el repositorio/bundle Angular.

## DEC-003 — Transparencia de Seguridad y Modelo Host-Authoritative en Cliente
- **Fecha:** 2026-12-06
- **Contexto:** Al descartar Cloud Functions por DEC-002, ninguna lógica compleja del juego puede ejecutarse en servidor propio.
- **Decisión:** Adoptar un modelo host-authoritative sobre RTDB con separación de nodos privados por `uid` (`/hands/{uid}`, `/hostSecret`) más validación cruzada determinista en clientes pares mediante `engine/`, documentando explícitamente que Firebase Security Rules no garantizan integridad anti-trampa absoluta frente a un cliente anfitrión malicioso.
- **Justificación:** Honestidad técnica y diseño adecuado para salas privadas entre conocidos mediante código de invitación.
- **Alternativas descartadas:** Afirmar falsamente que Security Rules blindan la lógica del juego o exigir servidor autoritativo de pago.
- **Impacto:** Se refleja en `docs/ARCHITECTURE.md`, `docs/DATABASE_SCHEMA.md` y `.agents/rules/security.md`.

## DEC-004 — Modalidad Individual de 2 a 6 Jugadores (Sin Equipos)
- **Fecha:** 2026-12-06
- **Contexto:** `references/mib01_rules.pdf` contempla modalidad individual para 2–4 jugadores y equipos de 2 para 4–6 jugadores.
- **Decisión:** RUTA funcionará exclusivamente en modalidad **individual (sin equipos)** para **2 a 6 jugadores** en v1, con meta expresada en **1.000 kilómetros** (en lugar de millas).
- **Justificación:** Requisito explícito de producto y coherencia con los bocetos visuales iniciales (`img/portada.png`: "2 - 6 JUGADORES").
- **Alternativas descartadas:** Implementar parejas/equipos en 4 o 6 jugadores en v1.
- **Impacto:** Requiere resolver formalmente en `REG-01` y `REG-02` la composición del mazo y detalles para 5–6 jugadores individuales antes de Fase 2.

## DEC-005 — Separación Estricta de Motor Puro (`engine/`)
- **Fecha:** 2026-12-06
- **Contexto:** Necesidad de pruebas unitarias rápidas, reutilización entre modo local/online y prevención de desincronizaciones.
- **Decisión:** Implementar el motor de reglas en TypeScript puro dentro de `src/app/engine/`, sin importaciones de Angular, DOM, GSAP ni Firebase.
- **Justificación:** Permite pruebas deterministas con Vitest, validación cruzada en cliente y portabilidad futura si algún día existiera backend autoritativo.
- **Alternativas descartadas:** Acoplar reglas dentro de componentes Angular o servicios acoplados a RTDB.
- **Impacto:** Define la estructura de capas en `docs/ARCHITECTURE.md` y `.agents/rules/architecture.md`.

## DEC-006 — Identidad Visual Retro Años 50 y Cero Emojis Definitivos en Cartas
- **Fecha:** 2026-12-06
- **Contexto:** Definición de estilo gráfico y hallazgo de bocetos iniciales en `img/` (*¡Colombia sobre ruedas!*).
- **Decisión:** Utilizar la paleta oficial (`#253D36`, `#E9D8B5`, `#BD4938`, `#D9A441`, `#344E69`, `#423B32`), tipografías `Bree Serif`, `Roboto Condensed` y `Nunito Sans`, diseño **landscape-first** adaptable a portrait, e ilustraciones originales SVG/estáticas prohibiendo emojis como arte definitivo de cartas.
- **Justificación:** Coherencia visual de juego de mesa clásico y legibilidad consistente entre dispositivos.
- **Alternativas descartadas:** Uso de emojis Unicode en cartas, diseño portrait-first, estética minimalista genérica de UI.
- **Impacto:** Rige Fase 1 y Fase 5 (`docs/DESIGN_SYSTEM.md`).

## DEC-007 — Bloqueo de Fase 2 Hasta Resolver Reglas Críticas Pendientes
- **Fecha:** 2026-12-06
- **Contexto:** El análisis completo de `references/mib01_rules.pdf` mostró vacíos críticos (cantidades exactas de las 110 cartas, reglas individuales de 5–6 jugadores, meta exacta vs. >= 1.000, primer jugador, puntuación de ronda/bonos, Fast Play).
- **Decisión:** Mantener diferenciadas en `references/reference-notes.md` y `docs/GAME_RULEBOOK.md` las reglas verificadas de las pendientes, y bloquear el inicio del motor definitivo (Fase 2) hasta obtener aprobación expresa del usuario sobre `REG-01` a `REG-10`.
- **Justificación:** Evitar inventar reglas o asumir variantes no documentadas.
- **Alternativas descartadas:** Asumir distribución estándar clásica de Mille Bornes sin validación documental o aprobación del usuario.
- **Impacto:** Protege la fidelidad del juego antes de codificar `src/app/engine/`.

## DEC-008 — Procedimientos de Fase Implementados como Skills Invocables (Sin `.agents/workflows/*.md`)
- **Fecha:** 2026-12-06
- **Contexto:** La verificación del entorno Antigravity instalado (`agy-customizations` y `migrate-workflows`) indica que `.agents/workflows/*.md` está deprecado y se migra a `.agents/skills/<name>/SKILL.md`, el cual ofrece soporte nativo de comandos `/` e invocación semántica.
- **Decisión:** Conservar los cuatro procedimientos (`start-phase`, `continue-project`, `review-phase`, `release-check`) como Skills invocables bajo `.agents/skills/<nombre>/SKILL.md`, evitando crear archivos deprecados en `.agents/workflows/`.
- **Justificación:** Cumple la directriz de no crear configuraciones no reconocidas o deprecadas en Antigravity y mantiene disponibles `/start-phase`, `/continue-project`, `/review-phase` y `/release-check`.
- **Alternativas descartadas:** Crear archivos `.agents/workflows/*.md` legados que el propio sistema marcaría para migración a `.md.bak`.
- **Impacto:** Facilita el descubrimiento nativo en Antigravity desde Fase 0.

## DEC-009 — Preservación de `docs/mib01_rules.pdf` y Copia en `references/mib01_rules.pdf`
- **Fecha:** 2026-12-06
- **Contexto:** Al inspeccionar el workspace inicial, el documento `mib01_rules.pdf` se encontraba en `docs/mib01_rules.pdf` en lugar de `references/mib01_rules.pdf`.
- **Decisión:** Copiar el archivo a `references/mib01_rules.pdf` conservando intacto `docs/mib01_rules.pdf` para respetar la regla de no eliminar archivos existentes sin autorización.
- **Justificación:** Asegura que ambas rutas funcionen sin pérdida ni eliminación no autorizada.
- **Alternativas descartadas:** Mover y borrar `docs/mib01_rules.pdf` unilateralmente.
- **Impacto:** Ningún impacto negativo; se podrá limpiar el duplicado en `docs/` si el usuario lo autoriza más adelante.

## DEC-010 — Matriz de Versiones Compatibles sobre Node `v22.19.0` (Angular 21)
- **Fecha:** 2026-12-06
- **Contexto:** Al verificar compatibilidad antes de instalar paquetes en Fase 1, se comprobó que `@angular/cli@22.3.0` exige `node: ^22.22.3 || ^24.15.0 || >=26.0.0`, incompatible con el entorno local `Node v22.19.0`.
- **Decisión:** Estandarizar el proyecto en **Angular 21** (`@angular/cli@^21.2.32`, `@angular/core@^21.2.0`, `@angular/service-worker@^21.2.27`), compatible con `node: ^20.19.0 || ^22.12.0 || >=24.0.0`, junto con `typescript@~5.9.2`, `tailwindcss@^4.3.5`, `@tailwindcss/postcss@^4.3.5`, `primeng@^21.1.10`, `@primeuix/themes@^2.0.3`, `@angular/cdk@^21.2.14`, `gsap@^3.15.1`, `@fortawesome/fontawesome-free@^7.3.1`, `vitest@^4.0.8` y `jsdom@^28.0.0`. Asimismo se verificó que `@angular/fire@21.0.0` (a usar recién en Fase 3) es compatible con `@angular/core@^21.2.0` y `firebase-tools@15.5.1`.
- **Justificación:** Máxima estabilidad sobre Node `v22.19.0`, soporte nativo de Vitest en `@angular/build:unit-test` y compatibilidad confirmada con PrimeNG 21 y AngularFire 21.
- **Alternativas descartadas:** Angular 22 (incompatible con Node `v22.19.0`), Angular 15 global preinstalado (obsoleto e incompatible con Node 22).
- **Impacto:** Todo el código frontend y pruebas de Fases 1–6 operan sobre Angular 21 + Vitest 4.

## DEC-011 — Integración CSS de Tailwind v4 y Font Awesome en `angular.json` y PWA Base
- **Fecha:** 2026-12-06
- **Contexto:** Al compilar `@import 'tailwindcss'` dentro de `src/styles.scss`, Dart Sass emitió advertencias de deprecación de `@import`. Además, el proyecto requiere base PWA instalable desde Fase 1.
- **Decisión:** Declarar `src/styles/tailwind.css` y `node_modules/@fortawesome/fontawesome-free/css/all.min.css` como hojas CSS directas en `angular.json` antes de `src/styles.scss` (que usa `@use`), y configurar `public/manifest.webmanifest`, `public/icons/ruta-icon.svg`, `ngsw-config.json` y `provideServiceWorker` en `app.config.ts`.
- **Justificación:** Compilación limpia sin advertencias Sass y shell PWA listo desde Fase 1 sin cachear aún APIs de Firebase.
- **Alternativas descartadas:** Usar `@import` CSS dentro de SCSS generando warnings en cada build.
- **Impacto:** `ng build` compila limpio con 0 advertencias y chunks iniciales de 578.42 kB raw (~129.09 kB transferidos).

## DEC-012 — Integración Directa de Portada y 6 Cartas Originales de `img/` con Relación `3:2` y `2:3`
- **Fecha:** 2026-12-06
- **Contexto:** El usuario proveyó los archivos reales `img/portada.png` (`1536×1024`, `3:2`) y 6 cartas colombianas prediseñadas (`1024×1536`, `2:3`): `Ruta25K.png`, `Distancia 50_ Ruta Colombiana en Rojo.png`, `Ruta Colombiana_ 75 Kilómetros.png`, `Tarjeta retro del Swift GTI a toda velocidad.png`, `Distancia 200 km por Colombia.png` y `Peligro_ Límite de Velocidad 50 km_h.png`.
- **Decisión:** Servir `img/*.png` directamente desde `angular.json` en `/img/`, renderizar `img/portada.png` como elemento central sin recortes en `HomeComponent`, ajustar `GameCardComponent` a proporción `2:3` con precarga temprana en `AssetManagementService`, y reservar el respaldo SVG retro colombiano únicamente para las 13 cartas que aún no tienen PNG del autor.
- **Justificación:** Preserva al 100 % las ilustraciones, colores, tipografías y jerarquía original del usuario sin duplicar binarios en el repositorio.
- **Alternativas descartadas:** Reemplazar las cartas del usuario con SVGs propios o recortar `portada.png`.
- **Impacto:** `angular.json`, `AssetManagementService`, `GameCardComponent`, `HomeComponent`.

## DEC-013 — Juego Local Funcional Individual (2–6 Participantes) sin Firebase ni Backend Externo
- **Fecha:** 2026-12-06
- **Contexto:** La actualización integral del proyecto solicita un juego funcional en modalidad exclusivamente individual para 2–6 jugadores con persistencia local y sin agregar Firebase, backend ni servicios externos innecesarios.
- **Decisión:** Implementar el motor puro completo en `src/app/engine/` (`catalog`, `rules`, `player-management`, `turn-management`, `scoring`, `game-state`, `game-engine`), junto con `GameSessionService` basado en Angular Signals y persistencia en `localStorage` (configuración de pilotos, partida en curso e historial), con soporte opcional de cortina de privacidad entre turnos humanos y piloto automático local por asiento rival.
- **Justificación:** Entrega una experiencia 100 % jugable y verificable localmente cumpliendo todas las restricciones arquitectónicas vigentes.
- **Alternativas descartadas:** Mantener un prototipo solo visual o introducir Firebase prematuramente.
- **Impacto:** `src/app/engine/**`, `src/app/core/session/game-session.service.ts`, `LobbyComponent`, `GameBoardComponent`.

## DEC-014 — Parametrización Explícita de Reglas Colombianas Pendientes en `RuleConfig`
- **Fecha:** 2026-12-06
- **Contexto:** No existe en el repositorio un documento impreso de reglamento colombiano propio de RUTA; únicamente se dispone de `references/mib01_rules.pdf` (Mille Bornes MIB01).
- **Decisión:** Implementar en el motor únicamente mecánicas verificadas compartidas con `mib01_rules.pdf` y aislar en `RuleConfig` / `DEFAULT_DECK_COUNTS` los parámetros no documentados en fuente colombiana (`exactTargetKm`, `allowDrawFromDiscard`, `requireStartBeforeHazard`, conteos exactos de cartas, bonificaciones colombianas y reglas específicas de 5–6 individuales), mostrándolos de forma transparente al usuario en UI y documentación.
- **Justificación:** Evita inventar o ocultar supuestos de reglas como si fueran oficiales de Colombia.
- **Alternativas descartadas:** Hardcodear reglas comerciales externas sin advertir su procedencia.
- **Impacto:** `RuleConfig` en `game.model.ts`, `GAME_RULEBOOK.md`, `GAME_CARD_CATALOG.md`, `LobbyComponent`, `RulesDialogComponent`.

## DEC-015 — Confirmaciones de Reglas de Juego y Limpieza de PDF Duplicado (`COL-REG-03/05/06`, `BL-012`)
- **Fecha:** 2026-12-07
- **Contexto:** Respuestas expresas del usuario sobre las reglas abiertas respecto a `mib01_rules.pdf` y la copia duplicada del PDF.
- **Decisión:**
  1. **Meta configurable (`COL-REG-03`):** Mantener la opción `exactTargetKm` configurable en la pantalla de Nueva Partida (`>= 1.000 km` por defecto o `= 1.000 km` exactos).
  2. **Robo exclusivo del mazo (`COL-REG-05`):** Prohibir tomar cartas del descarte (`allowDrawFromDiscard: false`), manteniendo únicamente el robo del mazo (y rebaraje del descarte cuando se agote el mazo).
  3. **Puntuación con bonificaciones clásicas (`COL-REG-06`):** Partida individual a 1 carrera con puntaje base (`1 pt/km`, `100` Protección, `200` Coup Fourré) más bonificaciones al cierre: `+400` por llegar a la meta, `+300` por completar sin usar cartas de `200 km`, y `+300` adicional por reunir las 4 Protecciones (`700 pts` totales).
  4. **Limpieza (`BL-012`):** Eliminado el duplicado `docs/mib01_rules.pdf`, conservando exclusivamente `references/mib01_rules.pdf`.
- **Justificación:** Aprobación directa del usuario y eliminación de ambigüedades críticas en el motor.
- **Alternativas descartadas:** Robo desde descarte, puntuación sin bonos o torneo a 5.000 puntos en v1.
- **Impacto:** `game-state.ts`, `scoring-system.ts`, `game-engine.ts`, `LobbyComponent`, `GameBoardComponent`, `RulesDialogComponent`.

## DEC-016 — Despliegue en Firebase Hosting (Plan Spark) y Firebase Analytics Web
- **Fecha:** 2026-12-07
- **Contexto:** El usuario proporcionó la configuración web de Firebase para el proyecto `rutagameweb` y solicitó publicar la aplicación en Firebase Hosting.
- **Decisión:** Configurar `.firebaserc` (`default: "rutagameweb"`), `firebase.json` (solo Hosting apuntando a `dist/ruta-game-web/browser` con rewrite SPA y `Cache-Control: no-cache` para `ngsw-worker.js`/`ngsw.json`), `src/environments/environment.ts` y `FirebaseClientService` (`firebase/app` + `firebase/analytics` condicionado a `isSupported()` en producción), desplegando únicamente `--only hosting` dentro del plan gratuito Spark.
- **Justificación:** Cumple la solicitud de publicación en Firebase Hosting manteniendo cero uso de Cloud Functions, Firebase Storage o servicios de pago.
- **Alternativas descartadas:** Desplegar Cloud Functions, habilitar Firestore/RTDB sin autorización explícita de multijugador remoto.
- **Impacto:** Aplicación accesible en `https://rutagameweb.web.app`.

## DEC-017 — Reemplazo Completo del Mazo por los 21 PNG Originales de `img/`
- **Fecha:** 2026-12-07
- **Contexto:** El usuario incorporó en `img/` el reverso original (`reverso.png`) y las 13 cartas restantes (`rojo.png`, `sin_combustible.png`, `pinchazo.png`, `accidente.png`, `siga.png`, `fin_limite.png`, `gasolina.png`, `llanta.png`, `reparacion.png`, `emergancia.png`, `cisterna.png`, `neumatico.png`, `as_volante.png`).
- **Decisión:** Mapear todas las 19 tipologías de carta y el reverso en `AssetManagementService` hacia sus archivos PNG reales en `img/` (conservando la grafía exacta en disco `img/emergancia.png`), alinear los nombres de `CARD_CATALOG` con las leyendas impresas en cada carta (`SOLUCIÓN`, `SEGURIDAD`, `PELIGRO`, `DISTANCIA`), eliminar el componente SVG provisional `CardArtworkComponent` y activar precarga en segundo plano con `requestIdleCallback`.
- **Justificación:** Cumple al 100 % la regla de prioridad absoluta a los recursos gráficos originales del usuario, reduciendo además el bundle JS inicial al eliminar los SVGs provisionales.
- **Alternativas descartadas:** Conservar SVGs mixtos o renombrar archivos del usuario unilateralmente.
- **Impacto:** `AssetManagementService`, `CARD_CATALOG`, `GameCardComponent`, `RulesDialogComponent`, `docs/GAME_CARD_CATALOG.md`, despliegue actualizado en `https://rutagameweb.web.app`.

## DEC-018 — Música Ambiental `colombia8bit.mp3` con Interruptor y Open Graph Basado en Portada
- **Fecha:** 2026-12-07
- **Contexto:** El usuario solicitó usar `media/colombia8bit.mp3` como pista musical de fondo con opción para desactivarla y añadir metadatos Open Graph basados en la portada invitando a jugar.
- **Decisión:**
  1. Servir `media/colombia8bit.mp3` como asset estático desde `angular.json` (`/media/colombia8bit.mp3`) sin incluir archivos `.mp3` en el precache del Service Worker (`ngsw-config.json`), evitando descargas innecesarias cuando la música está desactivada.
  2. Extender `SoundEffectsService` con reproducción en bucle (`volume = 0.28`), desbloqueo tras la primera interacción del usuario por políticas de autoplay del navegador y señal persistida `musicEnabled` (`localStorage` clave `ruta_colombia_music_v1`), exponiendo el interruptor `Música ON / Música OFF` en `HomeComponent`, `LobbyComponent` y `GameBoardComponent`.
  3. Generar `public/og-portada.jpg` (`1200×800`, `258 KB`, proporción exacta `3:2` sin recorte de `img/portada.png`) para compatibilidad con rastreadores sociales (límite `<300 KB` de WhatsApp) manteniendo `img/portada.png` intacta dentro de la app, y añadir etiquetas `og:*`, `canonical` y `twitter:*` en `src/index.html`.
- **Justificación:** Preserva íntegra la portada original en la interfaz, cumple cuotas de peso social media y ofrece control inmediato y persistente de la música de fondo.
- **Alternativas descartadas:** Incrustar `portada.png` (`>1.7 MB`) directamente en `og:image` (riesgo de rechazo en WhatsApp) o precargar `11.4 MB` de audio en el Service Worker.
- **Impacto:** `angular.json`, `src/index.html`, `public/og-portada.jpg`, `SoundEffectsService`, `HomeComponent`, `LobbyComponent`, `GameBoardComponent`, despliegue en `https://rutagameweb.web.app`.

## DEC-019 — Multijugador Online en Tiempo Real 100 % Realtime Database (Spark), Perfiles, Chat Flotante, Botón Móvil y Zonas Rivales
- **Fecha:** 2026-12-07
- **Contexto:** El usuario solicitó habilitar juego online con creación de perfiles, creación/unión de salas, chat flotante, botón flotante de robar mazo en dispositivos móviles e inspección de las zonas de los otros jugadores, solicitando expresamente usar Firebase Realtime Database en lugar de Cloud Firestore para operar de forma gratuita dentro de Spark.
- **Decisión:**
  1. **Consolidación 100 % Spark en Auth + Realtime Database (`database.rules.json`, `docs/DATABASE_SCHEMA.md`):** Eliminar `firestore.rules`/`firestore.indexes.json` y almacenar perfiles (`/users/{uid}`), índice de salas (`/roomCodes/{code}`), historial personal (`/matchHistory/{uid}/{matchId}`), salas/presencia (`/rooms/{roomId}`), estado/manos privadas (`/games/{roomId}`) y chat (`/chats/{roomId}`) en RTDB con modelo Host-Authoritative y reglas declarativas estrictas.
  2. **Perfiles y Salas Online:** Implementar `AuthService` (acceso rápido anónimo o correo/contraseña con vinculación opcional), `ProfileComponent` (`/profile`), `OnlineRoomService` y `OnlineLobbyComponent` (`/online`, `/online/:code`) con códigos de 6 caracteres, salas públicas/privadas, presencia `onDisconnect`, bots opcionales para completar asientos y transición automática a `/table`.
  3. **Experiencia en Mesa (`GameBoardComponent`):** Añadir `FloatingChatComponent` (esquina inferior derecha), botón flotante móvil `.mobile-draw-fab` (esquina inferior izquierda en `< 768px` durante `phase === 'draw'`) y selector interactivo en `PlayerPanelComponent` + pestañas sobre `CardZoneComponent` para inspeccionar la zona completa de cualquier rival sin perder visibilidad de la mano propia.
- **Justificación:** Cumple al 100 % la solicitud del usuario manteniendo cero costos Spark, sin Cloud Functions ni Storage, y conservando intacto el modo local/CPU.
- **Alternativas descartadas:** Arquitectura híbrida Firestore + RTDB tras indicación explícita del usuario.
- **Impacto:** `FirebaseClientService`, `AuthService`, `OnlineRoomService`, `GameSessionService`, `ProfileComponent`, `OnlineLobbyComponent`, `FloatingChatComponent`, `GameBoardComponent`, `PlayerPanelComponent`, `CardZoneComponent`, `database.rules.json`, `firebase.json`.

## DEC-020 — Activación de Cloud Firestore Standard + Realtime Database Híbrido Spark
- **Fecha:** 2026-12-07
- **Contexto:** Tras habilitar en `rutagameweb` tanto la instancia RTDB (`rutagameweb-default-rtdb` en `us-central1`) como Cloud Firestore `(default)` (`STANDARD`, `us-east1`), el usuario autorizó usar Firestore dentro del plan gratuito Spark junto con Realtime Database.
- **Decisión:** Adoptar la arquitectura híbrida documentada en `docs/ARCHITECTURE.md` y `.agents/rules/firebase-spark.md`:
  - **Cloud Firestore:** `/users/{uid}`, `/roomCodes/{code}` y `/matchHistory/{matchId}` protegidos con `firestore.rules` (redactadas por `firestore-rules-author`) e índices en `firestore.indexes.json`.
  - **Realtime Database:** `/rooms/{roomId}`, `/games/{roomId}` y `/chats/{roomId}` protegidos con `database.rules.json`, corrigiendo además el reenganche del feed de salas públicas tras autenticarse el usuario.
- **Justificación:** Elimina el error `504 Gateway Timeout` previo a la creación de RTDB, aprovecha consultas indexadas e historial compartido en Firestore y mantiene RTDB para sincronización y presencia en tiempo real dentro de las cuotas gratuitas Spark.
- **Impacto:** `FirebaseClientService`, `AuthService`, `OnlineRoomService`, `firestore.rules`, `firestore.indexes.json`, `database.rules.json`, `firebase.json`, `docs/DATABASE_SCHEMA.md`.

## DEC-021 — Reconexión a Salas en Curso y Eliminación Completa de Salas
- **Fecha:** 2026-12-07
- **Contexto:** El usuario solicitó poder volver a conectarse a una sala tras abandonar temporalmente una partida en curso y poder eliminar salas creadas.
- **Decisión:**
  1. **Reconexión:** `OnlineRoomService` mantiene la suscripción reactiva `myActiveRooms` (`participantUids array-contains uid` en Firestore) y auto-restaura al autenticarse la última sala guardada tras recargas; salir de `/table` durante `playing` marca `connected: false` preservando asiento, mano y zona en RTDB para reingresar con 1 clic desde `HomeComponent` o `OnlineLobbyComponent` (`myReconnectableRooms`).
  2. **Eliminación de sala:** Solo el `hostUid` puede eliminar una sala desde la lista, la sala de espera o la mesa (con confirmación en UI). En `database.rules.json` se habilitó el borrado de `chats/$roomId`, `games/$roomId`, `rooms/$roomId/players` y `rooms/$roomId/presence` cuando `!newData.exists()` para `hostUid`, eliminando `rooms/$roomId/meta` al final y el documento `/roomCodes/{code}` en Firestore; si había otros participantes conectados, detectan la desaparición de `meta` y reciben aviso.
- **Impacto:** `database.rules.json`, `OnlineRoomService`, `OnlineLobbyComponent`, `GameBoardComponent`, `HomeComponent`.
