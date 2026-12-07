# Arquitectura del Sistema — RUTA

## 1. Principios Arquitectónicos
1. **Motor puro desacoplado (`engine/`):** Toda la lógica de reglas, validación de jugadas, mazo, turnos, Coup Fourré y puntuación vive en TypeScript puro sin importar Angular, DOM, GSAP ni Firebase.
2. **Estado reactivo con Angular Signals:** Los adaptadores en `core/` exponen señales de solo lectura (`computed`, `signal`) hacia los Standalone Components de `features/`.
3. **Cero dependencias de servidor pago (Firebase Spark):** La aplicación es una SPA/PWA estática en Firebase Hosting que coordina autenticación, persistencia y sincronización exclusivamente mediante Firebase Authentication, Cloud Firestore y Firebase Realtime Database.
4. **Assets estáticos locales:** Cartas SVG, texturas, fondos e íconos/sonidos se empaquetan dentro del bundle estático de Angular (sin Firebase Storage).

---

## 2. Mapa de Arquitectura Inicial

```mermaid
flowchart TD
  UI["UI Angular Standalone + Signals\n(Tailwind CSS, SCSS, PrimeNG, Font Awesome, GSAP)"] --> Adapters["Adaptadores de Estado de Partida\n(core/services/game-session.service.ts)"]
  Adapters --> Engine["Motor Puro de Reglas TypeScript\n(src/app/engine/ - 0 deps externas)"]
  Adapters --> FirebaseAdapters["Repositorios Firebase Spark\n(Auth, Firestore, RTDB)"]
  FirebaseAdapters --> Auth["Firebase Authentication"]
  FirebaseAdapters --> Firestore["Cloud Firestore\n(Perfiles, Historial, Índice de Salas)"]
  FirebaseAdapters --> RTDB["Firebase Realtime Database\n(Presencia, Estado Vivo, Turnos, Manos por UID)"]
  UI --> PWA["Angular Service Worker + Assets Estáticos\n(SVG, Audio, Fuentes)"]
  Hosting["Firebase Hosting (Spark)"] --> UI
```

---

## 3. Estructura Objetivo de Código (a crear desde Fase 1)

```text
src/
├── app/
│   ├── engine/                 # Fase 2: Motor puro de reglas (sin Angular/Firebase)
│   │   ├── models/             # Tipos de carta, pila, jugador, acción, estado
│   │   ├── catalog/            # Definición inmutable de cartas y mazo
│   │   ├── validators/         # Reglas de jugada legal por estado
│   │   ├── reducers/           # Transiciones puras de estado y puntuación
│   │   └── prng/               # Barajado determinista inyectable
│   ├── core/                   # Fase 1/3/4/5: Servicios singleton transversales
│   │   ├── auth/               # Adaptador Firebase Auth
│   │   ├── persistence/        # Repositorio Cloud Firestore
│   │   ├── realtime/           # Repositorio RTDB y presencia
│   │   ├── game-session/       # Orquestador local/online (Signals + Engine)
│   │   ├── audio/              # Gestor de sonidos y mute
│   │   └── guards/             # Route guards
│   ├── features/               # Pantallas lazy-loaded (Standalone Components)
│   │   ├── home/               # Portada retro, acceso rápido, crear/unirse a sala
│   │   ├── lobby/              # Sala de espera con código de invitación (2–6)
│   │   ├── table/              # Mesa landscape-first de juego
│   │   ├── rules/              # Reglamento y guía visual rápida
│   │   └── profile/            # Perfil e historial de partidas
│   ├── shared/                 # Componentes UI puros sin lógica de reglas
│   │   ├── components/         # Carta retro SVG, modal retro, badge de estado
│   │   ├── directives/
│   │   └── pipes/
│   ├── app.routes.ts
│   └── app.config.ts
├── assets/ o public/           # SVG de cartas, texturas, audio, iconos PWA
└── styles/                     # Tokens SCSS, Tailwind, fuentes, mixins retro
```

---

## 4. Restricciones Absolutas de Firebase Spark

| Servicio | Permitido en RUTA | Uso asignado |
| :--- | :---: | :--- |
| **Firebase Authentication** | Sí | Sesiones de jugador y UID único. |
| **Cloud Firestore** | Sí | Perfiles de usuario, estadísticas/historial y metadatos de salas privadas. |
| **Firebase Realtime Database** | Sí | Presencia en tiempo real (`onDisconnect`), sincronización de mesa y acciones de turno. |
| **Firebase Hosting** | Sí | Alojamiento de la PWA Angular y assets estáticos. |
| **Cloud Functions** | **PROHIBIDO** | Requiere plan Blaze / facturación activa. |
| **Firebase Storage** | **PROHIBIDO** | Sustituido por assets estáticos en Angular Hosting. |
| **Servicios GCP de pago** | **PROHIBIDO** | Ningún servicio externo o servidor autoritativo sin autorización expresa. |

