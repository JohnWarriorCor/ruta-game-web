# RUTA — ¡Colombia sobre ruedas!

Videojuego web estratégico de cartas inspirado en la geografía, carreteras, señalización vial, paisajes andinos y vehículos clásicos de **Colombia**, con estética retro de juego de mesa tradicional.

> **En línea:** [https://rutagameweb.web.app](https://rutagameweb.web.app)

---

## Contenido del Juego

### Mecánica y Modalidad
- **Modalidad exclusivamente individual:** de **2 a 6 participantes** (humanos en el mismo dispositivo y/o bots automáticos locales), sin equipos, sin alianzas ni turnos compartidos.
- **Objetivo de carrera:** completar **1.000 km** (configurable en la pantalla de Nueva Partida entre llegar exactamente a 1.000 km o superarlos).
- **Motor puro independiente (`src/app/engine/`):** máquina de estados determinista en TypeScript sin dependencias de Angular ni del DOM, con PRNG inyectable, robo exclusivo desde el mazo (con rebaraje automático del descarte al agotarse), validaciones de arranque, límites de velocidad, ataques, soluciones, protecciones, **Coup Fourré** y sistema de puntuación completo (`1 pt/km`, `100 pts` por Protección, `200 pts` por Coup Fourré, `+400` por llegar a meta, `+300` por victoria sin cartas de `200 km` y `+300` extra por reunir las 4 Protecciones).

### Recursos Visuales y Mazo Original (`img/`)
- **21 ilustraciones PNG originales:** portada principal (`img/portada.png`), reverso oficial del mazo (`img/reverso.png`) y las **19 tipologías de cartas**:
  - **Distancias (`DISTANCIA`):** 25 km (`Ruta25K.png`), 50 km (`Distancia 50_ Ruta Colombiana en Rojo.png`), 75 km (`Ruta Colombiana_ 75 Kilómetros.png`), 100 km (`Tarjeta retro del Swift GTI a toda velocidad.png`), 200 km (`Distancia 200 km por Colombia.png`).
  - **Peligros / Ataques (`PELIGRO`):** Semáforo en Rojo (`rojo.png`), Límite de Velocidad (`Peligro_ Límite de Velocidad 50 km_h.png`), Sin Combustible (`sin_combustible.png`), Pinchazo (`pinchazo.png`), Accidente (`accidente.png`).
  - **Soluciones (`SOLUCIÓN`):** Arranque (`siga.png`), Fin del Límite (`fin_limite.png`), Combustible (`gasolina.png`), Llanta de Repuesto (`llanta.png`), Reparación (`reparacion.png`).
  - **Seguridad / Protecciones (`SEGURIDAD`):** Vehículo de Emergencia (`emergancia.png`), Camión Cisterna (`cisterna.png`), Neumáticos Antipinchazos (`neumatico.png`), As del Volante (`as_volante.png`).
- **Identidades vehiculares colombianas (6 pilotos diferenciados):** Jeep Willys Cafetero, Chiva Andina, Tractomula del Magdalena, Renault 4 Clásico, Bus Escalera Boyacense y Taxi Amarillo Urbano.

### Experiencia de Usuario, Online, Audio, PWA y Social
- **Perfiles y Multijugador Online (`/profile`, `/online`):**
  - Autenticación con **Firebase Authentication** (acceso rápido como Piloto Invitado o cuenta con correo/contraseña vinculable) y perfil editable guardado en **Firebase Realtime Database** (apodo, ciudad, vehículo clásico, estadísticas e historial personal).
  - Creación de salas públicas o privadas (2 a 6 jugadores individuales) con código de invitación de 6 caracteres, enlace compartible, lista en vivo de salas abiertas, indicador de conexión (`onDisconnect`) y sincronización Host-Authoritative con manos privadas separadas por `uid` en `database.rules.json`.
- **Pantallas y Mesa Interactiva (`/table`):**
  - Portada principal (`/`), Perfil (`/profile`), Salas Online (`/online`), Nueva Partida Local (`/lobby`) y Mesa de juego responsiva con prioridad landscape (`/table`).
  - **Inspección de zonas de rivales:** haz clic en cualquier tarjeta de competidor o en las pestañas de piloto para ver su zona completa de cartas (Marcha, Límite de 50, Protecciones/Coup Fourré y pilas de 25–200 km) y regresa en un toque a tu propia zona.
  - **Controles móviles y chat flotante:** botón flotante dedicado en móviles (`< 768px`) para robar carta del mazo sin hacer scroll y **chat flotante** en tiempo real en sala de espera y mesa de juego.
- **Audio retro y música ambiental:**
  - Sintetizador de efectos sonoros en Web Audio API (`Efectos ON / OFF`).
  - Pista de fondo `media/colombia8bit.mp3` en bucle con desbloqueo tras la primera interacción del jugador y botón independiente **`Música ON / Música OFF`** persistido en `localStorage`.
- **PWA instalable y Open Graph:** Service Worker configurado en `ngsw-config.json` (excluyendo el MP3 del precache inicial) y metadatos Open Graph / Twitter Cards en `src/index.html` con vista previa `public/og-portada.jpg` (`1200×800`).

---

## Stack Tecnológico

- **Framework:** Angular `21.2.x` (Standalone Components, Signals, Router con carga diferida)
- **Lenguaje:** TypeScript `~5.9.2` (modo estricto)
- **Estilos y UI:** SCSS, Tailwind CSS `^4.3.5`, PrimeNG `^21.1.10`, Font Awesome `^7.3.1`
- **Animaciones:** GSAP `^3.15.1` (con soporte `prefers-reduced-motion`)
- **Pruebas:** Vitest `^4.0.8` + `jsdom`
- **PWA & Hosting:** `@angular/service-worker` + Firebase JS SDK `^13.4.0` (Hosting y Analytics en plan gratuito Spark)

---

## Estructura del Proyecto

```text
├── img/                        # Portada, reverso y cartas PNG originales
├── media/                      # Pista de audio de fondo (colombia8bit.mp3)
├── public/                     # Iconos PWA, manifest.webmanifest y og-portada.jpg
├── docs/                       # Visión, requisitos, reglas, catálogo, arquitectura y bitácora
├── references/                 # Referencia mecánica base (mib01_rules.pdf y notas)
└── src/
    ├── environments/           # environment.example.ts (en Git) y environment.ts (ignorado)
    └── app/
        ├── engine/             # Motor puro TypeScript (catalog, rules, turn, scoring, state)
        ├── core/               # Assets, audio, Auth, Realtime Database, sesión y Firebase
        ├── features/           # Pantallas: home, profile, online, lobby y table
        └── shared/             # Cartas, chat flotante, avatares, logo y diálogos
```

---

## ⚠️ Seguridad antes de subir a GitHub (`environment.ts`)

Antes de hacer `git commit` o `git push` a un repositorio en GitHub (especialmente si es público), **ten cuidado con `src/environments/environment.ts`**:

1. **Qué contiene:** `src/environments/environment.ts` almacena la configuración de tu proyecto Firebase (`apiKey`, `authDomain`, `projectId`, `appId`, `measurementId`, etc.).
2. **Protección aplicada en `.gitignore`:** El repositorio ya ignora `/src/environments/environment.ts` y `/src/environments/environment.*.ts`, manteniendo versionada únicamente la plantilla segura [`src/environments/environment.example.ts`](src/environments/environment.example.ts).
3. **Al clonar en otro equipo o configurar desde cero:** copia la plantilla antes de compilar:
   - **PowerShell (Windows):**
     ```powershell
     Copy-Item src/environments/environment.example.ts src/environments/environment.ts
     ```
   - **Bash / macOS / Linux:**
     ```bash
     cp src/environments/environment.example.ts src/environments/environment.ts
     ```
   Luego reemplaza los valores de ejemplo por los de tu propio proyecto Firebase (si dejas los valores de plantilla `REEMPLAZAR_*`, la aplicación seguirá funcionando offline/local sin inicializar Firebase).
4. **Verificación obligatoria antes de subir a GitHub:** ejecuta `git status` y confirma que `src/environments/environment.ts` **no aparece** en la lista de archivos a subir:
   ```bash
   git status
   ```
   *(Si alguna vez llegaste a agregar `environment.ts` al staging o a un commit previo antes de ignorarlo, retíralo del índice con `git rm --cached src/environments/environment.ts` y rota las claves si ya se publicaron en un remoto).*
5. **Nunca guardes secretos privados en el repositorio:** no subas llaves de cuentas de servicio (`serviceAccountKey.json`), tokens administrativos ni archivos `.env` con credenciales privadas. Si en el futuro activas Firestore o Realtime Database, protégelos obligatoriamente con Firebase Security Rules.

---

## Cómo Instalar, Probar y Compilar

### Requisitos Previos
- **Node.js** 20+ y **npm** 10+ (proyecto configurado con `npm@11.10.0`).
- **Angular CLI** (`npx ng`) incluido en dependencias del proyecto.
- *(Opcional, solo para publicar)* **Firebase CLI** (`npm install -g firebase-tools`).

### 1. Instalar dependencias
```bash
npm install
```

### 2. Configurar archivo de entorno local
Si `src/environments/environment.ts` aún no existe en tu copia local:
```powershell
Copy-Item src/environments/environment.example.ts src/environments/environment.ts
```

### 3. Servidor de desarrollo local
```bash
npm start
```
Abre `http://localhost:4200/` en el navegador.

### 4. Ejecutar pruebas unitarias (Vitest)
```bash
npx ng test --watch=false
```

### 5. Compilar para producción
```bash
npx ng build
```
Los archivos compilados listos para distribución (incluyendo PWA, `/img/`, `/media/colombia8bit.mp3` y `/og-portada.jpg`) se generan en `dist/ruta-game-web/browser/`.

### 6. Desplegar en Firebase Hosting y Reglas RTDB (opcional)
Asegúrate de tener configurado `.firebaserc`, la instancia de **Realtime Database** creada en Firebase Console y `src/environments/environment.ts` con tus datos reales (incluyendo `databaseURL`):
```bash
firebase login
firebase deploy --only "hosting,database"
```

---

## Documentación Adicional
- Visión y requisitos: [`docs/PROJECT_OVERVIEW.md`](docs/PROJECT_OVERVIEW.md) y [`docs/PRODUCT_REQUIREMENTS.md`](docs/PRODUCT_REQUIREMENTS.md)
- Reglas y catálogo de cartas: [`docs/GAME_RULEBOOK.md`](docs/GAME_RULEBOOK.md) y [`docs/GAME_CARD_CATALOG.md`](docs/GAME_CARD_CATALOG.md)
- Arquitectura y sistema de diseño: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) y [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md)
- Historial y decisiones: [`docs/PROGRESS.md`](docs/PROGRESS.md), [`docs/DECISION_LOG.md`](docs/DECISION_LOG.md) y [`docs/BACKLOG.md`](docs/BACKLOG.md)