---

## 5. Limitaciones de Seguridad y Modelo de Confianza (Cliente No Confiable)

> **Declaración arquitectónica obligatoria:** Debido a la restricción de operar exclusivamente en **Firebase Spark** (sin Cloud Functions ni servidor autoritativo), el motor de reglas, el barajado del mazo y la validación de jugadas se ejecutan en el navegador de los clientes.

### Qué SÍ garantizan Firebase Security Rules en Spark
- Que únicamente usuarios autenticados (`auth != null`) accedan o escriban en nodos autorizados.
- Que cada jugador solo pueda modificar su propio perfil en Firestore (`/users/{uid}`).
- Que solo el anfitrión o participantes admitidos de una sala escriban dentro de su sala/mesa.
- Que los nodos privados de mano (`/games/{roomId}/hands/{uid}` en RTDB) solo puedan ser leídos por el propietario del `uid` correspondiente (evitando lectura pasiva desde reglas).
- Validación de tipos básicos, rangos de puntuación o longitudes de cadenas en reglas declarativas.

### Qué NO garantizan Firebase Security Rules (Limitaciones reales)
- **Integridad criptográfica del mazo ni anti-trampa absoluto:** El cliente anfitrión (o cliente que baraja/reparte en P2P lógico sobre RTDB) conoce o manipula en memoria las cartas antes de escribirlas en `/hands/{uid}` y `/deck`. Un usuario técnico con DevTools podría inspeccionar la memoria del cliente anfitrión o enviar un estado alterado que cumpla el esquema JSON válido.
- **Ejecución autoritativa de reglas en servidor:** Las Security Rules de RTDB/Firestore no pueden ejecutar un motor complejo de Mille Bornes/RUTA (por límites de lenguaje declarativo y ausencia de estado privado oculto al servidor).

### Estrategia de mitigación en RUTA v1 (salas privadas entre conocidos)
1. **Salas privadas por código de invitación:** Orientadas a partidas entre amigos/comunidad conocida, no a ligas competitivas con dinero o ranking global anti-cheat.
2. **Modelo Host-Authoritative + Validación Cruzada en Clientes:**
   - El **Anfitrión (Host)** mantiene la secuencia autoritativa de mazo/reparto y aplica las acciones validadas por el motor puro `engine/`.
   - Los demás clientes reciben eventos y verifican localmente con el mismo `engine/` que la jugada pública recibida sea legal (detectando anomalías de estado o desincronizaciones y alertando/resincronizando desde el último snapshot consistente).
   - `[INFERENCIA TÉCNICA]` Para reducir exposición innecesaria en red, el mazo restante y las manos individuales se almacenan separados por `uid` en RTDB; los clientes no-anfitriones solo leen el estado público de la mesa y su propia mano (`/hands/{myUid}`), aunque el navegador del anfitrión que ejecuta el reparto inevitablemente accede al mazo en memoria durante la partida.

---

## 6. Hallazgos del Entorno y Stack Instalado (Actualizado en Fase 1)
- **Node.js:** `v22.19.0` | **npm:** `11.10.0` | **Firebase CLI:** `15.5.1`
- **Git:** Inicializado localmente en el workspace.
- **Stack instalado y verificado (DEC-010):** Angular `21.2.x` (`@angular/cli@^21.2.32`), TypeScript `~5.9.2`, Tailwind CSS `^4.3.5`, PrimeNG `^21.1.10` (`@primeuix/themes@^2.0.3`), GSAP `^3.15.1`, Font Awesome `^7.3.1`, Angular Service Worker `^21.2.27`, Vitest `^4.0.8` + `jsdom@^28.0.0`.
- **Estado actual de capas:** Implementadas en Fase 1 `core/prototype/` (datos ficticios únicamente), `features/home`, `features/lobby`, `features/table` (con `RouteTrackComponent`, `PlayerPanelComponent`, `CardZoneComponent`), `shared/` (`RutaLogoComponent`, `GameCardComponent`, `CardArtworkComponent`, `VehicleAvatarComponent`, `RulesDialogComponent`) y `styles/` (`_tokens.scss`, `_textures.scss`, `tailwind.css`). Las capas `engine/` y Firebase permanecen sin implementar hasta Fases 2 y 3.
